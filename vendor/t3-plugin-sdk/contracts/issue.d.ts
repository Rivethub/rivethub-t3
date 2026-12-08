import * as Schema from "effect/Schema";
import * as HttpServerRespondable from "effect/http/HttpServerRespondable";
import * as HttpServerResponse from "effect/http/HttpServerResponse";
/**
 * Which tracker an issue lives in. Git hosts reuse their `SourceControlProviderKind` spelling
 * (`github`, `gitlab`); standalone trackers get their own (`linear`, `jira`). Branded apart from
 * the source control kind because the two sets are not the same: Bitbucket is a git host with no
 * tracker, and Linear is a tracker with no git host.
 */
export declare const IssueTrackerKind: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "IssueTrackerKind">;
export type IssueTrackerKind = typeof IssueTrackerKind.Type;
/**
 * One saved account of a standalone tracker. A tracker's first account has none: it predates
 * accounts, and keeps its credential and bindings unchanged.
 */
export declare const IssueTrackerAccountId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "IssueTrackerAccountId">;
export type IssueTrackerAccountId = typeof IssueTrackerAccountId.Type;
export declare const IssueActor: Schema.Struct<{
    readonly isBot: Schema.optional<Schema.Boolean>;
    readonly login: Schema.decodeTo<Schema.String, Schema.String, never, never>;
    readonly name: Schema.NullOr<Schema.String>;
    readonly avatarUrl: Schema.NullOr<Schema.String>;
}>;
export type IssueActor = typeof IssueActor.Type;
export declare const IssueLabel: Schema.Struct<{
    readonly name: Schema.decodeTo<Schema.String, Schema.String, never, never>;
    readonly color: Schema.NullOr<Schema.String>;
    readonly description: Schema.optional<Schema.NullOr<Schema.String>>;
}>;
export type IssueLabel = typeof IssueLabel.Type;
/**
 * Where an issue stands: the tracker's own name for the state ("In Review", "Closed as not
 * planned"), which is what people read and what a move is asked for by, and the category every
 * tracker has, which only filters and colours key off. Nothing moves an issue to "open" or
 * "closed": it moves to one of the states its `IssueDetail.states` lists.
 */
export declare const IssueStateCategory: Schema.Literals<readonly ["open", "closed"]>;
export type IssueStateCategory = typeof IssueStateCategory.Type;
export declare const IssueState: Schema.Struct<{
    readonly category: Schema.Literals<readonly ["open", "closed"]>;
    readonly name: Schema.decodeTo<Schema.String, Schema.String, never, never>;
    /** How a closed state ended, where the tracker says: `completed`, or its word for not done. */
    readonly closeReason: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
}>;
export type IssueState = typeof IssueState.Type;
/** What a listing asks for: either category, or both. */
export declare const IssueListState: Schema.Literals<readonly ["all", "open", "closed"]>;
export type IssueListState = typeof IssueListState.Type;
export declare const IssueInvolvement: Schema.Literals<readonly ["all", "assigned", "authored", "mentioned"]>;
export type IssueInvolvement = typeof IssueInvolvement.Type;
/** Newest first by the named date. */
export declare const IssueListSort: Schema.Literals<readonly ["updated", "created"]>;
export type IssueListSort = typeof IssueListSort.Type;
export declare const IssueReactionContent: Schema.Literals<readonly ["thumbs-up", "thumbs-down", "laugh", "hooray", "confused", "heart", "rocket", "eyes"]>;
export type IssueReactionContent = typeof IssueReactionContent.Type;
export declare const IssueReaction: Schema.Struct<{
    readonly content: Schema.Literals<readonly ["thumbs-up", "thumbs-down", "laugh", "hooray", "confused", "heart", "rocket", "eyes"]>;
    readonly count: Schema.Int;
    readonly actors: Schema.$Array<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
    readonly viewerHasReacted: Schema.Boolean;
}>;
export type IssueReaction = typeof IssueReaction.Type;
/**
 * Addresses one issue: `scope` is the tracker's own container (`owner/repo`, a team key) and
 * `key` the issue's native id in it. `host` is absent for the kind's public host. `projectId`
 * names the project whose credentials serve the read, which need not own the issue.
 */
