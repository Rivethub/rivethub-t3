import * as Schema from "effect/Schema";

export const StepUpActionSchema = Schema.Literals([
  "node.install",
  "harnesses.apply",
  "share.sendConfirm",
  "share.receiveImport",
  "share.serverRemove",
]);
export type StepUpAction = typeof StepUpActionSchema.Type;

export const NodeTlsInfoSchema = Schema.Struct({
  cert: Schema.NullOr(Schema.String),
  ca: Schema.NullOr(Schema.String),
  sha256: Schema.NullOr(Schema.String),
  notAfter: Schema.NullOr(Schema.String),
});
export type NodeTlsInfo = typeof NodeTlsInfoSchema.Type;

export const NodeSystemdInfoSchema = Schema.Struct({
  active: Schema.Boolean,
  enabled: Schema.Boolean,
  unitState: Schema.String,
});
export type NodeSystemdInfo = typeof NodeSystemdInfoSchema.Type;

export const NodeStatusSchema = Schema.Struct({
  installed: Schema.Boolean,
  running: Schema.Boolean,
  version: Schema.NullOr(Schema.String),
  cliVersion: Schema.NullOr(Schema.String),
  origin: Schema.NullOr(Schema.String),
  healthError: Schema.NullOr(Schema.String),
  systemd: Schema.NullOr(NodeSystemdInfoSchema),
  platform: Schema.Literals(["linux", "darwin", "wsl", "win32"]),
  supported: Schema.Boolean,
  tls: Schema.NullOr(NodeTlsInfoSchema),
  error: Schema.NullOr(Schema.String),
});
export type NodeStatus = typeof NodeStatusSchema.Type;

export const NodeActionResultSchema = Schema.Struct({
  ok: Schema.Boolean,
  status: NodeStatusSchema,
  output: Schema.optional(Schema.String),
});
export type NodeActionResult = typeof NodeActionResultSchema.Type;

export const NodeInstallInputSchema = Schema.Struct({
  confirmToken: Schema.String,
});

export const PrepareActionInputSchema = Schema.Struct({
  action: StepUpActionSchema,
  summary: Schema.String,
  params: Schema.Record(Schema.String, Schema.Unknown),
});
export type PrepareActionInput = typeof PrepareActionInputSchema.Type;

export const PrepareActionResultSchema = Schema.Struct({
  challengeId: Schema.String,
  action: StepUpActionSchema,
  summary: Schema.String,
  paramsHash: Schema.String,
  expiresAt: Schema.String,
});
export type PrepareActionResult = typeof PrepareActionResultSchema.Type;

export const ConfirmActionInputSchema = Schema.Struct({
  challengeId: Schema.String,
  approved: Schema.Boolean,
});
export type ConfirmActionInput = typeof ConfirmActionInputSchema.Type;

export const ConfirmActionResultSchema = Schema.Struct({
  confirmToken: Schema.String,
  expiresAt: Schema.String,
});
export type ConfirmActionResult = typeof ConfirmActionResultSchema.Type;

export const SessionSummarySchema = Schema.Struct({
  id: Schema.String,
  title: Schema.NullOr(Schema.String),
  harness: Schema.String,
  project: Schema.NullOr(Schema.String),
  cwd: Schema.NullOr(Schema.String),
  nativeSessionId: Schema.NullOr(Schema.String),
  importKey: Schema.NullOr(Schema.String),
  startedAt: Schema.NullOr(Schema.String),
  updatedAt: Schema.NullOr(Schema.String),
  messageCount: Schema.optional(Schema.Number),
  summary: Schema.optional(Schema.NullOr(Schema.String)),
  tags: Schema.optional(Schema.Array(Schema.String)),
  sourceLabel: Schema.optional(Schema.NullOr(Schema.String)),
});
export type SessionSummary = typeof SessionSummarySchema.Type;

