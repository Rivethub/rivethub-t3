import * as Schema from "effect/Schema";
import { ForwardCompatibleArray } from "./baseSchemas.ts";
export declare const McpServerName: Schema.decodeTo<Schema.String, Schema.String, never, never>;
export type McpServerName = typeof McpServerName.Type;
/**
 * An environment variable or HTTP header. A `sensitive` value moves to the secret store;
 * clients see it empty with `valueRedacted`, and sending that back keeps it. After a rename
 * the client sends `storedAs`, the names it was saved under, so the save moves the secret.
 */
export declare const McpServerVariable: Schema.Struct<{
    readonly name: Schema.decodeTo<Schema.String, Schema.String, never, never>;
    readonly value: Schema.withDecodingDefault<Schema.String, never>;
    readonly sensitive: Schema.withDecodingDefault<Schema.Boolean, never>;
    readonly valueRedacted: Schema.optionalKey<Schema.Boolean>;
    readonly storedAs: Schema.optionalKey<Schema.Struct<{
        readonly server: Schema.decodeTo<Schema.String, Schema.String, never, never>;
        readonly variable: Schema.decodeTo<Schema.String, Schema.String, never, never>;
    }>>;
}>;
export type McpServerVariable = typeof McpServerVariable.Type;
export declare const McpStdioTransport: Schema.Struct<{
    readonly type: Schema.Literal<"stdio">;
    readonly command: Schema.decodeTo<Schema.String, Schema.String, never, never>;
    readonly args: Schema.withDecodingDefault<Schema.$Array<Schema.String>, never>;
    readonly env: Schema.withDecodingDefault<Schema.$Array<Schema.Struct<{
        readonly name: Schema.decodeTo<Schema.String, Schema.String, never, never>;
        readonly value: Schema.withDecodingDefault<Schema.String, never>;
        readonly sensitive: Schema.withDecodingDefault<Schema.Boolean, never>;
        readonly valueRedacted: Schema.optionalKey<Schema.Boolean>;
        readonly storedAs: Schema.optionalKey<Schema.Struct<{
            readonly server: Schema.decodeTo<Schema.String, Schema.String, never, never>;
            readonly variable: Schema.decodeTo<Schema.String, Schema.String, never, never>;
        }>>;
    }>>, never>;
}>;
export type McpStdioTransport = typeof McpStdioTransport.Type;
/**
 * A client the user registered with the server's OAuth provider, for servers such as Google's
 * that don't let a client register itself. Its secret is kept like a variable's value.
 */