export declare const IssueRef: Schema.Struct<{
    readonly projectId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ProjectId">;
    readonly tracker: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "IssueTrackerKind">;
    readonly host: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
    readonly scope: Schema.decodeTo<Schema.String, Schema.String, never, never>;
    readonly key: Schema.decodeTo<Schema.String, Schema.String, never, never>;
}>;
export type IssueRef = typeof IssueRef.Type;
/** A scope with no issue in it, for reads about the container itself: templates, candidates. */
export declare const IssueScopeRef: Schema.Struct<{
    readonly projectId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ProjectId">;
    readonly tracker: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "IssueTrackerKind">;
    readonly host: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
    readonly scope: Schema.decodeTo<Schema.String, Schema.String, never, never>;
}>;
export type IssueScopeRef = typeof IssueScopeRef.Type;
export declare const ISSUE_CANDIDATES_QUERY_MAX_LENGTH = 320;
export declare const IssueCandidatesInput: Schema.Struct<{
    /** A name or email to search people for, where the candidates offer `assigneeSearch`. */
    readonly query: Schema.optional<Schema.String>;
    readonly projectId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ProjectId">;
    readonly tracker: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "IssueTrackerKind">;
    readonly host: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
    readonly scope: Schema.decodeTo<Schema.String, Schema.String, never, never>;
}>;
export type IssueCandidatesInput = typeof IssueCandidatesInput.Type;
/** One row of a listing. Carries everything a list needs and nothing a detail needs. */
export declare const IssueSummary: Schema.Struct<{
    readonly tracker: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "IssueTrackerKind">;
    readonly host: Schema.decodeTo<Schema.String, Schema.String, never, never>;
    readonly scope: Schema.decodeTo<Schema.String, Schema.String, never, never>;
    readonly key: Schema.decodeTo<Schema.String, Schema.String, never, never>;
    /** How the tracker writes the key for people: `#123` on a git host, `ENG-123` on Linear. */
    readonly displayKey: Schema.decodeTo<Schema.String, Schema.String, never, never>;
    readonly title: Schema.decodeTo<Schema.String, Schema.String, never, never>;
    readonly url: Schema.decodeTo<Schema.String, Schema.String, never, never>;
    readonly author: Schema.NullOr<Schema.Struct<{
        readonly isBot: Schema.optional<Schema.Boolean>;
        readonly login: Schema.decodeTo<Schema.String, Schema.String, never, never>;
        readonly name: Schema.NullOr<Schema.String>;
        readonly avatarUrl: Schema.NullOr<Schema.String>;
    }>>;
    readonly state: Schema.Struct<{
        readonly category: Schema.Literals<readonly ["open", "closed"]>;
        readonly name: Schema.decodeTo<Schema.String, Schema.String, never, never>;
        /** How a closed state ended, where the tracker says: `completed`, or its word for not done. */
        readonly closeReason: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
    }>;
    readonly createdAt: Schema.String;
    readonly updatedAt: Schema.String;
    readonly closedAt: Schema.NullOr<Schema.String>;
    readonly assignees: Schema.$Array<Schema.Struct<{
        readonly isBot: Schema.optional<Schema.Boolean>;
        readonly login: Schema.decodeTo<Schema.String, Schema.String, never, never>;
        readonly name: Schema.NullOr<Schema.String>;
        readonly avatarUrl: Schema.NullOr<Schema.String>;
    }>>;
    readonly labels: Schema.$Array<Schema.Struct<{
        readonly name: Schema.decodeTo<Schema.String, Schema.String, never, never>;
        readonly color: Schema.NullOr<Schema.String>;
        readonly description: Schema.optional<Schema.NullOr<Schema.String>>;
    }>>;
    readonly commentCount: Schema.Int;
}>;
export type IssueSummary = typeof IssueSummary.Type;
export declare const IssueListEntry: Schema.Struct<{
    readonly projectId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ProjectId">;
    readonly projectTitle: Schema.decodeTo<Schema.String, Schema.String, never, never>;
    readonly tracker: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "IssueTrackerKind">;
    readonly host: Schema.decodeTo<Schema.String, Schema.String, never, never>;
    readonly scope: Schema.decodeTo<Schema.String, Schema.String, never, never>;
    readonly key: Schema.decodeTo<Schema.String, Schema.String, never, never>;
    /** How the tracker writes the key for people: `#123` on a git host, `ENG-123` on Linear. */
    readonly displayKey: Schema.decodeTo<Schema.String, Schema.String, never, never>;
    readonly title: Schema.decodeTo<Schema.String, Schema.String, never, never>;
    readonly url: Schema.decodeTo<Schema.String, Schema.String, never, never>;
    readonly author: Schema.NullOr<Schema.Struct<{
        readonly isBot: Schema.optional<Schema.Boolean>;
        readonly login: Schema.decodeTo<Schema.String, Schema.String, never, never>;
        readonly name: Schema.NullOr<Schema.String>;
        readonly avatarUrl: Schema.NullOr<Schema.String>;
    }>>;
    readonly state: Schema.Struct<{
        readonly category: Schema.Literals<readonly ["open", "closed"]>;
        readonly name: Schema.decodeTo<Schema.String, Schema.String, never, never>;
        /** How a closed state ended, where the tracker says: `completed`, or its word for not done. */
        readonly closeReason: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
    }>;
    readonly createdAt: Schema.String;
    readonly updatedAt: Schema.String;
    readonly closedAt: Schema.NullOr<Schema.String>;
    readonly assignees: Schema.$Array<Schema.Struct<{
        readonly isBot: Schema.optional<Schema.Boolean>;
        readonly login: Schema.decodeTo<Schema.String, Schema.String, never, never>;
        readonly name: Schema.NullOr<Schema.String>;
        readonly avatarUrl: Schema.NullOr<Schema.String>;
    }>>;
    readonly labels: Schema.$Array<Schema.Struct<{
        readonly name: Schema.decodeTo<Schema.String, Schema.String, never, never>;
        readonly color: Schema.NullOr<Schema.String>;
        readonly description: Schema.optional<Schema.NullOr<Schema.String>>;
    }>>;
    readonly commentCount: Schema.Int;
}>;
export type IssueListEntry = typeof IssueListEntry.Type;
export declare const IssueComment: Schema.Struct<{
    readonly id: Schema.decodeTo<Schema.String, Schema.String, never, never>;
    readonly author: Schema.NullOr<Schema.Struct<{
        readonly isBot: Schema.optional<Schema.Boolean>;
        readonly login: Schema.decodeTo<Schema.String, Schema.String, never, never>;
        readonly name: Schema.NullOr<Schema.String>;
        readonly avatarUrl: Schema.NullOr<Schema.String>;
    }>>;
    readonly body: Schema.String;
    readonly createdAt: Schema.String;
    readonly url: Schema.NullOr<Schema.String>;
    /** Absent from a tracker with no reactions, which differs from none on this comment. */
    readonly reactions: Schema.optional<Schema.$Array<Schema.Struct<{
        readonly content: Schema.Literals<readonly ["thumbs-up", "thumbs-down", "laugh", "hooray", "confused", "heart", "rocket", "eyes"]>;
        readonly count: Schema.Int;
        readonly actors: Schema.$Array<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
        readonly viewerHasReacted: Schema.Boolean;
    }>>>;
    /** Hidden from the customer: a Jira Service Management internal note. */
    readonly internal: Schema.optional<Schema.Boolean>;
}>;
export type IssueComment = typeof IssueComment.Type;
/** Who a new comment is for where the issue has a customer: agents only, or the customer too. */
export declare const IssueCommentAudience: Schema.Literals<readonly ["internal", "public"]>;
export type IssueCommentAudience = typeof IssueCommentAudience.Type;
/**
 * Something that happened to an issue that nobody wrote words for: it was closed, labelled,
 * assigned, renamed. Kinds are the common vocabulary; a tracker drops what it cannot map rather
 * than guessing.
 */
export declare const IssueEventKind: Schema.Literals<readonly ["closed", "reopened", "labeled", "unlabeled", "assigned", "unassigned", "renamed", "referenced", "state-changed"]>;
export type IssueEventKind = typeof IssueEventKind.Type;
export declare const IssueEventReference: Schema.Struct<{
    readonly repository: Schema.decodeTo<Schema.String, Schema.String, never, never>;
    readonly number: Schema.Int;
    readonly kind: Schema.Literals<readonly ["issue", "pull-request"]>;
    readonly url: Schema.decodeTo<Schema.String, Schema.String, never, never>;
}>;
export type IssueEventReference = typeof IssueEventReference.Type;
export declare const IssueEvent: Schema.Struct<{
    readonly id: Schema.decodeTo<Schema.String, Schema.String, never, never>;
    readonly kind: Schema.Literals<readonly ["closed", "reopened", "labeled", "unlabeled", "assigned", "unassigned", "renamed", "referenced", "state-changed"]>;
    readonly actor: Schema.NullOr<Schema.Struct<{
        readonly isBot: Schema.optional<Schema.Boolean>;
        readonly login: Schema.decodeTo<Schema.String, Schema.String, never, never>;
        readonly name: Schema.NullOr<Schema.String>;
        readonly avatarUrl: Schema.NullOr<Schema.String>;
    }>>;
    readonly createdAt: Schema.String;
    /** What the event was about, where it has a subject: a label name, a login, a new title. */
    readonly detail: Schema.NullOr<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
    /** The issue or change request a `referenced` event came from, so a surface can open it. */
    readonly reference: Schema.optional<Schema.Struct<{
        readonly repository: Schema.decodeTo<Schema.String, Schema.String, never, never>;
        readonly number: Schema.Int;
        readonly kind: Schema.Literals<readonly ["issue", "pull-request"]>;
        readonly url: Schema.decodeTo<Schema.String, Schema.String, never, never>;
    }>>;
}>;
export type IssueEvent = typeof IssueEvent.Type;
/** A change request the tracker says closes or mentions this issue. */
export declare const IssueLinkedPullRequest: Schema.Struct<{
    readonly repository: Schema.decodeTo<Schema.String, Schema.String, never, never>;
    readonly number: Schema.Int;
    readonly title: Schema.decodeTo<Schema.String, Schema.String, never, never>;
    readonly url: Schema.decodeTo<Schema.String, Schema.String, never, never>;
    readonly state: Schema.Literals<readonly ["open", "closed", "merged"]>;
    readonly isDraft: Schema.Boolean;
    /** Merging it closes this issue, rather than only citing it. */
    readonly closesIssue: Schema.Boolean;
}>;
export type IssueLinkedPullRequest = typeof IssueLinkedPullRequest.Type;
/**
 * What a tracker can do at all, so a surface never offers an action that would fail. The
 * service refuses a call outside these before it reaches the driver.
 */
export declare const IssueCapabilities: Schema.Struct<{
    readonly create: Schema.Boolean;
    /** Title and body can be rewritten after filing. */
    readonly edit: Schema.Boolean;
    readonly comment: Schema.Boolean;
    readonly labels: Schema.Boolean;
    readonly assignees: Schema.Boolean;
    /** Reactions can be read and written on the issue and its comments. */
    readonly reactions: Schema.Boolean;
    /** The scope offers starting points for a new issue. */
    readonly templates: Schema.Boolean;
    /** The tracker reports linked change requests of its own accord. */
    readonly linkedPullRequests: Schema.Boolean;
    /** State changes arrive as events beside the comments, not only as comments. */
    readonly events: Schema.Boolean;
    /** The tracker narrows a listing by free text itself. */
    readonly search: Schema.Boolean;
    /** Some issues keep internal notes apart from customer replies; see `commentAudiences`. */
    readonly internalComments: Schema.optional<Schema.Boolean>;
}>;
export type IssueCapabilities = typeof IssueCapabilities.Type;
/**
 * What the signed-in account may do with this issue, which `capabilities` says nothing about.
 * A permission the tracker reports nothing about is granted, so a refusal comes from the
 * tracker, which says why, rather than from a missing control.
 */
