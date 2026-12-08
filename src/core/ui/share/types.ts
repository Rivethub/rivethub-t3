import type {
  ConfirmActionInput,
  ConfirmActionResult,
  PrepareActionInput,
  PrepareActionResult,
  SessionSummary,
  ShareReceiveImportInput,
  ShareReceiveImportResponse,
  ShareReceiveInspectInput,
  ShareReceiveInspectResponse,
  ShareSendConfirmInput,
  ShareSendConfirmResponse,
  ShareSendPlanInput,
  ShareSendPlanResponse,
  ShareSendScanInput,
  ShareSendScanResponse,
  ShareServerAddInput,
  ShareServerEntry,
  ShareSpaceDetailResponse,
  ShareSpaceSummary,
  ShareStatusResponse,
} from "../../rpc/contract.ts";

export interface ShareRpcBridge {
  readonly shareStatus: () => Promise<ShareStatusResponse>;
  readonly shareSpaces: (input?: { readonly serverId?: string }) => Promise<{
    readonly spaces: readonly ShareSpaceSummary[];
  }>;
  readonly shareSpaceDetail: (input: {
    readonly spaceId: string;
    readonly serverId?: string;
  }) => Promise<ShareSpaceDetailResponse>;
  readonly shareServers: () => Promise<{ readonly servers: readonly ShareServerEntry[] }>;
  readonly shareServerAdd: (input: ShareServerAddInput) => Promise<{ readonly server: ShareServerEntry }>;
  readonly shareSendPlan: (input: ShareSendPlanInput) => Promise<ShareSendPlanResponse>;
  readonly shareSendScan: (input: ShareSendScanInput) => Promise<ShareSendScanResponse>;
  readonly shareSendConfirm: (input: ShareSendConfirmInput) => Promise<ShareSendConfirmResponse>;
  readonly shareReceiveInspect: (input: ShareReceiveInspectInput) => Promise<ShareReceiveInspectResponse>;
  readonly shareReceiveImport: (input: ShareReceiveImportInput) => Promise<ShareReceiveImportResponse>;
  readonly prepareAction: (input: PrepareActionInput) => Promise<PrepareActionResult>;
  readonly confirmAction: (input: ConfirmActionInput) => Promise<ConfirmActionResult>;
  readonly listSelectableSessions: (query?: string) => Promise<readonly SessionSummary[]>;
  readonly openSession?: (sessionId: string) => void;
}

export interface SharedTabProps {
  readonly rpc: ShareRpcBridge;
  readonly preselectedSessionIds?: readonly string[];
  readonly initialOverlay?: "send" | "receive" | null;
  readonly initialShareCode?: string | null;
  readonly onOverlayClosed?: () => void;
}

export interface SendOverlayProps {
  readonly open: boolean;
  readonly rpc: ShareRpcBridge;
  readonly initialSessionIds?: readonly string[];
  readonly initialSpaceId?: string | null;
  readonly onClose: () => void;
  readonly onCompleted?: (result: ShareSendConfirmResponse) => void;
}

export interface ReceiveOverlayProps {
  readonly open: boolean;
  readonly rpc: ShareRpcBridge;
  readonly initialCodeOrUrl?: string | null;
  readonly initialServerId?: string | null;
  readonly onClose: () => void;
  readonly onImported?: (result: ShareReceiveImportResponse) => void;
}
