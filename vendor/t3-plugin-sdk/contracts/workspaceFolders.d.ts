import * as Schema from "effect/Schema";
/** `git` folders are repositories with their own history; `plain` folders are only files. */
export declare const WorkspaceFolderState: Schema.Literals<readonly ["git", "plain", "missing"]>;
export type WorkspaceFolderState = typeof WorkspaceFolderState.Type;
export declare const WorkspaceFolder: Schema.Struct<{
    readonly name: Schema.decodeTo<Schema.String, Schema.String, never, never>;
    readonly path: Schema.compose<Schema.toType<Schema.decodeTo<Schema.String, Schema.String, never, never>>, Schema.String>;
    readonly state: Schema.Literals<readonly ["git", "plain", "missing"]>;
    /** Found inside the project folder by the server, not added by someone. */
    readonly discovered: Schema.optional<Schema.Boolean>;
    /** False for a `git` folder with no commit yet, which a worktree has nothing to check out of. */
    readonly hasCommits: Schema.optional<Schema.Boolean>;
}>;
export type WorkspaceFolder = typeof WorkspaceFolder.Type;
export declare const WorkspaceListFoldersInput: Schema.Struct<{
    readonly projectId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ProjectId">;
}>;
export type WorkspaceListFoldersInput = typeof WorkspaceListFoldersInput.Type;
export declare const WorkspaceListFoldersResult: Schema.Struct<{
    /** The repositories found inside the project folder now, then the folders someone added. */
    readonly folders: Schema.$Array<Schema.Struct<{
        readonly name: Schema.decodeTo<Schema.String, Schema.String, never, never>;
        readonly path: Schema.compose<Schema.toType<Schema.decodeTo<Schema.String, Schema.String, never, never>>, Schema.String>;
        readonly state: Schema.Literals<readonly ["git", "plain", "missing"]>;
        /** Found inside the project folder by the server, not added by someone. */
        readonly discovered: Schema.optional<Schema.Boolean>;
        /** False for a `git` folder with no commit yet, which a worktree has nothing to check out of. */
        readonly hasCommits: Schema.optional<Schema.Boolean>;
    }>>;
}>;
export type WorkspaceListFoldersResult = typeof WorkspaceListFoldersResult.Type;
export declare const WorkspaceScanFoldersInput: Schema.Struct<{
    readonly workspaceRoot: Schema.decodeTo<Schema.String, Schema.String, never, never>;
}>;
export type WorkspaceScanFoldersInput = typeof WorkspaceScanFoldersInput.Type;
export declare const WorkspaceScannedFolder: Schema.Struct<{
    /** Absolute path on the environment. */
    readonly path: Schema.decodeTo<Schema.String, Schema.String, never, never>;
    readonly name: Schema.decodeTo<Schema.String, Schema.String, never, never>;
    readonly isGitRepository: Schema.Boolean;
    /** `child` sits one level under the scanned folder; `code-workspace` came from that file. */
    readonly source: Schema.Literals<readonly ["child", "code-workspace"]>;
}>;
export type WorkspaceScannedFolder = typeof WorkspaceScannedFolder.Type;
export declare const WorkspaceScanFoldersResult: Schema.Struct<{
    /** Resolved path of the scanned folder. */
    readonly workspaceRoot: Schema.decodeTo<Schema.String, Schema.String, never, never>;
    readonly isGitRepository: Schema.Boolean;
    /** The `.code-workspace` file the listed folders came from, when one was read. */
    readonly codeWorkspaceFile: Schema.NullOr<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
    readonly folders: Schema.$Array<Schema.Struct<{
        /** Absolute path on the environment. */
        readonly path: Schema.decodeTo<Schema.String, Schema.String, never, never>;
        readonly name: Schema.decodeTo<Schema.String, Schema.String, never, never>;
        readonly isGitRepository: Schema.Boolean;
        /** `child` sits one level under the scanned folder; `code-workspace` came from that file. */
        readonly source: Schema.Literals<readonly ["child", "code-workspace"]>;
    }>>;
}>;
export type WorkspaceScanFoldersResult = typeof WorkspaceScanFoldersResult.Type;
/** A new worktree thread isolates every tracked repository by default only up to this many. */
export declare const TASK_FOLDER_DEFAULT_REPOSITORIES_MAX = 8;
/** A tracked repository's own worktree inside a thread's task folder. */
export declare const TaskFolderRepository: Schema.Struct<{
    /** The tracked folder's path, as the project stores it. */
    readonly repositoryPath: Schema.compose<Schema.toType<Schema.decodeTo<Schema.String, Schema.String, never, never>>, Schema.String>;
    readonly worktreePath: Schema.compose<Schema.toType<Schema.decodeTo<Schema.String, Schema.String, never, never>>, Schema.String>;
    readonly name: Schema.decodeTo<Schema.String, Schema.String, never, never>;
}>;
export type TaskFolderRepository = typeof TaskFolderRepository.Type;
/**
 * The folder a worktree thread of a multi-repository project works in: the project folder and
 * each chosen repository at the same relative places, every repository on the thread's branch.
 */