export declare const IssueViewerPermissions: Schema.Struct<{
    readonly setState: Schema.Boolean;
    readonly comment: Schema.Boolean;
    readonly edit: Schema.Boolean;
    readonly labels: Schema.Boolean;
    readonly assignees: Schema.Boolean;
}>;
export type IssueViewerPermissions = typeof IssueViewerPermissions.Type;
export declare const IssueDetail: Schema.Struct<{
    readonly projectId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ProjectId">;
    readonly projectTitle: Schema.decodeTo<Schema.String, Schema.String, never, never>;
    /** False for an issue outside every project's scope, which is read-only through this server. */
    readonly writable: Schema.Boolean;
    readonly capabilities: Schema.Struct<{
        readonly create: Schema.Boolean;
        /** Title and body can be rewritten after filing. */
        readonly edit: Schema.Boolean;
        readonly comment: Schema.Boolean;
        readonly labels: Schema.Boolean;
        readonly assignees: Schema.Boolean;
        /** Reactions can be read and written on the issue and its comments. */
        readonly reactions: Schema.Boolean;
        /** The scope offers starting points for a new issue. */
        readonly templates: Schema.Boolean;
        /** The tracker reports linked change requests of its own accord. */
        readonly linkedPullRequests: Schema.Boolean;
        /** State changes arrive as events beside the comments, not only as comments. */
        readonly events: Schema.Boolean;
        /** The tracker narrows a listing by free text itself. */
        readonly search: Schema.Boolean;
        /** Some issues keep internal notes apart from customer replies; see `commentAudiences`. */
        readonly internalComments: Schema.optional<Schema.Boolean>;
    }>;
    readonly viewerPermissions: Schema.Struct<{
        readonly setState: Schema.Boolean;
        readonly comment: Schema.Boolean;
        readonly edit: Schema.Boolean;
        readonly labels: Schema.Boolean;
        readonly assignees: Schema.Boolean;
    }>;
    /**
     * Every state this issue can be in, in the tracker's workflow order, its current one included.
     * Empty means its state cannot be changed from here.
     */
    readonly states: Schema.$Array<Schema.Struct<{
        readonly category: Schema.Literals<readonly ["open", "closed"]>;
        readonly name: Schema.decodeTo<Schema.String, Schema.String, never, never>;
        /** How a closed state ended, where the tracker says: `completed`, or its word for not done. */
        readonly closeReason: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
    }>>;
    /** The signed-in account, so a comment edit is offered only on the viewer's own remarks. */
    readonly viewer: Schema.NullOr<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
    readonly body: Schema.String;
    readonly reactions: Schema.optional<Schema.$Array<Schema.Struct<{
        readonly content: Schema.Literals<readonly ["thumbs-up", "thumbs-down", "laugh", "hooray", "confused", "heart", "rocket", "eyes"]>;
        readonly count: Schema.Int;
        readonly actors: Schema.$Array<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
        readonly viewerHasReacted: Schema.Boolean;
    }>>>;
    readonly comments: Schema.$Array<Schema.Struct<{
        readonly id: Schema.decodeTo<Schema.String, Schema.String, never, never>;
        readonly author: Schema.NullOr<Schema.Struct<{
            readonly isBot: Schema.optional<Schema.Boolean>;
            readonly login: Schema.decodeTo<Schema.String, Schema.String, never, never>;
            readonly name: Schema.NullOr<Schema.String>;
            readonly avatarUrl: Schema.NullOr<Schema.String>;
        }>>;
        readonly body: Schema.String;
        readonly createdAt: Schema.String;
        readonly url: Schema.NullOr<Schema.String>;
        /** Absent from a tracker with no reactions, which differs from none on this comment. */
        readonly reactions: Schema.optional<Schema.$Array<Schema.Struct<{
            readonly content: Schema.Literals<readonly ["thumbs-up", "thumbs-down", "laugh", "hooray", "confused", "heart", "rocket", "eyes"]>;
            readonly count: Schema.Int;
            readonly actors: Schema.$Array<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
            readonly viewerHasReacted: Schema.Boolean;
        }>>>;
        /** Hidden from the customer: a Jira Service Management internal note. */
        readonly internal: Schema.optional<Schema.Boolean>;
    }>>;
    /** A new comment here is an internal note unless its audience is public. */
    readonly commentAudiences: Schema.optional<Schema.Boolean>;
    /** Where older comments carry on; null once the conversation is whole. */
    readonly commentsCursor: Schema.NullOr<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
    /** The issue was read but its comments were not, so `comments` is not the conversation. */
    readonly commentsUnavailable: Schema.optionalKey<Schema.Boolean>;
    readonly events: Schema.$Array<Schema.Struct<{
        readonly id: Schema.decodeTo<Schema.String, Schema.String, never, never>;
        readonly kind: Schema.Literals<readonly ["closed", "reopened", "labeled", "unlabeled", "assigned", "unassigned", "renamed", "referenced", "state-changed"]>;
        readonly actor: Schema.NullOr<Schema.Struct<{
            readonly isBot: Schema.optional<Schema.Boolean>;
            readonly login: Schema.decodeTo<Schema.String, Schema.String, never, never>;
            readonly name: Schema.NullOr<Schema.String>;
            readonly avatarUrl: Schema.NullOr<Schema.String>;
        }>>;
        readonly createdAt: Schema.String;
        /** What the event was about, where it has a subject: a label name, a login, a new title. */
        readonly detail: Schema.NullOr<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
        /** The issue or change request a `referenced` event came from, so a surface can open it. */
        readonly reference: Schema.optional<Schema.Struct<{
            readonly repository: Schema.decodeTo<Schema.String, Schema.String, never, never>;
            readonly number: Schema.Int;
            readonly kind: Schema.Literals<readonly ["issue", "pull-request"]>;
            readonly url: Schema.decodeTo<Schema.String, Schema.String, never, never>;
        }>>;
    }>>;
    readonly linkedPullRequests: Schema.$Array<Schema.Struct<{
        readonly repository: Schema.decodeTo<Schema.String, Schema.String, never, never>;
        readonly number: Schema.Int;
        readonly title: Schema.decodeTo<Schema.String, Schema.String, never, never>;
        readonly url: Schema.decodeTo<Schema.String, Schema.String, never, never>;
        readonly state: Schema.Literals<readonly ["open", "closed", "merged"]>;
        readonly isDraft: Schema.Boolean;
        /** Merging it closes this issue, rather than only citing it. */
        readonly closesIssue: Schema.Boolean;
    }>>;
    readonly tracker: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "IssueTrackerKind">;
    readonly host: Schema.decodeTo<Schema.String, Schema.String, never, never>;
    readonly scope: Schema.decodeTo<Schema.String, Schema.String, never, never>;
    readonly key: Schema.decodeTo<Schema.String, Schema.String, never, never>;
    /** How the tracker writes the key for people: `#123` on a git host, `ENG-123` on Linear. */
    readonly displayKey: Schema.decodeTo<Schema.String, Schema.String, never, never>;
    readonly title: Schema.decodeTo<Schema.String, Schema.String, never, never>;
    readonly url: Schema.decodeTo<Schema.String, Schema.String, never, never>;
    readonly author: Schema.NullOr<Schema.Struct<{
        readonly isBot: Schema.optional<Schema.Boolean>;
        readonly login: Schema.decodeTo<Schema.String, Schema.String, never, never>;
        readonly name: Schema.NullOr<Schema.String>;
        readonly avatarUrl: Schema.NullOr<Schema.String>;
    }>>;
    readonly state: Schema.Struct<{
        readonly category: Schema.Literals<readonly ["open", "closed"]>;
        readonly name: Schema.decodeTo<Schema.String, Schema.String, never, never>;
        /** How a closed state ended, where the tracker says: `completed`, or its word for not done. */
        readonly closeReason: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
    }>;
    readonly createdAt: Schema.String;
    readonly updatedAt: Schema.String;
    readonly closedAt: Schema.NullOr<Schema.String>;
    readonly assignees: Schema.$Array<Schema.Struct<{
        readonly isBot: Schema.optional<Schema.Boolean>;
        readonly login: Schema.decodeTo<Schema.String, Schema.String, never, never>;
        readonly name: Schema.NullOr<Schema.String>;
        readonly avatarUrl: Schema.NullOr<Schema.String>;
    }>>;
    readonly labels: Schema.$Array<Schema.Struct<{
        readonly name: Schema.decodeTo<Schema.String, Schema.String, never, never>;
        readonly color: Schema.NullOr<Schema.String>;
        readonly description: Schema.optional<Schema.NullOr<Schema.String>>;
    }>>;
    readonly commentCount: Schema.Int;
}>;
export type IssueDetail = typeof IssueDetail.Type;
export declare const IssueDetailInput: Schema.Struct<{
    /** An explicit refresh reads the tracker instead of a recently shared read. */
    readonly refresh: Schema.optional<Schema.Boolean>;
    readonly projectId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ProjectId">;
    readonly tracker: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "IssueTrackerKind">;
    readonly host: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
    readonly scope: Schema.decodeTo<Schema.String, Schema.String, never, never>;
    readonly key: Schema.decodeTo<Schema.String, Schema.String, never, never>;
}>;
export type IssueDetailInput = typeof IssueDetailInput.Type;
/** Older comments, one page past a cursor the detail or a previous page handed over. */
export declare const IssueCommentsPageInput: Schema.Struct<{
    readonly cursor: Schema.decodeTo<Schema.String, Schema.String, never, never>;
    readonly projectId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ProjectId">;
    readonly tracker: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "IssueTrackerKind">;
    readonly host: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
    readonly scope: Schema.decodeTo<Schema.String, Schema.String, never, never>;
    readonly key: Schema.decodeTo<Schema.String, Schema.String, never, never>;
}>;
export type IssueCommentsPageInput = typeof IssueCommentsPageInput.Type;
export declare const IssueCommentsPage: Schema.Struct<{
    readonly comments: Schema.$Array<Schema.Struct<{
        readonly id: Schema.decodeTo<Schema.String, Schema.String, never, never>;
        readonly author: Schema.NullOr<Schema.Struct<{
            readonly isBot: Schema.optional<Schema.Boolean>;
            readonly login: Schema.decodeTo<Schema.String, Schema.String, never, never>;
            readonly name: Schema.NullOr<Schema.String>;
            readonly avatarUrl: Schema.NullOr<Schema.String>;
        }>>;
        readonly body: Schema.String;
        readonly createdAt: Schema.String;
        readonly url: Schema.NullOr<Schema.String>;
        /** Absent from a tracker with no reactions, which differs from none on this comment. */
        readonly reactions: Schema.optional<Schema.$Array<Schema.Struct<{
            readonly content: Schema.Literals<readonly ["thumbs-up", "thumbs-down", "laugh", "hooray", "confused", "heart", "rocket", "eyes"]>;
            readonly count: Schema.Int;
            readonly actors: Schema.$Array<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
            readonly viewerHasReacted: Schema.Boolean;
        }>>>;
        /** Hidden from the customer: a Jira Service Management internal note. */
        readonly internal: Schema.optional<Schema.Boolean>;
    }>>;
    readonly nextCursor: Schema.NullOr<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
}>;
export type IssueCommentsPage = typeof IssueCommentsPage.Type;
/** Where each scope a listing already reached carries on, keyed `"<host> <scope>"`. */
export declare const IssueListCursors: Schema.$Record<Schema.decodeTo<Schema.String, Schema.String, never, never>, Schema.decodeTo<Schema.String, Schema.String, never, never>>;
export type IssueListCursors = typeof IssueListCursors.Type;
export declare const ISSUE_LIST_MAX_EXCLUDED_PROJECTS = 1000;
export declare const IssueListInput: Schema.Struct<{
    readonly state: Schema.Literals<readonly ["all", "open", "closed"]>;
    readonly involvement: Schema.optional<Schema.Literals<readonly ["all", "assigned", "authored", "mentioned"]>>;
    readonly projectId: Schema.optional<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ProjectId">>;
    /** Projects left out of the listing, as the issues page hides them. */
    readonly excludeProjectIds: Schema.optional<Schema.$Array<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ProjectId">>>;
    /** Narrows to one host, named as the host itself. Absent means every host the workspace has. */
    readonly host: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
    /** Rows per scope, which with a continuation is rows per slice. */
    readonly limit: Schema.optional<Schema.Int>;
    /** Carry on from an earlier answer: only the scopes named here are read, one slice each. */
    readonly cursors: Schema.optional<Schema.$Record<Schema.decodeTo<Schema.String, Schema.String, never, never>, Schema.decodeTo<Schema.String, Schema.String, never, never>>>;
    /** An explicit refresh of the first page may also refresh tracker metadata. */
    readonly refresh: Schema.optional<Schema.Boolean>;
    /** Free text the trackers themselves are asked to match. */
    readonly query: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
    /** Label names an issue must carry, every one of them. */
    readonly labels: Schema.optional<Schema.$Array<Schema.decodeTo<Schema.String, Schema.String, never, never>>>;
    /** An assignee's `login`, as an issue of that tracker names them. */
    readonly assignee: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
    /** Absent means `updated`. */
    readonly sort: Schema.optional<Schema.Literals<readonly ["updated", "created"]>>;
}>;
export type IssueListInput = typeof IssueListInput.Type;
/** One tracker account the workspace has projects on, and whether it can be read right now. */
export declare const IssueTrackerSummary: Schema.Struct<{
    readonly tracker: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "IssueTrackerKind">;
    readonly host: Schema.decodeTo<Schema.String, Schema.String, never, never>;
    readonly projectCount: Schema.Int;
    readonly capabilities: Schema.NullOr<Schema.Struct<{
        readonly create: Schema.Boolean;
        /** Title and body can be rewritten after filing. */
        readonly edit: Schema.Boolean;
        readonly comment: Schema.Boolean;
        readonly labels: Schema.Boolean;
        readonly assignees: Schema.Boolean;
        /** Reactions can be read and written on the issue and its comments. */
        readonly reactions: Schema.Boolean;
        /** The scope offers starting points for a new issue. */
        readonly templates: Schema.Boolean;
        /** The tracker reports linked change requests of its own accord. */
        readonly linkedPullRequests: Schema.Boolean;
        /** State changes arrive as events beside the comments, not only as comments. */
        readonly events: Schema.Boolean;
        /** The tracker narrows a listing by free text itself. */
        readonly search: Schema.Boolean;
        /** Some issues keep internal notes apart from customer replies; see `commentAudiences`. */
        readonly internalComments: Schema.optional<Schema.Boolean>;
    }>>;
    /** False when the tracker's tool or credentials are missing, with `detail` saying which. */
    readonly configured: Schema.Boolean;
    readonly detail: Schema.NullOr<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
}>;
export type IssueTrackerSummary = typeof IssueTrackerSummary.Type;
export declare const IssueListProjectError: Schema.Struct<{
    readonly projectId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ProjectId">;
    readonly projectTitle: Schema.decodeTo<Schema.String, Schema.String, never, never>;
    readonly message: Schema.decodeTo<Schema.String, Schema.String, never, never>;
}>;
export type IssueListProjectError = typeof IssueListProjectError.Type;
export declare const IssueListResult: Schema.Struct<{
    /** The signed-in account per host that involvement compared against. Empty for `all`. */
    readonly viewers: Schema.$Record<Schema.decodeTo<Schema.String, Schema.String, never, never>, Schema.decodeTo<Schema.String, Schema.String, never, never>>;
    readonly trackers: Schema.$Array<Schema.Struct<{
        readonly tracker: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "IssueTrackerKind">;
        readonly host: Schema.decodeTo<Schema.String, Schema.String, never, never>;
        readonly projectCount: Schema.Int;
        readonly capabilities: Schema.NullOr<Schema.Struct<{
            readonly create: Schema.Boolean;
            /** Title and body can be rewritten after filing. */
            readonly edit: Schema.Boolean;
            readonly comment: Schema.Boolean;
            readonly labels: Schema.Boolean;
            readonly assignees: Schema.Boolean;
            /** Reactions can be read and written on the issue and its comments. */
            readonly reactions: Schema.Boolean;
            /** The scope offers starting points for a new issue. */
            readonly templates: Schema.Boolean;
            /** The tracker reports linked change requests of its own accord. */
            readonly linkedPullRequests: Schema.Boolean;
            /** State changes arrive as events beside the comments, not only as comments. */
            readonly events: Schema.Boolean;
            /** The tracker narrows a listing by free text itself. */
            readonly search: Schema.Boolean;
            /** Some issues keep internal notes apart from customer replies; see `commentAudiences`. */
            readonly internalComments: Schema.optional<Schema.Boolean>;
        }>>;
        /** False when the tracker's tool or credentials are missing, with `detail` saying which. */
        readonly configured: Schema.Boolean;
        readonly detail: Schema.NullOr<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
    }>>;
    /** Newest first by the requested `sort` (`updated` when absent), across every scope this answer covers. */
    readonly entries: Schema.$Array<Schema.Struct<{
        readonly projectId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ProjectId">;
        readonly projectTitle: Schema.decodeTo<Schema.String, Schema.String, never, never>;
        readonly tracker: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "IssueTrackerKind">;
        readonly host: Schema.decodeTo<Schema.String, Schema.String, never, never>;
        readonly scope: Schema.decodeTo<Schema.String, Schema.String, never, never>;
        readonly key: Schema.decodeTo<Schema.String, Schema.String, never, never>;
        /** How the tracker writes the key for people: `#123` on a git host, `ENG-123` on Linear. */
        readonly displayKey: Schema.decodeTo<Schema.String, Schema.String, never, never>;
        readonly title: Schema.decodeTo<Schema.String, Schema.String, never, never>;
        readonly url: Schema.decodeTo<Schema.String, Schema.String, never, never>;
        readonly author: Schema.NullOr<Schema.Struct<{
            readonly isBot: Schema.optional<Schema.Boolean>;
            readonly login: Schema.decodeTo<Schema.String, Schema.String, never, never>;
            readonly name: Schema.NullOr<Schema.String>;
            readonly avatarUrl: Schema.NullOr<Schema.String>;
        }>>;
        readonly state: Schema.Struct<{
            readonly category: Schema.Literals<readonly ["open", "closed"]>;
            readonly name: Schema.decodeTo<Schema.String, Schema.String, never, never>;
            /** How a closed state ended, where the tracker says: `completed`, or its word for not done. */
            readonly closeReason: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
        }>;
        readonly createdAt: Schema.String;
        readonly updatedAt: Schema.String;
        readonly closedAt: Schema.NullOr<Schema.String>;
        readonly assignees: Schema.$Array<Schema.Struct<{
            readonly isBot: Schema.optional<Schema.Boolean>;
            readonly login: Schema.decodeTo<Schema.String, Schema.String, never, never>;
            readonly name: Schema.NullOr<Schema.String>;
            readonly avatarUrl: Schema.NullOr<Schema.String>;
        }>>;
        readonly labels: Schema.$Array<Schema.Struct<{
            readonly name: Schema.decodeTo<Schema.String, Schema.String, never, never>;
            readonly color: Schema.NullOr<Schema.String>;
            readonly description: Schema.optional<Schema.NullOr<Schema.String>>;
        }>>;
        readonly commentCount: Schema.Int;
    }>>;
    readonly errors: Schema.$Array<Schema.Struct<{
        readonly projectId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ProjectId">;
        readonly projectTitle: Schema.decodeTo<Schema.String, Schema.String, never, never>;
        readonly message: Schema.decodeTo<Schema.String, Schema.String, never, never>;
    }>>;
    /** Where each scope carries on, sent straight back as `cursors`. Absent once a scope is done. */
    readonly nextCursors: Schema.$Record<Schema.decodeTo<Schema.String, Schema.String, never, never>, Schema.decodeTo<Schema.String, Schema.String, never, never>>;
    /**
     * Every scope the listing covers, matched or not, with one project that reads it. A Linear team
     * bound in settings is named nowhere else. Absent from servers that predate it.
     */
    readonly scopes: Schema.optional<Schema.$Array<Schema.Struct<{
        readonly projectId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ProjectId">;
        readonly tracker: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "IssueTrackerKind">;
        readonly host: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
        readonly scope: Schema.decodeTo<Schema.String, Schema.String, never, never>;
    }>>>;
}>;
export type IssueListResult = typeof IssueListResult.Type;
export declare const IssueCreateInput: Schema.Struct<{
    readonly title: Schema.decodeTo<Schema.String, Schema.String, never, never>;
    /** May be empty: an issue with a title and nothing else is a legitimate one. */
    readonly body: Schema.String;
    readonly labels: Schema.$Array<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
    readonly assignees: Schema.$Array<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
    readonly projectId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ProjectId">;
    readonly tracker: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "IssueTrackerKind">;
    readonly host: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
    readonly scope: Schema.decodeTo<Schema.String, Schema.String, never, never>;
}>;
export type IssueCreateInput = typeof IssueCreateInput.Type;
export declare const IssueCreateResult: Schema.Struct<{
    readonly key: Schema.decodeTo<Schema.String, Schema.String, never, never>;
    readonly displayKey: Schema.decodeTo<Schema.String, Schema.String, never, never>;
    readonly url: Schema.decodeTo<Schema.String, Schema.String, never, never>;
}>;
export type IssueCreateResult = typeof IssueCreateResult.Type;
export declare const IssueCommentInput: Schema.Struct<{
    readonly body: Schema.String;
    /** Internal unless public where the detail has `commentAudiences`; internal is refused elsewhere. */
    readonly audience: Schema.optional<Schema.Literals<readonly ["internal", "public"]>>;
    readonly projectId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ProjectId">;
    readonly tracker: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "IssueTrackerKind">;
    readonly host: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
    readonly scope: Schema.decodeTo<Schema.String, Schema.String, never, never>;
    readonly key: Schema.decodeTo<Schema.String, Schema.String, never, never>;
}>;
export type IssueCommentInput = typeof IssueCommentInput.Type;
/**
 * Rewrites the issue's own fields. Every field is optional and only the present ones are
 * written; `labels` and `assignees` are the whole set, which is how every tracker writes them.
 * The service refuses a request with nothing present.
 */