export const TopicRefSchema = Schema.Struct({
  id: Schema.String,
  name: Schema.String,
  slug: Schema.optional(Schema.String),
  summary: Schema.optional(Schema.NullOr(Schema.String)),
  sessionCount: Schema.optional(Schema.Number),
  updatedAt: Schema.optional(Schema.NullOr(Schema.String)),
});
export type TopicRef = typeof TopicRefSchema.Type;

export const EntityRefSchema = Schema.Struct({
  id: Schema.String,
  name: Schema.String,
  type: Schema.String,
  summary: Schema.optional(Schema.NullOr(Schema.String)),
  mentionCount: Schema.optional(Schema.Number),
  updatedAt: Schema.optional(Schema.NullOr(Schema.String)),
});
export type EntityRef = typeof EntityRefSchema.Type;

export const TodayResponseSchema = Schema.Struct({
  generatedAt: Schema.String,
  summary: Schema.NullOr(Schema.String),
  pendingReviewCount: Schema.Number,
  recentSessions: Schema.Array(SessionSummarySchema),
  activeTopics: Schema.Array(TopicRefSchema),
  keyEntities: Schema.Array(EntityRefSchema),
  stats: Schema.optional(
    Schema.Struct({
      totalSessions: Schema.optional(Schema.Number),
      totalTopics: Schema.optional(Schema.Number),
      totalEntities: Schema.optional(Schema.Number),
    }),
  ),
});
export type TodayResponse = typeof TodayResponseSchema.Type;

export const ReviewItemSchema = Schema.Struct({
  id: Schema.String,
  kind: Schema.String,
  title: Schema.String,
  summary: Schema.NullOr(Schema.String),
  status: Schema.String,
  confidence: Schema.optional(Schema.NullOr(Schema.Number)),
  sessionId: Schema.optional(Schema.NullOr(Schema.String)),
  createdAt: Schema.NullOr(Schema.String),
  payload: Schema.optional(Schema.Record(Schema.String, Schema.Unknown)),
});
export type ReviewItem = typeof ReviewItemSchema.Type;

export const ReviewQueueResponseSchema = Schema.Struct({
  items: Schema.Array(ReviewItemSchema),
  pendingCount: Schema.Number,
});
export type ReviewQueueResponse = typeof ReviewQueueResponseSchema.Type;

export const ReviewResolveInputSchema = Schema.Struct({
  id: Schema.String,
  resolution: Schema.Literals(["approve", "dismiss", "edit", "merge"]),
  editedSummary: Schema.optional(Schema.String),
  note: Schema.optional(Schema.String),
});
export type ReviewResolveInput = typeof ReviewResolveInputSchema.Type;

export const SearchInputSchema = Schema.Struct({
  query: Schema.String,
  kind: Schema.optional(Schema.Literals(["all", "sessions", "topics", "entities", "messages"])),
  project: Schema.optional(Schema.String),
  harness: Schema.optional(Schema.String),
  limit: Schema.optional(Schema.Number),
});
export type SearchInput = typeof SearchInputSchema.Type;

export const SearchHitSchema = Schema.Struct({
  kind: Schema.String,
  id: Schema.String,
  title: Schema.String,
  snippet: Schema.NullOr(Schema.String),
  score: Schema.optional(Schema.NullOr(Schema.Number)),
  harness: Schema.optional(Schema.NullOr(Schema.String)),
  project: Schema.optional(Schema.NullOr(Schema.String)),
  cwd: Schema.optional(Schema.NullOr(Schema.String)),
  sessionId: Schema.optional(Schema.NullOr(Schema.String)),
  nativeSessionId: Schema.optional(Schema.NullOr(Schema.String)),
  updatedAt: Schema.optional(Schema.NullOr(Schema.String)),
});
export type SearchHit = typeof SearchHitSchema.Type;

export const SearchResponseSchema = Schema.Struct({
  query: Schema.String,
  total: Schema.Number,
  hits: Schema.Array(SearchHitSchema),
});
export type SearchResponse = typeof SearchResponseSchema.Type;

