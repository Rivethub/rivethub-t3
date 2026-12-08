import * as Schema from "effect/Schema";
export declare const WorkflowRunStatus: Schema.Literals<readonly ["running", "waiting", "paused", "completed", "stopped", "skipped", "cancelled"]>;
export type WorkflowRunStatus = typeof WorkflowRunStatus.Type;
/**
 * The one thing a run is about, as the workflow declared it: an issue, a pull request, a thread
 * or a web address. Its `kind`, `key` and `address` read as a `WorkflowRunReference`'s.
 */
export declare const WorkflowRunSubject: Schema.Struct<{
    readonly kind: Schema.String;
    readonly key: Schema.String;
    readonly address: Schema.Codec<Schema.Json, Schema.Json, never, never>;
    /** Empty until something that touched it knew its title. */
    readonly title: Schema.String;
    readonly url: Schema.NullOr<Schema.String>;
}>;
export type WorkflowRunSubject = typeof WorkflowRunSubject.Type;
/**
 * Where a run is, in a line: how many of its steps finished and failed, and the step it is on
 * now. Lists draw progress from it without reading each run's steps.
 */
export declare const WorkflowRunProgress: Schema.Struct<{
    readonly done: Schema.Number;
    readonly failed: Schema.Number;
    /** The step started last, with what kind it is and where it stands. */
    readonly step: Schema.NullOr<Schema.Struct<{
        readonly name: Schema.String;
        readonly kind: Schema.String;
        readonly status: Schema.String;
        readonly startedAt: Schema.String;
    }>>;
}>;
export type WorkflowRunProgress = typeof WorkflowRunProgress.Type;
export declare const WorkflowRun: Schema.Struct<{
    readonly runId: Schema.String;
    readonly workflow: Schema.String;
    readonly version: Schema.Number;
    readonly title: Schema.String;
    readonly status: Schema.Literals<readonly ["running", "waiting", "paused", "completed", "stopped", "skipped", "cancelled"]>;
    /** Why it is paused, what it waits on, or how it ended. */
    readonly detail: Schema.NullOr<Schema.String>;
    readonly result: Schema.NullOr<Schema.Codec<Schema.Json, Schema.Json, never, never>>;
    /** How many times in a row it has been paused by a failing step. */
    readonly pauses: Schema.Number;
    /** Its version is no longer registered, so it cannot go on until that version is back. */
    readonly retired: Schema.Boolean;
    /** When a paused run is resumed without anyone asking; null when it waits for a person. */
    readonly resumesAt: Schema.NullOr<Schema.String>;
    /** The run that invoked this one and waits for it; null for a run started by itself. */
    readonly parentRunId: Schema.NullOr<Schema.String>;
    /** The step of that run this one was invoked as. */
    readonly parentStep: Schema.NullOr<Schema.String>;
    /** What the workflow tagged the run with, for filtering. Absent for a run with no tags. */
    readonly tags: Schema.optional<Schema.$Array<Schema.String>>;
    /** What the run is about. Absent for a run that declared nothing. */
    readonly subject: Schema.optional<Schema.Struct<{
        readonly kind: Schema.String;
        readonly key: Schema.String;
        readonly address: Schema.Codec<Schema.Json, Schema.Json, never, never>;
        /** Empty until something that touched it knew its title. */
        readonly title: Schema.String;
        readonly url: Schema.NullOr<Schema.String>;
    }>>;
    /** In lists only: where the run is. Absent for a run with no steps yet. */
    readonly progress: Schema.optional<Schema.Struct<{
        readonly done: Schema.Number;
        readonly failed: Schema.Number;
        /** The step started last, with what kind it is and where it stands. */
        readonly step: Schema.NullOr<Schema.Struct<{
            readonly name: Schema.String;
            readonly kind: Schema.String;
            readonly status: Schema.String;
            readonly startedAt: Schema.String;
        }>>;
    }>>;
    readonly startedAt: Schema.String;
    readonly updatedAt: Schema.String;
    readonly endedAt: Schema.NullOr<Schema.String>;
}>;
export type WorkflowRun = typeof WorkflowRun.Type;
export declare const WorkflowStep: Schema.Struct<{
    readonly name: Schema.String;
    readonly kind: Schema.Literals<readonly ["step", "wait", "agent", "ask", "sleep", "queue"]>;
    readonly status: Schema.Literals<readonly ["running", "completed", "failed"]>;
    readonly attempts: Schema.Number;
    readonly detail: Schema.NullOr<Schema.String>;
    /** The thread an agent step ran in. */
    readonly threadId: Schema.NullOr<Schema.String>;
    /** The linked environment that thread is in; null when it is this one. */
    readonly environmentId: Schema.NullOr<Schema.String>;
    /** What it produced: a step's value, an agent's data or reply, the answer to a question. */
    readonly result: Schema.NullOr<Schema.Codec<Schema.Json, Schema.Json, never, never>>;
    /** What an agent said in closing, when its result is data and not that reply. */
    readonly said: Schema.NullOr<Schema.String>;
    /** For a `queue` step still waiting, how many asked for a place in its pool before it. */
    readonly ahead: Schema.optional<Schema.Number>;
    readonly startedAt: Schema.String;
    readonly endedAt: Schema.NullOr<Schema.String>;
}>;
export type WorkflowStep = typeof WorkflowStep.Type;
/** A question a run asked. Answer it with a signal to its run and name. */
export declare const WorkflowQuestion: Schema.Struct<{
    readonly runId: Schema.String;
    readonly name: Schema.String;
    /** What `ask` was given: a title, the choices, and data to lay out. */
    readonly request: Schema.Codec<Schema.Json, Schema.Json, never, never>;
    /** The kind of question its workflow declared for it. Absent for a question asked without one. */
    readonly kind: Schema.optional<Schema.String>;
    readonly askedAt: Schema.String;
    /** The run's latest agent thread, for talking it through before answering. */
    readonly thread: Schema.NullOr<Schema.Struct<{
        readonly threadId: Schema.String;
        readonly environmentId: Schema.NullOr<Schema.String>;
    }>>;
}>;
export type WorkflowQuestion = typeof WorkflowQuestion.Type;
/** Where a workflow takes requests. `path` holds the hook's secret. */
export declare const WorkflowHook: Schema.Struct<{
    readonly workflow: Schema.String;
    readonly name: Schema.String;
    readonly path: Schema.String;
}>;
export type WorkflowHook = typeof WorkflowHook.Type;
/** What a client shows of workflows: recent runs, newest first, and the questions still open. */
/** A workflow this server has registered, at its newest version, and what starts it. */
export declare const WorkflowSummary: Schema.Struct<{
    readonly name: Schema.String;
    readonly version: Schema.Number;
    /** In words: "every 1h", "daily at 09:00", "webhook issues". Empty when only started by hand. */
    readonly triggers: Schema.$Array<Schema.String>;
    /** The kinds of question it declares, in that order, each with its label. Absent when none. */
    readonly asks: Schema.optional<Schema.$Array<Schema.Struct<{
        readonly kind: Schema.String;
        readonly label: Schema.String;
    }>>>;
}>;
export type WorkflowSummary = typeof WorkflowSummary.Type;
/** Something wrong with the definitions: in `file` when it is one file's, at `line` when it names one. */
export declare const WorkflowDefinitionProblem: Schema.Struct<{
    readonly message: Schema.String;
    readonly file: Schema.optional<Schema.String>;
    readonly line: Schema.optional<Schema.Number>;
}>;
export type WorkflowDefinitionProblem = typeof WorkflowDefinitionProblem.Type;
/** Which loading of the definitions file is running, and what is wrong with the file now. */
export declare const WorkflowDefinitionState: Schema.Struct<{
    /** Goes up whenever the file is loaded or found wrong, so a client knows to read it again. */
    readonly revision: Schema.Number;
    /** Why the file on disk is not what runs. The last version that loaded keeps running. */
    readonly problem: Schema.NullOr<Schema.String>;
}>;
export declare const WorkflowDefinitionFile: Schema.Struct<{
    readonly name: Schema.String;
    /** The file as it is on disk, which is not what runs while it has problems. */
    readonly source: Schema.String;
    /** The workflows its last good version defines, each as `name@version`. */
    readonly workflows: Schema.$Array<Schema.String>;
    readonly problems: Schema.$Array<Schema.Struct<{
        readonly message: Schema.String;
        readonly file: Schema.optional<Schema.String>;
        readonly line: Schema.optional<Schema.Number>;
    }>>;
}>;
export type WorkflowDefinitionFile = typeof WorkflowDefinitionFile.Type;
/** The files that define this server's workflows. */
export declare const WorkflowDefinitionFiles: Schema.Struct<{
    /** Goes up whenever the file is loaded or found wrong, so a client knows to read it again. */
    readonly revision: Schema.Number;
    /** Why the file on disk is not what runs. The last version that loaded keeps running. */
    readonly problem: Schema.NullOr<Schema.String>;
    /** The folder the files are in. */
    readonly directory: Schema.String;
    /** The server was pointed at one file: no file can be added beside it or taken away. */
    readonly single: Schema.Boolean;
    readonly files: Schema.$Array<Schema.Struct<{
        readonly name: Schema.String;
        /** The file as it is on disk, which is not what runs while it has problems. */
        readonly source: Schema.String;
        /** The workflows its last good version defines, each as `name@version`. */
        readonly workflows: Schema.$Array<Schema.String>;
        readonly problems: Schema.$Array<Schema.Struct<{
            readonly message: Schema.String;
            readonly file: Schema.optional<Schema.String>;
            readonly line: Schema.optional<Schema.Number>;
        }>>;
    }>>;
    /** What is wrong between files, such as one workflow defined in two of them. */
    readonly problems: Schema.$Array<Schema.Struct<{
        readonly message: Schema.String;
        readonly file: Schema.optional<Schema.String>;
        readonly line: Schema.optional<Schema.Number>;
    }>>;
}>;
export type WorkflowDefinitionFiles = typeof WorkflowDefinitionFiles.Type;
export declare const WorkflowDefinitionGetInput: Schema.Struct<{}>;
/** A file by its name in the folder. Saving a name that is not there yet makes the file. */
export declare const WorkflowDefinitionSaveInput: Schema.Struct<{
    readonly name: Schema.String;
    readonly source: Schema.String;
}>;
export declare const WorkflowDefinitionDeleteInput: Schema.Struct<{
    readonly name: Schema.String;
}>;
export declare const WorkflowDefinitionChangeResult: Schema.Struct<{
    /** The file was written or deleted. */
    readonly changed: Schema.Boolean;
    /** Empty when the change is what runs now. With `changed`, why it does not run yet. */
    readonly problems: Schema.$Array<Schema.Struct<{
        readonly message: Schema.String;
        readonly file: Schema.optional<Schema.String>;
        readonly line: Schema.optional<Schema.Number>;
    }>>;
}>;
export type WorkflowDefinitionChangeResult = typeof WorkflowDefinitionChangeResult.Type;
/**
 * What waits on a person that the list leaves out: it holds only the newest runs paused or with a
 * question open. `WorkflowCounts` counts them all.
 */