export declare const IssueUpdateInput: Schema.Struct<{
    readonly title: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
    readonly body: Schema.optional<Schema.String>;
    readonly labels: Schema.optional<Schema.$Array<Schema.decodeTo<Schema.String, Schema.String, never, never>>>;
    readonly assignees: Schema.optional<Schema.$Array<Schema.decodeTo<Schema.String, Schema.String, never, never>>>;
    readonly projectId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ProjectId">;
    readonly tracker: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "IssueTrackerKind">;
    readonly host: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
    readonly scope: Schema.decodeTo<Schema.String, Schema.String, never, never>;
    readonly key: Schema.decodeTo<Schema.String, Schema.String, never, never>;
}>;
export type IssueUpdateInput = typeof IssueUpdateInput.Type;
/** Moves the issue to one of the states the tracker declared in `capabilities.states`. */
export declare const IssueSetStateInput: Schema.Struct<{
    /** The name of one of the issue's `states`. */
    readonly state: Schema.decodeTo<Schema.String, Schema.String, never, never>;
    readonly projectId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ProjectId">;
    readonly tracker: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "IssueTrackerKind">;
    readonly host: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
    readonly scope: Schema.decodeTo<Schema.String, Schema.String, never, never>;
    readonly key: Schema.decodeTo<Schema.String, Schema.String, never, never>;
}>;
export type IssueSetStateInput = typeof IssueSetStateInput.Type;
export declare const IssueReactionInput: Schema.Struct<{
    /** Absent reacts to the issue itself; present names a comment id as the detail carried it. */
    readonly subjectId: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
    readonly content: Schema.Literals<readonly ["thumbs-up", "thumbs-down", "laugh", "hooray", "confused", "heart", "rocket", "eyes"]>;
    readonly reacted: Schema.Boolean;
    readonly projectId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ProjectId">;
    readonly tracker: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "IssueTrackerKind">;
    readonly host: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
    readonly scope: Schema.decodeTo<Schema.String, Schema.String, never, never>;
    readonly key: Schema.decodeTo<Schema.String, Schema.String, never, never>;
}>;
export type IssueReactionInput = typeof IssueReactionInput.Type;
/**
 * One starting point a scope offers for a new issue. Only the body-shaped kind travels here:
 * GitHub's typed issue forms are flattened to a body by the driver, so a composer on any
 * tracker is one text box with a draft in it.
 */