export declare const TaskFolder: Schema.Struct<{
    readonly root: Schema.decodeTo<Schema.String, Schema.String, never, never>;
    readonly projectId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ProjectId">;
    /** The project folder this was laid out from. */
    readonly projectRoot: Schema.decodeTo<Schema.String, Schema.String, never, never>;
    /** The folder `root` stands in for: a path below it sits at the same place below `root`. */
    readonly anchor: Schema.decodeTo<Schema.String, Schema.String, never, never>;
    /** Where the project folder sits inside `root`: the thread's `worktreePath`. */
    readonly projectPath: Schema.decodeTo<Schema.String, Schema.String, never, never>;
    /** False when the project folder is not a repository: `projectPath` then links to its files. */
    readonly projectIsWorktree: Schema.Boolean;
    readonly repositories: Schema.$Array<Schema.Struct<{
        /** The tracked folder's path, as the project stores it. */
        readonly repositoryPath: Schema.compose<Schema.toType<Schema.decodeTo<Schema.String, Schema.String, never, never>>, Schema.String>;
        readonly worktreePath: Schema.compose<Schema.toType<Schema.decodeTo<Schema.String, Schema.String, never, never>>, Schema.String>;
        readonly name: Schema.decodeTo<Schema.String, Schema.String, never, never>;
    }>>;
}>;
export type TaskFolder = typeof TaskFolder.Type;
export declare const WorkspaceTaskFolderInput: Schema.Struct<{
    /** A thread's `worktreePath`, or any path inside its task folder. */
    readonly worktreePath: Schema.decodeTo<Schema.String, Schema.String, never, never>;
}>;
export type WorkspaceTaskFolderInput = typeof WorkspaceTaskFolderInput.Type;
export declare const WorkspaceTaskFolderResult: Schema.Struct<{
    /** Null for a thread whose worktree is a single checkout. */
    readonly taskFolder: Schema.NullOr<Schema.Struct<{
        readonly root: Schema.decodeTo<Schema.String, Schema.String, never, never>;
        readonly projectId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ProjectId">;
        /** The project folder this was laid out from. */
        readonly projectRoot: Schema.decodeTo<Schema.String, Schema.String, never, never>;
        /** The folder `root` stands in for: a path below it sits at the same place below `root`. */
        readonly anchor: Schema.decodeTo<Schema.String, Schema.String, never, never>;
        /** Where the project folder sits inside `root`: the thread's `worktreePath`. */
        readonly projectPath: Schema.decodeTo<Schema.String, Schema.String, never, never>;
        /** False when the project folder is not a repository: `projectPath` then links to its files. */
        readonly projectIsWorktree: Schema.Boolean;
        readonly repositories: Schema.$Array<Schema.Struct<{
            /** The tracked folder's path, as the project stores it. */
            readonly repositoryPath: Schema.compose<Schema.toType<Schema.decodeTo<Schema.String, Schema.String, never, never>>, Schema.String>;
            readonly worktreePath: Schema.compose<Schema.toType<Schema.decodeTo<Schema.String, Schema.String, never, never>>, Schema.String>;
            readonly name: Schema.decodeTo<Schema.String, Schema.String, never, never>;
        }>>;
    }>>;
}>;
export type WorkspaceTaskFolderResult = typeof WorkspaceTaskFolderResult.Type;
export declare const WorkspaceAddTaskFolderRepositoryInput: Schema.Struct<{
    readonly threadId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ThreadId">;
    /** One of the project's tracked Git folders. */
    readonly repositoryPath: Schema.compose<Schema.toType<Schema.decodeTo<Schema.String, Schema.String, never, never>>, Schema.String>;
}>;
export type WorkspaceAddTaskFolderRepositoryInput = typeof WorkspaceAddTaskFolderRepositoryInput.Type;
export declare const WorktreeLayoutCommandKind: Schema.Literals<readonly ["create", "remove"]>;
export type WorktreeLayoutCommandKind = typeof WorktreeLayoutCommandKind.Type;
/** One of a project's `worktreeLayout` commands, as its `t3.json` holds it now. */
export declare const WorktreeLayoutCommand: Schema.Struct<{
    readonly kind: Schema.Literals<readonly ["create", "remove"]>;
    readonly command: Schema.String;
    /** A person approved this exact text for this project. */
    readonly approved: Schema.Boolean;
}>;
export type WorktreeLayoutCommand = typeof WorktreeLayoutCommand.Type;
export declare const WorkspaceLayoutCommandsInput: Schema.Struct<{
    readonly projectId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ProjectId">;
}>;
export type WorkspaceLayoutCommandsInput = typeof WorkspaceLayoutCommandsInput.Type;
export declare const WorkspaceLayoutCommandsResult: Schema.Struct<{
    /** Empty for a project that declares no `worktreeLayout`. */
    readonly commands: Schema.$Array<Schema.Struct<{
        readonly kind: Schema.Literals<readonly ["create", "remove"]>;
        readonly command: Schema.String;
        /** A person approved this exact text for this project. */
        readonly approved: Schema.Boolean;
    }>>;
}>;
export type WorkspaceLayoutCommandsResult = typeof WorkspaceLayoutCommandsResult.Type;
export declare const WorkspaceApproveLayoutCommandsInput: Schema.Struct<{
    readonly projectId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ProjectId">;
    readonly approvals: Schema.$Array<Schema.Struct<{
        readonly kind: Schema.Literals<readonly ["create", "remove"]>;
        /** The text the person was shown, so a file that changed since is not approved unseen. Null withdraws the approval. */
        readonly command: Schema.NullOr<Schema.String>;
    }>>;
}>;
export type WorkspaceApproveLayoutCommandsInput = typeof WorkspaceApproveLayoutCommandsInput.Type;
declare const TaskFolderError_base: Schema.Class<TaskFolderError, Schema.TaggedStruct<"TaskFolderError", {
    readonly operation: Schema.Literals<readonly ["plan", "create", "add-repository", "remove", "read", "approve"]>;
    readonly detail: Schema.String;
    readonly cause: Schema.optional<Schema.Defect>;
}>, import("effect/Cause").YieldableError>;
export declare class TaskFolderError extends TaskFolderError_base {
    get message(): string;
}
declare const WorkspaceFoldersError_base: Schema.Class<WorkspaceFoldersError, Schema.TaggedStruct<"WorkspaceFoldersError", {
    readonly operation: Schema.Literals<readonly ["list", "scan"]>;
    readonly detail: Schema.String;
}>, import("effect/Cause").YieldableError>;
export declare class WorkspaceFoldersError extends WorkspaceFoldersError_base {
    get message(): string;
}
export {};
