export function shouldBatch(config) {
    return config.extractEnabled && config.extractBatchMaxTurns > 1 && config.extractBatchQuietMs >= 0;
}
export function newBatchState(capture, now) {
    return { captures: [capture], firstAt: now, lastAt: now };
}
/** Reason to emit now, or null to keep buffering. */
export function batchReason(state, now, config, force = false) {
    if (force)
        return 'force';
    if (!shouldBatch(config))
        return 'max-turns';
    if (state.captures.length >= Math.max(2, config.extractBatchMaxTurns))
        return 'max-turns';
    if (now - state.lastAt >= Math.max(0, config.extractBatchQuietMs))
        return 'quiet';
    return null;
}
/** Delay until the quiet period ends. */
export function batchDelay(config) {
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
export function mergeCaptures(captures) {
    if (captures.length === 0)
        throw new Error('mergeCaptures needs at least one capture');
    const last = captures[captures.length - 1];
    const first = captures[0];
    const userTexts = [];
    const assistantTexts = [];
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