export declare const IssueTemplate: Schema.Struct<{
    readonly key: Schema.decodeTo<Schema.String, Schema.String, never, never>;
    readonly name: Schema.decodeTo<Schema.String, Schema.String, never, never>;
    readonly about: Schema.String;
    readonly title: Schema.String;
    readonly body: Schema.String;
    readonly labels: Schema.$Array<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
    readonly assignees: Schema.$Array<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
}>;
export type IssueTemplate = typeof IssueTemplate.Type;
/** A starting point only the tracker's own site can render: Linear's form and rich templates. */
export declare const IssueExternalTemplate: Schema.Struct<{
    readonly name: Schema.decodeTo<Schema.String, Schema.String, never, never>;
    readonly about: Schema.String;
    /** Opens the exact template on the tracker, ready to fill in. */
    readonly url: Schema.decodeTo<Schema.String, Schema.String, never, never>;
}>;
export type IssueExternalTemplate = typeof IssueExternalTemplate.Type;
export declare const IssueTemplateList: Schema.Struct<{
    readonly templates: Schema.$Array<Schema.Struct<{
        readonly key: Schema.decodeTo<Schema.String, Schema.String, never, never>;
        readonly name: Schema.decodeTo<Schema.String, Schema.String, never, never>;
        readonly about: Schema.String;
        readonly title: Schema.String;
        readonly body: Schema.String;
        readonly labels: Schema.$Array<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
        readonly assignees: Schema.$Array<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
    }>>;
    /** Absent from a tracker whose every template is body-shaped. */
    readonly externalTemplates: Schema.optional<Schema.$Array<Schema.Struct<{
        readonly name: Schema.decodeTo<Schema.String, Schema.String, never, never>;
        readonly about: Schema.String;
        /** Opens the exact template on the tracker, ready to fill in. */
        readonly url: Schema.decodeTo<Schema.String, Schema.String, never, never>;
    }>>>;
    /** False where the scope's config forbids an issue filed from nothing. */
    readonly blankIssuesEnabled: Schema.Boolean;
}>;
export type IssueTemplateList = typeof IssueTemplateList.Type;
export declare const IssueLabelCandidate: Schema.Struct<{
    readonly description: Schema.NullOr<Schema.String>;
    readonly name: Schema.decodeTo<Schema.String, Schema.String, never, never>;
    readonly color: Schema.NullOr<Schema.String>;
}>;
export type IssueLabelCandidate = typeof IssueLabelCandidate.Type;
export declare const IssueAssigneeCandidate: Schema.Struct<{
    /** How the tracker addresses this person on a write, which is not always the login. */
    readonly id: Schema.decodeTo<Schema.String, Schema.String, never, never>;
    readonly isBot: Schema.optional<Schema.Boolean>;
    readonly login: Schema.decodeTo<Schema.String, Schema.String, never, never>;
    readonly name: Schema.NullOr<Schema.String>;
    readonly avatarUrl: Schema.NullOr<Schema.String>;
}>;
export type IssueAssigneeCandidate = typeof IssueAssigneeCandidate.Type;
/** The labels and people a scope offers, read when a picker opens rather than with every issue. */
export declare const IssueCandidates: Schema.Struct<{
    readonly labels: Schema.$Array<Schema.Struct<{
        readonly description: Schema.NullOr<Schema.String>;
        readonly name: Schema.decodeTo<Schema.String, Schema.String, never, never>;
        readonly color: Schema.NullOr<Schema.String>;
    }>>;
    readonly assignees: Schema.$Array<Schema.Struct<{
        /** How the tracker addresses this person on a write, which is not always the login. */
        readonly id: Schema.decodeTo<Schema.String, Schema.String, never, never>;
        readonly isBot: Schema.optional<Schema.Boolean>;
        readonly login: Schema.decodeTo<Schema.String, Schema.String, never, never>;
        readonly name: Schema.NullOr<Schema.String>;
        readonly avatarUrl: Schema.NullOr<Schema.String>;
    }>>;
    /** `assignees` is incomplete, and the tracker searches the rest by `IssueCandidatesInput.query`. */
    readonly assigneeSearch: Schema.optional<Schema.Boolean>;
    /** The tracker has more than were read, so somebody missing is not necessarily ineligible. */
    readonly truncated: Schema.Boolean;
}>;
export type IssueCandidates = typeof IssueCandidates.Type;
export declare const IssueUnavailableReason: Schema.Literals<readonly ["tool-missing", "unauthenticated", "tracker-unsupported"]>;
export type IssueUnavailableReason = typeof IssueUnavailableReason.Type;
declare const IssueUnavailableError_base: Schema.Class<IssueUnavailableError, Schema.TaggedStruct<"IssueUnavailableError", {
    readonly reason: Schema.Literals<readonly ["tool-missing", "unauthenticated", "tracker-unsupported"]>;
    readonly tracker: Schema.optional<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "IssueTrackerKind">>;
    readonly cause: Schema.optional<Schema.Defect>;
}>, import("effect/Cause").YieldableError>;
/** The tracker cannot be read at all for this project, as opposed to one request failing. */
export declare class IssueUnavailableError extends IssueUnavailableError_base {
    [HttpServerRespondable.symbol](): import("effect/Effect").Effect<HttpServerResponse.HttpServerResponse, import("effect/http/HttpBody").HttpBodyError, never>;
    get message(): string;
}
declare const IssueOperationError_base: Schema.Class<IssueOperationError, Schema.TaggedStruct<"IssueOperationError", {
    readonly operation: Schema.String;
    readonly detail: Schema.decodeTo<Schema.String, Schema.String, never, never>;
    readonly reason: Schema.optional<Schema.Literals<readonly ["not-found", "read-only", "rate-limited"]>>;
    readonly retryAt: Schema.optional<Schema.Number>;
    readonly cause: Schema.optional<Schema.Defect>;
}>, import("effect/Cause").YieldableError>;
export declare class IssueOperationError extends IssueOperationError_base {
    [HttpServerRespondable.symbol](): import("effect/Effect").Effect<HttpServerResponse.HttpServerResponse, import("effect/http/HttpBody").HttpBodyError, never>;
    get message(): string;
}
export type IssueError = IssueUnavailableError | IssueOperationError;
/** Who created a thread ↔ issue link. */
export declare const ThreadIssueLinkSource: Schema.Literals<readonly ["manual", "agent"]>;
export type ThreadIssueLinkSource = typeof ThreadIssueLinkSource.Type;
/**
 * Identity of an issue as a thread link sees it: tracker-level, so the same issue linked through
 * two projects compares equal. `host` is always written here, unlike `IssueRef`, because a link
 * outlives the project whose binding supplied the default.
 */