export declare const McpServerOAuth: Schema.Struct<{
    readonly clientId: Schema.decodeTo<Schema.String, Schema.String, never, never>;
    /**
     * The authorization server this client belongs to. Without it, a client with a secret signs in
     * only at the MCP server's own origin, so a discovery document can't send the secret elsewhere.
     */
    readonly issuer: Schema.optionalKey<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
    /**
     * The token endpoint, when it isn't on the issuer's origin. A client secret set here goes only
     * to the issuer's origin or to this exact address.
     */
    readonly tokenEndpoint: Schema.optionalKey<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
    readonly clientSecret: Schema.optionalKey<Schema.Struct<{
        readonly value: Schema.withDecodingDefault<Schema.String, never>;
        readonly sensitive: Schema.withDecodingDefault<Schema.Boolean, never>;
        readonly valueRedacted: Schema.optionalKey<Schema.Boolean>;
        /** The server it was saved under, after a rename. */
        readonly storedAs: Schema.optionalKey<Schema.Struct<{
            readonly server: Schema.decodeTo<Schema.String, Schema.String, never, never>;
        }>>;
    }>>;
}>;
export type McpServerOAuth = typeof McpServerOAuth.Type;
export declare const McpHttpTransport: Schema.Struct<{
    readonly type: Schema.Literal<"http">;
    readonly url: Schema.decodeTo<Schema.String, Schema.String, never, never>;
    readonly headers: Schema.withDecodingDefault<Schema.$Array<Schema.Struct<{
        readonly name: Schema.decodeTo<Schema.String, Schema.String, never, never>;
        readonly value: Schema.withDecodingDefault<Schema.String, never>;
        readonly sensitive: Schema.withDecodingDefault<Schema.Boolean, never>;
        readonly valueRedacted: Schema.optionalKey<Schema.Boolean>;
        readonly storedAs: Schema.optionalKey<Schema.Struct<{
            readonly server: Schema.decodeTo<Schema.String, Schema.String, never, never>;
            readonly variable: Schema.decodeTo<Schema.String, Schema.String, never, never>;
        }>>;
    }>>, never>;
    readonly oauth: Schema.optionalKey<Schema.Struct<{
        readonly clientId: Schema.decodeTo<Schema.String, Schema.String, never, never>;
        /**
         * The authorization server this client belongs to. Without it, a client with a secret signs in
         * only at the MCP server's own origin, so a discovery document can't send the secret elsewhere.
         */
        readonly issuer: Schema.optionalKey<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
        /**
         * The token endpoint, when it isn't on the issuer's origin. A client secret set here goes only
         * to the issuer's origin or to this exact address.
         */
        readonly tokenEndpoint: Schema.optionalKey<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
        readonly clientSecret: Schema.optionalKey<Schema.Struct<{
            readonly value: Schema.withDecodingDefault<Schema.String, never>;
            readonly sensitive: Schema.withDecodingDefault<Schema.Boolean, never>;
            readonly valueRedacted: Schema.optionalKey<Schema.Boolean>;
            /** The server it was saved under, after a rename. */
            readonly storedAs: Schema.optionalKey<Schema.Struct<{
                readonly server: Schema.decodeTo<Schema.String, Schema.String, never, never>;
            }>>;
        }>>;
    }>>;
}>;
export type McpHttpTransport = typeof McpHttpTransport.Type;
export declare const McpServerTransport: Schema.Union<readonly [Schema.Struct<{
    readonly type: Schema.Literal<"stdio">;
    readonly command: Schema.decodeTo<Schema.String, Schema.String, never, never>;
    readonly args: Schema.withDecodingDefault<Schema.$Array<Schema.String>, never>;
    readonly env: Schema.withDecodingDefault<Schema.$Array<Schema.Struct<{
        readonly name: Schema.decodeTo<Schema.String, Schema.String, never, never>;
        readonly value: Schema.withDecodingDefault<Schema.String, never>;
        readonly sensitive: Schema.withDecodingDefault<Schema.Boolean, never>;
        readonly valueRedacted: Schema.optionalKey<Schema.Boolean>;
        readonly storedAs: Schema.optionalKey<Schema.Struct<{
            readonly server: Schema.decodeTo<Schema.String, Schema.String, never, never>;
            readonly variable: Schema.decodeTo<Schema.String, Schema.String, never, never>;
        }>>;
    }>>, never>;
}>, Schema.Struct<{
    readonly type: Schema.Literal<"http">;
    readonly url: Schema.decodeTo<Schema.String, Schema.String, never, never>;
    readonly headers: Schema.withDecodingDefault<Schema.$Array<Schema.Struct<{
        readonly name: Schema.decodeTo<Schema.String, Schema.String, never, never>;
        readonly value: Schema.withDecodingDefault<Schema.String, never>;
        readonly sensitive: Schema.withDecodingDefault<Schema.Boolean, never>;
        readonly valueRedacted: Schema.optionalKey<Schema.Boolean>;
        readonly storedAs: Schema.optionalKey<Schema.Struct<{
            readonly server: Schema.decodeTo<Schema.String, Schema.String, never, never>;
            readonly variable: Schema.decodeTo<Schema.String, Schema.String, never, never>;
        }>>;
    }>>, never>;
    readonly oauth: Schema.optionalKey<Schema.Struct<{
        readonly clientId: Schema.decodeTo<Schema.String, Schema.String, never, never>;
        /**
         * The authorization server this client belongs to. Without it, a client with a secret signs in
         * only at the MCP server's own origin, so a discovery document can't send the secret elsewhere.
         */
        readonly issuer: Schema.optionalKey<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
        /**
         * The token endpoint, when it isn't on the issuer's origin. A client secret set here goes only
         * to the issuer's origin or to this exact address.
         */
        readonly tokenEndpoint: Schema.optionalKey<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
        readonly clientSecret: Schema.optionalKey<Schema.Struct<{
            readonly value: Schema.withDecodingDefault<Schema.String, never>;
            readonly sensitive: Schema.withDecodingDefault<Schema.Boolean, never>;
            readonly valueRedacted: Schema.optionalKey<Schema.Boolean>;
            /** The server it was saved under, after a rename. */
            readonly storedAs: Schema.optionalKey<Schema.Struct<{
                readonly server: Schema.decodeTo<Schema.String, Schema.String, never, never>;
            }>>;
        }>>;
    }>>;
}>]>;
export type McpServerTransport = typeof McpServerTransport.Type;
export declare const McpServerConfig: Schema.Struct<{
    readonly enabled: Schema.withDecodingDefault<Schema.Boolean, never>;
    readonly transport: Schema.Union<readonly [Schema.Struct<{
        readonly type: Schema.Literal<"stdio">;
        readonly command: Schema.decodeTo<Schema.String, Schema.String, never, never>;
        readonly args: Schema.withDecodingDefault<Schema.$Array<Schema.String>, never>;
        readonly env: Schema.withDecodingDefault<Schema.$Array<Schema.Struct<{
            readonly name: Schema.decodeTo<Schema.String, Schema.String, never, never>;
            readonly value: Schema.withDecodingDefault<Schema.String, never>;
            readonly sensitive: Schema.withDecodingDefault<Schema.Boolean, never>;
            readonly valueRedacted: Schema.optionalKey<Schema.Boolean>;
            readonly storedAs: Schema.optionalKey<Schema.Struct<{
                readonly server: Schema.decodeTo<Schema.String, Schema.String, never, never>;
                readonly variable: Schema.decodeTo<Schema.String, Schema.String, never, never>;
            }>>;
        }>>, never>;
    }>, Schema.Struct<{
        readonly type: Schema.Literal<"http">;
        readonly url: Schema.decodeTo<Schema.String, Schema.String, never, never>;
        readonly headers: Schema.withDecodingDefault<Schema.$Array<Schema.Struct<{
            readonly name: Schema.decodeTo<Schema.String, Schema.String, never, never>;
            readonly value: Schema.withDecodingDefault<Schema.String, never>;
            readonly sensitive: Schema.withDecodingDefault<Schema.Boolean, never>;
            readonly valueRedacted: Schema.optionalKey<Schema.Boolean>;
            readonly storedAs: Schema.optionalKey<Schema.Struct<{
                readonly server: Schema.decodeTo<Schema.String, Schema.String, never, never>;
                readonly variable: Schema.decodeTo<Schema.String, Schema.String, never, never>;
            }>>;
        }>>, never>;
        readonly oauth: Schema.optionalKey<Schema.Struct<{
            readonly clientId: Schema.decodeTo<Schema.String, Schema.String, never, never>;
            /**
             * The authorization server this client belongs to. Without it, a client with a secret signs in
             * only at the MCP server's own origin, so a discovery document can't send the secret elsewhere.
             */
            readonly issuer: Schema.optionalKey<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
            /**
             * The token endpoint, when it isn't on the issuer's origin. A client secret set here goes only
             * to the issuer's origin or to this exact address.
             */
            readonly tokenEndpoint: Schema.optionalKey<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
            readonly clientSecret: Schema.optionalKey<Schema.Struct<{
                readonly value: Schema.withDecodingDefault<Schema.String, never>;
                readonly sensitive: Schema.withDecodingDefault<Schema.Boolean, never>;
                readonly valueRedacted: Schema.optionalKey<Schema.Boolean>;
                /** The server it was saved under, after a rename. */
                readonly storedAs: Schema.optionalKey<Schema.Struct<{
                    readonly server: Schema.decodeTo<Schema.String, Schema.String, never, never>;
                }>>;
            }>>;
        }>>;
    }>]>;
}>;
export type McpServerConfig = typeof McpServerConfig.Type;
/**
 * One server in a project's overrides. With a transport it adds a server to
 * the project, or replaces the environment's server of the same name. Without
 * one it only switches the inherited server on or off for the project.
 */
