/** Plugin configuration schema and default-merging helper. */
import z from '@deepseek-ai/schemastery';

export const Config = z.object({
  /** Memory root; empty = `$DSH_HOME/holo-memory`. */
  storageDir: z.string().default(''),
  maxL1: z.number().default(2000),
  maxL2: z.number().default(3000),
  maxL3: z.number().default(300),
  /** Auto-recall injection into each new user turn. */
  injectEnabled: z.boolean().default(true),
  injectMaxChars: z.number().default(1400),
  injectMinScore: z.number().default(0.12),
  /**
   * Per-record evidence floor after channel fusion. This is deliberately
   * stricter than injectMinScore: a weak lexical/vector near-match must not
   * win a quota slot merely because the layer had few candidates.
   */
  injectMinEvidence: z.number().default(0.44),
  injectL1: z.number().default(2),
  injectL2: z.number().default(5),
  injectL3: z.number().default(3),
  injectSubagents: z.boolean().default(false),
  /** Query-independent resident memories added on top of query recall. */
  activeWindowEnabled: z.boolean().default(true),
  activeWindowMaxItems: z.number().default(2),
  activeWindowMaxChars: z.number().default(420),
  activeWindowMinImportance: z.number().default(7),
  /**
   * Resident memories are a fallback, not a per-turn prefix. Keep them out of
   * turns where a query channel already produced at least one candidate.
   */
  activeWindowFallbackOnly: z.boolean().default(true),
  /** Reciprocal-rank-fusion constant; 60 is the standard default. */
  rrfRankConstant: z.number().default(60),
  /** User profile: distilled user preferences, habits and personality. */
  aSeriesEnabled: z.boolean().default(true),
  aSeriesMaxChars: z.number().default(800),
  aSeriesRefreshOnExtract: z.boolean().default(true),
  /** Background extraction at turn end. */
  extractEnabled: z.boolean().default(true),
  extractProvider: z.string().default(''),
  extractModel: z.string().default(''),
  extractMaxTokens: z.number().default(1400),
  extractTemperature: z.number().default(0.2),
  extractMinTurnChars: z.number().default(60),
  extractMaxTranscriptChars: z.number().default(12000),
  extractBatchQuietMs: z.number().default(8000),
  extractBatchMaxTurns: z.number().default(3),
  /** Max verbatim excerpt stored on a source pointer. */
  sourceExcerptMaxChars: z.number().default(1600),
  /** Daily maintenance: archive stale L1 dialogue summaries. */
  maintenanceEnabled: z.boolean().default(true),
  maintenanceHour: z.number().default(4),
  maintenanceMinute: z.number().default(30),
  /** Archive L1 older than this when importance is below the keep threshold. */
  l1ArchiveAfterDays: z.number().default(14),
  /** L1 with at least this importance survives until the hard max age. */
  l1ArchiveKeepImportance: z.number().default(8),
  /** Archive L1 at this age regardless of importance. */
  l1ArchiveMaxDays: z.number().default(60),
  /** Optional OpenAI-compatible embedding endpoint. Disabled by default. */
  embeddingEnabled: z.boolean().default(false),
  embeddingBaseUrl: z.string().default(''),
  embeddingModel: z.string().default(''),
  embeddingApiKeyEnv: z.string().default('DSH_HOLO_EMBEDDING_API_KEY'),
  /** Optional file containing the embedding API key (first line). Avoids putting secrets in YAML. */
  embeddingApiKeyFile: z.string().default(''),
  embeddingDimensions: z.number().default(0),
  /** Cosine baseline of the embedding model; below it the vector signal is treated as noise. */
  embeddingBaseline: z.number().default(0.22),
  embeddingTimeoutMs: z.number().default(15000),
  embeddingBatchSize: z.number().default(16),
  /** Query embedding budget inside pre-step (kept short to protect TTFT). */
  queryEmbeddingTimeoutMs: z.number().default(1200),
  debug: z.boolean().default(false),
});

