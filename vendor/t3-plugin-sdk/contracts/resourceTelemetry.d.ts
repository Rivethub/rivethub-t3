import * as Schema from "effect/Schema";
import { ThreadId } from "./baseSchemas.ts";
export declare const RESOURCE_MONITOR_PROTOCOL_VERSION: 3;
export declare const HostPressureLevel: Schema.Literals<readonly ["none", "elevated", "severe"]>;
export type HostPressureLevel = typeof HostPressureLevel.Type;
export declare const HostPressureAgent: Schema.Struct<{
    /** Null for a process several threads share, such as a Codex app-server. */
    readonly threadId: Schema.NullOr<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ThreadId">>;
    /** What launched it, such as `claude` or `codex`. */
    readonly agent: Schema.decodeTo<Schema.String, Schema.String, never, never>;
    readonly memoryBytes: Schema.Int;
    /** CPU cores in use, coarsely rounded; null until two samples exist. */
    readonly cpuCores: Schema.NullOr<Schema.Number>;
}>;
export type HostPressureAgent = typeof HostPressureAgent.Type;
export declare const HOST_PRESSURE_KINDS: readonly ["memory", "disk", "cpu", "io"];
export declare const HostPressureKind: Schema.Literals<readonly ["memory", "disk", "cpu", "io"]>;
export type HostPressureKind = typeof HostPressureKind.Type;
/**
 * When each severe kind became severe, in server epoch milliseconds. A new time means a new
 * episode, so a client's "hide until it clears" ends when the problem does.
 */