export declare const WorkflowRunsUnlisted: Schema.Struct<{
    readonly runs: Schema.Number;
    readonly questions: Schema.Number;
}>;
export type WorkflowRunsUnlisted = typeof WorkflowRunsUnlisted.Type;
export declare const WorkflowRunsSnapshot: Schema.Struct<{
    readonly workflows: Schema.$Array<Schema.Struct<{
        readonly name: Schema.String;
        readonly version: Schema.Number;
        /** In words: "every 1h", "daily at 09:00", "webhook issues". Empty when only started by hand. */
        readonly triggers: Schema.$Array<Schema.String>;
        /** The kinds of question it declares, in that order, each with its label. Absent when none. */
        readonly asks: Schema.optional<Schema.$Array<Schema.Struct<{
            readonly kind: Schema.String;
            readonly label: Schema.String;
        }>>>;
    }>>;
    /** In a list, a large `result` is cut to its first line; the run alone has all of it. */
    readonly runs: Schema.$Array<Schema.Struct<{
        readonly runId: Schema.String;
        readonly workflow: Schema.String;
        readonly version: Schema.Number;
        readonly title: Schema.String;
        readonly status: Schema.Literals<readonly ["running", "waiting", "paused", "completed", "stopped", "skipped", "cancelled"]>;
        /** Why it is paused, what it waits on, or how it ended. */
        readonly detail: Schema.NullOr<Schema.String>;
        readonly result: Schema.NullOr<Schema.Codec<Schema.Json, Schema.Json, never, never>>;
        /** How many times in a row it has been paused by a failing step. */
        readonly pauses: Schema.Number;
        /** Its version is no longer registered, so it cannot go on until that version is back. */
        readonly retired: Schema.Boolean;
        /** When a paused run is resumed without anyone asking; null when it waits for a person. */
        readonly resumesAt: Schema.NullOr<Schema.String>;
        /** The run that invoked this one and waits for it; null for a run started by itself. */
        readonly parentRunId: Schema.NullOr<Schema.String>;
        /** The step of that run this one was invoked as. */
        readonly parentStep: Schema.NullOr<Schema.String>;
        /** What the workflow tagged the run with, for filtering. Absent for a run with no tags. */
        readonly tags: Schema.optional<Schema.$Array<Schema.String>>;
        /** What the run is about. Absent for a run that declared nothing. */
        readonly subject: Schema.optional<Schema.Struct<{
            readonly kind: Schema.String;
            readonly key: Schema.String;
            readonly address: Schema.Codec<Schema.Json, Schema.Json, never, never>;
            /** Empty until something that touched it knew its title. */
            readonly title: Schema.String;
            readonly url: Schema.NullOr<Schema.String>;
        }>>;
        /** In lists only: where the run is. Absent for a run with no steps yet. */
        readonly progress: Schema.optional<Schema.Struct<{
            readonly done: Schema.Number;
            readonly failed: Schema.Number;
            /** The step started last, with what kind it is and where it stands. */
            readonly step: Schema.NullOr<Schema.Struct<{
                readonly name: Schema.String;
                readonly kind: Schema.String;
                readonly status: Schema.String;
                readonly startedAt: Schema.String;
            }>>;
        }>>;
        readonly startedAt: Schema.String;
        readonly updatedAt: Schema.String;
        readonly endedAt: Schema.NullOr<Schema.String>;
    }>>;
    readonly questions: Schema.$Array<Schema.Struct<{
        readonly runId: Schema.String;
        readonly name: Schema.String;
        /** What `ask` was given: a title, the choices, and data to lay out. */
        readonly request: Schema.Codec<Schema.Json, Schema.Json, never, never>;
        /** The kind of question its workflow declared for it. Absent for a question asked without one. */
        readonly kind: Schema.optional<Schema.String>;
        readonly askedAt: Schema.String;
        /** The run's latest agent thread, for talking it through before answering. */
        readonly thread: Schema.NullOr<Schema.Struct<{
            readonly threadId: Schema.String;
            readonly environmentId: Schema.NullOr<Schema.String>;
        }>>;
    }>>;
    readonly definition: Schema.optional<Schema.Struct<{
        /** Goes up whenever the file is loaded or found wrong, so a client knows to read it again. */
        readonly revision: Schema.Number;
        /** Why the file on disk is not what runs. The last version that loaded keeps running. */
        readonly problem: Schema.NullOr<Schema.String>;
    }>>;
    /** Absent when the list leaves nothing out. */
    readonly unlisted: Schema.optional<Schema.Struct<{
        readonly runs: Schema.Number;
        readonly questions: Schema.Number;
    }>>;
}>;
/** How much is going on, for a badge that must not cost a list of runs to keep current. */
export declare const WorkflowCounts: Schema.Struct<{
    /** Open questions and paused runs: what waits on a person. */
    readonly needsYou: Schema.Number;
    /** Runs that have not ended. */
    readonly active: Schema.Number;
    /** Runs there have ever been, so a client knows whether workflows are in use at all. */
    readonly total: Schema.Number;
}>;
export type WorkflowCounts = typeof WorkflowCounts.Type;
export type WorkflowRunsSnapshot = typeof WorkflowRunsSnapshot.Type;
/** What changed in the runs list since the last frame a watcher was sent. */
export declare const WorkflowRunsChange: Schema.TaggedStruct<"changed", {
    /** Runs new to the list or different from what was last sent. */
    readonly runs: Schema.$Array<Schema.Struct<{
        readonly runId: Schema.String;
        readonly workflow: Schema.String;
        readonly version: Schema.Number;
        readonly title: Schema.String;
        readonly status: Schema.Literals<readonly ["running", "waiting", "paused", "completed", "stopped", "skipped", "cancelled"]>;
        /** Why it is paused, what it waits on, or how it ended. */
        readonly detail: Schema.NullOr<Schema.String>;
        readonly result: Schema.NullOr<Schema.Codec<Schema.Json, Schema.Json, never, never>>;
        /** How many times in a row it has been paused by a failing step. */
        readonly pauses: Schema.Number;
        /** Its version is no longer registered, so it cannot go on until that version is back. */
        readonly retired: Schema.Boolean;
        /** When a paused run is resumed without anyone asking; null when it waits for a person. */
        readonly resumesAt: Schema.NullOr<Schema.String>;
        /** The run that invoked this one and waits for it; null for a run started by itself. */
        readonly parentRunId: Schema.NullOr<Schema.String>;
        /** The step of that run this one was invoked as. */
        readonly parentStep: Schema.NullOr<Schema.String>;
        /** What the workflow tagged the run with, for filtering. Absent for a run with no tags. */
        readonly tags: Schema.optional<Schema.$Array<Schema.String>>;
        /** What the run is about. Absent for a run that declared nothing. */
        readonly subject: Schema.optional<Schema.Struct<{
            readonly kind: Schema.String;
            readonly key: Schema.String;
            readonly address: Schema.Codec<Schema.Json, Schema.Json, never, never>;
            /** Empty until something that touched it knew its title. */
            readonly title: Schema.String;
            readonly url: Schema.NullOr<Schema.String>;
        }>>;
        /** In lists only: where the run is. Absent for a run with no steps yet. */
        readonly progress: Schema.optional<Schema.Struct<{
            readonly done: Schema.Number;
            readonly failed: Schema.Number;
            /** The step started last, with what kind it is and where it stands. */
            readonly step: Schema.NullOr<Schema.Struct<{
                readonly name: Schema.String;
                readonly kind: Schema.String;
                readonly status: Schema.String;
                readonly startedAt: Schema.String;
            }>>;
        }>>;
        readonly startedAt: Schema.String;
        readonly updatedAt: Schema.String;
        readonly endedAt: Schema.NullOr<Schema.String>;
    }>>;
    /** Runs that left the list. */
    readonly removed: Schema.$Array<Schema.String>;
    /** Questions newly asked or different from what was last sent. */
    readonly questions: Schema.$Array<Schema.Struct<{
        readonly runId: Schema.String;
        readonly name: Schema.String;
        /** What `ask` was given: a title, the choices, and data to lay out. */
        readonly request: Schema.Codec<Schema.Json, Schema.Json, never, never>;
        /** The kind of question its workflow declared for it. Absent for a question asked without one. */
        readonly kind: Schema.optional<Schema.String>;
        readonly askedAt: Schema.String;
        /** The run's latest agent thread, for talking it through before answering. */
        readonly thread: Schema.NullOr<Schema.Struct<{
            readonly threadId: Schema.String;
            readonly environmentId: Schema.NullOr<Schema.String>;
        }>>;
    }>>;
    /** Questions no longer open, by run and question name. */
    readonly closed: Schema.$Array<Schema.Struct<{
        readonly runId: Schema.String;
        readonly name: Schema.String;
    }>>;
    /** What the list leaves out now. Absent when it leaves nothing out. */
    readonly unlisted: Schema.optional<Schema.Struct<{
        readonly runs: Schema.Number;
        readonly questions: Schema.Number;
    }>>;
}>;
/**
 * A frame of `workflows.subscribe`: the whole list, or with `changes` asked for, what changed
 * since the last frame. A server older than `changes` ignores it and sends whole lists.
 */