export declare const ThreadIssueKey: Schema.Struct<{
    readonly tracker: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "IssueTrackerKind">;
    readonly host: Schema.decodeTo<Schema.String, Schema.String, never, never>;
    readonly scope: Schema.decodeTo<Schema.String, Schema.String, never, never>;
    readonly key: Schema.decodeTo<Schema.String, Schema.String, never, never>;
}>;
export type ThreadIssueKey = typeof ThreadIssueKey.Type;
/**
 * An issue linked to a thread. `projectId` is the project the issue is read through, which the
 * detail panel needs; `url` is what the agent or user handed over.
 */
export declare const ThreadIssueLink: Schema.Struct<{
    readonly projectId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ProjectId">;
    readonly url: Schema.decodeTo<Schema.String, Schema.String, never, never>;
    readonly source: Schema.Literals<readonly ["manual", "agent"]>;
    readonly linkedAt: Schema.String;
    /** As the tracker named the issue when it was linked; opening it reads the live state. */
    readonly displayKey: Schema.decodeTo<Schema.String, Schema.String, never, never>;
    readonly title: Schema.decodeTo<Schema.String, Schema.String, never, never>;
    readonly tracker: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "IssueTrackerKind">;
    readonly host: Schema.decodeTo<Schema.String, Schema.String, never, never>;
    readonly scope: Schema.decodeTo<Schema.String, Schema.String, never, never>;
    readonly key: Schema.decodeTo<Schema.String, Schema.String, never, never>;
}>;
export type ThreadIssueLink = typeof ThreadIssueLink.Type;
export declare function threadIssueKeyOf(key: ThreadIssueKey): string;
export declare function threadIssueKeysEqual(left: ThreadIssueKey, right: ThreadIssueKey): boolean;
/** The threads an issue is linked to, most recently active first. */
export declare const IssueLinkedThreadsResult: Schema.Struct<{
    readonly threads: Schema.$Array<Schema.Struct<{
        readonly id: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ThreadId">;
        readonly projectId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ProjectId">;
        readonly title: Schema.String;
        readonly archivedAt: Schema.NullOr<Schema.String>;
        readonly settled: Schema.Boolean;
    }>>;
}>;
export type IssueLinkedThreadsResult = typeof IssueLinkedThreadsResult.Type;
/**
 * A tracker that is not a git host: it is reached with its own credential rather than a
 * checkout's, and a project opts into it by binding one of the tracker's scopes. Everything a
 * client needs to draw the connect flow for any such tracker without knowing which one it is.
 */
