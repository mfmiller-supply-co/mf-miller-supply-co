import { z } from "zod";

export const SCHEMA_VERSION = "1.0.0" as const;

export const LifecycleStatusSchema = z.enum([
    "active-development",
    "private-beta",
    "personal-infrastructure",
    "open-specification",
    "published",
    "archived",
]);
export type LifecycleStatus = z.infer<typeof LifecycleStatusSchema>;

export const ContentStatusSchema = z.enum(["draft", "published"]);
export type ContentStatus = z.infer<typeof ContentStatusSchema>;

export const ProductCategorySchema = z.enum([
    "family-workspace",
    "sports-analytics",
    "connected-home",
    "developer-tools",
]);
export type ProductCategory = z.infer<typeof ProductCategorySchema>;

export const ExternalLinkSchema = z.object({
    label: z.string().min(1),
    url: z.string().url(),
    kind: z.enum(["website", "documentation", "repository", "specification", "profile", "contact"]),
});
export type ExternalLink = z.infer<typeof ExternalLinkSchema>;

export const CompanyInfoSchema = z.object({
    schemaVersion: z.string().default(SCHEMA_VERSION),
    name: z.string().min(1),
    legalDisplayName: z.string().min(1),
    tagline: z.string().min(1),
    positioning: z.string().min(1),
    secondaryPositioning: z.string().min(1),
    location: z.object({
        region: z.string().min(1),
        state: z.string().min(1),
        country: z.string().min(1),
        display: z.string().min(1),
    }),
    founder: z.object({
        name: z.string().min(1),
        handle: z.string().min(1),
        role: z.string().min(1),
        summary: z.string().min(1),
        personalSite: z.string().url(),
        githubUrl: z.string().url(),
    }),
    siteUrl: z.string().url(),
    contactEmail: z.string().email(),
    establishedYear: z.number().int().min(2020).max(2100),
    links: z.array(ExternalLinkSchema),
    lastVerifiedAt: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
});
export type CompanyInfo = z.infer<typeof CompanyInfoSchema>;

export const ProductFeatureSchema = z.object({
    title: z.string().min(1),
    summary: z.string().min(1),
});

export const ProductAssetSlotSchema = z.object({
    id: z.string().min(1),
    caption: z.string().min(1),
    kind: z.enum(["architecture-diagram", "verified-screenshot", "interactive-preview"]),
    status: z.enum(["implemented-diagram", "awaiting-verified-asset"]),
    path: z.string().optional(),
    alt: z.string().min(1).optional(),
    width: z.number().int().positive().optional(),
    height: z.number().int().positive().optional(),
    group: z.string().min(1).optional(),
});

export const ProductFrontmatterSchema = z.object({
    id: z.string().regex(/^[a-z0-9-]+$/),
    slug: z.string().regex(/^[a-z0-9-]+$/),
    name: z.string().min(1),
    tagline: z.string().min(1),
    description: z.string().min(1),
    category: ProductCategorySchema,
    lifecycleStatus: LifecycleStatusSchema,
    lifecycleNote: z.string().min(1),
    status: ContentStatusSchema.default("published"),
    featuredOrder: z.number().int().min(1),
    accentTheme: z.enum(["homeberry", "dispersion", "sentinel"]),
    platforms: z.array(z.string().min(1)).min(1),
    audience: z.string().min(1),
    problemStatement: z.string().min(1),
    engineeringSummary: z.string().min(1),
    website: z.string().url().optional(),
    documentationUrl: z.string().url().optional(),
    publicRepositories: z.array(ExternalLinkSchema).default([]),
    features: z.array(ProductFeatureSchema).min(1),
    assetSlots: z.array(ProductAssetSlotSchema).default([]),
    relatedArticles: z.array(z.string()).default([]),
    relatedExperiments: z.array(z.string()).default([]),
    relatedOpenWorks: z.array(z.string()).default([]),
    licensing: z.string().min(1),
    lastVerifiedAt: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
});
export type ProductFrontmatter = z.infer<typeof ProductFrontmatterSchema>;