export declare const WorkflowRunsUpdate: Schema.Union<readonly [Schema.Struct<{
    readonly workflows: Schema.$Array<Schema.Struct<{
        readonly name: Schema.String;
        readonly version: Schema.Number;
        /** In words: "every 1h", "daily at 09:00", "webhook issues". Empty when only started by hand. */
        readonly triggers: Schema.$Array<Schema.String>;
        /** The kinds of question it declares, in that order, each with its label. Absent when none. */
        readonly asks: Schema.optional<Schema.$Array<Schema.Struct<{
            readonly kind: Schema.String;
            readonly label: Schema.String;
        }>>>;
    }>>;
    /** In a list, a large `result` is cut to its first line; the run alone has all of it. */
    readonly runs: Schema.$Array<Schema.Struct<{
        readonly runId: Schema.String;
        readonly workflow: Schema.String;
        readonly version: Schema.Number;
        readonly title: Schema.String;
        readonly status: Schema.Literals<readonly ["running", "waiting", "paused", "completed", "stopped", "skipped", "cancelled"]>;
        /** Why it is paused, what it waits on, or how it ended. */
        readonly detail: Schema.NullOr<Schema.String>;
        readonly result: Schema.NullOr<Schema.Codec<Schema.Json, Schema.Json, never, never>>;
        /** How many times in a row it has been paused by a failing step. */
        readonly pauses: Schema.Number;
        /** Its version is no longer registered, so it cannot go on until that version is back. */
        readonly retired: Schema.Boolean;
        /** When a paused run is resumed without anyone asking; null when it waits for a person. */
        readonly resumesAt: Schema.NullOr<Schema.String>;
        /** The run that invoked this one and waits for it; null for a run started by itself. */
        readonly parentRunId: Schema.NullOr<Schema.String>;
        /** The step of that run this one was invoked as. */
        readonly parentStep: Schema.NullOr<Schema.String>;
        /** What the workflow tagged the run with, for filtering. Absent for a run with no tags. */
        readonly tags: Schema.optional<Schema.$Array<Schema.String>>;
        /** What the run is about. Absent for a run that declared nothing. */
        readonly subject: Schema.optional<Schema.Struct<{
            readonly kind: Schema.String;
            readonly key: Schema.String;
            readonly address: Schema.Codec<Schema.Json, Schema.Json, never, never>;
            /** Empty until something that touched it knew its title. */
            readonly title: Schema.String;
            readonly url: Schema.NullOr<Schema.String>;
        }>>;
        /** In lists only: where the run is. Absent for a run with no steps yet. */
        readonly progress: Schema.optional<Schema.Struct<{
            readonly done: Schema.Number;
            readonly failed: Schema.Number;
            /** The step started last, with what kind it is and where it stands. */
            readonly step: Schema.NullOr<Schema.Struct<{
                readonly name: Schema.String;
                readonly kind: Schema.String;
                readonly status: Schema.String;
                readonly startedAt: Schema.String;
            }>>;
        }>>;
        readonly startedAt: Schema.String;
        readonly updatedAt: Schema.String;
        readonly endedAt: Schema.NullOr<Schema.String>;
    }>>;
    readonly questions: Schema.$Array<Schema.Struct<{
        readonly runId: Schema.String;
        readonly name: Schema.String;
        /** What `ask` was given: a title, the choices, and data to lay out. */
        readonly request: Schema.Codec<Schema.Json, Schema.Json, never, never>;
        /** The kind of question its workflow declared for it. Absent for a question asked without one. */
        readonly kind: Schema.optional<Schema.String>;
        readonly askedAt: Schema.String;
        /** The run's latest agent thread, for talking it through before answering. */
        readonly thread: Schema.NullOr<Schema.Struct<{
            readonly threadId: Schema.String;
            readonly environmentId: Schema.NullOr<Schema.String>;
        }>>;
    }>>;
    readonly definition: Schema.optional<Schema.Struct<{
        /** Goes up whenever the file is loaded or found wrong, so a client knows to read it again. */
        readonly revision: Schema.Number;
        /** Why the file on disk is not what runs. The last version that loaded keeps running. */
        readonly problem: Schema.NullOr<Schema.String>;
    }>>;
    /** Absent when the list leaves nothing out. */
    readonly unlisted: Schema.optional<Schema.Struct<{
        readonly runs: Schema.Number;
        readonly questions: Schema.Number;
    }>>;
}>, Schema.TaggedStruct<"changed", {
    /** Runs new to the list or different from what was last sent. */
    readonly runs: Schema.$Array<Schema.Struct<{
        readonly runId: Schema.String;
        readonly workflow: Schema.String;
        readonly version: Schema.Number;
        readonly title: Schema.String;
        readonly status: Schema.Literals<readonly ["running", "waiting", "paused", "completed", "stopped", "skipped", "cancelled"]>;
        /** Why it is paused, what it waits on, or how it ended. */
        readonly detail: Schema.NullOr<Schema.String>;
        readonly result: Schema.NullOr<Schema.Codec<Schema.Json, Schema.Json, never, never>>;
        /** How many times in a row it has been paused by a failing step. */
        readonly pauses: Schema.Number;
        /** Its version is no longer registered, so it cannot go on until that version is back. */
        readonly retired: Schema.Boolean;
        /** When a paused run is resumed without anyone asking; null when it waits for a person. */
        readonly resumesAt: Schema.NullOr<Schema.String>;
        /** The run that invoked this one and waits for it; null for a run started by itself. */
        readonly parentRunId: Schema.NullOr<Schema.String>;
        /** The step of that run this one was invoked as. */
        readonly parentStep: Schema.NullOr<Schema.String>;
        /** What the workflow tagged the run with, for filtering. Absent for a run with no tags. */
        readonly tags: Schema.optional<Schema.$Array<Schema.String>>;
        /** What the run is about. Absent for a run that declared nothing. */
        readonly subject: Schema.optional<Schema.Struct<{
            readonly kind: Schema.String;
            readonly key: Schema.String;
            readonly address: Schema.Codec<Schema.Json, Schema.Json, never, never>;
            /** Empty until something that touched it knew its title. */
            readonly title: Schema.String;
            readonly url: Schema.NullOr<Schema.String>;
        }>>;
        /** In lists only: where the run is. Absent for a run with no steps yet. */
        readonly progress: Schema.optional<Schema.Struct<{
            readonly done: Schema.Number;
            readonly failed: Schema.Number;
            /** The step started last, with what kind it is and where it stands. */
            readonly step: Schema.NullOr<Schema.Struct<{
                readonly name: Schema.String;
                readonly kind: Schema.String;
                readonly status: Schema.String;
                readonly startedAt: Schema.String;
            }>>;
        }>>;
        readonly startedAt: Schema.String;
        readonly updatedAt: Schema.String;
        readonly endedAt: Schema.NullOr<Schema.String>;
    }>>;
    /** Runs that left the list. */
    readonly removed: Schema.$Array<Schema.String>;
    /** Questions newly asked or different from what was last sent. */
    readonly questions: Schema.$Array<Schema.Struct<{
        readonly runId: Schema.String;
        readonly name: Schema.String;
        /** What `ask` was given: a title, the choices, and data to lay out. */
        readonly request: Schema.Codec<Schema.Json, Schema.Json, never, never>;
        /** The kind of question its workflow declared for it. Absent for a question asked without one. */
        readonly kind: Schema.optional<Schema.String>;
        readonly askedAt: Schema.String;
        /** The run's latest agent thread, for talking it through before answering. */
        readonly thread: Schema.NullOr<Schema.Struct<{
            readonly threadId: Schema.String;
            readonly environmentId: Schema.NullOr<Schema.String>;
        }>>;
    }>>;
    /** Questions no longer open, by run and question name. */
    readonly closed: Schema.$Array<Schema.Struct<{
        readonly runId: Schema.String;
        readonly name: Schema.String;
    }>>;
    /** What the list leaves out now. Absent when it leaves nothing out. */
    readonly unlisted: Schema.optional<Schema.Struct<{
        readonly runs: Schema.Number;
        readonly questions: Schema.Number;
    }>>;
}>]>;
export type WorkflowRunsUpdate = typeof WorkflowRunsUpdate.Type;
/** The list once `update` is applied, in the order the server lists runs: newest first. */
export declare function applyWorkflowRunsUpdate(snapshot: WorkflowRunsSnapshot | undefined, update: WorkflowRunsUpdate): WorkflowRunsSnapshot;
/** What names an open question: one run asks one question of a name at a time. */
export declare const workflowQuestionKey: (question: {
    readonly runId: string;
    readonly name: string;
}) => string;
export declare const WorkflowRunsSubscribeInput: Schema.Struct<{
    /** Send what changed after the first list instead of the whole list every time. */
    readonly changes: Schema.optionalKey<Schema.Boolean>;
}>;
export declare const WorkflowRunGetInput: Schema.Struct<{
    readonly runId: Schema.String;
}>;
/**
 * Runs whose subject is at the web address `subject`, or is the `issue` or `pullRequest` given:
 * a listing and an item's own view do not always write one item's address the same way.
 */