export declare const StandaloneIssueTrackerDescriptor: Schema.Struct<{
    readonly tracker: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "IssueTrackerKind">;
    readonly displayName: Schema.decodeTo<Schema.String, Schema.String, never, never>;
    /** Where the tracker is served from; what `IssueRef.host` carries for its issues. */
    readonly host: Schema.decodeTo<Schema.String, Schema.String, never, never>;
    /** What the tracker calls its container, in the singular: "team" on Linear, "project" on Jira. */
    readonly scopeNoun: Schema.decodeTo<Schema.String, Schema.String, never, never>;
    readonly credential: Schema.Struct<{
        /** What the tracker calls the credential: "Personal API key", "API token". */
        readonly label: Schema.decodeTo<Schema.String, Schema.String, never, never>;
        /** Where to mint one, or null when the tracker has no stable page for it. */
        readonly helpUrl: Schema.NullOr<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
        /**
         * What the tracker must be told beside the secret, in the order a form asks: a Jira site, the
         * account's email. None of it is secret. Absent for a tracker its key alone identifies.
         */
        readonly fields: Schema.optional<Schema.$Array<Schema.Struct<{
            readonly key: Schema.decodeTo<Schema.String, Schema.String, never, never>;
            readonly label: Schema.decodeTo<Schema.String, Schema.String, never, never>;
            readonly placeholder: Schema.NullOr<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
        }>>>;
    }>;
}>;
export type StandaloneIssueTrackerDescriptor = typeof StandaloneIssueTrackerDescriptor.Type;
export declare const MAX_ISSUE_TRACKER_ADDITIONAL_SCOPES = 250;
/**
 * Which standalone tracker scopes a project's issues come from, beside its git host's own.
 * `scope` is where agents file new issues; `additionalScopes` are listed and written too.
 */
export declare const IssueTrackerProjectBinding: Schema.Struct<{
    readonly tracker: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "IssueTrackerKind">;
    /** The account the scope is read with; absent for the tracker's first account. */
    readonly accountId: Schema.optional<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "IssueTrackerAccountId">>;
    readonly scope: Schema.decodeTo<Schema.String, Schema.String, never, never>;
    readonly additionalScopes: Schema.optionalKey<Schema.$Array<Schema.decodeTo<Schema.String, Schema.String, never, never>>>;
}>;
export type IssueTrackerProjectBinding = typeof IssueTrackerProjectBinding.Type;
export declare const issueTrackerBindingScopes: (binding: IssueTrackerProjectBinding) => string[];
/** One container the connected account can read, offered when a project is bound. */
export declare const IssueTrackerScope: Schema.Struct<{
    readonly key: Schema.decodeTo<Schema.String, Schema.String, never, never>;
    readonly name: Schema.decodeTo<Schema.String, Schema.String, never, never>;
}>;
export type IssueTrackerScope = typeof IssueTrackerScope.Type;
/**
 * A standalone tracker as the settings page sees it: the descriptor, whether a credential is
 * stored and still works, and the scopes it can reach. `scopes` is empty until connected.
 */