export const OpenWorkKindSchema = z.enum([
    "library",
    "specification",
    "protocol",
    "dataset",
    "tool",
    "hardware",
    "research",
]);
export type OpenWorkKind = z.infer<typeof OpenWorkKindSchema>;

export const OpenWorkVisualSchema = z.object({
    src: z.string().min(1),
    alt: z.string().min(1),
    caption: z.string().min(1),
    width: z.number().int().positive(),
    height: z.number().int().positive(),
});
export type OpenWorkVisual = z.infer<typeof OpenWorkVisualSchema>;

export const OpenWorkFrontmatterSchema = z.object({
    id: z.string().regex(/^[a-z0-9-]+$/),
    slug: z.string().regex(/^[a-z0-9-]+$/),
    name: z.string().min(1),
    summary: z.string().min(1),
    kind: OpenWorkKindSchema,
    status: ContentStatusSchema.default("published"),
    lifecycleStatus: LifecycleStatusSchema,
    license: z.string().min(1),
    languages: z.array(z.string().min(1)).min(1),
    repositoryUrl: z.string().url(),
    documentationUrl: z.string().url().optional(),
    parentProduct: z.string().optional(),
    relatedExperiments: z.array(z.string()).default([]),
    relatedArticles: z.array(z.string()).default([]),
    highlights: z.array(z.string().min(1)).min(1),
    visuals: z.array(OpenWorkVisualSchema).default([]),
    lastVerifiedAt: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
});
export type OpenWorkFrontmatter = z.infer<typeof OpenWorkFrontmatterSchema>;

export const ExperimentFrontmatterSchema = z.object({
    id: z.string().regex(/^[a-z0-9-]+$/),
    slug: z.string().regex(/^[a-z0-9-]+$/),
    title: z.string().min(1),
    subtitle: z.string().min(1),
    summary: z.string().min(1),
    status: ContentStatusSchema.default("published"),
    runtime: z.enum(["rust-wasm", "typescript"]),
    demoKey: z.enum(["shot-dispersion-explorer", "local-first-sync"]),
    featured: z.boolean().default(false),
    relatedProduct: z.string().optional(),
    relatedOpenWorks: z.array(z.string()).default([]),
    relatedArticles: z.array(z.string()).default([]),
    modelDisclaimer: z.string().min(1),
    sourceCrates: z.array(z.string().min(1)).default([]),
    publishedAt: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
    lastVerifiedAt: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
});
export type ExperimentFrontmatter = z.infer<typeof ExperimentFrontmatterSchema>;

export const ArticleCategorySchema = z.enum([
    "software",
    "engineering",
    "intelligence",
    "independence",
    "philosophy",
    "economics",
]);
export type ArticleCategory = z.infer<typeof ArticleCategorySchema>;

export const ArticleFrontmatterSchema = z.object({
    id: z.string().regex(/^[a-z0-9-]+$/),
    slug: z.string().regex(/^[a-z0-9-]+$/),
    title: z.string().min(1),
    subtitle: z.string().min(1),
    summary: z.string().min(1),
    status: ContentStatusSchema.default("draft"),
    category: ArticleCategorySchema,
    tags: z.array(z.string().min(1)).min(1),
    author: z.string().min(1),
    publishedAt: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
    updatedAt: z
        .string()
        .regex(/^\d{4}-\d{2}-\d{2}$/)
        .optional(),
    revisionNote: z.string().min(1).optional(),
    relatedProducts: z.array(z.string()).default([]),
    relatedOpenWorks: z.array(z.string()).default([]),
    relatedExperiments: z.array(z.string()).default([]),
    featured: z.boolean().default(false),
});
export type ArticleFrontmatter = z.infer<typeof ArticleFrontmatterSchema>;

