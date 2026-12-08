import * as Schema from "effect/Schema";
/** Hosted read-aloud APIs. OpenAI is left out: its speech models shut down on 6 January 2027. */
export declare const CloudSpeechSynthesisProvider: Schema.Literals<readonly ["xai", "openrouter", "elevenlabs"]>;
export type CloudSpeechSynthesisProvider = typeof CloudSpeechSynthesisProvider.Type;
/** `local` runs a downloaded model on the selected environment; the rest are hosted APIs. */
export declare const SpeechSynthesisProvider: Schema.Union<readonly [Schema.Literals<readonly ["xai", "openrouter", "elevenlabs"]>, Schema.Literal<"local">]>;
export type SpeechSynthesisProvider = typeof SpeechSynthesisProvider.Type;
export declare const READ_ALOUD_LABELS: {
    readonly off: "Off";
    readonly system: "System voices";
    readonly local: "Local model";
    readonly xai: "Grok TTS";
    readonly openrouter: "OpenRouter";
    readonly elevenlabs: "ElevenLabs";
};
export declare const ReadAloudSettings: Schema.Struct<{
    readonly provider: Schema.decodeTo<Schema.Literals<readonly ["off", "system", "local", "xai", "openrouter", "elevenlabs"]>, Schema.Literals<readonly ["off", "system", "local", "openai", "chatgpt", "xai", "openrouter", "elevenlabs"]>, never, never>;
    readonly environmentId: Schema.NullOr<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "EnvironmentId">>;
    readonly model: Schema.String;
    readonly voice: Schema.String;
    readonly speed: Schema.Number;
    readonly language: Schema.String;
    readonly skipCodeBlocks: Schema.Boolean;
    readonly backgroundPlayback: Schema.withDecodingDefault<Schema.Boolean, never>;
}>;
export type ReadAloudSettings = typeof ReadAloudSettings.Type;
/** The speeds clients offer, within the settings' range. */
export declare const READ_ALOUD_SPEEDS: readonly [0.75, 1, 1.25, 1.5];
export declare const DEFAULT_READ_ALOUD_SETTINGS: ReadAloudSettings;
export declare const ReadAloudPreference: Schema.withDecodingDefault<Schema.Struct<{
    readonly provider: Schema.decodeTo<Schema.Literals<readonly ["off", "system", "local", "xai", "openrouter", "elevenlabs"]>, Schema.Literals<readonly ["off", "system", "local", "openai", "chatgpt", "xai", "openrouter", "elevenlabs"]>, never, never>;
    readonly environmentId: Schema.NullOr<Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "EnvironmentId">>;
    readonly model: Schema.String;
    readonly voice: Schema.String;
    readonly speed: Schema.Number;
    readonly language: Schema.String;
    readonly skipCodeBlocks: Schema.Boolean;
    readonly backgroundPlayback: Schema.withDecodingDefault<Schema.Boolean, never>;
}>, never>;
/** The environment splits longer text for providers with smaller input limits. */
export declare const SPEECH_SYNTHESIS_MAX_TEXT = 32000;
/** Serves a started synthesis as one MP3 stream that native players read while it is produced. */
export declare const SPEECH_SYNTHESIS_AUDIO_PATH = "/api/voice/synthesis/audio";
export declare const SpeechSynthesisRequest: Schema.Struct<{
    readonly text: Schema.String;
    readonly model: Schema.String;
    readonly voice: Schema.String;
    readonly speed: Schema.Number;
    readonly language: Schema.String;
    /**
     * UTF-16 offset of the word the audio starts at. The text before it is still synthesized, so a
     * voice picking up mid-sentence reads in context; its audio and timings are dropped.
     */
    readonly from: Schema.optionalKey<Schema.Int>;
}>;
export type SpeechSynthesisRequest = typeof SpeechSynthesisRequest.Type;
/** Single-purpose credential for `SPEECH_SYNTHESIS_AUDIO_PATH`, so media elements need no headers. */
export declare const SpeechSynthesisStream: Schema.Struct<{
    readonly token: Schema.String;
}>;
/**
 * Where a provider's word timings come from: `provider` timestamps from its API, `boundary`
 * events from a platform voice, or an `estimated` spread of the text over the audio.
 */