export const SessionsListInputSchema = Schema.Struct({
  query: Schema.optional(Schema.String),
  project: Schema.optional(Schema.String),
  harness: Schema.optional(Schema.String),
  tag: Schema.optional(Schema.String),
  limit: Schema.optional(Schema.Number),
  offset: Schema.optional(Schema.Number),
});
export type SessionsListInput = typeof SessionsListInputSchema.Type;

export const SessionsListResponseSchema = Schema.Struct({
  sessions: Schema.Array(SessionSummarySchema),
  total: Schema.Number,
  hasMore: Schema.Boolean,
});
export type SessionsListResponse = typeof SessionsListResponseSchema.Type;

export const SummaryNodeSchema = Schema.Struct({
  id: Schema.String,
  title: Schema.String,
  summary: Schema.NullOr(Schema.String),
  depth: Schema.Number,
  kind: Schema.optional(Schema.String),
  startMessageIndex: Schema.optional(Schema.NullOr(Schema.Number)),
  endMessageIndex: Schema.optional(Schema.NullOr(Schema.Number)),
});
export type SummaryNode = typeof SummaryNodeSchema.Type;

export const SessionDetailResponseSchema = Schema.Struct({
  session: SessionSummarySchema,
  summaryTree: Schema.Array(SummaryNodeSchema),
  tags: Schema.Array(Schema.String),
  linkedTopics: Schema.Array(TopicRefSchema),
  linkedEntities: Schema.Array(EntityRefSchema),
  rawMetadata: Schema.optional(Schema.Record(Schema.String, Schema.Unknown)),
});
export type SessionDetailResponse = typeof SessionDetailResponseSchema.Type;

export const TranscriptToolCallRefSchema = Schema.Struct({
  id: Schema.String,
  name: Schema.String,
  status: Schema.optional(Schema.NullOr(Schema.String)),
  preview: Schema.optional(Schema.NullOr(Schema.String)),
  hasOutput: Schema.Boolean,
});
export type TranscriptToolCallRef = typeof TranscriptToolCallRefSchema.Type;

export const TranscriptMessageSchema = Schema.Struct({
  id: Schema.String,
  role: Schema.String,
  text: Schema.String,
  createdAt: Schema.NullOr(Schema.String),
  toolCalls: Schema.optional(Schema.Array(TranscriptToolCallRefSchema)),
});
export type TranscriptMessage = typeof TranscriptMessageSchema.Type;

export const SessionTranscriptInputSchema = Schema.Struct({
  sessionId: Schema.String,
  limit: Schema.optional(Schema.Number),
  offset: Schema.optional(Schema.Number),
});
export type SessionTranscriptInput = typeof SessionTranscriptInputSchema.Type;

export const SessionTranscriptResponseSchema = Schema.Struct({
  sessionId: Schema.String,
  messages: Schema.Array(TranscriptMessageSchema),
  total: Schema.Number,
  hasMore: Schema.Boolean,
});
export type SessionTranscriptResponse = typeof SessionTranscriptResponseSchema.Type;

export const ToolOutputInputSchema = Schema.Struct({
  sessionId: Schema.String,
  toolCallId: Schema.String,
  messageId: Schema.optional(Schema.String),
});
export type ToolOutputInput = typeof ToolOutputInputSchema.Type;

export const ToolOutputResponseSchema = Schema.Struct({
  toolCallId: Schema.String,
  name: Schema.NullOr(Schema.String),
  output: Schema.String,
  truncated: Schema.Boolean,
  status: Schema.NullOr(Schema.String),
});
export type ToolOutputResponse = typeof ToolOutputResponseSchema.Type;

export const TopicsListInputSchema = Schema.Struct({
  query: Schema.optional(Schema.String),
  limit: Schema.optional(Schema.Number),
});

export const TopicsListResponseSchema = Schema.Struct({
  topics: Schema.Array(TopicRefSchema),
});

export const TopicDetailResponseSchema = Schema.Struct({
  topic: TopicRefSchema,
  description: Schema.NullOr(Schema.String),
  relatedSessions: Schema.Array(SessionSummarySchema),
  relatedEntities: Schema.Array(EntityRefSchema),
});
export type TopicDetailResponse = typeof TopicDetailResponseSchema.Type;