export declare const McpServerProjectOverride: Schema.Struct<{
    readonly enabled: Schema.withDecodingDefault<Schema.Boolean, never>;
    readonly transport: Schema.optionalKey<Schema.Union<readonly [Schema.Struct<{
        readonly type: Schema.Literal<"stdio">;
        readonly command: Schema.decodeTo<Schema.String, Schema.String, never, never>;
        readonly args: Schema.withDecodingDefault<Schema.$Array<Schema.String>, never>;
        readonly env: Schema.withDecodingDefault<Schema.$Array<Schema.Struct<{
            readonly name: Schema.decodeTo<Schema.String, Schema.String, never, never>;
            readonly value: Schema.withDecodingDefault<Schema.String, never>;
            readonly sensitive: Schema.withDecodingDefault<Schema.Boolean, never>;
            readonly valueRedacted: Schema.optionalKey<Schema.Boolean>;
            readonly storedAs: Schema.optionalKey<Schema.Struct<{
                readonly server: Schema.decodeTo<Schema.String, Schema.String, never, never>;
                readonly variable: Schema.decodeTo<Schema.String, Schema.String, never, never>;
            }>>;
        }>>, never>;
    }>, Schema.Struct<{
        readonly type: Schema.Literal<"http">;
        readonly url: Schema.decodeTo<Schema.String, Schema.String, never, never>;
        readonly headers: Schema.withDecodingDefault<Schema.$Array<Schema.Struct<{
            readonly name: Schema.decodeTo<Schema.String, Schema.String, never, never>;
            readonly value: Schema.withDecodingDefault<Schema.String, never>;
            readonly sensitive: Schema.withDecodingDefault<Schema.Boolean, never>;
            readonly valueRedacted: Schema.optionalKey<Schema.Boolean>;
            readonly storedAs: Schema.optionalKey<Schema.Struct<{
                readonly server: Schema.decodeTo<Schema.String, Schema.String, never, never>;
                readonly variable: Schema.decodeTo<Schema.String, Schema.String, never, never>;
            }>>;
        }>>, never>;
        readonly oauth: Schema.optionalKey<Schema.Struct<{
            readonly clientId: Schema.decodeTo<Schema.String, Schema.String, never, never>;
            /**
             * The authorization server this client belongs to. Without it, a client with a secret signs in
             * only at the MCP server's own origin, so a discovery document can't send the secret elsewhere.
             */
            readonly issuer: Schema.optionalKey<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
            /**
             * The token endpoint, when it isn't on the issuer's origin. A client secret set here goes only
             * to the issuer's origin or to this exact address.
             */
            readonly tokenEndpoint: Schema.optionalKey<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
            readonly clientSecret: Schema.optionalKey<Schema.Struct<{
                readonly value: Schema.withDecodingDefault<Schema.String, never>;
                readonly sensitive: Schema.withDecodingDefault<Schema.Boolean, never>;
                readonly valueRedacted: Schema.optionalKey<Schema.Boolean>;
                /** The server it was saved under, after a rename. */
                readonly storedAs: Schema.optionalKey<Schema.Struct<{
                    readonly server: Schema.decodeTo<Schema.String, Schema.String, never, never>;
                }>>;
            }>>;
        }>>;
    }>]>>;
}>;
export type McpServerProjectOverride = typeof McpServerProjectOverride.Type;
export declare const McpServers: Schema.$Record<Schema.decodeTo<Schema.String, Schema.String, never, never>, Schema.Struct<{
    readonly enabled: Schema.withDecodingDefault<Schema.Boolean, never>;
    readonly transport: Schema.Union<readonly [Schema.Struct<{
        readonly type: Schema.Literal<"stdio">;
        readonly command: Schema.decodeTo<Schema.String, Schema.String, never, never>;
        readonly args: Schema.withDecodingDefault<Schema.$Array<Schema.String>, never>;
        readonly env: Schema.withDecodingDefault<Schema.$Array<Schema.Struct<{
            readonly name: Schema.decodeTo<Schema.String, Schema.String, never, never>;
            readonly value: Schema.withDecodingDefault<Schema.String, never>;
            readonly sensitive: Schema.withDecodingDefault<Schema.Boolean, never>;
            readonly valueRedacted: Schema.optionalKey<Schema.Boolean>;
            readonly storedAs: Schema.optionalKey<Schema.Struct<{
                readonly server: Schema.decodeTo<Schema.String, Schema.String, never, never>;
                readonly variable: Schema.decodeTo<Schema.String, Schema.String, never, never>;
            }>>;
        }>>, never>;
    }>, Schema.Struct<{
        readonly type: Schema.Literal<"http">;
        readonly url: Schema.decodeTo<Schema.String, Schema.String, never, never>;
        readonly headers: Schema.withDecodingDefault<Schema.$Array<Schema.Struct<{
            readonly name: Schema.decodeTo<Schema.String, Schema.String, never, never>;
            readonly value: Schema.withDecodingDefault<Schema.String, never>;
            readonly sensitive: Schema.withDecodingDefault<Schema.Boolean, never>;
            readonly valueRedacted: Schema.optionalKey<Schema.Boolean>;
            readonly storedAs: Schema.optionalKey<Schema.Struct<{
                readonly server: Schema.decodeTo<Schema.String, Schema.String, never, never>;
                readonly variable: Schema.decodeTo<Schema.String, Schema.String, never, never>;
            }>>;
        }>>, never>;
        readonly oauth: Schema.optionalKey<Schema.Struct<{
            readonly clientId: Schema.decodeTo<Schema.String, Schema.String, never, never>;
            /**
             * The authorization server this client belongs to. Without it, a client with a secret signs in
             * only at the MCP server's own origin, so a discovery document can't send the secret elsewhere.
             */
            readonly issuer: Schema.optionalKey<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
            /**
             * The token endpoint, when it isn't on the issuer's origin. A client secret set here goes only
             * to the issuer's origin or to this exact address.
             */
            readonly tokenEndpoint: Schema.optionalKey<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
            readonly clientSecret: Schema.optionalKey<Schema.Struct<{
                readonly value: Schema.withDecodingDefault<Schema.String, never>;
                readonly sensitive: Schema.withDecodingDefault<Schema.Boolean, never>;
                readonly valueRedacted: Schema.optionalKey<Schema.Boolean>;
                /** The server it was saved under, after a rename. */
                readonly storedAs: Schema.optionalKey<Schema.Struct<{
                    readonly server: Schema.decodeTo<Schema.String, Schema.String, never, never>;
                }>>;
            }>>;
        }>>;
    }>]>;
}>>;
export type McpServers = typeof McpServers.Type;
export declare const McpServerProjectOverrides: Schema.$Record<Schema.decodeTo<Schema.String, Schema.String, never, never>, Schema.Struct<{
    readonly enabled: Schema.withDecodingDefault<Schema.Boolean, never>;
    readonly transport: Schema.optionalKey<Schema.Union<readonly [Schema.Struct<{
        readonly type: Schema.Literal<"stdio">;
        readonly command: Schema.decodeTo<Schema.String, Schema.String, never, never>;
        readonly args: Schema.withDecodingDefault<Schema.$Array<Schema.String>, never>;
        readonly env: Schema.withDecodingDefault<Schema.$Array<Schema.Struct<{
            readonly name: Schema.decodeTo<Schema.String, Schema.String, never, never>;
            readonly value: Schema.withDecodingDefault<Schema.String, never>;
            readonly sensitive: Schema.withDecodingDefault<Schema.Boolean, never>;
            readonly valueRedacted: Schema.optionalKey<Schema.Boolean>;
            readonly storedAs: Schema.optionalKey<Schema.Struct<{
                readonly server: Schema.decodeTo<Schema.String, Schema.String, never, never>;
                readonly variable: Schema.decodeTo<Schema.String, Schema.String, never, never>;
            }>>;
        }>>, never>;
    }>, Schema.Struct<{
        readonly type: Schema.Literal<"http">;
        readonly url: Schema.decodeTo<Schema.String, Schema.String, never, never>;
        readonly headers: Schema.withDecodingDefault<Schema.$Array<Schema.Struct<{
            readonly name: Schema.decodeTo<Schema.String, Schema.String, never, never>;
            readonly value: Schema.withDecodingDefault<Schema.String, never>;
            readonly sensitive: Schema.withDecodingDefault<Schema.Boolean, never>;
            readonly valueRedacted: Schema.optionalKey<Schema.Boolean>;
            readonly storedAs: Schema.optionalKey<Schema.Struct<{
                readonly server: Schema.decodeTo<Schema.String, Schema.String, never, never>;
                readonly variable: Schema.decodeTo<Schema.String, Schema.String, never, never>;
            }>>;
        }>>, never>;
        readonly oauth: Schema.optionalKey<Schema.Struct<{
            readonly clientId: Schema.decodeTo<Schema.String, Schema.String, never, never>;
            /**
             * The authorization server this client belongs to. Without it, a client with a secret signs in
             * only at the MCP server's own origin, so a discovery document can't send the secret elsewhere.
             */
            readonly issuer: Schema.optionalKey<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
            /**
             * The token endpoint, when it isn't on the issuer's origin. A client secret set here goes only
             * to the issuer's origin or to this exact address.
             */
            readonly tokenEndpoint: Schema.optionalKey<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
            readonly clientSecret: Schema.optionalKey<Schema.Struct<{
                readonly value: Schema.withDecodingDefault<Schema.String, never>;
                readonly sensitive: Schema.withDecodingDefault<Schema.Boolean, never>;
                readonly valueRedacted: Schema.optionalKey<Schema.Boolean>;
                /** The server it was saved under, after a rename. */
                readonly storedAs: Schema.optionalKey<Schema.Struct<{
                    readonly server: Schema.decodeTo<Schema.String, Schema.String, never, never>;
                }>>;
            }>>;
        }>>;
    }>]>>;
}>>;
export type McpServerProjectOverrides = typeof McpServerProjectOverrides.Type;
/**
 * Skills switched off on the environment, by the name agents invoke them
 * with. A name rather than a path: the same skill is reached through several
 * folders (symlinked into each provider's directory, or a worktree's copy of
 * the repo), and a provider only ever sees one of them.
 */