export type HoloConfig = {
  storageDir: string;
  maxL1: number;
  maxL2: number;
  maxL3: number;
  injectEnabled: boolean;
  injectMaxChars: number;
  injectMinScore: number;
  injectMinEvidence: number;
  injectL1: number;
  injectL2: number;
  injectL3: number;
  injectSubagents: boolean;
  activeWindowEnabled: boolean;
  activeWindowMaxItems: number;
  activeWindowMaxChars: number;
  activeWindowMinImportance: number;
  activeWindowFallbackOnly: boolean;
  rrfRankConstant: number;
  aSeriesEnabled: boolean;
  aSeriesMaxChars: number;
  aSeriesRefreshOnExtract: boolean;
  extractEnabled: boolean;
  extractProvider: string;
  extractModel: string;
  extractMaxTokens: number;
  extractTemperature: number;
  extractMinTurnChars: number;
  extractMaxTranscriptChars: number;
  /** Buffer consecutive turns and distill them together once the session is quiet. */
  extractBatchQuietMs: number;
  /** Hard cap on turns per extraction batch (2 disables effective batching). */
  extractBatchMaxTurns: number;
  sourceExcerptMaxChars: number;
  maintenanceEnabled: boolean;
  maintenanceHour: number;
  maintenanceMinute: number;
  l1ArchiveAfterDays: number;
  l1ArchiveKeepImportance: number;
  l1ArchiveMaxDays: number;
  embeddingEnabled: boolean;
  embeddingBaseUrl: string;
  embeddingModel: string;
  embeddingApiKeyEnv: string;
  embeddingApiKeyFile: string;
  embeddingDimensions: number;
  embeddingBaseline: number;
  embeddingTimeoutMs: number;
  embeddingBatchSize: number;
  queryEmbeddingTimeoutMs: number;
  debug: boolean;
};

export const DEFAULT_CONFIG: HoloConfig = {
  storageDir: '',
  maxL1: 2000,
  maxL2: 3000,
  maxL3: 300,
  injectEnabled: true,
  injectMaxChars: 1400,
  injectMinScore: 0.12,
  injectMinEvidence: 0.44,
  injectL1: 2,
  injectL2: 5,
  injectL3: 3,
  injectSubagents: false,
  activeWindowEnabled: true,
  activeWindowMaxItems: 2,
  activeWindowMaxChars: 420,
  activeWindowMinImportance: 7,
  activeWindowFallbackOnly: true,
  rrfRankConstant: 60,
  aSeriesEnabled: true,
  aSeriesMaxChars: 800,
  aSeriesRefreshOnExtract: true,
  extractEnabled: true,
  extractProvider: '',
  extractModel: '',
  extractMaxTokens: 1400,
  extractTemperature: 0.2,
  extractMinTurnChars: 60,
  extractMaxTranscriptChars: 12000,
  extractBatchQuietMs: 8000,
  extractBatchMaxTurns: 3,
  sourceExcerptMaxChars: 1600,
  maintenanceEnabled: true,
  maintenanceHour: 4,
  maintenanceMinute: 30,
  l1ArchiveAfterDays: 14,
  l1ArchiveKeepImportance: 8,
  l1ArchiveMaxDays: 60,
  embeddingEnabled: false,
  embeddingBaseUrl: '',
  embeddingModel: '',
  embeddingApiKeyEnv: 'DSH_HOLO_EMBEDDING_API_KEY',
  embeddingApiKeyFile: '',
  embeddingDimensions: 0,
  embeddingBaseline: 0.22,
  embeddingTimeoutMs: 15000,
  embeddingBatchSize: 16,
  queryEmbeddingTimeoutMs: 1200,
  debug: false,
};

/** Merge a loader-supplied (possibly partial) config over the defaults. */
export function normalizeConfig(raw: Partial<HoloConfig> | undefined): HoloConfig {
  const source = raw ?? {};
  const out: HoloConfig = { ...DEFAULT_CONFIG };
  for (const key of Object.keys(DEFAULT_CONFIG) as Array<keyof HoloConfig>) {
    const value = source[key];
    if (value !== undefined && value !== null) {
      // Schemastery may pass numeric strings through the settings UI; coerce.
      if (typeof DEFAULT_CONFIG[key] === 'number') {
        const num = Number(value);
        if (Number.isFinite(num)) (out as Record<string, unknown>)[key] = num;
      } else if (typeof DEFAULT_CONFIG[key] === 'boolean') {
        (out as Record<string, unknown>)[key] = Boolean(value);
      } else {
        (out as Record<string, unknown>)[key] = value;
      }
    }
  }
  return out;
}
