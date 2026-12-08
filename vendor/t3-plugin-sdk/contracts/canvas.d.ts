/**
 * Documents use a flat node map with parent-relative geometry and CSS-shaped styles.
 * CanvasOp batches preserve those styles across GPU rendering and HTML export.
 */
import { Schema } from "effect";
export declare const CANVAS_DOCUMENT_VERSION = 1;
export declare const CanvasDocumentId: Schema.decodeTo<Schema.String, Schema.String, never, never>;
export type CanvasDocumentId = typeof CanvasDocumentId.Type;
export declare const CanvasNodeId: Schema.decodeTo<Schema.String, Schema.String, never, never>;
export type CanvasNodeId = typeof CanvasNodeId.Type;
/** `#rrggbb` or `#rrggbbaa`. */
export declare const CanvasColor: Schema.String;
export type CanvasColor = typeof CanvasColor.Type;
export declare const CanvasGradientStop: Schema.Struct<{
    readonly offset: Schema.Number;
    readonly color: Schema.String;
}>;
export type CanvasGradientStop = typeof CanvasGradientStop.Type;
export declare const CanvasImageFit: Schema.Literals<readonly ["fill", "fit", "crop", "tile", "stretch"]>;
export type CanvasImageFit = typeof CanvasImageFit.Type;
export declare const CanvasShaderPaint: Schema.Struct<{
    readonly type: Schema.Literal<"shader">;
    /** Original GLSL ES 1.00 fragment shader, compiled in an isolated WebGL worker. */
    readonly source: Schema.String;
    readonly uniforms: Schema.optional<Schema.$Record<Schema.String, Schema.Union<readonly [Schema.Number, Schema.String, Schema.$Array<Schema.Number>]>>>;
    readonly timeUniform: Schema.optional<Schema.String>;
    readonly resolutionUniform: Schema.optional<Schema.String>;
    readonly opacity: Schema.optional<Schema.Number>;
}>;
export type CanvasShaderPaint = typeof CanvasShaderPaint.Type;
export declare const CanvasPaint: Schema.Union<readonly [Schema.Struct<{
    readonly type: Schema.Literal<"solid">;
    readonly color: Schema.String;
}>, Schema.Struct<{
    readonly type: Schema.Literal<"linear-gradient">;
    /** Degrees, CSS convention (0 = to top, 90 = to right). */
    readonly angle: Schema.Number;
    readonly stops: Schema.$Array<Schema.Struct<{
        readonly offset: Schema.Number;
        readonly color: Schema.String;
    }>>;
}>, Schema.Struct<{
    readonly type: Schema.Literal<"radial-gradient">;
    readonly stops: Schema.$Array<Schema.Struct<{
        readonly offset: Schema.Number;
        readonly color: Schema.String;
    }>>;
    /** Center as fractions of the node's width and height; defaults to 0.5, 0.5. */
    readonly center: Schema.optional<Schema.Struct<{
        readonly x: Schema.Number;
        readonly y: Schema.Number;
    }>>;
    /** Ellipse diameters as fractions of the node's bounds. Omitted keeps farthest-corner sizing. */
    readonly size: Schema.optional<Schema.Struct<{
        readonly width: Schema.Number;
        readonly height: Schema.Number;
    }>>;
}>, Schema.Struct<{
    readonly type: Schema.Literal<"image">;
    readonly assetId: Schema.decodeTo<Schema.String, Schema.String, never, never>;
    readonly fit: Schema.Literals<readonly ["fill", "fit", "crop", "tile", "stretch"]>;
}>, Schema.Struct<{
    readonly type: Schema.Literal<"shader">;
    /** Original GLSL ES 1.00 fragment shader, compiled in an isolated WebGL worker. */
    readonly source: Schema.String;
    readonly uniforms: Schema.optional<Schema.$Record<Schema.String, Schema.Union<readonly [Schema.Number, Schema.String, Schema.$Array<Schema.Number>]>>>;
    readonly timeUniform: Schema.optional<Schema.String>;
    readonly resolutionUniform: Schema.optional<Schema.String>;
    readonly opacity: Schema.optional<Schema.Number>;
}>]>;
export type CanvasPaint = typeof CanvasPaint.Type;
export declare const CanvasStroke: Schema.Struct<{
    readonly color: Schema.String;
    readonly width: Schema.Number;
    readonly align: Schema.optional<Schema.Literals<readonly ["inside", "center", "outside"]>>;
    readonly dash: Schema.optional<Schema.$Array<Schema.Number>>;
}>;
export type CanvasStroke = typeof CanvasStroke.Type;
export declare const CanvasShadow: Schema.Struct<{
    readonly x: Schema.Number;
    readonly y: Schema.Number;
    readonly blur: Schema.Number;
    readonly spread: Schema.Number;
    readonly color: Schema.String;
    readonly inset: Schema.optional<Schema.Boolean>;
}>;
export type CanvasShadow = typeof CanvasShadow.Type;
/** Flexbox-shaped auto layout, applied to a frame's children. */
export declare const CanvasLayout: Schema.Struct<{
    readonly direction: Schema.Literals<readonly ["row", "column"]>;
    readonly gap: Schema.optional<Schema.Number>;
    readonly padding: Schema.optional<Schema.Tuple<readonly [Schema.Number, Schema.Number, Schema.Number, Schema.Number]>>;
    readonly align: Schema.optional<Schema.Literals<readonly ["start", "center", "end", "stretch"]>>;
    readonly justify: Schema.optional<Schema.Literals<readonly ["start", "center", "end", "space-between"]>>;
    readonly wrap: Schema.optional<Schema.Boolean>;
}>;
export type CanvasLayout = typeof CanvasLayout.Type;
export declare const CanvasText: Schema.Struct<{
    readonly content: Schema.String;
    readonly fontFamily: Schema.optional<Schema.String>;
    readonly fontSize: Schema.Number;
    readonly fontWeight: Schema.optional<Schema.Number>;
    readonly fontStyle: Schema.optional<Schema.Literals<readonly ["normal", "italic"]>>;
    readonly lineHeight: Schema.optional<Schema.Number>;
    readonly letterSpacing: Schema.optional<Schema.Number>;
    readonly align: Schema.optional<Schema.Literals<readonly ["left", "center", "right", "justify"]>>;
    readonly verticalAlign: Schema.optional<Schema.Literals<readonly ["top", "middle", "bottom"]>>;
    readonly color: Schema.String;
    /** `auto-width` grows horizontally, `auto-height` wraps at width, `fixed` clips. */
    readonly sizing: Schema.optional<Schema.Literals<readonly ["auto-width", "auto-height", "fixed"]>>;
}>;
export type CanvasText = typeof CanvasText.Type;
export declare const CanvasAnimatableProperty: Schema.Literals<readonly ["x", "y", "width", "height", "rotation", "opacity", "scale", "cornerRadius", "fill"]>;
export type CanvasAnimatableProperty = typeof CanvasAnimatableProperty.Type;
export declare const CanvasEasing: Schema.Literals<readonly ["linear", "ease", "ease-in", "ease-out", "ease-in-out", "spring"]>;
export type CanvasEasing = typeof CanvasEasing.Type;
export declare const CanvasKeyframe: Schema.Struct<{
    /** 0..1 progress through the animation. */
    readonly offset: Schema.Number;
    /** Number for numeric properties, color string for `fill`. */
    readonly value: Schema.Union<readonly [Schema.Number, Schema.String]>;
    readonly easing: Schema.optional<Schema.Literals<readonly ["linear", "ease", "ease-in", "ease-out", "ease-in-out", "spring"]>>;
}>;
export type CanvasKeyframe = typeof CanvasKeyframe.Type;
export declare const CanvasAnimation: Schema.Struct<{
    readonly id: Schema.decodeTo<Schema.String, Schema.String, never, never>;
    readonly property: Schema.Literals<readonly ["x", "y", "width", "height", "rotation", "opacity", "scale", "cornerRadius", "fill"]>;
    readonly keyframes: Schema.$Array<Schema.Struct<{
        /** 0..1 progress through the animation. */
        readonly offset: Schema.Number;
        /** Number for numeric properties, color string for `fill`. */
        readonly value: Schema.Union<readonly [Schema.Number, Schema.String]>;
        readonly easing: Schema.optional<Schema.Literals<readonly ["linear", "ease", "ease-in", "ease-out", "ease-in-out", "spring"]>>;
    }>>;
    readonly durationMs: Schema.Number;
    readonly delayMs: Schema.optional<Schema.Number>;
    /** `true` loops forever, a number repeats that many times. */
    readonly loop: Schema.optional<Schema.Union<readonly [Schema.Boolean, Schema.Number]>>;
    readonly alternate: Schema.optional<Schema.Boolean>;
    readonly trigger: Schema.optional<Schema.Literals<readonly ["load", "hover", "press"]>>;
}>;
export type CanvasAnimation = typeof CanvasAnimation.Type;
export declare const CanvasNodeType: Schema.Literals<readonly ["frame", "group", "rect", "ellipse", "line", "path", "text", "image"]>;
export type CanvasNodeType = typeof CanvasNodeType.Type;
export declare const CanvasCornerRadius: Schema.Union<readonly [Schema.Number, Schema.Tuple<readonly [Schema.Number, Schema.Number, Schema.Number, Schema.Number]>]>;
export type CanvasCornerRadius = typeof CanvasCornerRadius.Type;
export declare const CanvasNode: Schema.Struct<{
    readonly id: Schema.decodeTo<Schema.String, Schema.String, never, never>;
    readonly type: Schema.Literals<readonly ["frame", "group", "rect", "ellipse", "line", "path", "text", "image"]>;
    readonly name: Schema.optional<Schema.String>;
    readonly parentId: Schema.NullOr<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
    /** Ordered back-to-front. */
    readonly childIds: Schema.optional<Schema.$Array<Schema.decodeTo<Schema.String, Schema.String, never, never>>>;
    /** Parent-relative geometry in canvas units (CSS px at zoom 1). */
    readonly x: Schema.Number;
    readonly y: Schema.Number;
    readonly width: Schema.Number;
    readonly height: Schema.Number;
    readonly rotation: Schema.optional<Schema.Number>;
    readonly opacity: Schema.optional<Schema.Number>;
    readonly visible: Schema.optional<Schema.Boolean>;
    readonly locked: Schema.optional<Schema.Boolean>;
    readonly clipContent: Schema.optional<Schema.Boolean>;
    readonly blendMode: Schema.optional<Schema.String>;
    readonly fills: Schema.optional<Schema.$Array<Schema.Union<readonly [Schema.Struct<{
        readonly type: Schema.Literal<"solid">;
        readonly color: Schema.String;
    }>, Schema.Struct<{
        readonly type: Schema.Literal<"linear-gradient">;
        /** Degrees, CSS convention (0 = to top, 90 = to right). */
        readonly angle: Schema.Number;
        readonly stops: Schema.$Array<Schema.Struct<{
            readonly offset: Schema.Number;
            readonly color: Schema.String;
        }>>;
    }>, Schema.Struct<{
        readonly type: Schema.Literal<"radial-gradient">;
        readonly stops: Schema.$Array<Schema.Struct<{
            readonly offset: Schema.Number;
            readonly color: Schema.String;
        }>>;
        /** Center as fractions of the node's width and height; defaults to 0.5, 0.5. */
        readonly center: Schema.optional<Schema.Struct<{
            readonly x: Schema.Number;
            readonly y: Schema.Number;
        }>>;
        /** Ellipse diameters as fractions of the node's bounds. Omitted keeps farthest-corner sizing. */
        readonly size: Schema.optional<Schema.Struct<{
            readonly width: Schema.Number;
            readonly height: Schema.Number;
        }>>;
    }>, Schema.Struct<{
        readonly type: Schema.Literal<"image">;
        readonly assetId: Schema.decodeTo<Schema.String, Schema.String, never, never>;
        readonly fit: Schema.Literals<readonly ["fill", "fit", "crop", "tile", "stretch"]>;
    }>, Schema.Struct<{
        readonly type: Schema.Literal<"shader">;
        /** Original GLSL ES 1.00 fragment shader, compiled in an isolated WebGL worker. */
        readonly source: Schema.String;
        readonly uniforms: Schema.optional<Schema.$Record<Schema.String, Schema.Union<readonly [Schema.Number, Schema.String, Schema.$Array<Schema.Number>]>>>;
        readonly timeUniform: Schema.optional<Schema.String>;
        readonly resolutionUniform: Schema.optional<Schema.String>;
        readonly opacity: Schema.optional<Schema.Number>;
    }>]>>>;
    readonly strokes: Schema.optional<Schema.$Array<Schema.Struct<{
        readonly color: Schema.String;
        readonly width: Schema.Number;
        readonly align: Schema.optional<Schema.Literals<readonly ["inside", "center", "outside"]>>;
        readonly dash: Schema.optional<Schema.$Array<Schema.Number>>;
    }>>>;
    readonly cornerRadius: Schema.optional<Schema.Union<readonly [Schema.Number, Schema.Tuple<readonly [Schema.Number, Schema.Number, Schema.Number, Schema.Number]>]>>;
    readonly shadows: Schema.optional<Schema.$Array<Schema.Struct<{
        readonly x: Schema.Number;
        readonly y: Schema.Number;
        readonly blur: Schema.Number;
        readonly spread: Schema.Number;
        readonly color: Schema.String;
        readonly inset: Schema.optional<Schema.Boolean>;
    }>>>;
    readonly layerBlur: Schema.optional<Schema.Number>;
    readonly backgroundBlur: Schema.optional<Schema.Number>;
    readonly layout: Schema.optional<Schema.Struct<{
        readonly direction: Schema.Literals<readonly ["row", "column"]>;
        readonly gap: Schema.optional<Schema.Number>;
        readonly padding: Schema.optional<Schema.Tuple<readonly [Schema.Number, Schema.Number, Schema.Number, Schema.Number]>>;
        readonly align: Schema.optional<Schema.Literals<readonly ["start", "center", "end", "stretch"]>>;
        readonly justify: Schema.optional<Schema.Literals<readonly ["start", "center", "end", "space-between"]>>;
        readonly wrap: Schema.optional<Schema.Boolean>;
    }>>;
    readonly text: Schema.optional<Schema.Struct<{
        readonly content: Schema.String;
        readonly fontFamily: Schema.optional<Schema.String>;
        readonly fontSize: Schema.Number;
        readonly fontWeight: Schema.optional<Schema.Number>;
        readonly fontStyle: Schema.optional<Schema.Literals<readonly ["normal", "italic"]>>;
        readonly lineHeight: Schema.optional<Schema.Number>;
        readonly letterSpacing: Schema.optional<Schema.Number>;
        readonly align: Schema.optional<Schema.Literals<readonly ["left", "center", "right", "justify"]>>;
        readonly verticalAlign: Schema.optional<Schema.Literals<readonly ["top", "middle", "bottom"]>>;
        readonly color: Schema.String;
        /** `auto-width` grows horizontally, `auto-height` wraps at width, `fixed` clips. */
        readonly sizing: Schema.optional<Schema.Literals<readonly ["auto-width", "auto-height", "fixed"]>>;
    }>>;
    /** SVG path data in node-local coordinates, for `path` and `line`. */
    readonly path: Schema.optional<Schema.String>;
    readonly animations: Schema.optional<Schema.$Array<Schema.Struct<{
        readonly id: Schema.decodeTo<Schema.String, Schema.String, never, never>;
        readonly property: Schema.Literals<readonly ["x", "y", "width", "height", "rotation", "opacity", "scale", "cornerRadius", "fill"]>;
        readonly keyframes: Schema.$Array<Schema.Struct<{
            /** 0..1 progress through the animation. */
            readonly offset: Schema.Number;
            /** Number for numeric properties, color string for `fill`. */
            readonly value: Schema.Union<readonly [Schema.Number, Schema.String]>;
            readonly easing: Schema.optional<Schema.Literals<readonly ["linear", "ease", "ease-in", "ease-out", "ease-in-out", "spring"]>>;
        }>>;
        readonly durationMs: Schema.Number;
        readonly delayMs: Schema.optional<Schema.Number>;
        /** `true` loops forever, a number repeats that many times. */
        readonly loop: Schema.optional<Schema.Union<readonly [Schema.Boolean, Schema.Number]>>;
        readonly alternate: Schema.optional<Schema.Boolean>;
        readonly trigger: Schema.optional<Schema.Literals<readonly ["load", "hover", "press"]>>;
    }>>>;
    /** Tailwind classes this node maps to, kept from imports and used by export. */
    readonly className: Schema.optional<Schema.String>;
}>;
export type CanvasNode = typeof CanvasNode.Type;
export declare const CanvasAsset: Schema.Struct<{
    readonly id: Schema.decodeTo<Schema.String, Schema.String, never, never>;
    readonly mimeType: Schema.String;
    /** `data:` URL. */
    readonly url: Schema.String;
    readonly width: Schema.optional<Schema.Number>;
    readonly height: Schema.optional<Schema.Number>;
}>;
export type CanvasAsset = typeof CanvasAsset.Type;
export declare const CanvasDocument: Schema.Struct<{
    readonly version: Schema.Literal<1>;
    readonly id: Schema.decodeTo<Schema.String, Schema.String, never, never>;
    readonly projectId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ProjectId">;
    readonly name: Schema.String;
    readonly revision: Schema.Int;
    /** Top-level node ids, back-to-front. */
    readonly rootIds: Schema.$Array<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
    readonly nodes: Schema.$Record<Schema.String, Schema.Struct<{
        readonly id: Schema.decodeTo<Schema.String, Schema.String, never, never>;
        readonly type: Schema.Literals<readonly ["frame", "group", "rect", "ellipse", "line", "path", "text", "image"]>;
        readonly name: Schema.optional<Schema.String>;
        readonly parentId: Schema.NullOr<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
        /** Ordered back-to-front. */
        readonly childIds: Schema.optional<Schema.$Array<Schema.decodeTo<Schema.String, Schema.String, never, never>>>;
        /** Parent-relative geometry in canvas units (CSS px at zoom 1). */
        readonly x: Schema.Number;
        readonly y: Schema.Number;
        readonly width: Schema.Number;
        readonly height: Schema.Number;
        readonly rotation: Schema.optional<Schema.Number>;
        readonly opacity: Schema.optional<Schema.Number>;
        readonly visible: Schema.optional<Schema.Boolean>;
        readonly locked: Schema.optional<Schema.Boolean>;
        readonly clipContent: Schema.optional<Schema.Boolean>;
        readonly blendMode: Schema.optional<Schema.String>;
        readonly fills: Schema.optional<Schema.$Array<Schema.Union<readonly [Schema.Struct<{
            readonly type: Schema.Literal<"solid">;
            readonly color: Schema.String;
        }>, Schema.Struct<{
            readonly type: Schema.Literal<"linear-gradient">;
            /** Degrees, CSS convention (0 = to top, 90 = to right). */
            readonly angle: Schema.Number;
            readonly stops: Schema.$Array<Schema.Struct<{
                readonly offset: Schema.Number;
                readonly color: Schema.String;
            }>>;
        }>, Schema.Struct<{
            readonly type: Schema.Literal<"radial-gradient">;
            readonly stops: Schema.$Array<Schema.Struct<{
                readonly offset: Schema.Number;
                readonly color: Schema.String;
            }>>;
            /** Center as fractions of the node's width and height; defaults to 0.5, 0.5. */
            readonly center: Schema.optional<Schema.Struct<{
                readonly x: Schema.Number;
                readonly y: Schema.Number;
            }>>;
            /** Ellipse diameters as fractions of the node's bounds. Omitted keeps farthest-corner sizing. */
            readonly size: Schema.optional<Schema.Struct<{
                readonly width: Schema.Number;
                readonly height: Schema.Number;
            }>>;
        }>, Schema.Struct<{
            readonly type: Schema.Literal<"image">;
            readonly assetId: Schema.decodeTo<Schema.String, Schema.String, never, never>;
            readonly fit: Schema.Literals<readonly ["fill", "fit", "crop", "tile", "stretch"]>;
        }>, Schema.Struct<{
            readonly type: Schema.Literal<"shader">;
            /** Original GLSL ES 1.00 fragment shader, compiled in an isolated WebGL worker. */
            readonly source: Schema.String;
            readonly uniforms: Schema.optional<Schema.$Record<Schema.String, Schema.Union<readonly [Schema.Number, Schema.String, Schema.$Array<Schema.Number>]>>>;
            readonly timeUniform: Schema.optional<Schema.String>;
            readonly resolutionUniform: Schema.optional<Schema.String>;
            readonly opacity: Schema.optional<Schema.Number>;
        }>]>>>;
        readonly strokes: Schema.optional<Schema.$Array<Schema.Struct<{
            readonly color: Schema.String;
            readonly width: Schema.Number;
            readonly align: Schema.optional<Schema.Literals<readonly ["inside", "center", "outside"]>>;
            readonly dash: Schema.optional<Schema.$Array<Schema.Number>>;
        }>>>;
        readonly cornerRadius: Schema.optional<Schema.Union<readonly [Schema.Number, Schema.Tuple<readonly [Schema.Number, Schema.Number, Schema.Number, Schema.Number]>]>>;
        readonly shadows: Schema.optional<Schema.$Array<Schema.Struct<{
            readonly x: Schema.Number;
            readonly y: Schema.Number;
            readonly blur: Schema.Number;
            readonly spread: Schema.Number;
            readonly color: Schema.String;
            readonly inset: Schema.optional<Schema.Boolean>;
        }>>>;
        readonly layerBlur: Schema.optional<Schema.Number>;
        readonly backgroundBlur: Schema.optional<Schema.Number>;
        readonly layout: Schema.optional<Schema.Struct<{
            readonly direction: Schema.Literals<readonly ["row", "column"]>;
            readonly gap: Schema.optional<Schema.Number>;
            readonly padding: Schema.optional<Schema.Tuple<readonly [Schema.Number, Schema.Number, Schema.Number, Schema.Number]>>;
            readonly align: Schema.optional<Schema.Literals<readonly ["start", "center", "end", "stretch"]>>;
            readonly justify: Schema.optional<Schema.Literals<readonly ["start", "center", "end", "space-between"]>>;
            readonly wrap: Schema.optional<Schema.Boolean>;
        }>>;
        readonly text: Schema.optional<Schema.Struct<{
            readonly content: Schema.String;
            readonly fontFamily: Schema.optional<Schema.String>;
            readonly fontSize: Schema.Number;
            readonly fontWeight: Schema.optional<Schema.Number>;
            readonly fontStyle: Schema.optional<Schema.Literals<readonly ["normal", "italic"]>>;
            readonly lineHeight: Schema.optional<Schema.Number>;
            readonly letterSpacing: Schema.optional<Schema.Number>;
            readonly align: Schema.optional<Schema.Literals<readonly ["left", "center", "right", "justify"]>>;
            readonly verticalAlign: Schema.optional<Schema.Literals<readonly ["top", "middle", "bottom"]>>;
            readonly color: Schema.String;
            /** `auto-width` grows horizontally, `auto-height` wraps at width, `fixed` clips. */
            readonly sizing: Schema.optional<Schema.Literals<readonly ["auto-width", "auto-height", "fixed"]>>;
        }>>;
        /** SVG path data in node-local coordinates, for `path` and `line`. */
        readonly path: Schema.optional<Schema.String>;
        readonly animations: Schema.optional<Schema.$Array<Schema.Struct<{
            readonly id: Schema.decodeTo<Schema.String, Schema.String, never, never>;
            readonly property: Schema.Literals<readonly ["x", "y", "width", "height", "rotation", "opacity", "scale", "cornerRadius", "fill"]>;
            readonly keyframes: Schema.$Array<Schema.Struct<{
                /** 0..1 progress through the animation. */
                readonly offset: Schema.Number;
                /** Number for numeric properties, color string for `fill`. */
                readonly value: Schema.Union<readonly [Schema.Number, Schema.String]>;
                readonly easing: Schema.optional<Schema.Literals<readonly ["linear", "ease", "ease-in", "ease-out", "ease-in-out", "spring"]>>;
            }>>;
            readonly durationMs: Schema.Number;
            readonly delayMs: Schema.optional<Schema.Number>;
            /** `true` loops forever, a number repeats that many times. */
            readonly loop: Schema.optional<Schema.Union<readonly [Schema.Boolean, Schema.Number]>>;
            readonly alternate: Schema.optional<Schema.Boolean>;
            readonly trigger: Schema.optional<Schema.Literals<readonly ["load", "hover", "press"]>>;
        }>>>;
        /** Tailwind classes this node maps to, kept from imports and used by export. */
        readonly className: Schema.optional<Schema.String>;
    }>>;
    readonly assets: Schema.$Record<Schema.String, Schema.Struct<{
        readonly id: Schema.decodeTo<Schema.String, Schema.String, never, never>;
        readonly mimeType: Schema.String;
        /** `data:` URL. */
        readonly url: Schema.String;
        readonly width: Schema.optional<Schema.Number>;
        readonly height: Schema.optional<Schema.Number>;
    }>>;
    readonly createdAt: Schema.String;
    readonly updatedAt: Schema.String;
}>;
export type CanvasDocument = typeof CanvasDocument.Type;
export declare const CanvasDocumentSummary: Schema.Struct<{
    readonly id: Schema.decodeTo<Schema.String, Schema.String, never, never>;
    readonly projectId: Schema.brand<Schema.decodeTo<Schema.String, Schema.String, never, never>, "ProjectId">;
    readonly name: Schema.String;
    readonly revision: Schema.Int;
    readonly nodeCount: Schema.Int;
    readonly updatedAt: Schema.String;
}>;
export type CanvasDocumentSummary = typeof CanvasDocumentSummary.Type;
/** A partial node update. `null` clears an optional field. */
export declare const CanvasNodePatch: Schema.$Record<Schema.String, Schema.Unknown>;
export type CanvasNodePatch = typeof CanvasNodePatch.Type;
export declare const CanvasOp: Schema.Union<readonly [Schema.Struct<{
    readonly op: Schema.Literal<"insert">;
    readonly node: Schema.Struct<{
        readonly id: Schema.decodeTo<Schema.String, Schema.String, never, never>;
        readonly type: Schema.Literals<readonly ["frame", "group", "rect", "ellipse", "line", "path", "text", "image"]>;
        readonly name: Schema.optional<Schema.String>;
        readonly parentId: Schema.NullOr<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
        /** Ordered back-to-front. */
        readonly childIds: Schema.optional<Schema.$Array<Schema.decodeTo<Schema.String, Schema.String, never, never>>>;
        /** Parent-relative geometry in canvas units (CSS px at zoom 1). */
        readonly x: Schema.Number;
        readonly y: Schema.Number;
        readonly width: Schema.Number;
        readonly height: Schema.Number;
        readonly rotation: Schema.optional<Schema.Number>;
        readonly opacity: Schema.optional<Schema.Number>;
        readonly visible: Schema.optional<Schema.Boolean>;
        readonly locked: Schema.optional<Schema.Boolean>;
        readonly clipContent: Schema.optional<Schema.Boolean>;
        readonly blendMode: Schema.optional<Schema.String>;
        readonly fills: Schema.optional<Schema.$Array<Schema.Union<readonly [Schema.Struct<{
            readonly type: Schema.Literal<"solid">;
            readonly color: Schema.String;
        }>, Schema.Struct<{
            readonly type: Schema.Literal<"linear-gradient">;
            /** Degrees, CSS convention (0 = to top, 90 = to right). */
            readonly angle: Schema.Number;
            readonly stops: Schema.$Array<Schema.Struct<{
                readonly offset: Schema.Number;
                readonly color: Schema.String;
            }>>;
        }>, Schema.Struct<{
            readonly type: Schema.Literal<"radial-gradient">;
            readonly stops: Schema.$Array<Schema.Struct<{
                readonly offset: Schema.Number;
                readonly color: Schema.String;
            }>>;
            /** Center as fractions of the node's width and height; defaults to 0.5, 0.5. */
            readonly center: Schema.optional<Schema.Struct<{
                readonly x: Schema.Number;
                readonly y: Schema.Number;
            }>>;
            /** Ellipse diameters as fractions of the node's bounds. Omitted keeps farthest-corner sizing. */
            readonly size: Schema.optional<Schema.Struct<{
                readonly width: Schema.Number;
                readonly height: Schema.Number;
            }>>;
        }>, Schema.Struct<{
            readonly type: Schema.Literal<"image">;
            readonly assetId: Schema.decodeTo<Schema.String, Schema.String, never, never>;
            readonly fit: Schema.Literals<readonly ["fill", "fit", "crop", "tile", "stretch"]>;
        }>, Schema.Struct<{
            readonly type: Schema.Literal<"shader">;
            /** Original GLSL ES 1.00 fragment shader, compiled in an isolated WebGL worker. */
            readonly source: Schema.String;
            readonly uniforms: Schema.optional<Schema.$Record<Schema.String, Schema.Union<readonly [Schema.Number, Schema.String, Schema.$Array<Schema.Number>]>>>;
            readonly timeUniform: Schema.optional<Schema.String>;
            readonly resolutionUniform: Schema.optional<Schema.String>;
            readonly opacity: Schema.optional<Schema.Number>;
        }>]>>>;
        readonly strokes: Schema.optional<Schema.$Array<Schema.Struct<{
            readonly color: Schema.String;
            readonly width: Schema.Number;
            readonly align: Schema.optional<Schema.Literals<readonly ["inside", "center", "outside"]>>;
            readonly dash: Schema.optional<Schema.$Array<Schema.Number>>;
        }>>>;
        readonly cornerRadius: Schema.optional<Schema.Union<readonly [Schema.Number, Schema.Tuple<readonly [Schema.Number, Schema.Number, Schema.Number, Schema.Number]>]>>;
        readonly shadows: Schema.optional<Schema.$Array<Schema.Struct<{
            readonly x: Schema.Number;
            readonly y: Schema.Number;
            readonly blur: Schema.Number;
            readonly spread: Schema.Number;
            readonly color: Schema.String;
            readonly inset: Schema.optional<Schema.Boolean>;
        }>>>;
        readonly layerBlur: Schema.optional<Schema.Number>;
        readonly backgroundBlur: Schema.optional<Schema.Number>;
        readonly layout: Schema.optional<Schema.Struct<{
            readonly direction: Schema.Literals<readonly ["row", "column"]>;
            readonly gap: Schema.optional<Schema.Number>;
            readonly padding: Schema.optional<Schema.Tuple<readonly [Schema.Number, Schema.Number, Schema.Number, Schema.Number]>>;
            readonly align: Schema.optional<Schema.Literals<readonly ["start", "center", "end", "stretch"]>>;
            readonly justify: Schema.optional<Schema.Literals<readonly ["start", "center", "end", "space-between"]>>;
            readonly wrap: Schema.optional<Schema.Boolean>;
        }>>;
        readonly text: Schema.optional<Schema.Struct<{
            readonly content: Schema.String;
            readonly fontFamily: Schema.optional<Schema.String>;
            readonly fontSize: Schema.Number;
            readonly fontWeight: Schema.optional<Schema.Number>;
            readonly fontStyle: Schema.optional<Schema.Literals<readonly ["normal", "italic"]>>;
            readonly lineHeight: Schema.optional<Schema.Number>;
            readonly letterSpacing: Schema.optional<Schema.Number>;
            readonly align: Schema.optional<Schema.Literals<readonly ["left", "center", "right", "justify"]>>;
            readonly verticalAlign: Schema.optional<Schema.Literals<readonly ["top", "middle", "bottom"]>>;
            readonly color: Schema.String;
            /** `auto-width` grows horizontally, `auto-height` wraps at width, `fixed` clips. */
            readonly sizing: Schema.optional<Schema.Literals<readonly ["auto-width", "auto-height", "fixed"]>>;
        }>>;
        /** SVG path data in node-local coordinates, for `path` and `line`. */
        readonly path: Schema.optional<Schema.String>;
        readonly animations: Schema.optional<Schema.$Array<Schema.Struct<{
            readonly id: Schema.decodeTo<Schema.String, Schema.String, never, never>;
            readonly property: Schema.Literals<readonly ["x", "y", "width", "height", "rotation", "opacity", "scale", "cornerRadius", "fill"]>;
            readonly keyframes: Schema.$Array<Schema.Struct<{
                /** 0..1 progress through the animation. */
                readonly offset: Schema.Number;
                /** Number for numeric properties, color string for `fill`. */
                readonly value: Schema.Union<readonly [Schema.Number, Schema.String]>;
                readonly easing: Schema.optional<Schema.Literals<readonly ["linear", "ease", "ease-in", "ease-out", "ease-in-out", "spring"]>>;
            }>>;
            readonly durationMs: Schema.Number;
            readonly delayMs: Schema.optional<Schema.Number>;
            /** `true` loops forever, a number repeats that many times. */
            readonly loop: Schema.optional<Schema.Union<readonly [Schema.Boolean, Schema.Number]>>;
            readonly alternate: Schema.optional<Schema.Boolean>;
            readonly trigger: Schema.optional<Schema.Literals<readonly ["load", "hover", "press"]>>;
        }>>>;
        /** Tailwind classes this node maps to, kept from imports and used by export. */
        readonly className: Schema.optional<Schema.String>;
    }>;
    /** Defaults to appending (front-most). */
    readonly index: Schema.optional<Schema.Int>;
}>, Schema.Struct<{
    readonly op: Schema.Literal<"update">;
    readonly id: Schema.decodeTo<Schema.String, Schema.String, never, never>;
    readonly patch: Schema.$Record<Schema.String, Schema.Unknown>;
}>, Schema.Struct<{
    readonly op: Schema.Literal<"delete">;
    readonly id: Schema.decodeTo<Schema.String, Schema.String, never, never>;
}>, Schema.Struct<{
    readonly op: Schema.Literal<"move">;
    readonly id: Schema.decodeTo<Schema.String, Schema.String, never, never>;
    readonly parentId: Schema.NullOr<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
    readonly index: Schema.optional<Schema.Int>;
}>, Schema.Struct<{
    readonly op: Schema.Literal<"put-asset">;
    readonly asset: Schema.Struct<{
        readonly id: Schema.decodeTo<Schema.String, Schema.String, never, never>;
        readonly mimeType: Schema.String;
        /** `data:` URL. */
        readonly url: Schema.String;
        readonly width: Schema.optional<Schema.Number>;
        readonly height: Schema.optional<Schema.Number>;
    }>;
}>, Schema.Struct<{
    readonly op: Schema.Literal<"rename">;
    readonly name: Schema.String;
}>]>;
export type CanvasOp = typeof CanvasOp.Type;
export declare const CanvasOpBatch: Schema.$Array<Schema.Union<readonly [Schema.Struct<{
    readonly op: Schema.Literal<"insert">;
    readonly node: Schema.Struct<{
        readonly id: Schema.decodeTo<Schema.String, Schema.String, never, never>;
        readonly type: Schema.Literals<readonly ["frame", "group", "rect", "ellipse", "line", "path", "text", "image"]>;
        readonly name: Schema.optional<Schema.String>;
        readonly parentId: Schema.NullOr<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
        /** Ordered back-to-front. */
        readonly childIds: Schema.optional<Schema.$Array<Schema.decodeTo<Schema.String, Schema.String, never, never>>>;
        /** Parent-relative geometry in canvas units (CSS px at zoom 1). */
        readonly x: Schema.Number;
        readonly y: Schema.Number;
        readonly width: Schema.Number;
        readonly height: Schema.Number;
        readonly rotation: Schema.optional<Schema.Number>;
        readonly opacity: Schema.optional<Schema.Number>;
        readonly visible: Schema.optional<Schema.Boolean>;
        readonly locked: Schema.optional<Schema.Boolean>;
        readonly clipContent: Schema.optional<Schema.Boolean>;
        readonly blendMode: Schema.optional<Schema.String>;
        readonly fills: Schema.optional<Schema.$Array<Schema.Union<readonly [Schema.Struct<{
            readonly type: Schema.Literal<"solid">;
            readonly color: Schema.String;
        }>, Schema.Struct<{
            readonly type: Schema.Literal<"linear-gradient">;
            /** Degrees, CSS convention (0 = to top, 90 = to right). */
            readonly angle: Schema.Number;
            readonly stops: Schema.$Array<Schema.Struct<{
                readonly offset: Schema.Number;
                readonly color: Schema.String;
            }>>;
        }>, Schema.Struct<{
            readonly type: Schema.Literal<"radial-gradient">;
            readonly stops: Schema.$Array<Schema.Struct<{
                readonly offset: Schema.Number;
                readonly color: Schema.String;
            }>>;
            /** Center as fractions of the node's width and height; defaults to 0.5, 0.5. */
            readonly center: Schema.optional<Schema.Struct<{
                readonly x: Schema.Number;
                readonly y: Schema.Number;
            }>>;
            /** Ellipse diameters as fractions of the node's bounds. Omitted keeps farthest-corner sizing. */
            readonly size: Schema.optional<Schema.Struct<{
                readonly width: Schema.Number;
                readonly height: Schema.Number;
            }>>;
        }>, Schema.Struct<{
            readonly type: Schema.Literal<"image">;
            readonly assetId: Schema.decodeTo<Schema.String, Schema.String, never, never>;
            readonly fit: Schema.Literals<readonly ["fill", "fit", "crop", "tile", "stretch"]>;
        }>, Schema.Struct<{
            readonly type: Schema.Literal<"shader">;
            /** Original GLSL ES 1.00 fragment shader, compiled in an isolated WebGL worker. */
            readonly source: Schema.String;
            readonly uniforms: Schema.optional<Schema.$Record<Schema.String, Schema.Union<readonly [Schema.Number, Schema.String, Schema.$Array<Schema.Number>]>>>;
            readonly timeUniform: Schema.optional<Schema.String>;
            readonly resolutionUniform: Schema.optional<Schema.String>;
            readonly opacity: Schema.optional<Schema.Number>;
        }>]>>>;
        readonly strokes: Schema.optional<Schema.$Array<Schema.Struct<{
            readonly color: Schema.String;
            readonly width: Schema.Number;
            readonly align: Schema.optional<Schema.Literals<readonly ["inside", "center", "outside"]>>;
            readonly dash: Schema.optional<Schema.$Array<Schema.Number>>;
        }>>>;
        readonly cornerRadius: Schema.optional<Schema.Union<readonly [Schema.Number, Schema.Tuple<readonly [Schema.Number, Schema.Number, Schema.Number, Schema.Number]>]>>;
        readonly shadows: Schema.optional<Schema.$Array<Schema.Struct<{
            readonly x: Schema.Number;
            readonly y: Schema.Number;
            readonly blur: Schema.Number;
            readonly spread: Schema.Number;
            readonly color: Schema.String;
            readonly inset: Schema.optional<Schema.Boolean>;
        }>>>;
        readonly layerBlur: Schema.optional<Schema.Number>;
        readonly backgroundBlur: Schema.optional<Schema.Number>;
        readonly layout: Schema.optional<Schema.Struct<{
            readonly direction: Schema.Literals<readonly ["row", "column"]>;
            readonly gap: Schema.optional<Schema.Number>;
            readonly padding: Schema.optional<Schema.Tuple<readonly [Schema.Number, Schema.Number, Schema.Number, Schema.Number]>>;
            readonly align: Schema.optional<Schema.Literals<readonly ["start", "center", "end", "stretch"]>>;
            readonly justify: Schema.optional<Schema.Literals<readonly ["start", "center", "end", "space-between"]>>;
            readonly wrap: Schema.optional<Schema.Boolean>;
        }>>;
        readonly text: Schema.optional<Schema.Struct<{
            readonly content: Schema.String;
            readonly fontFamily: Schema.optional<Schema.String>;
            readonly fontSize: Schema.Number;
            readonly fontWeight: Schema.optional<Schema.Number>;
            readonly fontStyle: Schema.optional<Schema.Literals<readonly ["normal", "italic"]>>;
            readonly lineHeight: Schema.optional<Schema.Number>;
            readonly letterSpacing: Schema.optional<Schema.Number>;
            readonly align: Schema.optional<Schema.Literals<readonly ["left", "center", "right", "justify"]>>;
            readonly verticalAlign: Schema.optional<Schema.Literals<readonly ["top", "middle", "bottom"]>>;
            readonly color: Schema.String;
            /** `auto-width` grows horizontally, `auto-height` wraps at width, `fixed` clips. */
            readonly sizing: Schema.optional<Schema.Literals<readonly ["auto-width", "auto-height", "fixed"]>>;
        }>>;
        /** SVG path data in node-local coordinates, for `path` and `line`. */
        readonly path: Schema.optional<Schema.String>;
        readonly animations: Schema.optional<Schema.$Array<Schema.Struct<{
            readonly id: Schema.decodeTo<Schema.String, Schema.String, never, never>;
            readonly property: Schema.Literals<readonly ["x", "y", "width", "height", "rotation", "opacity", "scale", "cornerRadius", "fill"]>;
            readonly keyframes: Schema.$Array<Schema.Struct<{
                /** 0..1 progress through the animation. */
                readonly offset: Schema.Number;
                /** Number for numeric properties, color string for `fill`. */
                readonly value: Schema.Union<readonly [Schema.Number, Schema.String]>;
                readonly easing: Schema.optional<Schema.Literals<readonly ["linear", "ease", "ease-in", "ease-out", "ease-in-out", "spring"]>>;
            }>>;
            readonly durationMs: Schema.Number;
            readonly delayMs: Schema.optional<Schema.Number>;
            /** `true` loops forever, a number repeats that many times. */
            readonly loop: Schema.optional<Schema.Union<readonly [Schema.Boolean, Schema.Number]>>;
            readonly alternate: Schema.optional<Schema.Boolean>;
            readonly trigger: Schema.optional<Schema.Literals<readonly ["load", "hover", "press"]>>;
        }>>>;
        /** Tailwind classes this node maps to, kept from imports and used by export. */
        readonly className: Schema.optional<Schema.String>;
    }>;
    /** Defaults to appending (front-most). */
    readonly index: Schema.optional<Schema.Int>;
}>, Schema.Struct<{
    readonly op: Schema.Literal<"update">;
    readonly id: Schema.decodeTo<Schema.String, Schema.String, never, never>;
    readonly patch: Schema.$Record<Schema.String, Schema.Unknown>;
}>, Schema.Struct<{
    readonly op: Schema.Literal<"delete">;
    readonly id: Schema.decodeTo<Schema.String, Schema.String, never, never>;
}>, Schema.Struct<{
    readonly op: Schema.Literal<"move">;
    readonly id: Schema.decodeTo<Schema.String, Schema.String, never, never>;
    readonly parentId: Schema.NullOr<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
    readonly index: Schema.optional<Schema.Int>;
}>, Schema.Struct<{
    readonly op: Schema.Literal<"put-asset">;
    readonly asset: Schema.Struct<{
        readonly id: Schema.decodeTo<Schema.String, Schema.String, never, never>;
        readonly mimeType: Schema.String;
        /** `data:` URL. */
        readonly url: Schema.String;
        readonly width: Schema.optional<Schema.Number>;
        readonly height: Schema.optional<Schema.Number>;
    }>;
}>, Schema.Struct<{
    readonly op: Schema.Literal<"rename">;
    readonly name: Schema.String;
}>]>>;
export type CanvasOpBatch = typeof CanvasOpBatch.Type;
/** Streamed to subscribers of one document. */
export declare const CanvasDocumentEvent: Schema.Union<readonly [Schema.Struct<{
    readonly type: Schema.Literal<"snapshot">;
    readonly document: Schema.declare<{
        readonly version: 1;
        readonly id: string;
        readonly projectId: string & import("effect/Brand").Brand<"ProjectId">;
        readonly name: string;
        readonly revision: number;
        readonly rootIds: readonly string[];
        readonly nodes: {
            readonly [x: string]: {
                readonly x: number;
                readonly y: number;
                readonly width: number;
                readonly height: number;
                readonly type: "group" | "text" | "image" | "path" | "line" | "frame" | "rect" | "ellipse";
                readonly id: string;
                readonly parentId: string | null;
                readonly text?: {
                    readonly color: string;
                    readonly content: string;
                    readonly fontSize: number;
                    readonly align?: "left" | "right" | "center" | "justify" | undefined;
                    readonly fontFamily?: string | undefined;
                    readonly fontWeight?: number | undefined;
                    readonly fontStyle?: "normal" | "italic" | undefined;
                    readonly lineHeight?: number | undefined;
                    readonly letterSpacing?: number | undefined;
                    readonly verticalAlign?: "top" | "middle" | "bottom" | undefined;
                    readonly sizing?: "fixed" | "auto-width" | "auto-height" | undefined;
                } | undefined;
                readonly visible?: boolean | undefined;
                readonly name?: string | undefined;
                readonly path?: string | undefined;
                readonly locked?: boolean | undefined;
                readonly opacity?: number | undefined;
                readonly rotation?: number | undefined;
                readonly cornerRadius?: number | readonly [number, number, number, number] | undefined;
                readonly childIds?: readonly string[] | undefined;
                readonly clipContent?: boolean | undefined;
                readonly blendMode?: string | undefined;
                readonly fills?: readonly ({
                    readonly type: "shader";
                    readonly source: string;
                    readonly uniforms?: {
                        readonly [x: string]: string | number | readonly number[];
                    } | undefined;
                    readonly timeUniform?: string | undefined;
                    readonly resolutionUniform?: string | undefined;
                    readonly opacity?: number | undefined;
                } | {
                    readonly type: "solid";
                    readonly color: string;
                } | {
                    readonly type: "linear-gradient";
                    readonly angle: number;
                    readonly stops: readonly {
                        readonly offset: number;
                        readonly color: string;
                    }[];
                } | {
                    readonly type: "radial-gradient";
                    readonly stops: readonly {
                        readonly offset: number;
                        readonly color: string;
                    }[];
                    readonly size?: {
                        readonly width: number;
                        readonly height: number;
                    } | undefined;
                    readonly center?: {
                        readonly x: number;
                        readonly y: number;
                    } | undefined;
                } | {
                    readonly type: "image";
                    readonly assetId: string;
                    readonly fit: "fill" | "fit" | "crop" | "tile" | "stretch";
                })[] | undefined;
                readonly strokes?: readonly {
                    readonly width: number;
                    readonly color: string;
                    readonly align?: "center" | "inside" | "outside" | undefined;
                    readonly dash?: readonly number[] | undefined;
                }[] | undefined;
                readonly shadows?: readonly {
                    readonly x: number;
                    readonly y: number;
                    readonly color: string;
                    readonly blur: number;
                    readonly spread: number;
                    readonly inset?: boolean | undefined;
                }[] | undefined;
                readonly layerBlur?: number | undefined;
                readonly backgroundBlur?: number | undefined;
                readonly layout?: {
                    readonly direction: "column" | "row";
                    readonly wrap?: boolean | undefined;
                    readonly align?: "start" | "end" | "stretch" | "center" | undefined;
                    readonly gap?: number | undefined;
                    readonly padding?: readonly [number, number, number, number] | undefined;
                    readonly justify?: "start" | "end" | "center" | "space-between" | undefined;
                } | undefined;
                readonly animations?: readonly {
                    readonly id: string;
                    readonly property: "fill" | "x" | "y" | "width" | "height" | "opacity" | "rotation" | "scale" | "cornerRadius";
                    readonly durationMs: number;
                    readonly keyframes: readonly {
                        readonly value: string | number;
                        readonly offset: number;
                        readonly easing?: "linear" | "ease" | "ease-in" | "ease-out" | "ease-in-out" | "spring" | undefined;
                    }[];
                    readonly delayMs?: number | undefined;
                    readonly loop?: number | boolean | undefined;
                    readonly alternate?: boolean | undefined;
                    readonly trigger?: "load" | "hover" | "press" | undefined;
                }[] | undefined;
                readonly className?: string | undefined;
            };
        };
        readonly assets: {
            readonly [x: string]: {
                readonly id: string;
                readonly mimeType: string;
                readonly url: string;
                readonly width?: number | undefined;
                readonly height?: number | undefined;
            };
        };
        readonly createdAt: string;
        readonly updatedAt: string;
    }, {
        readonly version: 1;
        readonly id: string;
        readonly projectId: string & import("effect/Brand").Brand<"ProjectId">;
        readonly name: string;
        readonly revision: number;
        readonly rootIds: readonly string[];
        readonly nodes: {
            readonly [x: string]: {
                readonly x: number;
                readonly y: number;
                readonly width: number;
                readonly height: number;
                readonly type: "group" | "text" | "image" | "path" | "line" | "frame" | "rect" | "ellipse";
                readonly id: string;
                readonly parentId: string | null;
                readonly text?: {
                    readonly color: string;
                    readonly content: string;
                    readonly fontSize: number;
                    readonly align?: "left" | "right" | "center" | "justify" | undefined;
                    readonly fontFamily?: string | undefined;
                    readonly fontWeight?: number | undefined;
                    readonly fontStyle?: "normal" | "italic" | undefined;
                    readonly lineHeight?: number | undefined;
                    readonly letterSpacing?: number | undefined;
                    readonly verticalAlign?: "top" | "middle" | "bottom" | undefined;
                    readonly sizing?: "fixed" | "auto-width" | "auto-height" | undefined;
                } | undefined;
                readonly visible?: boolean | undefined;
                readonly name?: string | undefined;
                readonly path?: string | undefined;
                readonly locked?: boolean | undefined;
                readonly opacity?: number | undefined;
                readonly rotation?: number | undefined;
                readonly cornerRadius?: number | readonly [number, number, number, number] | undefined;
                readonly childIds?: readonly string[] | undefined;
                readonly clipContent?: boolean | undefined;
                readonly blendMode?: string | undefined;
                readonly fills?: readonly ({
                    readonly type: "shader";
                    readonly source: string;
                    readonly uniforms?: {
                        readonly [x: string]: string | number | readonly number[];
                    } | undefined;
                    readonly timeUniform?: string | undefined;
                    readonly resolutionUniform?: string | undefined;
                    readonly opacity?: number | undefined;
                } | {
                    readonly type: "solid";
                    readonly color: string;
                } | {
                    readonly type: "linear-gradient";
                    readonly angle: number;
                    readonly stops: readonly {
                        readonly offset: number;
                        readonly color: string;
                    }[];
                } | {
                    readonly type: "radial-gradient";
                    readonly stops: readonly {
                        readonly offset: number;
                        readonly color: string;
                    }[];
                    readonly size?: {
                        readonly width: number;
                        readonly height: number;
                    } | undefined;
                    readonly center?: {
                        readonly x: number;
                        readonly y: number;
                    } | undefined;
                } | {
                    readonly type: "image";
                    readonly assetId: string;
                    readonly fit: "fill" | "fit" | "crop" | "tile" | "stretch";
                })[] | undefined;
                readonly strokes?: readonly {
                    readonly width: number;
                    readonly color: string;
                    readonly align?: "center" | "inside" | "outside" | undefined;
                    readonly dash?: readonly number[] | undefined;
                }[] | undefined;
                readonly shadows?: readonly {
                    readonly x: number;
                    readonly y: number;
                    readonly color: string;
                    readonly blur: number;
                    readonly spread: number;
                    readonly inset?: boolean | undefined;
                }[] | undefined;
                readonly layerBlur?: number | undefined;
                readonly backgroundBlur?: number | undefined;
                readonly layout?: {
                    readonly direction: "column" | "row";
                    readonly wrap?: boolean | undefined;
                    readonly align?: "start" | "end" | "stretch" | "center" | undefined;
                    readonly gap?: number | undefined;
                    readonly padding?: readonly [number, number, number, number] | undefined;
                    readonly justify?: "start" | "end" | "center" | "space-between" | undefined;
                } | undefined;
                readonly animations?: readonly {
                    readonly id: string;
                    readonly property: "fill" | "x" | "y" | "width" | "height" | "opacity" | "rotation" | "scale" | "cornerRadius";
                    readonly durationMs: number;
                    readonly keyframes: readonly {
                        readonly value: string | number;
                        readonly offset: number;
                        readonly easing?: "linear" | "ease" | "ease-in" | "ease-out" | "ease-in-out" | "spring" | undefined;
                    }[];
                    readonly delayMs?: number | undefined;
                    readonly loop?: number | boolean | undefined;
                    readonly alternate?: boolean | undefined;
                    readonly trigger?: "load" | "hover" | "press" | undefined;
                }[] | undefined;
                readonly className?: string | undefined;
            };
        };
        readonly assets: {
            readonly [x: string]: {
                readonly id: string;
                readonly mimeType: string;
                readonly url: string;
                readonly width?: number | undefined;
                readonly height?: number | undefined;
            };
        };
        readonly createdAt: string;
        readonly updatedAt: string;
    }>;
}>, Schema.Struct<{
    readonly type: Schema.Literal<"ops">;
    readonly revision: Schema.Int;
    readonly ops: Schema.$Array<Schema.Union<readonly [Schema.Struct<{
        readonly op: Schema.Literal<"insert">;
        readonly node: Schema.Struct<{
            readonly id: Schema.decodeTo<Schema.String, Schema.String, never, never>;
            readonly type: Schema.Literals<readonly ["frame", "group", "rect", "ellipse", "line", "path", "text", "image"]>;
            readonly name: Schema.optional<Schema.String>;
            readonly parentId: Schema.NullOr<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
            /** Ordered back-to-front. */
            readonly childIds: Schema.optional<Schema.$Array<Schema.decodeTo<Schema.String, Schema.String, never, never>>>;
            /** Parent-relative geometry in canvas units (CSS px at zoom 1). */
            readonly x: Schema.Number;
            readonly y: Schema.Number;
            readonly width: Schema.Number;
            readonly height: Schema.Number;
            readonly rotation: Schema.optional<Schema.Number>;
            readonly opacity: Schema.optional<Schema.Number>;
            readonly visible: Schema.optional<Schema.Boolean>;
            readonly locked: Schema.optional<Schema.Boolean>;
            readonly clipContent: Schema.optional<Schema.Boolean>;
            readonly blendMode: Schema.optional<Schema.String>;
            readonly fills: Schema.optional<Schema.$Array<Schema.Union<readonly [Schema.Struct<{
                readonly type: Schema.Literal<"solid">;
                readonly color: Schema.String;
            }>, Schema.Struct<{
                readonly type: Schema.Literal<"linear-gradient">;
                /** Degrees, CSS convention (0 = to top, 90 = to right). */
                readonly angle: Schema.Number;
                readonly stops: Schema.$Array<Schema.Struct<{
                    readonly offset: Schema.Number;
                    readonly color: Schema.String;
                }>>;
            }>, Schema.Struct<{
                readonly type: Schema.Literal<"radial-gradient">;
                readonly stops: Schema.$Array<Schema.Struct<{
                    readonly offset: Schema.Number;
                    readonly color: Schema.String;
                }>>;
                /** Center as fractions of the node's width and height; defaults to 0.5, 0.5. */
                readonly center: Schema.optional<Schema.Struct<{
                    readonly x: Schema.Number;
                    readonly y: Schema.Number;
                }>>;
                /** Ellipse diameters as fractions of the node's bounds. Omitted keeps farthest-corner sizing. */
                readonly size: Schema.optional<Schema.Struct<{
                    readonly width: Schema.Number;
                    readonly height: Schema.Number;
                }>>;
            }>, Schema.Struct<{
                readonly type: Schema.Literal<"image">;
                readonly assetId: Schema.decodeTo<Schema.String, Schema.String, never, never>;
                readonly fit: Schema.Literals<readonly ["fill", "fit", "crop", "tile", "stretch"]>;
            }>, Schema.Struct<{
                readonly type: Schema.Literal<"shader">;
                /** Original GLSL ES 1.00 fragment shader, compiled in an isolated WebGL worker. */
                readonly source: Schema.String;
                readonly uniforms: Schema.optional<Schema.$Record<Schema.String, Schema.Union<readonly [Schema.Number, Schema.String, Schema.$Array<Schema.Number>]>>>;
                readonly timeUniform: Schema.optional<Schema.String>;
                readonly resolutionUniform: Schema.optional<Schema.String>;
                readonly opacity: Schema.optional<Schema.Number>;
            }>]>>>;
            readonly strokes: Schema.optional<Schema.$Array<Schema.Struct<{
                readonly color: Schema.String;
                readonly width: Schema.Number;
                readonly align: Schema.optional<Schema.Literals<readonly ["inside", "center", "outside"]>>;
                readonly dash: Schema.optional<Schema.$Array<Schema.Number>>;
            }>>>;
            readonly cornerRadius: Schema.optional<Schema.Union<readonly [Schema.Number, Schema.Tuple<readonly [Schema.Number, Schema.Number, Schema.Number, Schema.Number]>]>>;
            readonly shadows: Schema.optional<Schema.$Array<Schema.Struct<{
                readonly x: Schema.Number;
                readonly y: Schema.Number;
                readonly blur: Schema.Number;
                readonly spread: Schema.Number;
                readonly color: Schema.String;
                readonly inset: Schema.optional<Schema.Boolean>;
            }>>>;
            readonly layerBlur: Schema.optional<Schema.Number>;
            readonly backgroundBlur: Schema.optional<Schema.Number>;
            readonly layout: Schema.optional<Schema.Struct<{
                readonly direction: Schema.Literals<readonly ["row", "column"]>;
                readonly gap: Schema.optional<Schema.Number>;
                readonly padding: Schema.optional<Schema.Tuple<readonly [Schema.Number, Schema.Number, Schema.Number, Schema.Number]>>;
                readonly align: Schema.optional<Schema.Literals<readonly ["start", "center", "end", "stretch"]>>;
                readonly justify: Schema.optional<Schema.Literals<readonly ["start", "center", "end", "space-between"]>>;
                readonly wrap: Schema.optional<Schema.Boolean>;
            }>>;
            readonly text: Schema.optional<Schema.Struct<{
                readonly content: Schema.String;
                readonly fontFamily: Schema.optional<Schema.String>;
                readonly fontSize: Schema.Number;
                readonly fontWeight: Schema.optional<Schema.Number>;
                readonly fontStyle: Schema.optional<Schema.Literals<readonly ["normal", "italic"]>>;
                readonly lineHeight: Schema.optional<Schema.Number>;
                readonly letterSpacing: Schema.optional<Schema.Number>;
                readonly align: Schema.optional<Schema.Literals<readonly ["left", "center", "right", "justify"]>>;
                readonly verticalAlign: Schema.optional<Schema.Literals<readonly ["top", "middle", "bottom"]>>;
                readonly color: Schema.String;
                /** `auto-width` grows horizontally, `auto-height` wraps at width, `fixed` clips. */
                readonly sizing: Schema.optional<Schema.Literals<readonly ["auto-width", "auto-height", "fixed"]>>;
            }>>;
            /** SVG path data in node-local coordinates, for `path` and `line`. */
            readonly path: Schema.optional<Schema.String>;
            readonly animations: Schema.optional<Schema.$Array<Schema.Struct<{
                readonly id: Schema.decodeTo<Schema.String, Schema.String, never, never>;
                readonly property: Schema.Literals<readonly ["x", "y", "width", "height", "rotation", "opacity", "scale", "cornerRadius", "fill"]>;
                readonly keyframes: Schema.$Array<Schema.Struct<{
                    /** 0..1 progress through the animation. */
                    readonly offset: Schema.Number;
                    /** Number for numeric properties, color string for `fill`. */
                    readonly value: Schema.Union<readonly [Schema.Number, Schema.String]>;
                    readonly easing: Schema.optional<Schema.Literals<readonly ["linear", "ease", "ease-in", "ease-out", "ease-in-out", "spring"]>>;
                }>>;
                readonly durationMs: Schema.Number;
                readonly delayMs: Schema.optional<Schema.Number>;
                /** `true` loops forever, a number repeats that many times. */
                readonly loop: Schema.optional<Schema.Union<readonly [Schema.Boolean, Schema.Number]>>;
                readonly alternate: Schema.optional<Schema.Boolean>;
                readonly trigger: Schema.optional<Schema.Literals<readonly ["load", "hover", "press"]>>;
            }>>>;
            /** Tailwind classes this node maps to, kept from imports and used by export. */
            readonly className: Schema.optional<Schema.String>;
        }>;
        /** Defaults to appending (front-most). */
        readonly index: Schema.optional<Schema.Int>;
    }>, Schema.Struct<{
        readonly op: Schema.Literal<"update">;
        readonly id: Schema.decodeTo<Schema.String, Schema.String, never, never>;
        readonly patch: Schema.$Record<Schema.String, Schema.Unknown>;
    }>, Schema.Struct<{
        readonly op: Schema.Literal<"delete">;
        readonly id: Schema.decodeTo<Schema.String, Schema.String, never, never>;
    }>, Schema.Struct<{
        readonly op: Schema.Literal<"move">;
        readonly id: Schema.decodeTo<Schema.String, Schema.String, never, never>;
        readonly parentId: Schema.NullOr<Schema.decodeTo<Schema.String, Schema.String, never, never>>;
        readonly index: Schema.optional<Schema.Int>;
    }>, Schema.Struct<{
        readonly op: Schema.Literal<"put-asset">;
        readonly asset: Schema.Struct<{
            readonly id: Schema.decodeTo<Schema.String, Schema.String, never, never>;
            readonly mimeType: Schema.String;
            /** `data:` URL. */
            readonly url: Schema.String;
            readonly width: Schema.optional<Schema.Number>;
            readonly height: Schema.optional<Schema.Number>;
        }>;
    }>, Schema.Struct<{
        readonly op: Schema.Literal<"rename">;
        readonly name: Schema.String;
    }>]>>;
    /** Echoed so the originating client can skip re-applying its own batch. */
    readonly clientBatchId: Schema.optional<Schema.String>;
}>, Schema.Struct<{
    readonly type: Schema.Literal<"deleted">;
}>]>;
export type CanvasDocumentEvent = typeof CanvasDocumentEvent.Type;