export const EntitiesListInputSchema = Schema.Struct({
  query: Schema.optional(Schema.String),
  type: Schema.optional(Schema.String),
  limit: Schema.optional(Schema.Number),
});

export const EntitiesListResponseSchema = Schema.Struct({
  entities: Schema.Array(EntityRefSchema),
});

export const EntityDetailResponseSchema = Schema.Struct({
  entity: EntityRefSchema,
  description: Schema.NullOr(Schema.String),
  relatedSessions: Schema.Array(SessionSummarySchema),
  relatedTopics: Schema.Array(TopicRefSchema),
});
export type EntityDetailResponse = typeof EntityDetailResponseSchema.Type;

export const TagsListInputSchema = Schema.Struct({
  targetType: Schema.optional(Schema.String),
  targetId: Schema.optional(Schema.String),
});

export const TagEntrySchema = Schema.Struct({
  name: Schema.String,
  count: Schema.optional(Schema.Number),
});

export const TagsListResponseSchema = Schema.Struct({
  tags: Schema.Array(TagEntrySchema),
});

export const TagsMutateInputSchema = Schema.Struct({
  op: Schema.Literals(["add", "remove"]),
  targetType: Schema.Literals(["session", "topic", "entity"]),
  targetId: Schema.String,
  tag: Schema.String,
});
export type TagsMutateInput = typeof TagsMutateInputSchema.Type;

export const TagsMutateResponseSchema = Schema.Struct({
  ok: Schema.Boolean,
  tags: Schema.Array(Schema.String),
});

export const SessionExportInputSchema = Schema.Struct({
  sessionId: Schema.String,
  format: Schema.optional(Schema.Literals(["markdown", "json"])),
});

export const SessionExportResponseSchema = Schema.Struct({
  sessionId: Schema.String,
  format: Schema.Literals(["markdown", "json"]),
  filename: Schema.String,
  content: Schema.String,
});
export type SessionExportResponse = typeof SessionExportResponseSchema.Type;

export const HarnessInfoSchema = Schema.Struct({
  id: Schema.String,
  name: Schema.String,
  detected: Schema.Boolean,
  configured: Schema.Boolean,
  version: Schema.NullOr(Schema.String),
  configPath: Schema.NullOr(Schema.String),
  statusMessage: Schema.NullOr(Schema.String),
});
export type HarnessInfo = typeof HarnessInfoSchema.Type;

export const HarnessDiffEntrySchema = Schema.Struct({
  path: Schema.String,
  action: Schema.Literals(["create", "update", "unchanged", "remove"]),
  diff: Schema.String,
});

export const HarnessPreviewResponseSchema = Schema.Struct({
  harnessId: Schema.String,
  summary: Schema.String,
  changes: Schema.Array(HarnessDiffEntrySchema),
});
export type HarnessPreviewResponse = typeof HarnessPreviewResponseSchema.Type;

export const HarnessApplyInputSchema = Schema.Struct({
  harnessId: Schema.String,
  confirmToken: Schema.String,
});

export const HarnessApplyResponseSchema = Schema.Struct({
  harnessId: Schema.String,
  applied: Schema.Boolean,
  message: Schema.String,
});

export const UpkeepStatusResponseSchema = Schema.Struct({
  running: Schema.Boolean,
  lastRunAt: Schema.NullOr(Schema.String),
  pendingJobs: Schema.Number,
  summary: Schema.NullOr(Schema.String),
});
export type UpkeepStatusResponse = typeof UpkeepStatusResponseSchema.Type;

export const UpkeepRunInputSchema = Schema.Struct({
  scope: Schema.optional(Schema.String),
});

export const UpkeepRunResponseSchema = Schema.Struct({
  started: Schema.Boolean,
  jobId: Schema.NullOr(Schema.String),
  message: Schema.String,
});