export declare const HostPressureSevereSince: Schema.Struct<{
    readonly memory: Schema.optionalKey<Schema.Int>;
    readonly disk: Schema.optionalKey<Schema.Int>;
    readonly cpu: Schema.optionalKey<Schema.Int>;
    readonly io: Schema.optionalKey<Schema.Int>;
}>;
export type HostPressureSevereSince = typeof HostPressureSevereSince.Type;
/** Whether work on the machine is stalling, by cause. Busy is not stalling. */
export declare const HostPressure: Schema.Struct<{
    readonly memory: Schema.Literals<readonly ["none", "elevated", "severe"]>;
    /** Runnable work waiting for a CPU. */
    readonly cpu: Schema.Literals<readonly ["none", "elevated", "severe"]>;
    /** Work waiting on storage reads and writes. */
    readonly io: Schema.Literals<readonly ["none", "elevated", "severe"]>;
    /** Free space where T3 keeps its data and worktrees. */
    readonly disk: Schema.Literals<readonly ["none", "elevated", "severe"]>;
    /** Free bytes on the fullest of those volumes, coarsely rounded; null when unreadable. */
    readonly diskFreeBytes: Schema.NullOr<Schema.Int>;
    /** The largest agents by the resource under pressure; empty while memory and CPU are calm. */
    readonly heaviestAgents: Schema.$Array<Schema.Struct<{
        /** Null for a process several threads share, such as a Codex app-server. */
        readonly threadId: Schema.NullOr<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ThreadId">>;
        /** What launched it, such as `claude` or `codex`. */
        readonly agent: Schema.decodeTo<Schema.String, Schema.String, never, never>;
        readonly memoryBytes: Schema.Int;
        /** CPU cores in use, coarsely rounded; null until two samples exist. */
        readonly cpuCores: Schema.NullOr<Schema.Number>;
    }>>;
    /** Older servers omit it. */
    readonly severeSince: Schema.optionalKey<Schema.Struct<{
        readonly memory: Schema.optionalKey<Schema.Int>;
        readonly disk: Schema.optionalKey<Schema.Int>;
        readonly cpu: Schema.optionalKey<Schema.Int>;
        readonly io: Schema.optionalKey<Schema.Int>;
    }>>;
}>;
export type HostPressure = typeof HostPressure.Type;
export declare const CALM_HOST_PRESSURE: HostPressure;
export declare function worstHostPressureLevel(pressure: HostPressure): HostPressureLevel;
/** Most actionable first: memory and disk failures end turns, overload only slows them. */
export declare function severeHostPressureKinds(pressure: HostPressure): ReadonlyArray<HostPressureKind>;
/** What `heaviestAgents` is ranked by: the more pressured of memory and CPU, memory on a tie. */
export declare function hostPressureRanking(pressure: HostPressure): "memory" | "cpu";
/** The thread's agent when it is among the heaviest while memory or CPU is severe. */
export declare function hostPressureCulprit(pressure: HostPressure | undefined, threadId: ThreadId): HostPressureAgent | null;
export declare const HostDiskSnapshot: Schema.Struct<{
    /** Mount point or drive root, such as `/`, `/work`, `/Volumes/External`, or `C:\`. */
    readonly mount: Schema.compose<Schema.toType<Schema.decodeTo<Schema.String, Schema.String, never, never>>, Schema.String>;
    /** Volume label when distinct from the mount path, such as `Samsung T7` or `Windows`. */
    readonly label: Schema.optionalKey<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
    readonly freeBytes: Schema.Int;
    readonly totalBytes: Schema.Int;
    /** True when T3 Code keeps its data or worktrees on this volume. */
    readonly isT3Storage: Schema.optionalKey<Schema.Boolean>;
}>;
export type HostDiskSnapshot = typeof HostDiskSnapshot.Type;
export declare const HostResourcesSnapshot: Schema.Struct<{
    readonly sampledAt: Schema.Int;
    readonly cpuUtilization: Schema.NullOr<Schema.Number>;
    readonly cpuCount: Schema.Int;
    readonly availableMemoryBytes: Schema.Int;
    readonly totalMemoryBytes: Schema.Int;
    /** Absent from older servers. */
    readonly diskFreeBytes: Schema.optionalKey<Schema.NullOr<Schema.Int>>;
    readonly diskTotalBytes: Schema.optionalKey<Schema.NullOr<Schema.Int>>;
    /** Mounted local storage volumes on the host; absent from older servers or when unreadable. */
    readonly disks: Schema.optionalKey<Schema.$Array<Schema.Struct<{
        /** Mount point or drive root, such as `/`, `/work`, `/Volumes/External`, or `C:\`. */
        readonly mount: Schema.compose<Schema.toType<Schema.decodeTo<Schema.String, Schema.String, never, never>>, Schema.String>;
        /** Volume label when distinct from the mount path, such as `Samsung T7` or `Windows`. */
        readonly label: Schema.optionalKey<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
        readonly freeBytes: Schema.Int;
        readonly totalBytes: Schema.Int;
        /** True when T3 Code keeps its data or worktrees on this volume. */
        readonly isT3Storage: Schema.optionalKey<Schema.Boolean>;
    }>>>;
}>;
export type HostResourcesSnapshot = typeof HostResourcesSnapshot.Type;
export declare const ResourceTelemetryIoSemantics: Schema.Literals<readonly ["storage", "logical", "all-io", "unavailable"]>;
export type ResourceTelemetryIoSemantics = typeof ResourceTelemetryIoSemantics.Type;
export declare const ResourceTelemetryProcessCategory: Schema.Literals<readonly ["server", "server-child", "provider-root", "terminal-root", "electron-main", "electron-renderer", "electron-gpu", "electron-utility", "resource-monitor", "unknown-t3"]>;
export type ResourceTelemetryProcessCategory = typeof ResourceTelemetryProcessCategory.Type;
export declare const ResourceTelemetrySourceStatus: Schema.Literals<readonly ["starting", "healthy", "degraded", "unavailable", "stopped"]>;
export type ResourceTelemetrySourceStatus = typeof ResourceTelemetrySourceStatus.Type;
export declare const ResourceTelemetryProcessIdentity: Schema.Struct<{
    readonly pid: Schema.Int;
    readonly startTimeMs: Schema.Int;
}>;
export type ResourceTelemetryProcessIdentity = typeof ResourceTelemetryProcessIdentity.Type;
export declare const ResourceMonitorExternalProcess: Schema.Struct<{
    readonly pid: Schema.Int;
    readonly startTimeMs: Schema.optionalKey<Schema.Int>;
}>;
export type ResourceMonitorExternalProcess = typeof ResourceMonitorExternalProcess.Type;
export declare const ResourceMonitorCapabilities: Schema.Struct<{
    readonly cumulativeCpuTime: Schema.Boolean;
    readonly currentCpuPercent: Schema.Boolean;
    readonly residentMemory: Schema.Boolean;
    readonly virtualMemory: Schema.Boolean;
    readonly ioBytes: Schema.Boolean;
    readonly processStartTime: Schema.Boolean;
    readonly processTree: Schema.Boolean;
    readonly processIdentities: Schema.optionalKey<Schema.Boolean>;
}>;
export type ResourceMonitorCapabilities = typeof ResourceMonitorCapabilities.Type;
export declare const ResourceMonitorProcessSample: Schema.Struct<{
    readonly pid: Schema.Int;
    readonly ppid: Schema.Int;
    readonly startTimeMs: Schema.Int;
    readonly runTimeMs: Schema.Int;
    readonly name: Schema.String;
    readonly command: Schema.String;
    readonly electronRole: Schema.optionalKey<Schema.Literals<readonly ["renderer", "gpu"]>>;
    readonly status: Schema.String;
    readonly cpuPercent: Schema.Number;
    readonly cpuTimeMs: Schema.Int;
    readonly residentBytes: Schema.Int;
    readonly virtualBytes: Schema.Int;
    readonly ioReadBytes: Schema.Int;
    readonly ioWriteBytes: Schema.Int;
    readonly ioSemantics: Schema.Literals<readonly ["storage", "all-io"]>;
}>;
export type ResourceMonitorProcessSample = typeof ResourceMonitorProcessSample.Type;
export declare const ResourceMonitorConfigureCommand: Schema.Struct<{
    readonly version: Schema.Literal<3>;
    readonly type: Schema.Literal<"configure">;
    readonly rootPid: Schema.Int;
    readonly sampleIntervalMs: Schema.Int;
    readonly externalProcesses: Schema.$Array<Schema.Struct<{
        readonly pid: Schema.Int;
        readonly startTimeMs: Schema.optionalKey<Schema.Int>;
    }>>;
}>;
export type ResourceMonitorConfigureCommand = typeof ResourceMonitorConfigureCommand.Type;
export declare const ResourceMonitorSetExternalProcessesCommand: Schema.Struct<{
    readonly version: Schema.Literal<3>;
    readonly type: Schema.Literal<"setExternalProcesses">;
    readonly processes: Schema.$Array<Schema.Struct<{
        readonly pid: Schema.Int;
        readonly startTimeMs: Schema.optionalKey<Schema.Int>;
    }>>;
}>;
export type ResourceMonitorSetExternalProcessesCommand = typeof ResourceMonitorSetExternalProcessesCommand.Type;
export declare const ResourceMonitorSampleNowCommand: Schema.Struct<{
    readonly version: Schema.Literal<3>;
    readonly type: Schema.Literal<"sampleNow">;
    readonly requestId: Schema.decodeTo<Schema.String, Schema.String, never, never>;
}>;
export type ResourceMonitorSampleNowCommand = typeof ResourceMonitorSampleNowCommand.Type;
export declare const ResourceMonitorProcessTableCommand: Schema.Struct<{
    readonly version: Schema.Literal<3>;
    readonly type: Schema.Literal<"processTable">;
    readonly identities: Schema.optionalKey<Schema.Boolean>;
    readonly requestId: Schema.decodeTo<Schema.String, Schema.String, never, never>;
}>;
export type ResourceMonitorProcessTableCommand = typeof ResourceMonitorProcessTableCommand.Type;
export declare const ResourceMonitorSetSampleIntervalCommand: Schema.Struct<{
    readonly version: Schema.Literal<3>;
    readonly type: Schema.Literal<"setSampleInterval">;
    readonly sampleIntervalMs: Schema.Int;
}>;
export type ResourceMonitorSetSampleIntervalCommand = typeof ResourceMonitorSetSampleIntervalCommand.Type;
export declare const ResourceMonitorSetStreamingCommand: Schema.Struct<{
    readonly version: Schema.Literal<3>;
    readonly type: Schema.Literal<"setStreaming">;
    readonly enabled: Schema.Boolean;
}>;
export type ResourceMonitorSetStreamingCommand = typeof ResourceMonitorSetStreamingCommand.Type;
export declare const ResourceMonitorReadHistoryCommand: Schema.Struct<{
    readonly version: Schema.Literal<3>;
    readonly type: Schema.Literal<"readHistory">;
    readonly requestId: Schema.decodeTo<Schema.String, Schema.String, never, never>;
    readonly windowMs: Schema.Int;
}>;
export type ResourceMonitorReadHistoryCommand = typeof ResourceMonitorReadHistoryCommand.Type;
export declare const ResourceMonitorMemoryPressureCommand: Schema.Struct<{
    readonly version: Schema.Literal<3>;
    readonly type: Schema.Literal<"memoryPressure">;
    readonly requestId: Schema.decodeTo<Schema.String, Schema.String, never, never>;
}>;
export type ResourceMonitorMemoryPressureCommand = typeof ResourceMonitorMemoryPressureCommand.Type;
export declare const ResourceMonitorShutdownCommand: Schema.Struct<{
    readonly version: Schema.Literal<3>;
    readonly type: Schema.Literal<"shutdown">;
}>;
export type ResourceMonitorShutdownCommand = typeof ResourceMonitorShutdownCommand.Type;
export declare const ResourceMonitorCommand: Schema.Union<readonly [Schema.Struct<{
    readonly version: Schema.Literal<3>;
    readonly type: Schema.Literal<"configure">;
    readonly rootPid: Schema.Int;
    readonly sampleIntervalMs: Schema.Int;
    readonly externalProcesses: Schema.$Array<Schema.Struct<{
        readonly pid: Schema.Int;
        readonly startTimeMs: Schema.optionalKey<Schema.Int>;
    }>>;
}>, Schema.Struct<{
    readonly version: Schema.Literal<3>;
    readonly type: Schema.Literal<"setExternalProcesses">;
    readonly processes: Schema.$Array<Schema.Struct<{
        readonly pid: Schema.Int;
        readonly startTimeMs: Schema.optionalKey<Schema.Int>;
    }>>;
}>, Schema.Struct<{
    readonly version: Schema.Literal<3>;
    readonly type: Schema.Literal<"setSampleInterval">;
    readonly sampleIntervalMs: Schema.Int;
}>, Schema.Struct<{
    readonly version: Schema.Literal<3>;
    readonly type: Schema.Literal<"setStreaming">;
    readonly enabled: Schema.Boolean;
}>, Schema.Struct<{
    readonly version: Schema.Literal<3>;
    readonly type: Schema.Literal<"sampleNow">;
    readonly requestId: Schema.decodeTo<Schema.String, Schema.String, never, never>;
}>, Schema.Struct<{
    readonly version: Schema.Literal<3>;
    readonly type: Schema.Literal<"processTable">;
    readonly identities: Schema.optionalKey<Schema.Boolean>;
    readonly requestId: Schema.decodeTo<Schema.String, Schema.String, never, never>;
}>, Schema.Struct<{
    readonly version: Schema.Literal<3>;
    readonly type: Schema.Literal<"readHistory">;
    readonly requestId: Schema.decodeTo<Schema.String, Schema.String, never, never>;
    readonly windowMs: Schema.Int;
}>, Schema.Struct<{
    readonly version: Schema.Literal<3>;
    readonly type: Schema.Literal<"memoryPressure">;
    readonly requestId: Schema.decodeTo<Schema.String, Schema.String, never, never>;
}>, Schema.Struct<{
    readonly version: Schema.Literal<3>;
    readonly type: Schema.Literal<"shutdown">;
}>]>;
export type ResourceMonitorCommand = typeof ResourceMonitorCommand.Type;
export declare const ResourceMonitorHelloEvent: Schema.Struct<{
    readonly version: Schema.Literal<3>;
    readonly type: Schema.Literal<"hello">;
    readonly sidecarVersion: Schema.decodeTo<Schema.String, Schema.String, never, never>;
    readonly sidecarPid: Schema.Int;
    readonly platform: Schema.decodeTo<Schema.String, Schema.String, never, never>;
    readonly arch: Schema.decodeTo<Schema.String, Schema.String, never, never>;
    readonly capabilities: Schema.Struct<{
        readonly cumulativeCpuTime: Schema.Boolean;
        readonly currentCpuPercent: Schema.Boolean;
        readonly residentMemory: Schema.Boolean;
        readonly virtualMemory: Schema.Boolean;
        readonly ioBytes: Schema.Boolean;
        readonly processStartTime: Schema.Boolean;
        readonly processTree: Schema.Boolean;
        readonly processIdentities: Schema.optionalKey<Schema.Boolean>;
    }>;
}>;
export type ResourceMonitorHelloEvent = typeof ResourceMonitorHelloEvent.Type;
export declare const ResourceMonitorSnapshotEvent: Schema.Struct<{
    readonly version: Schema.Literal<3>;
    readonly type: Schema.Literal<"snapshot">;
    readonly sequence: Schema.Int;
    readonly sampledAtUnixMs: Schema.Int;
    readonly collectionDurationMicros: Schema.Int;
    readonly scannedProcessCount: Schema.Int;
    readonly retainedProcessCount: Schema.Int;
    readonly inaccessibleProcessCount: Schema.Int;
    readonly requestId: Schema.optionalKey<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
    readonly externalProcesses: Schema.optionalKey<Schema.$Array<Schema.Struct<{
        readonly pid: Schema.Int;
        readonly startTimeMs: Schema.optionalKey<Schema.Int>;
    }>>>;
    readonly processes: Schema.$Array<Schema.Struct<{
        readonly pid: Schema.Int;
        readonly ppid: Schema.Int;
        readonly startTimeMs: Schema.Int;
        readonly runTimeMs: Schema.Int;
        readonly name: Schema.String;
        readonly command: Schema.String;
        readonly electronRole: Schema.optionalKey<Schema.Literals<readonly ["renderer", "gpu"]>>;
        readonly status: Schema.String;
        readonly cpuPercent: Schema.Number;
        readonly cpuTimeMs: Schema.Int;
        readonly residentBytes: Schema.Int;
        readonly virtualBytes: Schema.Int;
        readonly ioReadBytes: Schema.Int;
        readonly ioWriteBytes: Schema.Int;
        readonly ioSemantics: Schema.Literals<readonly ["storage", "all-io"]>;
    }>>;
}>;
export type ResourceMonitorSnapshotEvent = typeof ResourceMonitorSnapshotEvent.Type;
export declare const ResourceMonitorProcessTableEntry: Schema.Struct<{
    readonly pgid: Schema.optionalKey<Schema.Int>;
    readonly startTimeMicros: Schema.optionalKey<Schema.Int>;
    readonly pid: Schema.Int;
    readonly ppid: Schema.Int;
    readonly name: Schema.String;
}>;
export type ResourceMonitorProcessTableEntry = typeof ResourceMonitorProcessTableEntry.Type;
export declare const ResourceMonitorProcessTableEvent: Schema.Struct<{
    readonly version: Schema.Literal<3>;
    readonly type: Schema.Literal<"processTable">;
    readonly requestId: Schema.decodeTo<Schema.String, Schema.String, never, never>;
    readonly processes: Schema.$Array<Schema.Struct<{
        readonly pgid: Schema.optionalKey<Schema.Int>;
        readonly startTimeMicros: Schema.optionalKey<Schema.Int>;
        readonly pid: Schema.Int;
        readonly ppid: Schema.Int;
        readonly name: Schema.String;
    }>>;
}>;
export type ResourceMonitorProcessTableEvent = typeof ResourceMonitorProcessTableEvent.Type;
export declare const ResourceMonitorHistoryChunkEvent: Schema.Struct<{
    readonly version: Schema.Literal<3>;
    readonly type: Schema.Literal<"historyChunk">;
    readonly requestId: Schema.decodeTo<Schema.String, Schema.String, never, never>;
    readonly done: Schema.Boolean;
    readonly snapshots: Schema.$Array<Schema.Struct<{
        readonly version: Schema.Literal<3>;
        readonly type: Schema.Literal<"snapshot">;
        readonly sequence: Schema.Int;
        readonly sampledAtUnixMs: Schema.Int;
        readonly collectionDurationMicros: Schema.Int;
        readonly scannedProcessCount: Schema.Int;
        readonly retainedProcessCount: Schema.Int;
        readonly inaccessibleProcessCount: Schema.Int;
        readonly requestId: Schema.optionalKey<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
        readonly externalProcesses: Schema.optionalKey<Schema.$Array<Schema.Struct<{
            readonly pid: Schema.Int;
            readonly startTimeMs: Schema.optionalKey<Schema.Int>;
        }>>>;
        readonly processes: Schema.$Array<Schema.Struct<{
            readonly pid: Schema.Int;
            readonly ppid: Schema.Int;
            readonly startTimeMs: Schema.Int;
            readonly runTimeMs: Schema.Int;
            readonly name: Schema.String;
            readonly command: Schema.String;
            readonly electronRole: Schema.optionalKey<Schema.Literals<readonly ["renderer", "gpu"]>>;
            readonly status: Schema.String;
            readonly cpuPercent: Schema.Number;
            readonly cpuTimeMs: Schema.Int;
            readonly residentBytes: Schema.Int;
            readonly virtualBytes: Schema.Int;
            readonly ioReadBytes: Schema.Int;
            readonly ioWriteBytes: Schema.Int;
            readonly ioSemantics: Schema.Literals<readonly ["storage", "all-io"]>;
        }>>;
    }>>;
}>;
export type ResourceMonitorHistoryChunkEvent = typeof ResourceMonitorHistoryChunkEvent.Type;
export declare const ResourceMonitorMemoryPressureEvent: Schema.Struct<{
    readonly version: Schema.Literal<3>;
    readonly type: Schema.Literal<"memoryPressure">;
    readonly requestId: Schema.decodeTo<Schema.String, Schema.String, never, never>;
    /** macOS `kern.memorystatus_vm_pressure_level`: 1 normal, 2 warning, 4 critical. */
    readonly level: Schema.NullOr<Schema.Int>;
}>;
export type ResourceMonitorMemoryPressureEvent = typeof ResourceMonitorMemoryPressureEvent.Type;
export declare const ResourceMonitorErrorEvent: Schema.Struct<{
    readonly version: Schema.Literal<3>;
    readonly type: Schema.Literal<"error">;
    readonly code: Schema.decodeTo<Schema.String, Schema.String, never, never>;
    readonly message: Schema.decodeTo<Schema.String, Schema.String, never, never>;
    readonly recoverable: Schema.Boolean;
}>;
export type ResourceMonitorErrorEvent = typeof ResourceMonitorErrorEvent.Type;
export declare const ResourceMonitorEvent: Schema.Union<readonly [Schema.Struct<{
    readonly version: Schema.Literal<3>;
    readonly type: Schema.Literal<"hello">;
    readonly sidecarVersion: Schema.decodeTo<Schema.String, Schema.String, never, never>;
    readonly sidecarPid: Schema.Int;
    readonly platform: Schema.decodeTo<Schema.String, Schema.String, never, never>;
    readonly arch: Schema.decodeTo<Schema.String, Schema.String, never, never>;
    readonly capabilities: Schema.Struct<{
        readonly cumulativeCpuTime: Schema.Boolean;
        readonly currentCpuPercent: Schema.Boolean;
        readonly residentMemory: Schema.Boolean;
        readonly virtualMemory: Schema.Boolean;
        readonly ioBytes: Schema.Boolean;
        readonly processStartTime: Schema.Boolean;
        readonly processTree: Schema.Boolean;
        readonly processIdentities: Schema.optionalKey<Schema.Boolean>;
    }>;
}>, Schema.Struct<{
    readonly version: Schema.Literal<3>;
    readonly type: Schema.Literal<"snapshot">;
    readonly sequence: Schema.Int;
    readonly sampledAtUnixMs: Schema.Int;
    readonly collectionDurationMicros: Schema.Int;
    readonly scannedProcessCount: Schema.Int;
    readonly retainedProcessCount: Schema.Int;
    readonly inaccessibleProcessCount: Schema.Int;
    readonly requestId: Schema.optionalKey<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
    readonly externalProcesses: Schema.optionalKey<Schema.$Array<Schema.Struct<{
        readonly pid: Schema.Int;
        readonly startTimeMs: Schema.optionalKey<Schema.Int>;
    }>>>;
    readonly processes: Schema.$Array<Schema.Struct<{
        readonly pid: Schema.Int;
        readonly ppid: Schema.Int;
        readonly startTimeMs: Schema.Int;
        readonly runTimeMs: Schema.Int;
        readonly name: Schema.String;
        readonly command: Schema.String;
        readonly electronRole: Schema.optionalKey<Schema.Literals<readonly ["renderer", "gpu"]>>;
        readonly status: Schema.String;
        readonly cpuPercent: Schema.Number;
        readonly cpuTimeMs: Schema.Int;
        readonly residentBytes: Schema.Int;
        readonly virtualBytes: Schema.Int;
        readonly ioReadBytes: Schema.Int;
        readonly ioWriteBytes: Schema.Int;
        readonly ioSemantics: Schema.Literals<readonly ["storage", "all-io"]>;
    }>>;
}>, Schema.Struct<{
    readonly version: Schema.Literal<3>;
    readonly type: Schema.Literal<"processTable">;
    readonly requestId: Schema.decodeTo<Schema.String, Schema.String, never, never>;
    readonly processes: Schema.$Array<Schema.Struct<{
        readonly pgid: Schema.optionalKey<Schema.Int>;
        readonly startTimeMicros: Schema.optionalKey<Schema.Int>;
        readonly pid: Schema.Int;
        readonly ppid: Schema.Int;
        readonly name: Schema.String;
    }>>;
}>, Schema.Struct<{
    readonly version: Schema.Literal<3>;
    readonly type: Schema.Literal<"historyChunk">;
    readonly requestId: Schema.decodeTo<Schema.String, Schema.String, never, never>;
    readonly done: Schema.Boolean;
    readonly snapshots: Schema.$Array<Schema.Struct<{
        readonly version: Schema.Literal<3>;
        readonly type: Schema.Literal<"snapshot">;
        readonly sequence: Schema.Int;
        readonly sampledAtUnixMs: Schema.Int;
        readonly collectionDurationMicros: Schema.Int;
        readonly scannedProcessCount: Schema.Int;
        readonly retainedProcessCount: Schema.Int;
        readonly inaccessibleProcessCount: Schema.Int;
        readonly requestId: Schema.optionalKey<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
        readonly externalProcesses: Schema.optionalKey<Schema.$Array<Schema.Struct<{
            readonly pid: Schema.Int;
            readonly startTimeMs: Schema.optionalKey<Schema.Int>;
        }>>>;
        readonly processes: Schema.$Array<Schema.Struct<{
            readonly pid: Schema.Int;
            readonly ppid: Schema.Int;
            readonly startTimeMs: Schema.Int;
            readonly runTimeMs: Schema.Int;
            readonly name: Schema.String;
            readonly command: Schema.String;
            readonly electronRole: Schema.optionalKey<Schema.Literals<readonly ["renderer", "gpu"]>>;
            readonly status: Schema.String;
            readonly cpuPercent: Schema.Number;
            readonly cpuTimeMs: Schema.Int;
            readonly residentBytes: Schema.Int;
            readonly virtualBytes: Schema.Int;
            readonly ioReadBytes: Schema.Int;
            readonly ioWriteBytes: Schema.Int;
            readonly ioSemantics: Schema.Literals<readonly ["storage", "all-io"]>;
        }>>;
    }>>;
}>, Schema.Struct<{
    readonly version: Schema.Literal<3>;
    readonly type: Schema.Literal<"memoryPressure">;
    readonly requestId: Schema.decodeTo<Schema.String, Schema.String, never, never>;
    /** macOS `kern.memorystatus_vm_pressure_level`: 1 normal, 2 warning, 4 critical. */
    readonly level: Schema.NullOr<Schema.Int>;
}>, Schema.Struct<{
    readonly version: Schema.Literal<3>;
    readonly type: Schema.Literal<"error">;
    readonly code: Schema.decodeTo<Schema.String, Schema.String, never, never>;
    readonly message: Schema.decodeTo<Schema.String, Schema.String, never, never>;
    readonly recoverable: Schema.Boolean;
}>]>;
export type ResourceMonitorEvent = typeof ResourceMonitorEvent.Type;
export declare const DesktopElectronProcessType: Schema.Literals<readonly ["Browser", "Tab", "Utility", "Zygote", "Sandbox helper", "GPU", "Pepper Plugin", "Pepper Plugin Broker", "Unknown"]>;
export type DesktopElectronProcessType = typeof DesktopElectronProcessType.Type;
export declare const DesktopElectronProcessMetric: Schema.Struct<{
    readonly pid: Schema.Int;
    readonly creationTimeMs: Schema.Int;
    readonly type: Schema.Literals<readonly ["Browser", "Tab", "Utility", "Zygote", "Sandbox helper", "GPU", "Pepper Plugin", "Pepper Plugin Broker", "Unknown"]>;
    readonly name: Schema.optionalKey<Schema.String>;
    readonly serviceName: Schema.optionalKey<Schema.String>;
    readonly cpuPercent: Schema.Number;
    readonly cumulativeCpuSeconds: Schema.optionalKey<Schema.Number>;
    readonly idleWakeupsPerSecond: Schema.Number;
    readonly workingSetBytes: Schema.Int;
    readonly peakWorkingSetBytes: Schema.Int;
}>;
export type DesktopElectronProcessMetric = typeof DesktopElectronProcessMetric.Type;
export declare const DesktopHostTelemetrySnapshot: Schema.Struct<{
    readonly version: Schema.Literal<1>;
    readonly type: Schema.Literal<"desktopTelemetry">;
    readonly sequence: Schema.Int;
    readonly sampledAtUnixMs: Schema.Int;
    readonly electronPid: Schema.Int;
    readonly power: Schema.Struct<{
        readonly updatedAt: Schema.DateTimeUtcFromString;
        readonly source: Schema.Literals<readonly ["unknown", "node-macos-shell", "node-macos-native", "node-linux", "node-windows", "electron-main"]>;
        readonly idle: Schema.Literals<readonly ["true", "false", "unknown"]>;
        readonly idleSeconds: Schema.NullOr<Schema.Number>;
        readonly locked: Schema.Literals<readonly ["true", "false", "unknown"]>;
        readonly suspended: Schema.Boolean;
        readonly onBattery: Schema.Literals<readonly ["true", "false", "unknown"]>;
        readonly lowPowerMode: Schema.Literals<readonly ["true", "false", "unknown"]>;
        readonly thermalState: Schema.Literals<readonly ["unknown", "nominal", "fair", "serious", "critical"]>;
        readonly stale: Schema.Boolean;
    }>;
    readonly speedLimitPercent: Schema.OptionFromNullOr<Schema.Number>;
    readonly electronProcesses: Schema.$Array<Schema.Struct<{
        readonly pid: Schema.Int;
        readonly creationTimeMs: Schema.Int;
        readonly type: Schema.Literals<readonly ["Browser", "Tab", "Utility", "Zygote", "Sandbox helper", "GPU", "Pepper Plugin", "Pepper Plugin Broker", "Unknown"]>;
        readonly name: Schema.optionalKey<Schema.String>;
        readonly serviceName: Schema.optionalKey<Schema.String>;
        readonly cpuPercent: Schema.Number;
        readonly cumulativeCpuSeconds: Schema.optionalKey<Schema.Number>;
        readonly idleWakeupsPerSecond: Schema.Number;
        readonly workingSetBytes: Schema.Int;
        readonly peakWorkingSetBytes: Schema.Int;
    }>>;
}>;
export type DesktopHostTelemetrySnapshot = typeof DesktopHostTelemetrySnapshot.Type;
export declare const DesktopHostTelemetryHello: Schema.Struct<{
    readonly version: Schema.Literal<1>;
    readonly type: Schema.Literal<"desktopTelemetryHello">;
    readonly electronPid: Schema.Int;
}>;
export type DesktopHostTelemetryHello = typeof DesktopHostTelemetryHello.Type;
export declare const DesktopUpdateRemoteOutcome: Schema.Literals<readonly ["ready-to-install", "up-to-date", "failed"]>;
export type DesktopUpdateRemoteOutcome = typeof DesktopUpdateRemoteOutcome.Type;
export declare const DesktopUpdateStatusReport: Schema.Struct<{
    readonly version: Schema.Literal<1>;
    readonly type: Schema.Literal<"desktopUpdateStatus">;
    readonly requestId: Schema.optionalKey<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
    readonly preparedRequestId: Schema.optionalKey<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
    readonly outcome: Schema.optionalKey<Schema.Literals<readonly ["ready-to-install", "up-to-date", "failed"]>>;
    readonly reason: Schema.optionalKey<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
    readonly state: Schema.Struct<{
        readonly enabled: Schema.Boolean;
        readonly status: Schema.Literals<readonly ["disabled", "idle", "checking", "up-to-date", "available", "downloading", "downloaded", "error"]>;
        readonly channel: Schema.Literals<readonly ["latest", "nightly"]>;
        readonly currentVersion: Schema.String;
        readonly hostArch: Schema.Literals<readonly ["arm64", "x64", "other"]>;
        readonly appArch: Schema.Literals<readonly ["arm64", "x64", "other"]>;
        readonly runningUnderArm64Translation: Schema.Boolean;
        readonly availableVersion: Schema.NullOr<Schema.String>;
        readonly downloadedVersion: Schema.NullOr<Schema.String>;
        readonly releaseNotes: Schema.$Array<Schema.Struct<{
            readonly version: Schema.String;
            readonly items: Schema.$Array<Schema.String>;
            readonly totalItems: Schema.Number;
            readonly releasedAt: Schema.optionalKey<Schema.String>;
            readonly intro: Schema.optionalKey<Schema.String>;
            readonly stats: Schema.optionalKey<Schema.String>;
            readonly footer: Schema.optionalKey<Schema.String>;
        }>>;
        readonly omittedReleaseCount: Schema.Number;
        readonly downloadPercent: Schema.NullOr<Schema.Number>;
        readonly checkedAt: Schema.NullOr<Schema.String>;
        readonly message: Schema.NullOr<Schema.String>;
        readonly errorContext: Schema.NullOr<Schema.Literals<readonly ["check", "download", "install"]>>;
        readonly canRetry: Schema.Boolean;
        readonly notAppliedVersion: Schema.optionalKey<Schema.String>;
        readonly channelBlockedByPolicy: Schema.optionalKey<Schema.Literal<true>>;
        readonly trackMismatch: Schema.optionalKey<Schema.Struct<{
            readonly buildChannel: Schema.Literals<readonly ["latest", "nightly"]>;
        }>>;
    }>;
}>;
export type DesktopUpdateStatusReport = typeof DesktopUpdateStatusReport.Type;
export declare const ShellEnvironmentPatch: Schema.Struct<{
    readonly PATH: Schema.optionalKey<Schema.NullOr<Schema.String>>;
    readonly ANDROID_HOME: Schema.optionalKey<Schema.NullOr<Schema.String>>;
    readonly ANDROID_SDK_ROOT: Schema.optionalKey<Schema.NullOr<Schema.String>>;
    readonly DBUS_SESSION_BUS_ADDRESS: Schema.optionalKey<Schema.NullOr<Schema.String>>;
    readonly DISPLAY: Schema.optionalKey<Schema.NullOr<Schema.String>>;
    readonly LANG: Schema.optionalKey<Schema.NullOr<Schema.String>>;
    readonly LC_ALL: Schema.optionalKey<Schema.NullOr<Schema.String>>;
    readonly LC_CTYPE: Schema.optionalKey<Schema.NullOr<Schema.String>>;
    readonly SSH_AUTH_SOCK: Schema.optionalKey<Schema.NullOr<Schema.String>>;
    readonly HOMEBREW_PREFIX: Schema.optionalKey<Schema.NullOr<Schema.String>>;
    readonly HOMEBREW_CELLAR: Schema.optionalKey<Schema.NullOr<Schema.String>>;
    readonly HOMEBREW_REPOSITORY: Schema.optionalKey<Schema.NullOr<Schema.String>>;
    readonly XDG_CONFIG_HOME: Schema.optionalKey<Schema.NullOr<Schema.String>>;
    readonly XDG_CURRENT_DESKTOP: Schema.optionalKey<Schema.NullOr<Schema.String>>;
    readonly XDG_DATA_HOME: Schema.optionalKey<Schema.NullOr<Schema.String>>;
    readonly XDG_RUNTIME_DIR: Schema.optionalKey<Schema.NullOr<Schema.String>>;
    readonly XDG_SESSION_DESKTOP: Schema.optionalKey<Schema.NullOr<Schema.String>>;
    readonly XDG_SESSION_TYPE: Schema.optionalKey<Schema.NullOr<Schema.String>>;
    readonly WAYLAND_DISPLAY: Schema.optionalKey<Schema.NullOr<Schema.String>>;
    readonly SSL_CERT_FILE: Schema.optionalKey<Schema.NullOr<Schema.String>>;
    readonly SSL_CERT_DIR: Schema.optionalKey<Schema.NullOr<Schema.String>>;
    readonly NODE_EXTRA_CA_CERTS: Schema.optionalKey<Schema.NullOr<Schema.String>>;
    readonly T3CODE_TELEMETRY_ENABLED: Schema.optionalKey<Schema.NullOr<Schema.String>>;
    readonly DO_NOT_TRACK: Schema.optionalKey<Schema.NullOr<Schema.String>>;
    readonly T3CODE_FEATURE_FLAGS: Schema.optionalKey<Schema.NullOr<Schema.String>>;
    readonly T3CODE_RELEASE_BASE_URL: Schema.optionalKey<Schema.NullOr<Schema.String>>;
    readonly __MISE_DIFF: Schema.optionalKey<Schema.NullOr<Schema.String>>;
    readonly JAVA_HOME: Schema.optionalKey<Schema.NullOr<Schema.String>>;
    readonly PNPM_HOME: Schema.optionalKey<Schema.NullOr<Schema.String>>;
    readonly AZURE_CONFIG_DIR: Schema.optionalKey<Schema.NullOr<Schema.String>>;
    readonly GH_CONFIG_DIR: Schema.optionalKey<Schema.NullOr<Schema.String>>;
    readonly GLAB_CONFIG_DIR: Schema.optionalKey<Schema.NullOr<Schema.String>>;
    readonly FNM_DIR: Schema.optionalKey<Schema.NullOr<Schema.String>>;
    readonly FNM_MULTISHELL_PATH: Schema.optionalKey<Schema.NullOr<Schema.String>>;
}>;
export type ShellEnvironmentPatch = typeof ShellEnvironmentPatch.Type;
export declare const DesktopShellEnvironmentSnapshot: Schema.Struct<{
    readonly version: Schema.Literal<1>;
    readonly type: Schema.Literal<"shellEnvironment">;
    readonly discovered: Schema.Boolean;
    readonly platform: Schema.String;
    readonly environment: Schema.Struct<{
        readonly PATH: Schema.optionalKey<Schema.NullOr<Schema.String>>;
        readonly ANDROID_HOME: Schema.optionalKey<Schema.NullOr<Schema.String>>;
        readonly ANDROID_SDK_ROOT: Schema.optionalKey<Schema.NullOr<Schema.String>>;
        readonly DBUS_SESSION_BUS_ADDRESS: Schema.optionalKey<Schema.NullOr<Schema.String>>;
        readonly DISPLAY: Schema.optionalKey<Schema.NullOr<Schema.String>>;
        readonly LANG: Schema.optionalKey<Schema.NullOr<Schema.String>>;
        readonly LC_ALL: Schema.optionalKey<Schema.NullOr<Schema.String>>;
        readonly LC_CTYPE: Schema.optionalKey<Schema.NullOr<Schema.String>>;
        readonly SSH_AUTH_SOCK: Schema.optionalKey<Schema.NullOr<Schema.String>>;
        readonly HOMEBREW_PREFIX: Schema.optionalKey<Schema.NullOr<Schema.String>>;
        readonly HOMEBREW_CELLAR: Schema.optionalKey<Schema.NullOr<Schema.String>>;
        readonly HOMEBREW_REPOSITORY: Schema.optionalKey<Schema.NullOr<Schema.String>>;
        readonly XDG_CONFIG_HOME: Schema.optionalKey<Schema.NullOr<Schema.String>>;
        readonly XDG_CURRENT_DESKTOP: Schema.optionalKey<Schema.NullOr<Schema.String>>;
        readonly XDG_DATA_HOME: Schema.optionalKey<Schema.NullOr<Schema.String>>;
        readonly XDG_RUNTIME_DIR: Schema.optionalKey<Schema.NullOr<Schema.String>>;
        readonly XDG_SESSION_DESKTOP: Schema.optionalKey<Schema.NullOr<Schema.String>>;
        readonly XDG_SESSION_TYPE: Schema.optionalKey<Schema.NullOr<Schema.String>>;
        readonly WAYLAND_DISPLAY: Schema.optionalKey<Schema.NullOr<Schema.String>>;
        readonly SSL_CERT_FILE: Schema.optionalKey<Schema.NullOr<Schema.String>>;
        readonly SSL_CERT_DIR: Schema.optionalKey<Schema.NullOr<Schema.String>>;
        readonly NODE_EXTRA_CA_CERTS: Schema.optionalKey<Schema.NullOr<Schema.String>>;
        readonly T3CODE_TELEMETRY_ENABLED: Schema.optionalKey<Schema.NullOr<Schema.String>>;
        readonly DO_NOT_TRACK: Schema.optionalKey<Schema.NullOr<Schema.String>>;
        readonly T3CODE_FEATURE_FLAGS: Schema.optionalKey<Schema.NullOr<Schema.String>>;
        readonly T3CODE_RELEASE_BASE_URL: Schema.optionalKey<Schema.NullOr<Schema.String>>;
        readonly __MISE_DIFF: Schema.optionalKey<Schema.NullOr<Schema.String>>;
        readonly JAVA_HOME: Schema.optionalKey<Schema.NullOr<Schema.String>>;
        readonly PNPM_HOME: Schema.optionalKey<Schema.NullOr<Schema.String>>;
        readonly AZURE_CONFIG_DIR: Schema.optionalKey<Schema.NullOr<Schema.String>>;
        readonly GH_CONFIG_DIR: Schema.optionalKey<Schema.NullOr<Schema.String>>;
        readonly GLAB_CONFIG_DIR: Schema.optionalKey<Schema.NullOr<Schema.String>>;
        readonly FNM_DIR: Schema.optionalKey<Schema.NullOr<Schema.String>>;
        readonly FNM_MULTISHELL_PATH: Schema.optionalKey<Schema.NullOr<Schema.String>>;
    }>;
}>;
export type DesktopShellEnvironmentSnapshot = typeof DesktopShellEnvironmentSnapshot.Type;
export declare const DesktopHostTelemetryMessage: Schema.Union<readonly [Schema.Struct<{
    readonly version: Schema.Literal<1>;
    readonly type: Schema.Literal<"desktopTelemetryHello">;
    readonly electronPid: Schema.Int;
}>, Schema.Struct<{
    readonly version: Schema.Literal<1>;
    readonly type: Schema.Literal<"shellEnvironment">;
    readonly discovered: Schema.Boolean;
    readonly platform: Schema.String;
    readonly environment: Schema.Struct<{
        readonly PATH: Schema.optionalKey<Schema.NullOr<Schema.String>>;
        readonly ANDROID_HOME: Schema.optionalKey<Schema.NullOr<Schema.String>>;
        readonly ANDROID_SDK_ROOT: Schema.optionalKey<Schema.NullOr<Schema.String>>;
        readonly DBUS_SESSION_BUS_ADDRESS: Schema.optionalKey<Schema.NullOr<Schema.String>>;
        readonly DISPLAY: Schema.optionalKey<Schema.NullOr<Schema.String>>;
        readonly LANG: Schema.optionalKey<Schema.NullOr<Schema.String>>;
        readonly LC_ALL: Schema.optionalKey<Schema.NullOr<Schema.String>>;
        readonly LC_CTYPE: Schema.optionalKey<Schema.NullOr<Schema.String>>;
        readonly SSH_AUTH_SOCK: Schema.optionalKey<Schema.NullOr<Schema.String>>;
        readonly HOMEBREW_PREFIX: Schema.optionalKey<Schema.NullOr<Schema.String>>;
        readonly HOMEBREW_CELLAR: Schema.optionalKey<Schema.NullOr<Schema.String>>;
        readonly HOMEBREW_REPOSITORY: Schema.optionalKey<Schema.NullOr<Schema.String>>;
        readonly XDG_CONFIG_HOME: Schema.optionalKey<Schema.NullOr<Schema.String>>;
        readonly XDG_CURRENT_DESKTOP: Schema.optionalKey<Schema.NullOr<Schema.String>>;
        readonly XDG_DATA_HOME: Schema.optionalKey<Schema.NullOr<Schema.String>>;
        readonly XDG_RUNTIME_DIR: Schema.optionalKey<Schema.NullOr<Schema.String>>;
        readonly XDG_SESSION_DESKTOP: Schema.optionalKey<Schema.NullOr<Schema.String>>;
        readonly XDG_SESSION_TYPE: Schema.optionalKey<Schema.NullOr<Schema.String>>;
        readonly WAYLAND_DISPLAY: Schema.optionalKey<Schema.NullOr<Schema.String>>;
        readonly SSL_CERT_FILE: Schema.optionalKey<Schema.NullOr<Schema.String>>;
        readonly SSL_CERT_DIR: Schema.optionalKey<Schema.NullOr<Schema.String>>;
        readonly NODE_EXTRA_CA_CERTS: Schema.optionalKey<Schema.NullOr<Schema.String>>;
        readonly T3CODE_TELEMETRY_ENABLED: Schema.optionalKey<Schema.NullOr<Schema.String>>;
        readonly DO_NOT_TRACK: Schema.optionalKey<Schema.NullOr<Schema.String>>;
        readonly T3CODE_FEATURE_FLAGS: Schema.optionalKey<Schema.NullOr<Schema.String>>;
        readonly T3CODE_RELEASE_BASE_URL: Schema.optionalKey<Schema.NullOr<Schema.String>>;
        readonly __MISE_DIFF: Schema.optionalKey<Schema.NullOr<Schema.String>>;
        readonly JAVA_HOME: Schema.optionalKey<Schema.NullOr<Schema.String>>;
        readonly PNPM_HOME: Schema.optionalKey<Schema.NullOr<Schema.String>>;
        readonly AZURE_CONFIG_DIR: Schema.optionalKey<Schema.NullOr<Schema.String>>;
        readonly GH_CONFIG_DIR: Schema.optionalKey<Schema.NullOr<Schema.String>>;
        readonly GLAB_CONFIG_DIR: Schema.optionalKey<Schema.NullOr<Schema.String>>;
        readonly FNM_DIR: Schema.optionalKey<Schema.NullOr<Schema.String>>;
        readonly FNM_MULTISHELL_PATH: Schema.optionalKey<Schema.NullOr<Schema.String>>;
    }>;
}>, Schema.Struct<{
    readonly version: Schema.Literal<1>;
    readonly type: Schema.Literal<"desktopTelemetry">;
    readonly sequence: Schema.Int;
    readonly sampledAtUnixMs: Schema.Int;
    readonly electronPid: Schema.Int;
    readonly power: Schema.Struct<{
        readonly updatedAt: Schema.DateTimeUtcFromString;
        readonly source: Schema.Literals<readonly ["unknown", "node-macos-shell", "node-macos-native", "node-linux", "node-windows", "electron-main"]>;
        readonly idle: Schema.Literals<readonly ["true", "false", "unknown"]>;
        readonly idleSeconds: Schema.NullOr<Schema.Number>;
        readonly locked: Schema.Literals<readonly ["true", "false", "unknown"]>;
        readonly suspended: Schema.Boolean;
        readonly onBattery: Schema.Literals<readonly ["true", "false", "unknown"]>;
        readonly lowPowerMode: Schema.Literals<readonly ["true", "false", "unknown"]>;
        readonly thermalState: Schema.Literals<readonly ["unknown", "nominal", "fair", "serious", "critical"]>;
        readonly stale: Schema.Boolean;
    }>;
    readonly speedLimitPercent: Schema.OptionFromNullOr<Schema.Number>;
    readonly electronProcesses: Schema.$Array<Schema.Struct<{
        readonly pid: Schema.Int;
        readonly creationTimeMs: Schema.Int;
        readonly type: Schema.Literals<readonly ["Browser", "Tab", "Utility", "Zygote", "Sandbox helper", "GPU", "Pepper Plugin", "Pepper Plugin Broker", "Unknown"]>;
        readonly name: Schema.optionalKey<Schema.String>;
        readonly serviceName: Schema.optionalKey<Schema.String>;
        readonly cpuPercent: Schema.Number;
        readonly cumulativeCpuSeconds: Schema.optionalKey<Schema.Number>;
        readonly idleWakeupsPerSecond: Schema.Number;
        readonly workingSetBytes: Schema.Int;
        readonly peakWorkingSetBytes: Schema.Int;
    }>>;
}>, Schema.Struct<{
    readonly version: Schema.Literal<1>;
    readonly type: Schema.Literal<"desktopUpdateStatus">;
    readonly requestId: Schema.optionalKey<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
    readonly preparedRequestId: Schema.optionalKey<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
    readonly outcome: Schema.optionalKey<Schema.Literals<readonly ["ready-to-install", "up-to-date", "failed"]>>;
    readonly reason: Schema.optionalKey<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
    readonly state: Schema.Struct<{
        readonly enabled: Schema.Boolean;
        readonly status: Schema.Literals<readonly ["disabled", "idle", "checking", "up-to-date", "available", "downloading", "downloaded", "error"]>;
        readonly channel: Schema.Literals<readonly ["latest", "nightly"]>;
        readonly currentVersion: Schema.String;
        readonly hostArch: Schema.Literals<readonly ["arm64", "x64", "other"]>;
        readonly appArch: Schema.Literals<readonly ["arm64", "x64", "other"]>;
        readonly runningUnderArm64Translation: Schema.Boolean;
        readonly availableVersion: Schema.NullOr<Schema.String>;
        readonly downloadedVersion: Schema.NullOr<Schema.String>;
        readonly releaseNotes: Schema.$Array<Schema.Struct<{
            readonly version: Schema.String;
            readonly items: Schema.$Array<Schema.String>;
            readonly totalItems: Schema.Number;
            readonly releasedAt: Schema.optionalKey<Schema.String>;
            readonly intro: Schema.optionalKey<Schema.String>;
            readonly stats: Schema.optionalKey<Schema.String>;
            readonly footer: Schema.optionalKey<Schema.String>;
        }>>;
        readonly omittedReleaseCount: Schema.Number;
        readonly downloadPercent: Schema.NullOr<Schema.Number>;
        readonly checkedAt: Schema.NullOr<Schema.String>;
        readonly message: Schema.NullOr<Schema.String>;
        readonly errorContext: Schema.NullOr<Schema.Literals<readonly ["check", "download", "install"]>>;
        readonly canRetry: Schema.Boolean;
        readonly notAppliedVersion: Schema.optionalKey<Schema.String>;
        readonly channelBlockedByPolicy: Schema.optionalKey<Schema.Literal<true>>;
        readonly trackMismatch: Schema.optionalKey<Schema.Struct<{
            readonly buildChannel: Schema.Literals<readonly ["latest", "nightly"]>;
        }>>;
    }>;
}>]>;
export type DesktopHostTelemetryMessage = typeof DesktopHostTelemetryMessage.Type;
export declare const DesktopTelemetrySetDiagnosticsDemand: Schema.Struct<{
    readonly version: Schema.Literal<1>;
    readonly type: Schema.Literal<"setDiagnosticsDemand">;
    readonly enabled: Schema.Boolean;
}>;
export type DesktopTelemetrySetDiagnosticsDemand = typeof DesktopTelemetrySetDiagnosticsDemand.Type;
export declare const DesktopTelemetrySetHostPowerIntervals: Schema.Struct<{
    readonly version: Schema.Literal<1>;
    readonly type: Schema.Literal<"setHostPowerIntervals">;
    readonly activeIntervalMs: Schema.Int;
    readonly idleIntervalMs: Schema.Int;
}>;
export type DesktopTelemetrySetHostPowerIntervals = typeof DesktopTelemetrySetHostPowerIntervals.Type;
/** Runs check/download/quit-and-install without local confirmation; the remote RPC click supplies consent. */
export declare const DesktopTelemetryRequestDesktopUpdate: Schema.Struct<{
    readonly version: Schema.Literal<1>;
    readonly type: Schema.Literal<"requestDesktopUpdate">;
    readonly requestId: Schema.decodeTo<Schema.String, Schema.String, never, never>;
    /** A track switch: move to this channel first, and install only `targetVersion`. */
    readonly channel: Schema.optionalKey<Schema.Literals<readonly ["latest", "nightly"]>>;
    readonly targetVersion: Schema.optionalKey<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
}>;
export type DesktopTelemetryRequestDesktopUpdate = typeof DesktopTelemetryRequestDesktopUpdate.Type;
export declare const DesktopTelemetryCommitDesktopUpdate: Schema.Struct<{
    readonly version: Schema.Literal<1>;
    readonly type: Schema.Literal<"commitDesktopUpdate">;
    readonly requestId: Schema.decodeTo<Schema.String, Schema.String, never, never>;
}>;
export type DesktopTelemetryCommitDesktopUpdate = typeof DesktopTelemetryCommitDesktopUpdate.Type;
export declare const DesktopTelemetryCancelDesktopUpdate: Schema.Struct<{
    readonly version: Schema.Literal<1>;
    readonly type: Schema.Literal<"cancelDesktopUpdate">;
    readonly requestId: Schema.decodeTo<Schema.String, Schema.String, never, never>;
}>;
export type DesktopTelemetryCancelDesktopUpdate = typeof DesktopTelemetryCancelDesktopUpdate.Type;
/** The server accepts requests; the desktop treats this as backend readiness. */
export declare const DesktopTelemetryServerReady: Schema.Struct<{
    readonly version: Schema.Literal<1>;
    readonly type: Schema.Literal<"serverReady">;
}>;
export type DesktopTelemetryServerReady = typeof DesktopTelemetryServerReady.Type;
/** Selects the file in the running Explorer; `explorer.exe /select` leaves a process behind per reveal. */
export declare const DesktopTelemetryRevealItemInFolder: Schema.Struct<{
    readonly version: Schema.Literal<1>;
    readonly type: Schema.Literal<"revealItemInFolder">;
    readonly path: Schema.NonEmptyString;
}>;
export declare const DesktopTelemetryControlMessage: Schema.Union<readonly [Schema.Struct<{
    readonly version: Schema.Literal<1>;
    readonly type: Schema.Literal<"serverReady">;
}>, Schema.Struct<{
    readonly version: Schema.Literal<1>;
    readonly type: Schema.Literal<"revealItemInFolder">;
    readonly path: Schema.NonEmptyString;
}>, Schema.Struct<{
    readonly version: Schema.Literal<1>;
    readonly type: Schema.Literal<"setDiagnosticsDemand">;
    readonly enabled: Schema.Boolean;
}>, Schema.Struct<{
    readonly version: Schema.Literal<1>;
    readonly type: Schema.Literal<"setHostPowerIntervals">;
    readonly activeIntervalMs: Schema.Int;
    readonly idleIntervalMs: Schema.Int;
}>, Schema.Struct<{
    readonly version: Schema.Literal<1>;
    readonly type: Schema.Literal<"requestDesktopUpdate">;
    readonly requestId: Schema.decodeTo<Schema.String, Schema.String, never, never>;
    /** A track switch: move to this channel first, and install only `targetVersion`. */
    readonly channel: Schema.optionalKey<Schema.Literals<readonly ["latest", "nightly"]>>;
    readonly targetVersion: Schema.optionalKey<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
}>, Schema.Struct<{
    readonly version: Schema.Literal<1>;
    readonly type: Schema.Literal<"commitDesktopUpdate">;
    readonly requestId: Schema.decodeTo<Schema.String, Schema.String, never, never>;
}>, Schema.Struct<{
    readonly version: Schema.Literal<1>;
    readonly type: Schema.Literal<"cancelDesktopUpdate">;
    readonly requestId: Schema.decodeTo<Schema.String, Schema.String, never, never>;
}>]>;
export type DesktopTelemetryControlMessage = typeof DesktopTelemetryControlMessage.Type;
export declare const ResourceTelemetryProcess: Schema.Struct<{
    readonly identity: Schema.Struct<{
        readonly pid: Schema.Int;
        readonly startTimeMs: Schema.Int;
    }>;
    readonly ppid: Schema.Int;
    readonly childPids: Schema.$Array<Schema.Int>;
    readonly depth: Schema.Int;
    readonly name: Schema.String;
    readonly command: Schema.String;
    readonly status: Schema.String;
    readonly category: Schema.Literals<readonly ["server", "server-child", "provider-root", "terminal-root", "electron-main", "electron-renderer", "electron-gpu", "electron-utility", "resource-monitor", "unknown-t3"]>;
    readonly electronType: Schema.optionalKey<Schema.Literals<readonly ["Browser", "Tab", "Utility", "Zygote", "Sandbox helper", "GPU", "Pepper Plugin", "Pepper Plugin Broker", "Unknown"]>>;
    readonly electronServiceName: Schema.optionalKey<Schema.String>;
    readonly cpuPercent: Schema.Number;
    readonly cpuTimeMs: Schema.Int;
    readonly residentBytes: Schema.Int;
    readonly peakResidentBytes: Schema.Int;
    readonly virtualBytes: Schema.Int;
    readonly ioReadBytes: Schema.Int;
    readonly ioWriteBytes: Schema.Int;
    readonly ioReadBytesPerSecond: Schema.Number;
    readonly ioWriteBytesPerSecond: Schema.Number;
    readonly ioSemantics: Schema.Literals<readonly ["storage", "logical", "all-io", "unavailable"]>;
    readonly idleWakeupsPerSecond: Schema.optionalKey<Schema.Number>;
    readonly runTimeMs: Schema.Int;
    readonly firstSeenAt: Schema.DateTimeUtc;
    readonly lastSeenAt: Schema.DateTimeUtc;
}>;
export type ResourceTelemetryProcess = typeof ResourceTelemetryProcess.Type;
export declare const ResourceTelemetryAggregate: Schema.Struct<{
    readonly processCount: Schema.Int;
    readonly currentCpuPercent: Schema.Number;
    readonly cpuTimeMs: Schema.Int;
    readonly currentRssBytes: Schema.Int;
    readonly peakRssBytes: Schema.Int;
    readonly ioReadBytes: Schema.Int;
    readonly ioWriteBytes: Schema.Int;
    readonly ioReadBytesPerSecond: Schema.Number;
    readonly ioWriteBytesPerSecond: Schema.Number;
    readonly processStarts: Schema.Int;
    readonly processExits: Schema.Int;
}>;
export type ResourceTelemetryAggregate = typeof ResourceTelemetryAggregate.Type;
export declare const ResourceTelemetryGroups: Schema.Struct<{
    readonly backend: Schema.Struct<{
        readonly processCount: Schema.Int;
        readonly currentCpuPercent: Schema.Number;
        readonly cpuTimeMs: Schema.Int;
        readonly currentRssBytes: Schema.Int;
        readonly peakRssBytes: Schema.Int;
        readonly ioReadBytes: Schema.Int;
        readonly ioWriteBytes: Schema.Int;
        readonly ioReadBytesPerSecond: Schema.Number;
        readonly ioWriteBytesPerSecond: Schema.Number;
        readonly processStarts: Schema.Int;
        readonly processExits: Schema.Int;
    }>;
    readonly electron: Schema.Struct<{
        readonly processCount: Schema.Int;
        readonly currentCpuPercent: Schema.Number;
        readonly cpuTimeMs: Schema.Int;
        readonly currentRssBytes: Schema.Int;
        readonly peakRssBytes: Schema.Int;
        readonly ioReadBytes: Schema.Int;
        readonly ioWriteBytes: Schema.Int;
        readonly ioReadBytesPerSecond: Schema.Number;
        readonly ioWriteBytesPerSecond: Schema.Number;
        readonly processStarts: Schema.Int;
        readonly processExits: Schema.Int;
    }>;
    readonly monitor: Schema.Struct<{
        readonly processCount: Schema.Int;
        readonly currentCpuPercent: Schema.Number;
        readonly cpuTimeMs: Schema.Int;
        readonly currentRssBytes: Schema.Int;
        readonly peakRssBytes: Schema.Int;
        readonly ioReadBytes: Schema.Int;
        readonly ioWriteBytes: Schema.Int;
        readonly ioReadBytesPerSecond: Schema.Number;
        readonly ioWriteBytesPerSecond: Schema.Number;
        readonly processStarts: Schema.Int;
        readonly processExits: Schema.Int;
    }>;
    readonly allT3: Schema.Struct<{
        readonly processCount: Schema.Int;
        readonly currentCpuPercent: Schema.Number;
        readonly cpuTimeMs: Schema.Int;
        readonly currentRssBytes: Schema.Int;
        readonly peakRssBytes: Schema.Int;
        readonly ioReadBytes: Schema.Int;
        readonly ioWriteBytes: Schema.Int;
        readonly ioReadBytesPerSecond: Schema.Number;
        readonly ioWriteBytesPerSecond: Schema.Number;
        readonly processStarts: Schema.Int;
        readonly processExits: Schema.Int;
    }>;
}>;
export type ResourceTelemetryGroups = typeof ResourceTelemetryGroups.Type;
export declare const ResourceTelemetrySourceHealth: Schema.Struct<{
    readonly status: Schema.Literals<readonly ["starting", "healthy", "degraded", "unavailable", "stopped"]>;
    readonly lastSampleAt: Schema.Option<Schema.DateTimeUtc>;
    readonly lastError: Schema.Option<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
}>;
export type ResourceTelemetrySourceHealth = typeof ResourceTelemetrySourceHealth.Type;
export declare const ResourceTelemetryHealth: Schema.Struct<{
    readonly native: Schema.Struct<{
        readonly status: Schema.Literals<readonly ["starting", "healthy", "degraded", "unavailable", "stopped"]>;
        readonly lastSampleAt: Schema.Option<Schema.DateTimeUtc>;
        readonly lastError: Schema.Option<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
    }>;
    readonly desktop: Schema.Struct<{
        readonly status: Schema.Literals<readonly ["starting", "healthy", "degraded", "unavailable", "stopped"]>;
        readonly lastSampleAt: Schema.Option<Schema.DateTimeUtc>;
        readonly lastError: Schema.Option<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
    }>;
    readonly sidecarVersion: Schema.Option<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
    readonly sidecarPid: Schema.Option<Schema.Int>;
    readonly restartCount: Schema.Int;
    readonly collectionDurationMicros: Schema.Int;
    readonly scannedProcessCount: Schema.Int;
    readonly retainedProcessCount: Schema.Int;
    readonly inaccessibleProcessCount: Schema.Int;
}>;
export type ResourceTelemetryHealth = typeof ResourceTelemetryHealth.Type;
export declare const ResourceAttributionEntry: Schema.Struct<{
    readonly component: Schema.decodeTo<Schema.String, Schema.String, never, never>;
    readonly operation: Schema.decodeTo<Schema.String, Schema.String, never, never>;
    readonly logicalReadBytes: Schema.Int;
    readonly logicalWriteBytes: Schema.Int;
    readonly count: Schema.Int;
    readonly durationMs: Schema.Int;
}>;
export type ResourceAttributionEntry = typeof ResourceAttributionEntry.Type;
export declare const ResourceAttributionSnapshot: Schema.Struct<{
    readonly readAt: Schema.DateTimeUtc;
    readonly entries: Schema.$Array<Schema.Struct<{
        readonly component: Schema.decodeTo<Schema.String, Schema.String, never, never>;
        readonly operation: Schema.decodeTo<Schema.String, Schema.String, never, never>;
        readonly logicalReadBytes: Schema.Int;
        readonly logicalWriteBytes: Schema.Int;
        readonly count: Schema.Int;
        readonly durationMs: Schema.Int;
    }>>;
}>;
export type ResourceAttributionSnapshot = typeof ResourceAttributionSnapshot.Type;
export declare const ResourceTelemetrySnapshot: Schema.Struct<{
    readonly readAt: Schema.DateTimeUtc;
    readonly sampleIntervalMs: Schema.Int;
    readonly processes: Schema.$Array<Schema.Struct<{
        readonly identity: Schema.Struct<{
            readonly pid: Schema.Int;
            readonly startTimeMs: Schema.Int;
        }>;
        readonly ppid: Schema.Int;
        readonly childPids: Schema.$Array<Schema.Int>;
        readonly depth: Schema.Int;
        readonly name: Schema.String;
        readonly command: Schema.String;
        readonly status: Schema.String;
        readonly category: Schema.Literals<readonly ["server", "server-child", "provider-root", "terminal-root", "electron-main", "electron-renderer", "electron-gpu", "electron-utility", "resource-monitor", "unknown-t3"]>;
        readonly electronType: Schema.optionalKey<Schema.Literals<readonly ["Browser", "Tab", "Utility", "Zygote", "Sandbox helper", "GPU", "Pepper Plugin", "Pepper Plugin Broker", "Unknown"]>>;
        readonly electronServiceName: Schema.optionalKey<Schema.String>;
        readonly cpuPercent: Schema.Number;
        readonly cpuTimeMs: Schema.Int;
        readonly residentBytes: Schema.Int;
        readonly peakResidentBytes: Schema.Int;
        readonly virtualBytes: Schema.Int;
        readonly ioReadBytes: Schema.Int;
        readonly ioWriteBytes: Schema.Int;
        readonly ioReadBytesPerSecond: Schema.Number;
        readonly ioWriteBytesPerSecond: Schema.Number;
        readonly ioSemantics: Schema.Literals<readonly ["storage", "logical", "all-io", "unavailable"]>;
        readonly idleWakeupsPerSecond: Schema.optionalKey<Schema.Number>;
        readonly runTimeMs: Schema.Int;
        readonly firstSeenAt: Schema.DateTimeUtc;
        readonly lastSeenAt: Schema.DateTimeUtc;
    }>>;
    readonly groups: Schema.Struct<{
        readonly backend: Schema.Struct<{
            readonly processCount: Schema.Int;
            readonly currentCpuPercent: Schema.Number;
            readonly cpuTimeMs: Schema.Int;
            readonly currentRssBytes: Schema.Int;
            readonly peakRssBytes: Schema.Int;
            readonly ioReadBytes: Schema.Int;
            readonly ioWriteBytes: Schema.Int;
            readonly ioReadBytesPerSecond: Schema.Number;
            readonly ioWriteBytesPerSecond: Schema.Number;
            readonly processStarts: Schema.Int;
            readonly processExits: Schema.Int;
        }>;
        readonly electron: Schema.Struct<{
            readonly processCount: Schema.Int;
            readonly currentCpuPercent: Schema.Number;
            readonly cpuTimeMs: Schema.Int;
            readonly currentRssBytes: Schema.Int;
            readonly peakRssBytes: Schema.Int;
            readonly ioReadBytes: Schema.Int;
            readonly ioWriteBytes: Schema.Int;
            readonly ioReadBytesPerSecond: Schema.Number;
            readonly ioWriteBytesPerSecond: Schema.Number;
            readonly processStarts: Schema.Int;
            readonly processExits: Schema.Int;
        }>;
        readonly monitor: Schema.Struct<{
            readonly processCount: Schema.Int;
            readonly currentCpuPercent: Schema.Number;
            readonly cpuTimeMs: Schema.Int;
            readonly currentRssBytes: Schema.Int;
            readonly peakRssBytes: Schema.Int;
            readonly ioReadBytes: Schema.Int;
            readonly ioWriteBytes: Schema.Int;
            readonly ioReadBytesPerSecond: Schema.Number;
            readonly ioWriteBytesPerSecond: Schema.Number;
            readonly processStarts: Schema.Int;
            readonly processExits: Schema.Int;
        }>;
        readonly allT3: Schema.Struct<{
            readonly processCount: Schema.Int;
            readonly currentCpuPercent: Schema.Number;
            readonly cpuTimeMs: Schema.Int;
            readonly currentRssBytes: Schema.Int;
            readonly peakRssBytes: Schema.Int;
            readonly ioReadBytes: Schema.Int;
            readonly ioWriteBytes: Schema.Int;
            readonly ioReadBytesPerSecond: Schema.Number;
            readonly ioWriteBytesPerSecond: Schema.Number;
            readonly processStarts: Schema.Int;
            readonly processExits: Schema.Int;
        }>;
    }>;
    readonly power: Schema.Struct<{
        readonly source: Schema.Literals<readonly ["unknown", "node-macos-shell", "node-macos-native", "node-linux", "node-windows", "electron-main"]>;
        readonly idle: Schema.Literals<readonly ["true", "false", "unknown"]>;
        readonly idleSeconds: Schema.NullOr<Schema.Number>;
        readonly locked: Schema.Literals<readonly ["true", "false", "unknown"]>;
        readonly suspended: Schema.Boolean;
        readonly onBattery: Schema.Literals<readonly ["true", "false", "unknown"]>;
        readonly lowPowerMode: Schema.Literals<readonly ["true", "false", "unknown"]>;
        readonly thermalState: Schema.Literals<readonly ["unknown", "nominal", "fair", "serious", "critical"]>;
        readonly stale: Schema.Boolean;
        readonly updatedAt: Schema.DateTimeUtc;
    }>;
    readonly speedLimitPercent: Schema.Option<Schema.Number>;
    readonly attribution: Schema.Struct<{
        readonly readAt: Schema.DateTimeUtc;
        readonly entries: Schema.$Array<Schema.Struct<{
            readonly component: Schema.decodeTo<Schema.String, Schema.String, never, never>;
            readonly operation: Schema.decodeTo<Schema.String, Schema.String, never, never>;
            readonly logicalReadBytes: Schema.Int;
            readonly logicalWriteBytes: Schema.Int;
            readonly count: Schema.Int;
            readonly durationMs: Schema.Int;
        }>>;
    }>;
    readonly health: Schema.Struct<{
        readonly native: Schema.Struct<{
            readonly status: Schema.Literals<readonly ["starting", "healthy", "degraded", "unavailable", "stopped"]>;
            readonly lastSampleAt: Schema.Option<Schema.DateTimeUtc>;
            readonly lastError: Schema.Option<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
        }>;
        readonly desktop: Schema.Struct<{
            readonly status: Schema.Literals<readonly ["starting", "healthy", "degraded", "unavailable", "stopped"]>;
            readonly lastSampleAt: Schema.Option<Schema.DateTimeUtc>;
            readonly lastError: Schema.Option<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
        }>;
        readonly sidecarVersion: Schema.Option<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
        readonly sidecarPid: Schema.Option<Schema.Int>;
        readonly restartCount: Schema.Int;
        readonly collectionDurationMicros: Schema.Int;
        readonly scannedProcessCount: Schema.Int;
        readonly retainedProcessCount: Schema.Int;
        readonly inaccessibleProcessCount: Schema.Int;
    }>;
}>;
export type ResourceTelemetrySnapshot = typeof ResourceTelemetrySnapshot.Type;
export declare const ResourceTelemetryHistoryInput: Schema.Struct<{
    readonly windowMs: Schema.Int;
    readonly bucketMs: Schema.Int;
    /** Epoch milliseconds cursor; when set inside the window, returns only buckets covering and after it. */
    readonly sinceTimestamp: Schema.optional<Schema.Int>;
}>;
export type ResourceTelemetryHistoryInput = typeof ResourceTelemetryHistoryInput.Type;
export declare const ResourceTelemetryHistoryBucket: Schema.Struct<{
    readonly startedAt: Schema.DateTimeUtc;
    readonly endedAt: Schema.DateTimeUtc;
    readonly avgCpuPercent: Schema.Number;
    readonly maxCpuPercent: Schema.Number;
    readonly maxRssBytes: Schema.Int;
    readonly ioReadBytes: Schema.Int;
    readonly ioWriteBytes: Schema.Int;
    readonly maxProcessCount: Schema.Int;
}>;
export type ResourceTelemetryHistoryBucket = typeof ResourceTelemetryHistoryBucket.Type;
export declare const ResourceTelemetryProcessSummary: Schema.Struct<{
    readonly identity: Schema.Struct<{
        readonly pid: Schema.Int;
        readonly startTimeMs: Schema.Int;
    }>;
    readonly ppid: Schema.Int;
    readonly depth: Schema.Int;
    readonly name: Schema.String;
    readonly command: Schema.String;
    readonly category: Schema.Literals<readonly ["server", "server-child", "provider-root", "terminal-root", "electron-main", "electron-renderer", "electron-gpu", "electron-utility", "resource-monitor", "unknown-t3"]>;
    readonly firstSeenAt: Schema.DateTimeUtc;
    readonly lastSeenAt: Schema.DateTimeUtc;
    readonly currentCpuPercent: Schema.Number;
    readonly avgCpuPercent: Schema.Number;
    readonly maxCpuPercent: Schema.Number;
    readonly cpuTimeMs: Schema.Int;
    readonly currentRssBytes: Schema.Int;
    readonly peakRssBytes: Schema.Int;
    readonly ioReadBytes: Schema.Int;
    readonly ioWriteBytes: Schema.Int;
    readonly ioSemantics: Schema.Literals<readonly ["storage", "logical", "all-io", "unavailable"]>;
    readonly sampleCount: Schema.Int;
}>;
export type ResourceTelemetryProcessSummary = typeof ResourceTelemetryProcessSummary.Type;
export declare const ResourceTelemetryHistory: Schema.Struct<{
    readonly readAt: Schema.DateTimeUtc;
    readonly windowMs: Schema.Int;
    readonly bucketMs: Schema.Int;
    readonly sampleIntervalMs: Schema.Int;
    readonly retainedSampleCount: Schema.Int;
    readonly buckets: Schema.$Array<Schema.Struct<{
        readonly startedAt: Schema.DateTimeUtc;
        readonly endedAt: Schema.DateTimeUtc;
        readonly avgCpuPercent: Schema.Number;
        readonly maxCpuPercent: Schema.Number;
        readonly maxRssBytes: Schema.Int;
        readonly ioReadBytes: Schema.Int;
        readonly ioWriteBytes: Schema.Int;
        readonly maxProcessCount: Schema.Int;
    }>>;
    readonly topProcesses: Schema.$Array<Schema.Struct<{
        readonly identity: Schema.Struct<{
            readonly pid: Schema.Int;
            readonly startTimeMs: Schema.Int;
        }>;
        readonly ppid: Schema.Int;
        readonly depth: Schema.Int;
        readonly name: Schema.String;
        readonly command: Schema.String;
        readonly category: Schema.Literals<readonly ["server", "server-child", "provider-root", "terminal-root", "electron-main", "electron-renderer", "electron-gpu", "electron-utility", "resource-monitor", "unknown-t3"]>;
        readonly firstSeenAt: Schema.DateTimeUtc;
        readonly lastSeenAt: Schema.DateTimeUtc;
        readonly currentCpuPercent: Schema.Number;
        readonly avgCpuPercent: Schema.Number;
        readonly maxCpuPercent: Schema.Number;
        readonly cpuTimeMs: Schema.Int;
        readonly currentRssBytes: Schema.Int;
        readonly peakRssBytes: Schema.Int;
        readonly ioReadBytes: Schema.Int;
        readonly ioWriteBytes: Schema.Int;
        readonly ioSemantics: Schema.Literals<readonly ["storage", "logical", "all-io", "unavailable"]>;
        readonly sampleCount: Schema.Int;
    }>>;
    readonly health: Schema.Struct<{
        readonly native: Schema.Struct<{
            readonly status: Schema.Literals<readonly ["starting", "healthy", "degraded", "unavailable", "stopped"]>;
            readonly lastSampleAt: Schema.Option<Schema.DateTimeUtc>;
            readonly lastError: Schema.Option<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
        }>;
        readonly desktop: Schema.Struct<{
            readonly status: Schema.Literals<readonly ["starting", "healthy", "degraded", "unavailable", "stopped"]>;
            readonly lastSampleAt: Schema.Option<Schema.DateTimeUtc>;
            readonly lastError: Schema.Option<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
        }>;
        readonly sidecarVersion: Schema.Option<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
        readonly sidecarPid: Schema.Option<Schema.Int>;
        readonly restartCount: Schema.Int;
        readonly collectionDurationMicros: Schema.Int;
        readonly scannedProcessCount: Schema.Int;
        readonly retainedProcessCount: Schema.Int;
        readonly inaccessibleProcessCount: Schema.Int;
    }>;
    /** True when `buckets` contains only the recomputed leading boundary and incremental tail for `sinceTimestamp`. */
    readonly incremental: Schema.optional<Schema.Boolean>;
}>;
export type ResourceTelemetryHistory = typeof ResourceTelemetryHistory.Type;
export declare const ResourceTelemetryRetryResult: Schema.Struct<{
    readonly accepted: Schema.Boolean;
    readonly snapshot: Schema.Struct<{
        readonly readAt: Schema.DateTimeUtc;
        readonly sampleIntervalMs: Schema.Int;
        readonly processes: Schema.$Array<Schema.Struct<{
            readonly identity: Schema.Struct<{
                readonly pid: Schema.Int;
                readonly startTimeMs: Schema.Int;
            }>;
            readonly ppid: Schema.Int;
            readonly childPids: Schema.$Array<Schema.Int>;
            readonly depth: Schema.Int;
            readonly name: Schema.String;
            readonly command: Schema.String;
            readonly status: Schema.String;
            readonly category: Schema.Literals<readonly ["server", "server-child", "provider-root", "terminal-root", "electron-main", "electron-renderer", "electron-gpu", "electron-utility", "resource-monitor", "unknown-t3"]>;
            readonly electronType: Schema.optionalKey<Schema.Literals<readonly ["Browser", "Tab", "Utility", "Zygote", "Sandbox helper", "GPU", "Pepper Plugin", "Pepper Plugin Broker", "Unknown"]>>;
            readonly electronServiceName: Schema.optionalKey<Schema.String>;
            readonly cpuPercent: Schema.Number;
            readonly cpuTimeMs: Schema.Int;
            readonly residentBytes: Schema.Int;
            readonly peakResidentBytes: Schema.Int;
            readonly virtualBytes: Schema.Int;
            readonly ioReadBytes: Schema.Int;
            readonly ioWriteBytes: Schema.Int;
            readonly ioReadBytesPerSecond: Schema.Number;
            readonly ioWriteBytesPerSecond: Schema.Number;
            readonly ioSemantics: Schema.Literals<readonly ["storage", "logical", "all-io", "unavailable"]>;
            readonly idleWakeupsPerSecond: Schema.optionalKey<Schema.Number>;
            readonly runTimeMs: Schema.Int;
            readonly firstSeenAt: Schema.DateTimeUtc;
            readonly lastSeenAt: Schema.DateTimeUtc;
        }>>;
        readonly groups: Schema.Struct<{
            readonly backend: Schema.Struct<{
                readonly processCount: Schema.Int;
                readonly currentCpuPercent: Schema.Number;
                readonly cpuTimeMs: Schema.Int;
                readonly currentRssBytes: Schema.Int;
                readonly peakRssBytes: Schema.Int;
                readonly ioReadBytes: Schema.Int;
                readonly ioWriteBytes: Schema.Int;
                readonly ioReadBytesPerSecond: Schema.Number;
                readonly ioWriteBytesPerSecond: Schema.Number;
                readonly processStarts: Schema.Int;
                readonly processExits: Schema.Int;
            }>;
            readonly electron: Schema.Struct<{
                readonly processCount: Schema.Int;
                readonly currentCpuPercent: Schema.Number;
                readonly cpuTimeMs: Schema.Int;
                readonly currentRssBytes: Schema.Int;
                readonly peakRssBytes: Schema.Int;
                readonly ioReadBytes: Schema.Int;
                readonly ioWriteBytes: Schema.Int;
                readonly ioReadBytesPerSecond: Schema.Number;
                readonly ioWriteBytesPerSecond: Schema.Number;
                readonly processStarts: Schema.Int;
                readonly processExits: Schema.Int;
            }>;
            readonly monitor: Schema.Struct<{
                readonly processCount: Schema.Int;
                readonly currentCpuPercent: Schema.Number;
                readonly cpuTimeMs: Schema.Int;
                readonly currentRssBytes: Schema.Int;
                readonly peakRssBytes: Schema.Int;
                readonly ioReadBytes: Schema.Int;
                readonly ioWriteBytes: Schema.Int;
                readonly ioReadBytesPerSecond: Schema.Number;
                readonly ioWriteBytesPerSecond: Schema.Number;
                readonly processStarts: Schema.Int;
                readonly processExits: Schema.Int;
            }>;
            readonly allT3: Schema.Struct<{
                readonly processCount: Schema.Int;
                readonly currentCpuPercent: Schema.Number;
                readonly cpuTimeMs: Schema.Int;
                readonly currentRssBytes: Schema.Int;
                readonly peakRssBytes: Schema.Int;
                readonly ioReadBytes: Schema.Int;
                readonly ioWriteBytes: Schema.Int;
                readonly ioReadBytesPerSecond: Schema.Number;
                readonly ioWriteBytesPerSecond: Schema.Number;
                readonly processStarts: Schema.Int;
                readonly processExits: Schema.Int;
            }>;
        }>;
        readonly power: Schema.Struct<{
            readonly source: Schema.Literals<readonly ["unknown", "node-macos-shell", "node-macos-native", "node-linux", "node-windows", "electron-main"]>;
            readonly idle: Schema.Literals<readonly ["true", "false", "unknown"]>;
            readonly idleSeconds: Schema.NullOr<Schema.Number>;
            readonly locked: Schema.Literals<readonly ["true", "false", "unknown"]>;
            readonly suspended: Schema.Boolean;
            readonly onBattery: Schema.Literals<readonly ["true", "false", "unknown"]>;
            readonly lowPowerMode: Schema.Literals<readonly ["true", "false", "unknown"]>;
            readonly thermalState: Schema.Literals<readonly ["unknown", "nominal", "fair", "serious", "critical"]>;
            readonly stale: Schema.Boolean;
            readonly updatedAt: Schema.DateTimeUtc;
        }>;
        readonly speedLimitPercent: Schema.Option<Schema.Number>;
        readonly attribution: Schema.Struct<{
            readonly readAt: Schema.DateTimeUtc;
            readonly entries: Schema.$Array<Schema.Struct<{
                readonly component: Schema.decodeTo<Schema.String, Schema.String, never, never>;
                readonly operation: Schema.decodeTo<Schema.String, Schema.String, never, never>;
                readonly logicalReadBytes: Schema.Int;
                readonly logicalWriteBytes: Schema.Int;
                readonly count: Schema.Int;
                readonly durationMs: Schema.Int;
            }>>;
        }>;
        readonly health: Schema.Struct<{
            readonly native: Schema.Struct<{
                readonly status: Schema.Literals<readonly ["starting", "healthy", "degraded", "unavailable", "stopped"]>;
                readonly lastSampleAt: Schema.Option<Schema.DateTimeUtc>;
                readonly lastError: Schema.Option<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
            }>;
            readonly desktop: Schema.Struct<{
                readonly status: Schema.Literals<readonly ["starting", "healthy", "degraded", "unavailable", "stopped"]>;
                readonly lastSampleAt: Schema.Option<Schema.DateTimeUtc>;
                readonly lastError: Schema.Option<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
            }>;
            readonly sidecarVersion: Schema.Option<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
            readonly sidecarPid: Schema.Option<Schema.Int>;
            readonly restartCount: Schema.Int;
            readonly collectionDurationMicros: Schema.Int;
            readonly scannedProcessCount: Schema.Int;
            readonly retainedProcessCount: Schema.Int;
            readonly inaccessibleProcessCount: Schema.Int;
        }>;
    }>;
}>;
export type ResourceTelemetryRetryResult = typeof ResourceTelemetryRetryResult.Type;