export declare const WorkflowRunsAboutInput: Schema.Struct<{
    readonly subject: Schema.String;
    readonly issue: Schema.optionalKey<Schema.Struct<{
        readonly projectId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ProjectId">;
        readonly tracker: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "IssueTrackerKind">;
        readonly host: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
        readonly scope: Schema.decodeTo<Schema.String, Schema.String, never, never>;
        readonly key: Schema.decodeTo<Schema.String, Schema.String, never, never>;
    }>>;
    readonly pullRequest: Schema.optionalKey<Schema.Struct<{
        readonly projectId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ProjectId">;
        readonly host: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
        readonly expectedAccountId: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
        readonly allowStale: Schema.optional<Schema.Boolean>;
        readonly repository: Schema.decodeTo<Schema.String, Schema.String, never, never>;
        readonly number: Schema.Int;
    }>>;
}>;
export type WorkflowRunsAboutInput = typeof WorkflowRunsAboutInput.Type;
/** Those runs, newest first and 500 at most, with the questions they have open. */
export declare const WorkflowRunsAbout: Schema.Struct<{
    readonly runs: Schema.$Array<Schema.Struct<{
        readonly runId: Schema.String;
        readonly workflow: Schema.String;
        readonly version: Schema.Number;
        readonly title: Schema.String;
        readonly status: Schema.Literals<readonly ["running", "waiting", "paused", "completed", "stopped", "skipped", "cancelled"]>;
        /** Why it is paused, what it waits on, or how it ended. */
        readonly detail: Schema.NullOr<Schema.String>;
        readonly result: Schema.NullOr<Schema.Codec<Schema.Json, Schema.Json, never, never>>;
        /** How many times in a row it has been paused by a failing step. */
        readonly pauses: Schema.Number;
        /** Its version is no longer registered, so it cannot go on until that version is back. */
        readonly retired: Schema.Boolean;
        /** When a paused run is resumed without anyone asking; null when it waits for a person. */
        readonly resumesAt: Schema.NullOr<Schema.String>;
        /** The run that invoked this one and waits for it; null for a run started by itself. */
        readonly parentRunId: Schema.NullOr<Schema.String>;
        /** The step of that run this one was invoked as. */
        readonly parentStep: Schema.NullOr<Schema.String>;
        /** What the workflow tagged the run with, for filtering. Absent for a run with no tags. */
        readonly tags: Schema.optional<Schema.$Array<Schema.String>>;
        /** What the run is about. Absent for a run that declared nothing. */
        readonly subject: Schema.optional<Schema.Struct<{
            readonly kind: Schema.String;
            readonly key: Schema.String;
            readonly address: Schema.Codec<Schema.Json, Schema.Json, never, never>;
            /** Empty until something that touched it knew its title. */
            readonly title: Schema.String;
            readonly url: Schema.NullOr<Schema.String>;
        }>>;
        /** In lists only: where the run is. Absent for a run with no steps yet. */
        readonly progress: Schema.optional<Schema.Struct<{
            readonly done: Schema.Number;
            readonly failed: Schema.Number;
            /** The step started last, with what kind it is and where it stands. */
            readonly step: Schema.NullOr<Schema.Struct<{
                readonly name: Schema.String;
                readonly kind: Schema.String;
                readonly status: Schema.String;
                readonly startedAt: Schema.String;
            }>>;
        }>>;
        readonly startedAt: Schema.String;
        readonly updatedAt: Schema.String;
        readonly endedAt: Schema.NullOr<Schema.String>;
    }>>;
    readonly questions: Schema.$Array<Schema.Struct<{
        readonly runId: Schema.String;
        readonly name: Schema.String;
        /** What `ask` was given: a title, the choices, and data to lay out. */
        readonly request: Schema.Codec<Schema.Json, Schema.Json, never, never>;
        /** The kind of question its workflow declared for it. Absent for a question asked without one. */
        readonly kind: Schema.optional<Schema.String>;
        readonly askedAt: Schema.String;
        /** The run's latest agent thread, for talking it through before answering. */
        readonly thread: Schema.NullOr<Schema.Struct<{
            readonly threadId: Schema.String;
            readonly environmentId: Schema.NullOr<Schema.String>;
        }>>;
    }>>;
}>;
export type WorkflowRunsAbout = typeof WorkflowRunsAbout.Type;
/**
 * Something a run touched: an issue, a pull request, or a kind added later. `kind` is open, so a
 * client shows a kind it does not know by its title and `url`. `key` is the thing's identity in
 * its kind; `address` is whatever that kind needs to open it.
 */