export declare const DisabledSkills: ForwardCompatibleArray<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
export type DisabledSkills = typeof DisabledSkills.Type;
/**
 * A project's per-skill switches, keyed by skill name. `true` turns a skill
 * off for the project; `false` turns one the environment disabled back on.
 * An absent name inherits.
 */
export declare const DisabledSkillsProjectOverride: Schema.$Record<Schema.decodeTo<Schema.String, Schema.String, never, never>, Schema.Boolean>;
export type DisabledSkillsProjectOverride = typeof DisabledSkillsProjectOverride.Type;
/**
 * A thread's own switches, by name. `true` turns a server or skill on for the
 * thread even where settings have it off; `false` turns it off. An absent
 * name follows settings, and a name this environment doesn't define is
 * skipped: a thread switches servers, it never defines one.
 */
export declare const ThreadToolOverrides: Schema.Struct<{
    readonly mcpServers: Schema.optionalKey<Schema.$Record<Schema.decodeTo<Schema.String, Schema.String, never, never>, Schema.Boolean>>;
    readonly skills: Schema.optionalKey<Schema.$Record<Schema.decodeTo<Schema.String, Schema.String, never, never>, Schema.Boolean>>;
}>;
export type ThreadToolOverrides = typeof ThreadToolOverrides.Type;
/** An MCP server as a provider session receives it: secrets materialized, enabled only. */
export interface ResolvedMcpServer {
    readonly name: McpServerName;
    readonly transport: McpServerTransport;
}
/** Variables as a provider needs them; a redacted value that never materialized is dropped. */
export declare function mcpServerVariableRecord(variables: ReadonlyArray<McpServerVariable>): Record<string, string>;
/** What a row shows for a server: its command line or URL, never a secret. */
export declare function mcpServerTransportSummary(transport: McpServerTransport): string;
export declare const AgentToolsListInput: Schema.Struct<{
    /** Report what this thread's sessions get, its overrides included. */
    readonly threadId: Schema.optional<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ThreadId">>;
    /** Without a thread: what a new thread in this project gets. */
    readonly projectId: Schema.optional<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ProjectId">>;
}>;
export type AgentToolsListInput = typeof AgentToolsListInput.Type;
export declare const AgentToolsMcpServer: Schema.Struct<{
    readonly name: Schema.decodeTo<Schema.String, Schema.String, never, never>;
    /** Its command line or URL, never a secret. */
    readonly summary: Schema.String;
    readonly definedBy: Schema.Literals<readonly ["settings", "project"]>;
    /** On before the thread's overrides apply. */
    readonly settingsEnabled: Schema.Boolean;
    /** On for the thread's sessions. */
    readonly enabled: Schema.Boolean;
}>;
export type AgentToolsMcpServer = typeof AgentToolsMcpServer.Type;
export declare const AgentToolsSkill: Schema.Struct<{
    readonly name: Schema.String;
    readonly description: Schema.optionalKey<Schema.String>;
    /** The provider instances whose agents can load it. */
    readonly providers: Schema.$Array<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ProviderInstanceId">>;
    readonly settingsEnabled: Schema.Boolean;
    readonly enabled: Schema.Boolean;
}>;
export type AgentToolsSkill = typeof AgentToolsSkill.Type;
export declare const AgentToolsList: Schema.Struct<{
    readonly mcpServers: Schema.$Array<Schema.Struct<{
        readonly name: Schema.decodeTo<Schema.String, Schema.String, never, never>;
        /** Its command line or URL, never a secret. */
        readonly summary: Schema.String;
        readonly definedBy: Schema.Literals<readonly ["settings", "project"]>;
        /** On before the thread's overrides apply. */
        readonly settingsEnabled: Schema.Boolean;
        /** On for the thread's sessions. */
        readonly enabled: Schema.Boolean;
    }>>;
    readonly skills: Schema.$Array<Schema.Struct<{
        readonly name: Schema.String;
        readonly description: Schema.optionalKey<Schema.String>;
        /** The provider instances whose agents can load it. */
        readonly providers: Schema.$Array<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ProviderInstanceId">>;
        readonly settingsEnabled: Schema.Boolean;
        readonly enabled: Schema.Boolean;
    }>>;
}>;
export type AgentToolsList = typeof AgentToolsList.Type;
declare const AgentToolsListError_base: Schema.Class<AgentToolsListError, Schema.TaggedStruct<"AgentToolsListError", {
    readonly message: Schema.decodeTo<Schema.String, Schema.String, never, never>;
    readonly cause: Schema.optional<Schema.Defect>;
}>, import("effect/Cause").YieldableError>;
export declare class AgentToolsListError extends AgentToolsListError_base {
}
/** Where an agent's own config names a server. */
export declare const AgentMcpServerSource: Schema.Struct<{
    /** The agent, as the user knows it: "Claude", "Codex", "Grok Build". */
    readonly agent: Schema.String;
    /** The provider driver that runs that agent, for its icon. */
    readonly driver: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ProviderDriverKind">;
    /** The config file, with the home folder written as `~`. */
    readonly file: Schema.String;
    /** The folder of the one project the agent loads it in. */
    readonly project: Schema.optionalKey<Schema.String>;
    /** Switched off in that agent's config. */
    readonly disabled: Schema.optionalKey<Schema.Boolean>;
}>;
export type AgentMcpServerSource = typeof AgentMcpServerSource.Type;
/**
 * A server an agent loads from its own config, as T3 would save it. Written environment and
 * header values stay behind: they are left empty and sensitive for the user to enter, while
 * `${NAME}` references come along as they are.
 */
