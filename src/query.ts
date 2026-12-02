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

const FOLLOW_UP =
  /^(继续|接着|接上|然后|下一步|按上次|上次那样|照旧|同上|那个|这个|再来|同样的?|继续改|接着做|往下|上面那个|前面那个)/;
const SHORT_CONTINUATION = /(继续|接着|上次|再来|同上|照旧|那个|这个)/;

/**
 * True only for explicit follow-ups. A short standalone question ("明天会下雨吗")
 * must not be expanded, otherwise negative samples start matching old context.
 */
export function shouldExpandQuery(query: string): boolean {
  const trimmed = query.trim();
  if (trimmed.length === 0) return false;
  if (FOLLOW_UP.test(trimmed)) return true;
  return trimmed.length <= 6 && SHORT_CONTINUATION.test(trimmed);
}

/** Build the expanded query; never exceeds maxChars. */
export function expandQuery(query: string, context: ExpandContext, maxChars = 240): string {
  const base = query.trim();
  const parts: string[] = [];
  if (context.summary && context.summary.trim().length > 0) parts.push(context.summary.trim());
  if (context.lastUser && context.lastUser.trim().length > 0 && context.lastUser.trim() !== base) {
    parts.push(context.lastUser.trim());
  }
  const seen = new Set<string>();
  const contextText = parts
    .filter((part) => {
      if (seen.has(part)) return false;
      seen.add(part);
      return true;
    })
    .join(' ')
    .slice(0, Math.max(0, maxChars - base.length - 1));
  return contextText.length > 0 ? `${base} ${contextText}` : base;
}