export const ShareServerKindSchema = Schema.Literals(["cloud", "enterprise", "team"]);
export type ShareServerKind = typeof ShareServerKindSchema.Type;

export const ShareServerEntrySchema = Schema.Struct({
  id: Schema.String,
  url: Schema.String,
  label: Schema.String,
  kind: ShareServerKindSchema,
  signedIn: Schema.Boolean,
  username: Schema.NullOr(Schema.String),
  tlsPinned: Schema.Boolean,
  isDefault: Schema.Boolean,
});
export type ShareServerEntry = typeof ShareServerEntrySchema.Type;

export const ShareKeyInfoSchema = Schema.Struct({
  id: Schema.String,
  fingerprint: Schema.String,
  algorithm: Schema.String,
  label: Schema.NullOr(Schema.String),
  createdAt: Schema.NullOr(Schema.String),
  active: Schema.Boolean,
});
export type ShareKeyInfo = typeof ShareKeyInfoSchema.Type;

export const ShareStatusResponseSchema = Schema.Struct({
  signedIn: Schema.Boolean,
  identity: Schema.NullOr(
    Schema.Struct({
      handle: Schema.String,
      displayName: Schema.NullOr(Schema.String),
      serverUrl: Schema.NullOr(Schema.String),
    }),
  ),
  servers: Schema.Array(ShareServerEntrySchema),
  activeKeys: Schema.Number,
  spacesCount: Schema.Number,
});
export type ShareStatusResponse = typeof ShareStatusResponseSchema.Type;

export const ShareSpaceSummarySchema = Schema.Struct({
  id: Schema.String,
  name: Schema.String,
  description: Schema.NullOr(Schema.String),
  serverId: Schema.NullOr(Schema.String),
  role: Schema.String,
  memberCount: Schema.Number,
  itemCount: Schema.Number,
  updatedAt: Schema.NullOr(Schema.String),
});
export type ShareSpaceSummary = typeof ShareSpaceSummarySchema.Type;

export const ShareSpaceMemberSchema = Schema.Struct({
  handle: Schema.String,
  role: Schema.String,
  keyFingerprint: Schema.NullOr(Schema.String),
});

export const ShareSpaceItemSchema = Schema.Struct({
  id: Schema.String,
  title: Schema.String,
  kind: Schema.String,
  author: Schema.NullOr(Schema.String),
  sessionId: Schema.NullOr(Schema.String),
  sharedAt: Schema.NullOr(Schema.String),
  summary: Schema.NullOr(Schema.String),
});

export const ShareSpaceDetailResponseSchema = Schema.Struct({
  space: ShareSpaceSummarySchema,
  members: Schema.Array(ShareSpaceMemberSchema),
  items: Schema.Array(ShareSpaceItemSchema),
});
export type ShareSpaceDetailResponse = typeof ShareSpaceDetailResponseSchema.Type;

export const ShareServerAddInputSchema = Schema.Struct({
  url: Schema.String,
  label: Schema.optional(Schema.String),
  kind: Schema.optional(ShareServerKindSchema),
});
export type ShareServerAddInput = typeof ShareServerAddInputSchema.Type;

export const ShareServerRemoveInputSchema = Schema.Struct({
  serverId: Schema.String,
  confirmToken: Schema.String,
});

export const ShareSendPlanInputSchema = Schema.Struct({
  serverId: Schema.optional(Schema.String),
  spaceId: Schema.optional(Schema.String),
  recipient: Schema.optional(Schema.String),
  sessionIds: Schema.Array(Schema.String),
  includeArtifacts: Schema.optional(Schema.Boolean),
});
export type ShareSendPlanInput = typeof ShareSendPlanInputSchema.Type;

export const ShareSendPlanResponseSchema = Schema.Struct({
  planId: Schema.String,
  mode: Schema.Literals(["space", "direct"]),
  sessionCount: Schema.Number,
  estimatedBytes: Schema.Number,
  recipients: Schema.Array(Schema.String),
  warnings: Schema.Array(Schema.String),
});
export type ShareSendPlanResponse = typeof ShareSendPlanResponseSchema.Type;