export const ReleaseFrontmatterSchema = z.object({
    id: z.string().regex(/^[a-z0-9-]+$/),
    slug: z.string().regex(/^[a-z0-9-]+$/),
    title: z.string().min(1),
    summary: z.string().min(1),
    status: ContentStatusSchema.default("published"),
    version: z.string().min(1),
    date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
    scope: z.enum(["studio", "product", "open-work", "lab"]),
    productSlug: z.string().optional(),
    openWorkSlug: z.string().optional(),
    experimentSlug: z.string().optional(),
    highlights: z.array(z.string().min(1)).min(1),
    externalUrl: z.string().url().optional(),
});
export type ReleaseFrontmatter = z.infer<typeof ReleaseFrontmatterSchema>;

export interface TocHeading {
    id: string;
    text: string;
    depth: 2 | 3;
}

export interface RenderedDocument<TFrontmatter> {
    frontmatter: TFrontmatter;
    rawBody: string;
    html: string;
    headings: TocHeading[];
    readingTimeMinutes: number;
    wordCount: number;
    sourcePath: string;
}

export const SearchDocumentKindSchema = z.enum([
    "product",
    "open-work",
    "experiment",
    "article",
    "release",
    "page",
]);
export type SearchDocumentKind = z.infer<typeof SearchDocumentKindSchema>;

export const SearchDocumentSchema = z.object({
    id: z.string(),
    kind: SearchDocumentKindSchema,
    title: z.string(),
    subtitle: z.string(),
    summary: z.string(),
    href: z.string(),
    keywords: z.array(z.string()),
    category: z.string().optional(),
    date: z.string().optional(),
});
export type SearchDocument = z.infer<typeof SearchDocumentSchema>;

export const SearchIndexSchema = z.object({
    schemaVersion: z.string(),
    generatedAt: z.string(),
    documents: z.array(SearchDocumentSchema),
});
export type SearchIndex = z.infer<typeof SearchIndexSchema>;

export const ShotDispersionInputSchema = z.object({
    expectedCarryYards: z.number().min(60).max(300),
    targetDistanceYards: z.number().min(60).max(300),
    longitudinalSdYards: z.number().min(2).max(25),
    lateralSdYards: z.number().min(2).max(28),
    correlation: z.number().min(-0.85).max(0.85),
    aimLateralYards: z.number().min(-24).max(24),
    aimAngleDeg: z.number().min(-12).max(12),
    greenWidthYards: z.number().min(14).max(42),
    greenDepthYards: z.number().min(14).max(42),
    preset: z.enum(["water_right_bunker_left", "peninsula_green", "forced_carry", "open_green"]),
    sampleCount: z.number().int().min(50).max(1200),
    seed: z.number().int().min(1).max(2_147_483_647),
});
export type ShotDispersionInput = z.infer<typeof ShotDispersionInputSchema>;

export interface Point2D {
    x: number;
    y: number;
}

export interface Polygon2D {
    vertices: Point2D[];
}

export interface ConfidenceEllipse {
    probability: number;
    label: string;
    centerX: number;
    centerY: number;
    semiMajor: number;
    semiMinor: number;
    rotationDeg: number;
    areaSqYards: number;
}

export type ZoneKind = "green" | "bunker" | "water" | "out_of_bounds" | "rough";

export interface ZoneGeometry {
    id: string;
    label: string;
    kind: ZoneKind;
    polygon: Polygon2D;
}

export interface OutcomeProbabilities {
    green: number;
    bunker: number;
    water: number;
    outOfBounds: number;
    rough: number;
    penaltyTotal: number;
}

export interface SimulatedShot {
    id: number;
    x: number;
    y: number;
    distanceToPinYards: number;
    zone: ZoneKind;
}

export interface AimSweepPoint {
    aimLateralYards: number;
    greenProbability: number;
    penaltyProbability: number;
    expectedStrokes: number;
}

export interface DensityGrid {
    minX: number;
    maxX: number;
    minY: number;
    maxY: number;
    size: number;
    maxDensity: number;
    values: number[];
}

