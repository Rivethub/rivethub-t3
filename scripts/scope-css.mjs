import postcss from "postcss";

export const WEB_ROOT = ".rh-web-root";
const CONTAINER = "rh-web";
const KEYFRAMES = "rh-web-";

/**
 * Makes the root a size container and the containing block of fixed elements. Breakpoints, viewport units and
 * overlays then follow the plugin page instead of the window.
 */
const ROOT_RULES = `${WEB_ROOT} {
  position: relative; isolation: isolate; contain: layout paint; container: ${CONTAINER} / size;
  box-sizing: border-box; flex: 1 1 0; width: 100%; min-width: 0; min-height: 0; overflow: hidden;
}
${WEB_ROOT}[hidden] { display: none; }
`;

const isDocument = (selector) => /^(?::root|:host|html|body|#root)$/.test(selector);

/**
 * Base rules keep their own low specificity. Utilities gain one class, so they beat both the base rules and
 * T3's utilities of the same name without needing cascade layers, which T3 would share.
 */
function scopeSelector(selector, utility) {
  if (isDocument(selector)) return WEB_ROOT;
  if (selector.startsWith("[data-theme=")) return `${WEB_ROOT}${selector}`;
  return `${utility ? WEB_ROOT : `:where(${WEB_ROOT})`} ${selector}`;
}

function layerOf(node) {
  for (let parent = node.parent; parent; parent = parent.parent) {
    if (parent.type === "atrule" && parent.name === "layer") return parent.params;
  }
  return null;
}

/** Rewrites Tailwind's flat output so that every rule applies inside `.rh-web-root` only. */
export function scopeCss(source) {
  const root = postcss.parse(source);
  const keyframes = new Set();
  // Registrations are document-wide. Tailwind's own fallback resets the same variables per element.
  root.walkAtRules("property", (rule) => void rule.remove());
  root.walkAtRules("layer", (layer) => {
    if (layer.params !== "properties") return;
    layer.walkAtRules("supports", (rule) => void rule.replaceWith(rule.nodes));
  });
  root.walkAtRules(/keyframes$/, (rule) => {
    keyframes.add(rule.params);
    rule.params = `${KEYFRAMES}${rule.params}`;
  });
  root.walkAtRules("media", (rule) => {
    if (/^\(\s*(?:(?:min-|max-)?width\b[^()]*|[\d.]+\w+\s*[<>]=?\s*width[^()]*)\)$/.test(rule.params)) {
      rule.name = "container";
      rule.params = `${CONTAINER} ${rule.params}`;
    }
  });
  root.walkRules((rule) => {
    if (rule.parent.type === "atrule" && /keyframes$/.test(rule.parent.name)) return;
    const utility = layerOf(rule) === "utilities";
    rule.selectors = [...new Set(rule.selectors.map((selector) => scopeSelector(selector, utility)))];
  });
  root.walkDecls((decl) => {
    decl.value = decl.value.replace(/(\d)(?:[dls]?vh)\b/g, "$1cqh").replace(/(\d)(?:[dls]?vw)\b/g, "$1cqw");
    if (/^(?:animation|--animate)/.test(decl.prop)) {
      decl.value = decl.value.replace(/[\w-]+/g, (word) => (keyframes.has(word) ? `${KEYFRAMES}${word}` : word));
    }
  });
  // Source order already matches layer order, and unlayered rules beat all of T3's layers.
  root.walkAtRules("layer", (layer) => void (layer.nodes ? layer.replaceWith(layer.nodes) : layer.remove()));
  return `${root.toString()}\n${ROOT_RULES}`;
}

/** Lists every rule that could reach past `.rh-web-root`. */
export function findUnscopedCss(css) {
  const problems = [];
  postcss.parse(css).walk((node) => {
    if (node.type === "atrule") {
      const scopedName = /keyframes$/.test(node.name) && node.params.startsWith(KEYFRAMES);
      if (!scopedName && !["media", "supports", "container"].includes(node.name)) problems.push(`@${node.name} ${node.params}`);
    } else if (node.type === "rule" && !(node.parent.type === "atrule" && /keyframes$/.test(node.parent.name))) {
      for (const selector of node.selectors) {
        if (!/^(?::where\(\.rh-web-root\) \S|\.rh-web-root(?=$|[\s[]))/.test(selector)) problems.push(selector);
      }
    }
  });
  return problems;
}