export declare const ReadAloudWordTimings: Schema.Literals<readonly ["provider", "boundary", "estimated"]>;
export type ReadAloudWordTimings = typeof ReadAloudWordTimings.Type;
/** A spoken word: UTF-16 offsets in the request text and seconds into its audio. */
export declare const SpeechSynthesisWord: Schema.Struct<{
    readonly start: Schema.Int;
    readonly end: Schema.Int;
    readonly startSeconds: Schema.Finite;
    readonly endSeconds: Schema.Finite;
}>;
export type SpeechSynthesisWord = typeof SpeechSynthesisWord.Type;
/** How loud the audio is around `seconds` into it, from 0 (silence) to 1. */
export declare const SpeechSynthesisLevel: Schema.Struct<{
    readonly seconds: Schema.Finite;
    readonly level: Schema.Finite;
}>;
export type SpeechSynthesisLevel = typeof SpeechSynthesisLevel.Type;
/**
 * Reads the word timings of a started synthesis after the first `after` words. `levelsAfter` also
 * reads its loudness after that many levels, for players that cannot measure the audio they play.
 */
export declare const SpeechSynthesisTimingsRequest: Schema.Struct<{
    readonly token: Schema.String;
    readonly after: Schema.Int;
    readonly levelsAfter: Schema.optionalKey<Schema.Int>;
}>;
/**
 * Answers once new words, or new levels when asked for, exist or synthesis ends;
 * `durationSeconds` comes with the end. Levels exist only for audio the environment decodes.
 */