export interface ShotDispersionOutput {
    meanPoint: Point2D;
    rmsRadiusYards: number;
    ellipses: ConfidenceEllipse[];
    zones: ZoneGeometry[];
    probabilities: OutcomeProbabilities;
    expectedStrokes: number;
    optimalAimLateralYards: number;
    optimalExpectedStrokes: number;
    strokesSavedByOptimalAim: number;
    aimSweep: AimSweepPoint[];
    samples: SimulatedShot[];
    densityGrid: DensityGrid;
    modelDisclaimer: string;
}

export interface ClubOption {
    id: string;
    name: string;
    carryYards: number;
    longitudinalSdYards: number;
    lateralSdYards: number;
}

export interface ClubComparisonRow {
    id: string;
    name: string;
    carryYards: number;
    carryDeltaYards: number;
    greenProbability: number;
    penaltyProbability: number;
    expectedStrokes: number;
    optimalAimLateralYards: number;
}

export type SyncReplicaId = "mac" | "iphone";

export const SyncPresetSchema = z.enum([
    "fresh_baseline",
    "clean_offline_merge",
    "orthogonal_field_merge",
    "concurrent_same_block_conflict",
]);
export type SyncPreset = z.infer<typeof SyncPresetSchema>;

export interface SyncDocumentBlock {
    id: string;
    text: string;
    checked: boolean;
    createdLamport: number;
    textLamport: number;
    textBy: SyncReplicaId;
    textRevision: number;
    checkedLamport: number;
    checkedBy: SyncReplicaId;
    conflictOf: string | null;
    dismissed: boolean;
}

export type SyncOperationKind =
    | { type: "update_text"; blockId: string; text: string; baseRevision: number }
    | { type: "toggle_checked"; blockId: string; checked: boolean }
    | { type: "add_block"; blockId: string; text: string }
    | {
          type: "adopt_conflict";
          conflictBlockId: string;
          parentBlockId: string;
          text: string;
          baseRevision: number;
      }
    | { type: "dismiss_conflict"; conflictBlockId: string };

export interface SyncOperation {
    opId: string;
    replica: SyncReplicaId;
    lamport: number;
    kind: SyncOperationKind;
}

export interface SyncDeviceReplica {
    id: SyncReplicaId;
    label: string;
    online: boolean;
    lamportClock: number;
    blocks: SyncDocumentBlock[];
    outbox: SyncOperation[];
    appliedOpIds: string[];
    stateFingerprint: string;
}

export type SyncLogSeverity = "info" | "auto_merge" | "conflict_preserved" | "warning";

export interface SyncLogEntry {
    seq: number;
    lamport: number;
    actor: string;
    severity: SyncLogSeverity;
    summary: string;
    detail: string;
}

export interface SyncMetrics {
    converged: boolean;
    pendingOpsTotal: number;
    activeConflicts: number;
    autoMerges: number;
    conflictCopiesCreated: number;
    reconciliations: number;
}

export interface LocalSyncState {
    preset: SyncPreset;
    devices: SyncDeviceReplica[];
    mergeLog: SyncLogEntry[];
    metrics: SyncMetrics;
    modelDisclaimer: string;
}

export type LocalSyncAction =
    | { type: "load_preset"; preset: SyncPreset }
    | { type: "set_online"; replica: SyncReplicaId; online: boolean }
    | { type: "toggle_link"; online: boolean }
    | { type: "edit_block"; replica: SyncReplicaId; blockId: string; text: string }
    | { type: "toggle_checked"; replica: SyncReplicaId; blockId: string }
    | { type: "add_block"; replica: SyncReplicaId; text: string }
    | { type: "reconcile" }
    | { type: "adopt_conflict"; replica: SyncReplicaId; conflictBlockId: string }
    | { type: "dismiss_conflict"; replica: SyncReplicaId; conflictBlockId: string };

