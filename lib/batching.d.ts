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
export declare function shouldBatch(config: HoloConfig): boolean;
export declare function newBatchState(capture: TurnCapture, now: number): BatchState;
/** Reason to emit now, or null to keep buffering. */
export declare function batchReason(state: BatchState, now: number, config: HoloConfig, force?: boolean): BatchReason | null;
/** Delay until the quiet period ends. */
export declare function batchDelay(config: HoloConfig): number;
/**
 * Merge consecutive turn captures into one extraction input.
 *
 * Order is preserved (users then assistants are still interleaved by the prompt
 * builder); sequence bounds and the final turn id come from the batch, while
 * project identity comes from the last turn (the session cannot change cwd
 * mid-flight without a new session buffer).
 */
export declare function mergeCaptures(captures: TurnCapture[]): TurnCapture;
