/**
 * Short-query expansion for recall.
 *
 * A follow-up like "继续" or "按上次那样改" carries almost no lexical signal on
 * its own. Expand it with the recent session context (last L1 summary + the
 * previous user message) before retrieval, while the original text stays in the
 * injection audit log.
 */
export interface ExpandContext {
    /** Latest L1 summary for this session/project, if any. */
    summary?: string;
    /** Previous user message (already redacted by callers). */
    lastUser?: string;
}
/**
 * True only for explicit follow-ups. A short standalone question ("明天会下雨吗")
 * must not be expanded, otherwise negative samples start matching old context.
 */
export declare function shouldExpandQuery(query: string): boolean;
/** Build the expanded query; never exceeds maxChars. */
export declare function expandQuery(query: string, context: ExpandContext, maxChars?: number): string;