export declare const IssueTrackerConnection: Schema.Struct<{
    /** Which of the tracker's accounts this is; absent for its first. */
    readonly accountId: Schema.optional<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "IssueTrackerAccountId">>;
    /** A credential is stored. It may still be rejected, which `account` being null reports. */
    readonly connected: Schema.Boolean;
    /** Who the credential signs in as, or null when there is none or it was refused. */
    readonly account: Schema.NullOr<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
    /** Why a stored credential did not work, when it did not. */
    readonly detail: Schema.NullOr<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
    /** The workspace the credential reaches, as its issue URLs name it; links elsewhere are foreign. */
    readonly workspace: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
    readonly scopes: Schema.$Array<Schema.Struct<{
        readonly key: Schema.decodeTo<Schema.String, Schema.String, never, never>;
        readonly name: Schema.decodeTo<Schema.String, Schema.String, never, never>;
    }>>;
    /** What was saved for each of `credential.fields`, so a form can show and resend it. */
    readonly fields: Schema.optional<Schema.$Record<Schema.String, Schema.String>>;
    readonly tracker: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "IssueTrackerKind">;
    readonly displayName: Schema.decodeTo<Schema.String, Schema.String, never, never>;
    /** Where the tracker is served from; what `IssueRef.host` carries for its issues. */
    readonly host: Schema.decodeTo<Schema.String, Schema.String, never, never>;
    /** What the tracker calls its container, in the singular: "team" on Linear, "project" on Jira. */
    readonly scopeNoun: Schema.decodeTo<Schema.String, Schema.String, never, never>;
    readonly credential: Schema.Struct<{
        /** What the tracker calls the credential: "Personal API key", "API token". */
        readonly label: Schema.decodeTo<Schema.String, Schema.String, never, never>;
        /** Where to mint one, or null when the tracker has no stable page for it. */
        readonly helpUrl: Schema.NullOr<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
        /**
         * What the tracker must be told beside the secret, in the order a form asks: a Jira site, the
         * account's email. None of it is secret. Absent for a tracker its key alone identifies.
         */
        readonly fields: Schema.optional<Schema.$Array<Schema.Struct<{
            readonly key: Schema.decodeTo<Schema.String, Schema.String, never, never>;
            readonly label: Schema.decodeTo<Schema.String, Schema.String, never, never>;
            readonly placeholder: Schema.NullOr<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
        }>>>;
    }>;
}>;
export type IssueTrackerConnection = typeof IssueTrackerConnection.Type;
export declare const IssueTrackerConnectionList: Schema.Struct<{
    /** Each standalone tracker's first account. */
    readonly trackers: Schema.$Array<Schema.Struct<{
        /** Which of the tracker's accounts this is; absent for its first. */
        readonly accountId: Schema.optional<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "IssueTrackerAccountId">>;
        /** A credential is stored. It may still be rejected, which `account` being null reports. */
        readonly connected: Schema.Boolean;
        /** Who the credential signs in as, or null when there is none or it was refused. */
        readonly account: Schema.NullOr<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
        /** Why a stored credential did not work, when it did not. */
        readonly detail: Schema.NullOr<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
        /** The workspace the credential reaches, as its issue URLs name it; links elsewhere are foreign. */
        readonly workspace: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
        readonly scopes: Schema.$Array<Schema.Struct<{
            readonly key: Schema.decodeTo<Schema.String, Schema.String, never, never>;
            readonly name: Schema.decodeTo<Schema.String, Schema.String, never, never>;
        }>>;
        /** What was saved for each of `credential.fields`, so a form can show and resend it. */
        readonly fields: Schema.optional<Schema.$Record<Schema.String, Schema.String>>;
        readonly tracker: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "IssueTrackerKind">;
        readonly displayName: Schema.decodeTo<Schema.String, Schema.String, never, never>;
        /** Where the tracker is served from; what `IssueRef.host` carries for its issues. */
        readonly host: Schema.decodeTo<Schema.String, Schema.String, never, never>;
        /** What the tracker calls its container, in the singular: "team" on Linear, "project" on Jira. */
        readonly scopeNoun: Schema.decodeTo<Schema.String, Schema.String, never, never>;
        readonly credential: Schema.Struct<{
            /** What the tracker calls the credential: "Personal API key", "API token". */
            readonly label: Schema.decodeTo<Schema.String, Schema.String, never, never>;
            /** Where to mint one, or null when the tracker has no stable page for it. */
            readonly helpUrl: Schema.NullOr<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
            /**
             * What the tracker must be told beside the secret, in the order a form asks: a Jira site, the
             * account's email. None of it is secret. Absent for a tracker its key alone identifies.
             */
            readonly fields: Schema.optional<Schema.$Array<Schema.Struct<{
                readonly key: Schema.decodeTo<Schema.String, Schema.String, never, never>;
                readonly label: Schema.decodeTo<Schema.String, Schema.String, never, never>;
                readonly placeholder: Schema.NullOr<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
            }>>>;
        }>;
    }>>;
    /** The accounts added beside a tracker's first, oldest first. Absent from older servers. */
    readonly accounts: Schema.optional<Schema.$Array<Schema.Struct<{
        /** Which of the tracker's accounts this is; absent for its first. */
        readonly accountId: Schema.optional<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "IssueTrackerAccountId">>;
        /** A credential is stored. It may still be rejected, which `account` being null reports. */
        readonly connected: Schema.Boolean;
        /** Who the credential signs in as, or null when there is none or it was refused. */
        readonly account: Schema.NullOr<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
        /** Why a stored credential did not work, when it did not. */
        readonly detail: Schema.NullOr<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
        /** The workspace the credential reaches, as its issue URLs name it; links elsewhere are foreign. */
        readonly workspace: Schema.optional<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
        readonly scopes: Schema.$Array<Schema.Struct<{
            readonly key: Schema.decodeTo<Schema.String, Schema.String, never, never>;
            readonly name: Schema.decodeTo<Schema.String, Schema.String, never, never>;
        }>>;
        /** What was saved for each of `credential.fields`, so a form can show and resend it. */
        readonly fields: Schema.optional<Schema.$Record<Schema.String, Schema.String>>;
        readonly tracker: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "IssueTrackerKind">;
        readonly displayName: Schema.decodeTo<Schema.String, Schema.String, never, never>;
        /** Where the tracker is served from; what `IssueRef.host` carries for its issues. */
        readonly host: Schema.decodeTo<Schema.String, Schema.String, never, never>;
        /** What the tracker calls its container, in the singular: "team" on Linear, "project" on Jira. */
        readonly scopeNoun: Schema.decodeTo<Schema.String, Schema.String, never, never>;
        readonly credential: Schema.Struct<{
            /** What the tracker calls the credential: "Personal API key", "API token". */
            readonly label: Schema.decodeTo<Schema.String, Schema.String, never, never>;
            /** Where to mint one, or null when the tracker has no stable page for it. */
            readonly helpUrl: Schema.NullOr<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
            /**
             * What the tracker must be told beside the secret, in the order a form asks: a Jira site, the
             * account's email. None of it is secret. Absent for a tracker its key alone identifies.
             */
            readonly fields: Schema.optional<Schema.$Array<Schema.Struct<{
                readonly key: Schema.decodeTo<Schema.String, Schema.String, never, never>;
                readonly label: Schema.decodeTo<Schema.String, Schema.String, never, never>;
                readonly placeholder: Schema.NullOr<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
            }>>>;
        }>;
    }>>>;
    /**
     * Which standalone tracker scopes each project bound with a tracker's first account reads. A
     * project bound with an added account is in `accountBindings` instead, so older clients never
     * read another account's team as the first account's.
     */
    readonly bindings: Schema.$Record<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ProjectId">, Schema.Struct<{
        readonly tracker: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "IssueTrackerKind">;
        /** The account the scope is read with; absent for the tracker's first account. */
        readonly accountId: Schema.optional<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "IssueTrackerAccountId">>;
        readonly scope: Schema.decodeTo<Schema.String, Schema.String, never, never>;
        readonly additionalScopes: Schema.optionalKey<Schema.$Array<Schema.decodeTo<Schema.String, Schema.String, never, never>>>;
    }>>;
    /** Projects bound with an added account. Absent from older servers. */
    readonly accountBindings: Schema.optional<Schema.$Record<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ProjectId">, Schema.Struct<{
        readonly tracker: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "IssueTrackerKind">;
        /** The account the scope is read with; absent for the tracker's first account. */
        readonly accountId: Schema.optional<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "IssueTrackerAccountId">>;
        readonly scope: Schema.decodeTo<Schema.String, Schema.String, never, never>;
        readonly additionalScopes: Schema.optionalKey<Schema.$Array<Schema.decodeTo<Schema.String, Schema.String, never, never>>>;
    }>>>;
}>;
export type IssueTrackerConnectionList = typeof IssueTrackerConnectionList.Type;
/**
 * A credential for one standalone tracker account; `null` disconnects it and unbinds its
 * projects. `addAccount` saves the credential as a new account beside the existing ones.
 */
export declare const IssueTrackerConnectInput: Schema.Struct<{
    readonly tracker: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "IssueTrackerKind">;
    readonly accountId: Schema.optional<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "IssueTrackerAccountId">>;
    readonly addAccount: Schema.optional<Schema.Boolean>;
    readonly token: Schema.NullOr<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
    /** A value for each of the tracker's `credential.fields`; ignored when disconnecting. */
    readonly fields: Schema.optional<Schema.$Record<Schema.String, Schema.decodeTo<Schema.String, Schema.String, never, never>>>;
}>;
export type IssueTrackerConnectInput = typeof IssueTrackerConnectInput.Type;
export declare const IssueTrackerBindProjectInput: Schema.Struct<{
    readonly projectId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ProjectId">;
    /** Null unbinds. */
    readonly binding: Schema.NullOr<Schema.Struct<{
        readonly tracker: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "IssueTrackerKind">;
        /** The account the scope is read with; absent for the tracker's first account. */
        readonly accountId: Schema.optional<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "IssueTrackerAccountId">>;
        readonly scope: Schema.decodeTo<Schema.String, Schema.String, never, never>;
        readonly additionalScopes: Schema.optionalKey<Schema.$Array<Schema.decodeTo<Schema.String, Schema.String, never, never>>>;
    }>>;
    /** On an unbind, the account the binding was made with; absent for a tracker's first. */
    readonly accountId: Schema.optionalKey<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "IssueTrackerAccountId">>;
}>;
export type IssueTrackerBindProjectInput = typeof IssueTrackerBindProjectInput.Type;
declare const IssueTrackerConnectionError_base: Schema.Class<IssueTrackerConnectionError, Schema.TaggedStruct<"IssueTrackerConnectionError", {
    readonly tracker: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "IssueTrackerKind">;
    readonly reason: Schema.Literals<readonly ["unknown-tracker", "rejected", "failed"]>;
    readonly detail: Schema.decodeTo<Schema.String, Schema.String, never, never>;
    readonly cause: Schema.optional<Schema.Defect>;
}>, import("effect/Cause").YieldableError>;
/**
 * A standalone tracker the connect flow could not reach or that refused the credential, or a
 * binding that could not be saved.
 */
export declare class IssueTrackerConnectionError extends IssueTrackerConnectionError_base {
    [HttpServerRespondable.symbol](): import("effect/Effect").Effect<HttpServerResponse.HttpServerResponse, import("effect/http/HttpBody").HttpBodyError, never>;
    get message(): string;
}
export {};