export const PrivacyFindingSchema = Schema.Struct({
  id: Schema.String,
  sessionId: Schema.String,
  category: Schema.String,
  severity: Schema.Literals(["high", "medium", "low"]),
  preview: Schema.String,
  defaultAction: Schema.Literals(["redact", "keep"]),
});
export type PrivacyFinding = typeof PrivacyFindingSchema.Type;

export const ShareSendScanInputSchema = Schema.Struct({
  planId: Schema.String,
  sessionIds: Schema.Array(Schema.String),
  extraRedactions: Schema.optional(Schema.Array(Schema.String)),
});
export type ShareSendScanInput = typeof ShareSendScanInputSchema.Type;

export const ShareSendScanResponseSchema = Schema.Struct({
  scanId: Schema.String,
  findings: Schema.Array(PrivacyFindingSchema),
  clean: Schema.Boolean,
});
export type ShareSendScanResponse = typeof ShareSendScanResponseSchema.Type;

export const SessionKeptFlagsSchema = Schema.Struct({
  session_id: Schema.String,
  kept: Schema.Array(Schema.String),
});
export type SessionKeptFlags = typeof SessionKeptFlagsSchema.Type;

export const ShareSendConfirmInputSchema = Schema.Struct({
  planId: Schema.String,
  scanId: Schema.optional(Schema.String),
  serverId: Schema.optional(Schema.String),
  spaceId: Schema.optional(Schema.String),
  recipient: Schema.optional(Schema.String),
  sessions: Schema.Array(Schema.String),
  kept_flags: Schema.Array(SessionKeptFlagsSchema),
  label: Schema.optional(Schema.String),
  expiresInHours: Schema.optional(Schema.Number),
  confirmToken: Schema.String,
});
export type ShareSendConfirmInput = typeof ShareSendConfirmInputSchema.Type;

export const ShareSendConfirmResponseSchema = Schema.Struct({
  shareId: Schema.String,
  shareCode: Schema.String,
  shareUrl: Schema.NullOr(Schema.String),
  expiresAt: Schema.NullOr(Schema.String),
  recipientSummary: Schema.String,
});
export type ShareSendConfirmResponse = typeof ShareSendConfirmResponseSchema.Type;

export const ShareReceiveInspectInputSchema = Schema.Struct({
  serverId: Schema.optional(Schema.String),
  shareCodeOrUrl: Schema.String,
});
export type ShareReceiveInspectInput = typeof ShareReceiveInspectInputSchema.Type;

export const ShareReceiveManifestSchema = Schema.Struct({
  sender: Schema.NullOr(Schema.String),
  senderFingerprint: Schema.NullOr(Schema.String),
  label: Schema.NullOr(Schema.String),
  serverUrl: Schema.String,
  createdAt: Schema.NullOr(Schema.String),
  expiresAt: Schema.NullOr(Schema.String),
  sessionCount: Schema.Number,
  sessions: Schema.Array(SessionSummarySchema),
  verified: Schema.Boolean,
});
export type ShareReceiveManifest = typeof ShareReceiveManifestSchema.Type;

export const ShareReceiveInspectResponseSchema = Schema.Struct({
  inspectId: Schema.String,
  serverUrl: Schema.String,
  manifest: ShareReceiveManifestSchema,
});
export type ShareReceiveInspectResponse = typeof ShareReceiveInspectResponseSchema.Type;

export const ShareReceiveImportInputSchema = Schema.Struct({
  inspectId: Schema.String,
  serverId: Schema.optional(Schema.String),
  shareCodeOrUrl: Schema.String,
  targetSpaceId: Schema.optional(Schema.String),
  confirmToken: Schema.String,
});
export type ShareReceiveImportInput = typeof ShareReceiveImportInputSchema.Type;

