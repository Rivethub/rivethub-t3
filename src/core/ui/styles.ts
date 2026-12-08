/**
 * Injected through `host.style`, which wraps it in `@scope`. Keep keyframes, font faces and
 * document-wide rules out: they do not work inside a scope block.
 */
export const RIVETHUB_STYLES = `
.rh-root {
  --rh-accent: #6cdbac;
  --rh-accent-ink: color-mix(in oklab, var(--rh-accent) 16%, black);
  --rh-accent-text: color-mix(in oklab, var(--rh-accent) 45%, var(--foreground));
  --rh-accent-soft: color-mix(in oklab, var(--rh-accent) 14%, transparent);
  --rh-accent-line: color-mix(in oklab, var(--rh-accent) 55%, var(--border));
  --rh-bg: var(--background);
  --rh-surface: var(--card);
  --rh-raised: var(--popover, var(--card));
  --rh-hover: color-mix(in oklab, var(--foreground) 5%, transparent);
  --rh-text: var(--foreground);
  --rh-text-muted: var(--muted-foreground);
  --rh-line: var(--border);
  --rh-danger: var(--destructive);
  --rh-danger-text: var(--destructive-foreground, var(--destructive));
  --rh-danger-soft: color-mix(in oklab, var(--destructive) 10%, transparent);
  --rh-warn: var(--warning, var(--destructive));
  --rh-warn-text: var(--warning-foreground, var(--foreground));
  --rh-warn-soft: color-mix(in oklab, var(--rh-warn) 12%, transparent);
  --rh-radius: var(--radius, 0.5rem);
  --rh-mono: var(--font-mono, ui-monospace, monospace);
  position: relative;
  display: flex;
  flex: 1 1 auto;
  flex-direction: column;
  width: 100%;
  min-width: 0;
  height: 100%;
  min-height: 0;
  overflow: hidden;
  container-type: inline-size;
  background: var(--rh-bg);
  color: var(--rh-text);
  font-size: 0.8125rem;
  line-height: 1.5;
}
.rh-root *, .rh-root *::before, .rh-root *::after { box-sizing: border-box; }
.rh-root h1, .rh-root h2, .rh-root h3, .rh-root p, .rh-root ul, .rh-root ol { margin: 0; padding: 0; }
.rh-root ul, .rh-root ol { list-style: none; }
.rh-root h1 { font-size: 0.9375rem; font-weight: 600; }
.rh-root h2 { font-size: 0.9375rem; font-weight: 600; line-height: 1.35; overflow-wrap: anywhere; }
.rh-root h3 { font-size: 0.8125rem; font-weight: 600; }
.rh-root :focus-visible { outline: 2px solid var(--ring, var(--rh-accent)); outline-offset: 1px; }

.rh-shell { display: flex; flex: 1 1 auto; flex-direction: column; min-width: 0; min-height: 0; }
.rh-host { display: flex; flex: 1 1 auto; flex-direction: column; width: 100%; min-width: 0; height: 100%; min-height: 0; }
.rh-root.rh-host-bar { flex: none; height: auto; }
.rh-topbar {
  display: flex;
  flex: none;
  align-items: center;
  gap: 1rem;
  min-height: var(--workspace-topbar-height, 3rem);
  padding: 0 1rem;
  border-bottom: 1px solid var(--rh-line);
}
.rh-topbar:is([data-sidebar-state="collapsed"] *) { padding-left: var(--workspace-titlebar-content-left, 1rem); }
.rh-tabs { display: flex; flex: 0 1 auto; gap: 0.125rem; min-width: 0; overflow-x: auto; scrollbar-width: none; }
.rh-tab {
  flex: none;
  padding: 0.25rem 0.625rem;
  border: 0;
  border-radius: calc(var(--rh-radius) - 2px);
  background: transparent;
  color: var(--rh-text-muted);
  font: inherit;
  font-weight: 500;
  white-space: nowrap;
  cursor: pointer;
}
.rh-tab:hover { background: var(--rh-hover); color: var(--rh-text); }
.rh-tab-active, .rh-tab-active:hover { background: var(--rh-accent-soft); color: var(--rh-text); }
.rh-main { flex: 1 1 auto; min-width: 0; min-height: 0; overflow-y: auto; padding: 1rem; }
.rh-page { width: 100%; max-width: 60rem; margin: 0 auto; }
.rh-columns { display: grid; grid-template-columns: minmax(0, 1fr); gap: 1.25rem; }

.rh-split { display: grid; grid-template-columns: minmax(15rem, 22rem) minmax(0, 1fr); flex: 1 1 auto; min-height: 0; }
.rh-split-list, .rh-split-detail { min-width: 0; min-height: 0; overflow-y: auto; padding: 0.75rem; }
.rh-split-list { border-right: 1px solid var(--rh-line); }
.rh-split-detail { padding: 1rem; }
.rh-back { display: none; }
/* Scrolling columns: without this, a child that clips its own overflow collapses to zero height. */
.rh-main > *, .rh-split-list > *, .rh-split-detail > *, .rh-modal-dialog > * { flex-shrink: 0; }

.rh-stack { display: flex; flex-direction: column; gap: 0.75rem; min-width: 0; }
.rh-stack-sm { display: flex; flex-direction: column; gap: 0.375rem; min-width: 0; }
.rh-toolbar { display: flex; flex-wrap: wrap; align-items: center; gap: 0.5rem; min-width: 0; }
.rh-spread { justify-content: space-between; }
.rh-grow { flex: 1 1 12rem; min-width: 0; }

.rh-card, .rh-panel {
  min-width: 0;
  padding: 0.75rem;
  border: 1px solid var(--rh-line);
  border-radius: var(--rh-radius);
  background: var(--rh-surface);
}
.rh-panel { padding: 1rem; }
.rh-stats { display: flex; flex-wrap: wrap; gap: 0.5rem 1.5rem; }
.rh-stat { display: flex; align-items: baseline; gap: 0.375rem; color: var(--rh-text-muted); }
.rh-stat strong { color: var(--rh-text); font-size: 1.0625rem; font-weight: 600; font-variant-numeric: tabular-nums; }
.rh-facts { display: grid; grid-template-columns: max-content minmax(0, 1fr); gap: 0.25rem 1rem; margin: 0; }
.rh-facts dt { color: var(--rh-text-muted); }
.rh-facts dd { margin: 0; overflow-wrap: anywhere; }

.rh-btn {
  display: inline-flex;
  flex: none;
  align-items: center;
  justify-content: center;
  gap: 0.375rem;
  min-height: 1.75rem;
  padding: 0.1875rem 0.625rem;
  border: 1px solid var(--rh-line);
  border-radius: calc(var(--rh-radius) - 2px);
  background: var(--rh-surface);
  color: var(--rh-text);
  font: inherit;
  font-size: 0.75rem;
  font-weight: 500;
  white-space: nowrap;
  cursor: pointer;
}
.rh-btn:hover:not(:disabled) { background: color-mix(in oklab, var(--foreground) 6%, var(--rh-surface)); }
.rh-btn:disabled { opacity: 0.5; cursor: default; }
.rh-btn-primary { border-color: transparent; background: var(--rh-accent); color: var(--rh-accent-ink); }
.rh-btn-primary:hover:not(:disabled) { background: color-mix(in oklab, var(--rh-accent) 88%, white); }
.rh-btn-ghost { border-color: transparent; background: transparent; color: var(--rh-text-muted); }
.rh-btn-ghost:hover:not(:disabled) { background: var(--rh-hover); color: var(--rh-text); }
.rh-btn-danger { border-color: color-mix(in oklab, var(--rh-danger) 40%, transparent); background: transparent; color: var(--rh-danger-text); }
.rh-btn-danger:hover:not(:disabled) { background: var(--rh-danger-soft); }
.rh-link {
  display: inline;
  padding: 0;
  border: 0;
  background: none;
  color: var(--rh-accent-text);
  font: inherit;
  text-align: left;
  overflow-wrap: anywhere;
  cursor: pointer;
}
.rh-link:hover { text-decoration: underline; }

.rh-input, .rh-select, .rh-textarea {
  width: 100%;
  min-width: 0;
  min-height: 2rem;
  padding: 0.25rem 0.625rem;
  border: 1px solid var(--input, var(--rh-line));
  border-radius: calc(var(--rh-radius) - 2px);
  background: var(--rh-bg);
  color: var(--rh-text);
  font: inherit;
}
.rh-select { width: auto; max-width: 100%; }
.rh-select option { background: var(--rh-raised); color: var(--rh-text); }
.rh-textarea { min-height: 5rem; resize: vertical; }
.rh-input::placeholder, .rh-textarea::placeholder { color: var(--rh-text-muted); }
.rh-field { display: flex; flex-direction: column; gap: 0.25rem; min-width: 0; }
.rh-label { color: var(--rh-text-muted); font-size: 0.75rem; font-weight: 500; }
.rh-checkbox { accent-color: var(--rh-accent); }

.rh-badge, .rh-badge-warn, .rh-badge-danger, .rh-badge-accent {
  display: inline-flex;
  flex: none;
  align-items: center;
  gap: 0.25rem;
  max-width: 100%;
  padding: 0 0.4375rem;
  border: 1px solid var(--rh-line);
  border-radius: 999px;
  color: var(--rh-text-muted);
  font-size: 0.6875rem;
  line-height: 1.25rem;
}
.rh-badge-warn { border-color: color-mix(in oklab, var(--rh-warn) 35%, transparent); background: var(--rh-warn-soft); color: var(--rh-warn-text); }
.rh-badge-danger { border-color: color-mix(in oklab, var(--rh-danger) 35%, transparent); background: var(--rh-danger-soft); color: var(--rh-danger-text); }
.rh-badge-accent { border-color: var(--rh-accent-line); background: var(--rh-accent-soft); color: var(--rh-accent-text); }
.rh-badge button { padding: 0; border: 0; background: none; color: inherit; font: inherit; cursor: pointer; }

.rh-banner, .rh-error-banner {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.5rem 0.75rem;
  padding: 0.5rem 0.75rem;
  border: 1px solid var(--rh-line);
  border-radius: var(--rh-radius);
  background: var(--rh-surface);
  overflow-wrap: anywhere;
}
.rh-banner-warn { border-color: color-mix(in oklab, var(--rh-warn) 35%, transparent); background: var(--rh-warn-soft); }
.rh-error-banner { border-color: color-mix(in oklab, var(--rh-danger) 35%, transparent); background: var(--rh-danger-soft); }
.rh-notices { display: flex; flex: none; flex-direction: column; gap: 0.5rem; padding: 0.75rem 1rem 0; }
.rh-notices:empty { display: none; }

.rh-list { display: flex; flex-direction: column; gap: 0.125rem; min-width: 0; }
.rh-row {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  width: 100%;
  min-width: 0;
  padding: 0.5rem 0.625rem;
  border: 1px solid transparent;
  border-radius: calc(var(--rh-radius) - 2px);
  background: transparent;
  color: inherit;
  font: inherit;
  text-align: left;
}
.rh-row-block { flex-direction: column; align-items: stretch; gap: 0.125rem; }
button.rh-row { cursor: pointer; }
.rh-row:hover { background: var(--rh-hover); }
.rh-row-selected, .rh-row-selected:hover { border-color: var(--rh-accent-line); background: var(--rh-accent-soft); }
.rh-row-title { font-weight: 500; overflow-wrap: anywhere; }
.rh-clamp { display: -webkit-box; overflow: hidden; -webkit-box-orient: vertical; -webkit-line-clamp: 2; }
.rh-muted { color: var(--rh-text-muted); }
.rh-small { font-size: 0.75rem; }
.rh-mono { font-family: var(--rh-mono); font-size: 0.75rem; overflow-wrap: anywhere; }
.rh-prose { white-space: pre-wrap; overflow-wrap: anywhere; }
.rh-code-box {
  max-height: 24rem;
  margin: 0;
  overflow: auto;
  padding: 0.625rem 0.75rem;
  border: 1px solid var(--rh-line);
  border-radius: calc(var(--rh-radius) - 2px);
  background: color-mix(in oklab, var(--foreground) 3%, var(--rh-bg));
  font-family: var(--rh-mono);
  font-size: 0.75rem;
  white-space: pre-wrap;
  overflow-wrap: anywhere;
}
.rh-empty { padding: 1.5rem 1rem; color: var(--rh-text-muted); text-align: center; }

.rh-tree { display: flex; flex-direction: column; gap: 0.25rem; min-width: 0; }
.rh-tree .rh-tree { margin: 0.25rem 0 0 0.4375rem; padding-left: 0.75rem; border-left: 1px solid var(--rh-line); }
.rh-tree summary { cursor: pointer; font-weight: 500; overflow-wrap: anywhere; }
.rh-msg { padding: 0.625rem 0.75rem; border-left: 2px solid var(--rh-line); min-width: 0; }
.rh-msg-user { border-left-color: var(--rh-accent); background: var(--rh-accent-soft); }
.rh-msg-assistant { border-left-color: color-mix(in oklab, var(--foreground) 25%, transparent); }
.rh-tool-box { margin-top: 0.5rem; padding: 0.375rem 0.625rem; border: 1px solid var(--rh-line); border-radius: calc(var(--rh-radius) - 2px); }

.rh-modal-backdrop, .rh-modal {
  position: absolute;
  inset: 0;
  z-index: 30;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 1rem;
  background: color-mix(in oklab, black 45%, transparent);
}
.rh-modal-backdrop .rh-modal { position: static; inset: auto; padding: 0; background: none; width: 100%; }
.rh-modal-dialog {
  display: flex;
  flex-direction: column;
  gap: 1rem;
  width: 100%;
  max-width: 40rem;
  max-height: 100%;
  overflow-y: auto;
  padding: 1rem;
  border: 1px solid var(--rh-line);
  border-radius: calc(var(--rh-radius) + 4px);
  background: var(--rh-raised);
  box-shadow: 0 1rem 3rem color-mix(in oklab, black 35%, transparent);
}
.rh-modal-narrow { max-width: 28rem; }
.rh-modal-actions { display: flex; flex-wrap: wrap; justify-content: flex-end; gap: 0.5rem; }

.rh-steps { display: flex; flex-wrap: wrap; gap: 0.25rem 0.75rem; }
.rh-step { display: inline-flex; align-items: center; gap: 0.375rem; color: var(--rh-text-muted); font-size: 0.75rem; }
.rh-step::before { width: 0.5rem; height: 0.5rem; border: 1px solid currentColor; border-radius: 50%; content: ""; }
.rh-step-active { color: var(--rh-text); font-weight: 600; }
.rh-step-active::before { border-color: var(--rh-accent); box-shadow: 0 0 0 2px var(--rh-accent-soft); }
.rh-step-done::before { border-color: var(--rh-accent); background: var(--rh-accent); }

@container (min-width: 56rem) {
  .rh-columns { grid-template-columns: minmax(0, 3fr) minmax(0, 2fr); }
}
@container (max-width: 44rem) {
  .rh-split { grid-template-columns: minmax(0, 1fr); }
  .rh-split-list { border-right: 0; }
  .rh-split[data-detail="true"] .rh-split-list, .rh-split[data-detail="false"] .rh-split-detail { display: none; }
  .rh-back { display: inline-flex; }
  .rh-topbar h1 { display: none; }
}
@media (max-width: 767px) {
  .rh-topbar:is([data-sidebar-state] *) { padding-left: var(--workspace-titlebar-content-left, 1rem); }
}
`;