export const CommandCategorySchema = z.enum(["navigation", "content", "appearance", "lab", "system"]);
export type CommandCategory = z.infer<typeof CommandCategorySchema>;

export const CommandSideEffectSchema = z.enum(["read", "navigate", "preference", "clipboard", "export"]);
export type CommandSideEffect = z.infer<typeof CommandSideEffectSchema>;

export const CommandCapabilitySchema = z.object({
    id: z.string(),
    label: z.string(),
    description: z.string(),
    category: CommandCategorySchema,
    keywords: z.array(z.string()),
    defaultShortcut: z.string().optional(),
    shortcutScope: z.enum(["global", "navigation", "article", "lab"]).optional(),
    sideEffect: CommandSideEffectSchema,
    requiresConfirmation: z.boolean(),
    discoverable: z.boolean(),
    hasInputSchema: z.boolean(),
});
export type CommandCapability = z.infer<typeof CommandCapabilitySchema>;

export const CapabilityManifestSchema = z.object({
    schemaVersion: z.string(),
    generatedAt: z.string(),
    studio: z.string(),
    siteUrl: z.string().url(),
    commands: z.array(CommandCapabilitySchema),
});
export type CapabilityManifest = z.infer<typeof CapabilityManifestSchema>;

export const ContactTopicSchema = z.enum(["general", "homeberry", "dispersion", "open-works", "press"]);
export type ContactTopic = z.infer<typeof ContactTopicSchema>;

export const ContactSubmissionSchema = z.object({
    name: z
        .string()
        .trim()
        .min(2, "Please enter your name (at least 2 characters).")
        .max(120, "Name must be 120 characters or fewer."),
    email: z
        .string()
        .trim()
        .email("Please enter a valid email address.")
        .max(200, "Email address is too long."),
    topic: ContactTopicSchema,
    message: z
        .string()
        .trim()
        .min(10, "Please include a short note (at least 10 characters).")
        .max(4000, "Message must be 4,000 characters or fewer."),
    website: z.string().max(200).optional().default(""),
    turnstileToken: z.string().max(2048).optional(),
    elapsedMs: z.number().int().min(0).max(86_400_000).optional(),
});
export type ContactSubmission = z.infer<typeof ContactSubmissionSchema>;

export interface ContactApiResponse {
    ok: boolean;
    id?: string;
    receivedAt?: string;
    message: string;
    fieldErrors?: Partial<Record<"name" | "email" | "topic" | "message", string>>;
}

export const ArticleReactionKeySchema = z.enum(["helpful", "insightful", "craft", "fire"]);
export type ArticleReactionKey = z.infer<typeof ArticleReactionKeySchema>;

export const ARTICLE_REACTIONS: ReadonlyArray<{
    key: ArticleReactionKey;
    emoji: string;
    label: string;
}> = [
    { key: "helpful", emoji: "👍", label: "Helpful" },
    { key: "insightful", emoji: "💡", label: "Insightful" },
    { key: "craft", emoji: "🛠️", label: "Craft" },
    { key: "fire", emoji: "🔥", label: "Great read" },
] as const;

export type ArticleReactionCounts = Record<ArticleReactionKey, number>;

export const ArticleReactionMutationSchema = z.object({
    slug: z
        .string()
        .trim()
        .min(1)
        .max(120)
        .regex(/^[a-z0-9-]+$/),
    reaction: ArticleReactionKeySchema,
    action: z.enum(["add", "remove"]),
});
export type ArticleReactionMutation = z.infer<typeof ArticleReactionMutationSchema>;

export interface ArticleReactionsApiResponse {
    ok: boolean;
    slug: string;
    counts: ArticleReactionCounts;
    viewerReactions: ArticleReactionKey[];
    storageConfigured?: boolean;
    message?: string;
}

export interface ArticleReactionsBatchApiResponse {
    ok: boolean;
    bySlug: Record<string, ArticleReactionCounts>;
    storageConfigured?: boolean;
    message?: string;
}