export declare const SpeechSynthesisTimings: Schema.Struct<{
    readonly words: Schema.$Array<Schema.Struct<{
        readonly start: Schema.Int;
        readonly end: Schema.Int;
        readonly startSeconds: Schema.Finite;
        readonly endSeconds: Schema.Finite;
    }>>;
    readonly levels: Schema.optionalKey<Schema.$Array<Schema.Struct<{
        readonly seconds: Schema.Finite;
        readonly level: Schema.Finite;
    }>>>;
    readonly done: Schema.Boolean;
    readonly durationSeconds: Schema.optionalKey<Schema.Finite>;
}>;
export type SpeechSynthesisTimings = typeof SpeechSynthesisTimings.Type;
/** A reply's formulas as TeX, each set as a block (`display`) or inline, to be read as words. */
export declare const SpeechMathRequest: Schema.Struct<{
    readonly formulas: Schema.$Array<Schema.Struct<{
        readonly tex: Schema.String;
        readonly display: Schema.Boolean;
    }>>;
    /** The app's language; formulas are read in English where the environment has no rules for it. */
    readonly language: Schema.String;
}>;
/** The words for each formula, in order, as screen readers say them; null for one read as its TeX. */
export declare const SpeechMath: Schema.Struct<{
    readonly words: Schema.$Array<Schema.NullOr<Schema.String>>;
}>;
export type SpeechMath = typeof SpeechMath.Type;
export declare const SpeechSynthesisModelInstall: Schema.Struct<{
    readonly state: Schema.Literals<readonly ["downloadable", "downloading", "verifying", "installed"]>;
    /** Bytes to download, including the speech runtime when this environment lacks it. */
    readonly size: Schema.Finite;
    readonly downloaded: Schema.optionalKey<Schema.Finite>;
    /** The environment's own file an installed model uses; only filesystem readers see it. */
    readonly linkedFrom: Schema.optionalKey<Schema.String>;
}>;
export type SpeechSynthesisModelInstall = typeof SpeechSynthesisModelInstall.Type;
/** The local model that times the words of speech whose provider reports none. */
export declare const WORD_TIMING_MODEL_ID = "word-timing";
/** An empty model loads the environment's default local model. */
export declare const SpeechSynthesisPrepareRequest: Schema.Struct<{
    readonly model: Schema.String;
}>;
export declare const SpeechSynthesisModelRequest: Schema.Struct<{
    readonly modelId: Schema.String;
}>;
export declare const SpeechSynthesisCatalog: Schema.Struct<{
    readonly defaultModel: Schema.String;
    readonly apiKeyProvider: Schema.NullOr<Schema.Literals<readonly ["openai", "xai", "openrouter", "elevenlabs"]>>;
    readonly supportsModelSelection: Schema.Boolean;
    readonly supportsVoiceSelection: Schema.Boolean;
    readonly speedAppliedByProvider: Schema.Boolean;
    /** Absent when the timings are `estimated`. */
    readonly wordTimings: Schema.optionalKey<Schema.Literals<readonly ["provider", "boundary", "estimated"]>>;
    /**
     * Present when the words are estimated and this environment can time them instead, once
     * `WORD_TIMING_MODEL_ID` is downloaded like a local model.
     */
    readonly wordTimingModel: Schema.optionalKey<Schema.Struct<{
        readonly state: Schema.Literals<readonly ["downloadable", "downloading", "verifying", "installed"]>;
        /** Bytes to download, including the speech runtime when this environment lacks it. */
        readonly size: Schema.Finite;
        readonly downloaded: Schema.optionalKey<Schema.Finite>;
        /** The environment's own file an installed model uses; only filesystem readers see it. */
        readonly linkedFrom: Schema.optionalKey<Schema.String>;
    }>>;
    readonly error: Schema.optionalKey<Schema.String>;
    readonly models: Schema.$Array<Schema.Struct<{
        readonly id: Schema.String;
        readonly name: Schema.String;
        readonly description: Schema.optionalKey<Schema.String>;
        readonly voices: Schema.$Array<Schema.String>;
        /** Display names for voices whose ids are opaque. */
        readonly voiceNames: Schema.optionalKey<Schema.$Record<Schema.String, Schema.String>>;
        /** The languages a model speaks, as ISO 639-1 codes, when its provider says. */
        readonly languages: Schema.optionalKey<Schema.$Array<Schema.String>>;
        readonly recommended: Schema.optionalKey<Schema.Boolean>;
        /** Present for models that run on the environment and must be downloaded first. */
        readonly install: Schema.optionalKey<Schema.Struct<{
            readonly state: Schema.Literals<readonly ["downloadable", "downloading", "verifying", "installed"]>;
            /** Bytes to download, including the speech runtime when this environment lacks it. */
            readonly size: Schema.Finite;
            readonly downloaded: Schema.optionalKey<Schema.Finite>;
            /** The environment's own file an installed model uses; only filesystem readers see it. */
            readonly linkedFrom: Schema.optionalKey<Schema.String>;
        }>>;
        /** Overrides the catalog's `speedAppliedByProvider` for this model. */
        readonly speedAppliedByProvider: Schema.optionalKey<Schema.Boolean>;
    }>>;
}>;
export type SpeechSynthesisCatalog = typeof SpeechSynthesisCatalog.Type;
/** Whether synthesis already honors the speed setting; otherwise players speed up playback. */
export declare const speechSpeedAppliedByProvider: (catalog: SpeechSynthesisCatalog, model: string) => boolean;
export declare const EMPTY_SPEECH_SYNTHESIS_CATALOG: SpeechSynthesisCatalog;
declare const SpeechSynthesisError_base: Schema.Class<SpeechSynthesisError, Schema.TaggedStruct<"SpeechSynthesisError", {
    readonly provider: Schema.Union<readonly [Schema.Literals<readonly ["xai", "openrouter", "elevenlabs"]>, Schema.Literal<"local">]>;
    readonly cause: Schema.optionalKey<Schema.Defect>;
    readonly reason: Schema.Literals<readonly ["missing-key", "key-changed", "unreadable-key", "rejected-key", "rate-limit", "unavailable", "model-unavailable", "missing-model"]>;
}>, import("effect/Cause").YieldableError>;
export declare class SpeechSynthesisError extends SpeechSynthesisError_base {
    get message(): string;
}
export {};
