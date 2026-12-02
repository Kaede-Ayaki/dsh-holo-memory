/**
 * Turn batching for memory extraction.
 *
 * A fast back-and-forth (or several quick corrections in one session) should be
 * distilled once, not once per turn: the intermediate wording is usually
 * superseded by the final state. Captures are buffered per session and emitted
 * when the session goes quiet for `extractBatchQuietMs`, or when
 * `extractBatchMaxTurns` turns accumulated, whichever comes first.
 *
 * The policy helpers are pure so the timer wiring in index.ts stays thin and
 * the behavior is unit-testable.
 */
import type { HoloConfig } from './config.js';
import type { TurnCapture } from './types.js';

export interface BatchState {
  captures: TurnCapture[];
  firstAt: number;
  lastAt: number;
}

export type BatchReason = 'force' | 'max-turns' | 'quiet';

export function shouldBatch(config: HoloConfig): boolean {
  return config.extractEnabled && config.extractBatchMaxTurns > 1 && config.extractBatchQuietMs >= 0;
}

export function newBatchState(capture: TurnCapture, now: number): BatchState {
  return { captures: [capture], firstAt: now, lastAt: now };
}

/** Reason to emit now, or null to keep buffering. */
export function batchReason(state: BatchState, now: number, config: HoloConfig, force = false): BatchReason | null {
  if (force) return 'force';
  if (!shouldBatch(config)) return 'max-turns';
  if (state.captures.length >= Math.max(2, config.extractBatchMaxTurns)) return 'max-turns';
  if (now - state.lastAt >= Math.max(0, config.extractBatchQuietMs)) return 'quiet';
  return null;
}

/** Delay until the quiet period ends. */
export function batchDelay(config: HoloConfig): number {
  return Math.max(0, config.extractBatchQuietMs);
}

/**
 * Merge consecutive turn captures into one extraction input.
 *
 * Order is preserved (users then assistants are still interleaved by the prompt
 * builder); sequence bounds and the final turn id come from the batch, while
 * project identity comes from the last turn (the session cannot change cwd
 * mid-flight without a new session buffer).
 */
export function mergeCaptures(captures: TurnCapture[]): TurnCapture {
  if (captures.length === 0) throw new Error('mergeCaptures needs at least one capture');
  const last = captures[captures.length - 1];
  const first = captures[0];
  const userTexts: string[] = [];
  const assistantTexts: string[] = [];
  for (const capture of captures) {
    userTexts.push(...capture.userTexts);
    assistantTexts.push(...capture.assistantTexts);
  }
  return {
    ...last,
    turn: last.turn,
    startedAt: first.startedAt,
    seqStart: first.seqStart,
    seqEnd: last.seqEnd,
    userTexts,
    assistantTexts,
  };
}