export const ShareReceiveImportResponseSchema = Schema.Struct({
  importedCount: Schema.Number,
  importedSessionIds: Schema.Array(Schema.String),
  label: Schema.NullOr(Schema.String),
});
export type ShareReceiveImportResponse = typeof ShareReceiveImportResponseSchema.Type;

export const ResolveSessionInputSchema = Schema.Struct({
  rhSessionId: Schema.String,
  harness: Schema.String,
  nativeSessionId: Schema.optional(Schema.NullOr(Schema.String)),
  cwd: Schema.optional(Schema.NullOr(Schema.String)),
  title: Schema.optional(Schema.NullOr(Schema.String)),
  projectId: Schema.optional(Schema.NullOr(Schema.String)),
});
export type ResolveSessionInput = typeof ResolveSessionInputSchema.Type;

export const ResolveSessionResultSchema = Schema.Struct({
  mode: Schema.Literals(["open-thread", "imported-thread", "open-draft"]),
  threadId: Schema.NullOr(Schema.String),
  projectId: Schema.NullOr(Schema.String),
  cwd: Schema.NullOr(Schema.String),
  handoffPrompt: Schema.NullOr(Schema.String),
  reason: Schema.String,
});
export type ResolveSessionResult = typeof ResolveSessionResultSchema.Type;

/** One HTTP exchange with the local node. The server adds the session cookie and CSRF token. */
export const RhRequestInputSchema = Schema.Struct({
  method: Schema.Literals(["GET", "POST", "PUT", "PATCH", "DELETE"]),
  /** Path and query, for example `/api/sessions?limit=20`. */
  path: Schema.String,
  /** JSON text. */
  body: Schema.optional(Schema.String),
});
export type RhRequestInput = typeof RhRequestInputSchema.Type;

export const RhRequestResponseSchema = Schema.Struct({
  status: Schema.Number,
  headers: Schema.Record(Schema.String, Schema.String),
  body: Schema.String,
});
export type RhRequestResponse = typeof RhRequestResponseSchema.Type;

export const RhReloginResponseSchema = Schema.Struct({ ok: Schema.Literal(true) });
export type RhReloginResponse = typeof RhReloginResponseSchema.Type;

export const RH_RPC_METHODS = {
  nodeStatus: "node.status",
  nodeStart: "node.start",
  nodeInstall: "node.install",
  nodeRecheck: "node.recheck",
  memoryToday: "memory.today",
  memoryReview: "memory.review",
  memoryReviewResolve: "memory.reviewResolve",
  memorySearch: "memory.search",
  memorySessions: "memory.sessions",
  memorySessionDetail: "memory.sessionDetail",
  memorySessionTranscript: "memory.sessionTranscript",
  memoryToolOutput: "memory.toolOutput",
  memoryTopics: "memory.topics",
  memoryTopicDetail: "memory.topicDetail",
  memoryEntities: "memory.entities",
  memoryEntityDetail: "memory.entityDetail",
  memoryTags: "memory.tags",
  memoryTagsMutate: "memory.tagsMutate",
  memorySessionExport: "memory.sessionExport",
  harnessesList: "harnesses.list",
  harnessesPreview: "harnesses.preview",
  harnessesApply: "harnesses.apply",
  upkeepStatus: "upkeep.status",
  upkeepRun: "upkeep.run",
  shareStatus: "share.status",
  shareSpaces: "share.spaces",
  shareSpaceDetail: "share.spaceDetail",
  shareKeys: "share.keys",
  shareServers: "share.servers",
  shareServerAdd: "share.serverAdd",
  shareServerRemove: "share.serverRemove",
  shareSendPlan: "share.sendPlan",
  shareSendScan: "share.sendScan",
  shareSendConfirm: "share.sendConfirm",
  shareReceiveInspect: "share.receiveInspect",
  shareReceiveImport: "share.receiveImport",
  prepareAction: "t3.prepareAction",
  confirmAction: "t3.confirmAction",
  resolveSession: "t3.resolveSession",
  rhRequest: "rh.request",
  rhRelogin: "rh.relogin",
} as const;