export declare const WorkflowRunReference: Schema.Struct<{
    /** A word for where it stands, such as `open`, `merged` or `closed`. */
    readonly state: Schema.NullOr<Schema.String>;
    /** The steps that touched it, in the order they first did. */
    readonly steps: Schema.$Array<Schema.String>;
    readonly origin: Schema.Literals<readonly ["trigger", "step"]>;
    readonly kind: Schema.String;
    readonly key: Schema.String;
    readonly address: Schema.Codec<Schema.Json, Schema.Json, never, never>;
    /** Empty until something that touched it knew its title. */
    readonly title: Schema.String;
    readonly url: Schema.NullOr<Schema.String>;
}>;
export type WorkflowRunReference = typeof WorkflowRunReference.Type;
/**
 * The kinds of reference runs record today. `address` is an `IssueRef`, a `PullRequestRef`,
 * `{ threadId }` or `{ url }`.
 */
export declare const WorkflowReferenceKind: {
    readonly issue: "issue";
    readonly pullRequest: "pullRequest";
    readonly thread: "thread";
    readonly url: "url";
};
export declare const WorkflowIssueAddress: Schema.Struct<{
    readonly projectId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ProjectId">;
    readonly tracker: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "IssueTrackerKind">;
    readonly host: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
    readonly scope: Schema.decodeTo<Schema.String, Schema.String, never, never>;
    readonly key: Schema.decodeTo<Schema.String, Schema.String, never, never>;
}>;
export declare const WorkflowPullRequestAddress: Schema.Struct<{
    readonly projectId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ProjectId">;
    readonly host: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
    readonly expectedAccountId: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
    readonly allowStale: Schema.optional<Schema.Boolean>;
    readonly repository: Schema.decodeTo<Schema.String, Schema.String, never, never>;
    readonly number: Schema.Int;
}>;
/** One run with its steps, in the order they started, and what it touched. */
export declare const WorkflowRunDetail: Schema.Struct<{
    readonly run: Schema.Struct<{
        readonly runId: Schema.String;
        readonly workflow: Schema.String;
        readonly version: Schema.Number;
        readonly title: Schema.String;
        readonly status: Schema.Literals<readonly ["running", "waiting", "paused", "completed", "stopped", "skipped", "cancelled"]>;
        /** Why it is paused, what it waits on, or how it ended. */
        readonly detail: Schema.NullOr<Schema.String>;
        readonly result: Schema.NullOr<Schema.Codec<Schema.Json, Schema.Json, never, never>>;
        /** How many times in a row it has been paused by a failing step. */
        readonly pauses: Schema.Number;
        /** Its version is no longer registered, so it cannot go on until that version is back. */
        readonly retired: Schema.Boolean;
        /** When a paused run is resumed without anyone asking; null when it waits for a person. */
        readonly resumesAt: Schema.NullOr<Schema.String>;
        /** The run that invoked this one and waits for it; null for a run started by itself. */
        readonly parentRunId: Schema.NullOr<Schema.String>;
        /** The step of that run this one was invoked as. */
        readonly parentStep: Schema.NullOr<Schema.String>;
        /** What the workflow tagged the run with, for filtering. Absent for a run with no tags. */
        readonly tags: Schema.optional<Schema.$Array<Schema.String>>;
        /** What the run is about. Absent for a run that declared nothing. */
        readonly subject: Schema.optional<Schema.Struct<{
            readonly kind: Schema.String;
            readonly key: Schema.String;
            readonly address: Schema.Codec<Schema.Json, Schema.Json, never, never>;
            /** Empty until something that touched it knew its title. */
            readonly title: Schema.String;
            readonly url: Schema.NullOr<Schema.String>;
        }>>;
        /** In lists only: where the run is. Absent for a run with no steps yet. */
        readonly progress: Schema.optional<Schema.Struct<{
            readonly done: Schema.Number;
            readonly failed: Schema.Number;
            /** The step started last, with what kind it is and where it stands. */
            readonly step: Schema.NullOr<Schema.Struct<{
                readonly name: Schema.String;
                readonly kind: Schema.String;
                readonly status: Schema.String;
                readonly startedAt: Schema.String;
            }>>;
        }>>;
        readonly startedAt: Schema.String;
        readonly updatedAt: Schema.String;
        readonly endedAt: Schema.NullOr<Schema.String>;
    }>;
    readonly steps: Schema.$Array<Schema.Struct<{
        readonly name: Schema.String;
        readonly kind: Schema.Literals<readonly ["step", "wait", "agent", "ask", "sleep", "queue"]>;
        readonly status: Schema.Literals<readonly ["running", "completed", "failed"]>;
        readonly attempts: Schema.Number;
        readonly detail: Schema.NullOr<Schema.String>;
        /** The thread an agent step ran in. */
        readonly threadId: Schema.NullOr<Schema.String>;
        /** The linked environment that thread is in; null when it is this one. */
        readonly environmentId: Schema.NullOr<Schema.String>;
        /** What it produced: a step's value, an agent's data or reply, the answer to a question. */
        readonly result: Schema.NullOr<Schema.Codec<Schema.Json, Schema.Json, never, never>>;
        /** What an agent said in closing, when its result is data and not that reply. */
        readonly said: Schema.NullOr<Schema.String>;
        /** For a `queue` step still waiting, how many asked for a place in its pool before it. */
        readonly ahead: Schema.optional<Schema.Number>;
        readonly startedAt: Schema.String;
        readonly endedAt: Schema.NullOr<Schema.String>;
    }>>;
    readonly references: Schema.$Array<Schema.Struct<{
        /** A word for where it stands, such as `open`, `merged` or `closed`. */
        readonly state: Schema.NullOr<Schema.String>;
        /** The steps that touched it, in the order they first did. */
        readonly steps: Schema.$Array<Schema.String>;
        readonly origin: Schema.Literals<readonly ["trigger", "step"]>;
        readonly kind: Schema.String;
        readonly key: Schema.String;
        readonly address: Schema.Codec<Schema.Json, Schema.Json, never, never>;
        /** Empty until something that touched it knew its title. */
        readonly title: Schema.String;
        readonly url: Schema.NullOr<Schema.String>;
    }>>;
    /** The questions it has open, for a run the list leaves out. Absent from an older server. */
    readonly questions: Schema.optional<Schema.$Array<Schema.Struct<{
        readonly runId: Schema.String;
        readonly name: Schema.String;
        /** What `ask` was given: a title, the choices, and data to lay out. */
        readonly request: Schema.Codec<Schema.Json, Schema.Json, never, never>;
        /** The kind of question its workflow declared for it. Absent for a question asked without one. */
        readonly kind: Schema.optional<Schema.String>;
        readonly askedAt: Schema.String;
        /** The run's latest agent thread, for talking it through before answering. */
        readonly thread: Schema.NullOr<Schema.Struct<{
            readonly threadId: Schema.String;
            readonly environmentId: Schema.NullOr<Schema.String>;
        }>>;
    }>>>;
    /** Summaries of the runs it directly invoked, including runs the list leaves out. */
    readonly children: Schema.optional<Schema.$Array<Schema.Struct<{
        readonly runId: Schema.String;
        readonly workflow: Schema.String;
        readonly version: Schema.Number;
        readonly title: Schema.String;
        readonly status: Schema.Literals<readonly ["running", "waiting", "paused", "completed", "stopped", "skipped", "cancelled"]>;
        /** Why it is paused, what it waits on, or how it ended. */
        readonly detail: Schema.NullOr<Schema.String>;
        readonly result: Schema.NullOr<Schema.Codec<Schema.Json, Schema.Json, never, never>>;
        /** How many times in a row it has been paused by a failing step. */
        readonly pauses: Schema.Number;
        /** Its version is no longer registered, so it cannot go on until that version is back. */
        readonly retired: Schema.Boolean;
        /** When a paused run is resumed without anyone asking; null when it waits for a person. */
        readonly resumesAt: Schema.NullOr<Schema.String>;
        /** The run that invoked this one and waits for it; null for a run started by itself. */
        readonly parentRunId: Schema.NullOr<Schema.String>;
        /** The step of that run this one was invoked as. */
        readonly parentStep: Schema.NullOr<Schema.String>;
        /** What the workflow tagged the run with, for filtering. Absent for a run with no tags. */
        readonly tags: Schema.optional<Schema.$Array<Schema.String>>;
        /** What the run is about. Absent for a run that declared nothing. */
        readonly subject: Schema.optional<Schema.Struct<{
            readonly kind: Schema.String;
            readonly key: Schema.String;
            readonly address: Schema.Codec<Schema.Json, Schema.Json, never, never>;
            /** Empty until something that touched it knew its title. */
            readonly title: Schema.String;
            readonly url: Schema.NullOr<Schema.String>;
        }>>;
        /** In lists only: where the run is. Absent for a run with no steps yet. */
        readonly progress: Schema.optional<Schema.Struct<{
            readonly done: Schema.Number;
            readonly failed: Schema.Number;
            /** The step started last, with what kind it is and where it stands. */
            readonly step: Schema.NullOr<Schema.Struct<{
                readonly name: Schema.String;
                readonly kind: Schema.String;
                readonly status: Schema.String;
                readonly startedAt: Schema.String;
            }>>;
        }>>;
        readonly startedAt: Schema.String;
        readonly updatedAt: Schema.String;
        readonly endedAt: Schema.NullOr<Schema.String>;
    }>>>;
}>;
export type WorkflowRunDetail = typeof WorkflowRunDetail.Type;
/** A person's answer to a `WorkflowQuestion`: one of its choices and, if they gave one, why. */
export declare const WorkflowAnswerInput: Schema.Struct<{
    readonly runId: Schema.String;
    readonly name: Schema.String;
    readonly choice: Schema.String;
    readonly reason: Schema.optional<Schema.String>;
}>;
export declare const WorkflowRunResumeInput: Schema.Struct<{
    readonly runId: Schema.String;
}>;
export declare const WorkflowRunCancelInput: Schema.Struct<{
    readonly runId: Schema.String;
    readonly reason: Schema.optional<Schema.String>;
}>;
declare const WorkflowRequestError_base: Schema.Class<WorkflowRequestError, Schema.TaggedStruct<"WorkflowRequestError", {
    readonly message: Schema.String;
}>, import("effect/Cause").YieldableError>;
export declare class WorkflowRequestError extends WorkflowRequestError_base {
}
export {};