export declare const AgentMcpServer: Schema.Struct<{
    /** The agent's name for it, which T3 may not accept as is. */
    readonly name: Schema.String;
    /** Absent when T3 can't run it: `sse` servers predate the HTTP transport T3 speaks. */
    readonly transport: Schema.optionalKey<Schema.Union<readonly [Schema.Struct<{
        readonly type: Schema.Literal<"stdio">;
        readonly command: Schema.decodeTo<Schema.String, Schema.String, never, never>;
        readonly args: Schema.withDecodingDefault<Schema.$Array<Schema.String>, never>;
        readonly env: Schema.withDecodingDefault<Schema.$Array<Schema.Struct<{
            readonly name: Schema.decodeTo<Schema.String, Schema.String, never, never>;
            readonly value: Schema.withDecodingDefault<Schema.String, never>;
            readonly sensitive: Schema.withDecodingDefault<Schema.Boolean, never>;
            readonly valueRedacted: Schema.optionalKey<Schema.Boolean>;
            readonly storedAs: Schema.optionalKey<Schema.Struct<{
                readonly server: Schema.decodeTo<Schema.String, Schema.String, never, never>;
                readonly variable: Schema.decodeTo<Schema.String, Schema.String, never, never>;
            }>>;
        }>>, never>;
    }>, Schema.Struct<{
        readonly type: Schema.Literal<"http">;
        readonly url: Schema.decodeTo<Schema.String, Schema.String, never, never>;
        readonly headers: Schema.withDecodingDefault<Schema.$Array<Schema.Struct<{
            readonly name: Schema.decodeTo<Schema.String, Schema.String, never, never>;
            readonly value: Schema.withDecodingDefault<Schema.String, never>;
            readonly sensitive: Schema.withDecodingDefault<Schema.Boolean, never>;
            readonly valueRedacted: Schema.optionalKey<Schema.Boolean>;
            readonly storedAs: Schema.optionalKey<Schema.Struct<{
                readonly server: Schema.decodeTo<Schema.String, Schema.String, never, never>;
                readonly variable: Schema.decodeTo<Schema.String, Schema.String, never, never>;
            }>>;
        }>>, never>;
        readonly oauth: Schema.optionalKey<Schema.Struct<{
            readonly clientId: Schema.decodeTo<Schema.String, Schema.String, never, never>;
            /**
             * The authorization server this client belongs to. Without it, a client with a secret signs in
             * only at the MCP server's own origin, so a discovery document can't send the secret elsewhere.
             */
            readonly issuer: Schema.optionalKey<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
            /**
             * The token endpoint, when it isn't on the issuer's origin. A client secret set here goes only
             * to the issuer's origin or to this exact address.
             */
            readonly tokenEndpoint: Schema.optionalKey<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
            readonly clientSecret: Schema.optionalKey<Schema.Struct<{
                readonly value: Schema.withDecodingDefault<Schema.String, never>;
                readonly sensitive: Schema.withDecodingDefault<Schema.Boolean, never>;
                readonly valueRedacted: Schema.optionalKey<Schema.Boolean>;
                /** The server it was saved under, after a rename. */
                readonly storedAs: Schema.optionalKey<Schema.Struct<{
                    readonly server: Schema.decodeTo<Schema.String, Schema.String, never, never>;
                }>>;
            }>>;
        }>>;
    }>]>>;
    readonly unsupported: Schema.optionalKey<Schema.Literal<"sse">>;
    /** Variables and headers whose written values the user enters again. */
    readonly valuesToEnter: Schema.$Array<Schema.String>;
    /** Settings T3 keeps no place for, such as a working folder or timeouts. */
    readonly dropped: Schema.$Array<Schema.String>;
    readonly sources: Schema.$Array<Schema.Struct<{
        /** The agent, as the user knows it: "Claude", "Codex", "Grok Build". */
        readonly agent: Schema.String;
        /** The provider driver that runs that agent, for its icon. */
        readonly driver: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ProviderDriverKind">;
        /** The config file, with the home folder written as `~`. */
        readonly file: Schema.String;
        /** The folder of the one project the agent loads it in. */
        readonly project: Schema.optionalKey<Schema.String>;
        /** Switched off in that agent's config. */
        readonly disabled: Schema.optionalKey<Schema.Boolean>;
    }>>;
    /** Its icon as a small data URL: the one it advertises, else its site's favicon. */
    readonly icon: Schema.optionalKey<Schema.String>;
}>;
export type AgentMcpServer = typeof AgentMcpServer.Type;
export declare const AgentMcpServers: Schema.Struct<{
    readonly servers: Schema.$Array<Schema.Struct<{
        /** The agent's name for it, which T3 may not accept as is. */
        readonly name: Schema.String;
        /** Absent when T3 can't run it: `sse` servers predate the HTTP transport T3 speaks. */
        readonly transport: Schema.optionalKey<Schema.Union<readonly [Schema.Struct<{
            readonly type: Schema.Literal<"stdio">;
            readonly command: Schema.decodeTo<Schema.String, Schema.String, never, never>;
            readonly args: Schema.withDecodingDefault<Schema.$Array<Schema.String>, never>;
            readonly env: Schema.withDecodingDefault<Schema.$Array<Schema.Struct<{
                readonly name: Schema.decodeTo<Schema.String, Schema.String, never, never>;
                readonly value: Schema.withDecodingDefault<Schema.String, never>;
                readonly sensitive: Schema.withDecodingDefault<Schema.Boolean, never>;
                readonly valueRedacted: Schema.optionalKey<Schema.Boolean>;
                readonly storedAs: Schema.optionalKey<Schema.Struct<{
                    readonly server: Schema.decodeTo<Schema.String, Schema.String, never, never>;
                    readonly variable: Schema.decodeTo<Schema.String, Schema.String, never, never>;
                }>>;
            }>>, never>;
        }>, Schema.Struct<{
            readonly type: Schema.Literal<"http">;
            readonly url: Schema.decodeTo<Schema.String, Schema.String, never, never>;
            readonly headers: Schema.withDecodingDefault<Schema.$Array<Schema.Struct<{
                readonly name: Schema.decodeTo<Schema.String, Schema.String, never, never>;
                readonly value: Schema.withDecodingDefault<Schema.String, never>;
                readonly sensitive: Schema.withDecodingDefault<Schema.Boolean, never>;
                readonly valueRedacted: Schema.optionalKey<Schema.Boolean>;
                readonly storedAs: Schema.optionalKey<Schema.Struct<{
                    readonly server: Schema.decodeTo<Schema.String, Schema.String, never, never>;
                    readonly variable: Schema.decodeTo<Schema.String, Schema.String, never, never>;
                }>>;
            }>>, never>;
            readonly oauth: Schema.optionalKey<Schema.Struct<{
                readonly clientId: Schema.decodeTo<Schema.String, Schema.String, never, never>;
                /**
                 * The authorization server this client belongs to. Without it, a client with a secret signs in
                 * only at the MCP server's own origin, so a discovery document can't send the secret elsewhere.
                 */
                readonly issuer: Schema.optionalKey<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
                /**
                 * The token endpoint, when it isn't on the issuer's origin. A client secret set here goes only
                 * to the issuer's origin or to this exact address.
                 */
                readonly tokenEndpoint: Schema.optionalKey<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
                readonly clientSecret: Schema.optionalKey<Schema.Struct<{
                    readonly value: Schema.withDecodingDefault<Schema.String, never>;
                    readonly sensitive: Schema.withDecodingDefault<Schema.Boolean, never>;
                    readonly valueRedacted: Schema.optionalKey<Schema.Boolean>;
                    /** The server it was saved under, after a rename. */
                    readonly storedAs: Schema.optionalKey<Schema.Struct<{
                        readonly server: Schema.decodeTo<Schema.String, Schema.String, never, never>;
                    }>>;
                }>>;
            }>>;
        }>]>>;
        readonly unsupported: Schema.optionalKey<Schema.Literal<"sse">>;
        /** Variables and headers whose written values the user enters again. */
        readonly valuesToEnter: Schema.$Array<Schema.String>;
        /** Settings T3 keeps no place for, such as a working folder or timeouts. */
        readonly dropped: Schema.$Array<Schema.String>;
        readonly sources: Schema.$Array<Schema.Struct<{
            /** The agent, as the user knows it: "Claude", "Codex", "Grok Build". */
            readonly agent: Schema.String;
            /** The provider driver that runs that agent, for its icon. */
            readonly driver: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ProviderDriverKind">;
            /** The config file, with the home folder written as `~`. */
            readonly file: Schema.String;
            /** The folder of the one project the agent loads it in. */
            readonly project: Schema.optionalKey<Schema.String>;
            /** Switched off in that agent's config. */
            readonly disabled: Schema.optionalKey<Schema.Boolean>;
        }>>;
        /** Its icon as a small data URL: the one it advertises, else its site's favicon. */
        readonly icon: Schema.optionalKey<Schema.String>;
    }>>;
}>;
export type AgentMcpServers = typeof AgentMcpServers.Type;
/** A name T3 accepts for a server an agent named `name`, unused among `taken`. */
export declare function suggestMcpServerName(name: string, taken: ReadonlySet<string>): string;
export {};
