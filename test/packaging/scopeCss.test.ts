import { describe, expect, it } from "vitest";
// @ts-expect-error The build scripts are untyped JavaScript.
import { findUnscopedCss, scopeCss } from "../../scripts/scope-css.mjs";

const scoped = (css: string): string => scopeCss(css).replace(/\s+/g, " ");

describe("scopeCss", () => {
  it("moves document and theme rules onto the root", () => {
    expect(scoped("@layer base{html,body,#root{height:100%}}")).toContain(".rh-web-root{height:100%}");
    expect(scoped(':root,:host{--a:1}[data-theme="t3-dark"]{--b:2}')).toContain('.rh-web-root{--a:1}.rh-web-root[data-theme="t3-dark"]{--b:2}');
  });

  it("keeps base rules weaker than utilities and drops the shared layers", () => {
    const css = scoped("@layer theme,base,utilities;@layer base{a:hover{color:red}}@layer utilities{.x{color:blue}}");
    expect(css).toContain(":where(.rh-web-root) a:hover{color:red}");
    expect(css).toContain(".rh-web-root .x{color:blue}");
    expect(css).not.toContain("@layer");
  });

  it("measures the plugin page instead of the window", () => {
    const css = scoped("@layer utilities{@media (min-width:48rem){.md{height:100dvh;width:80vw}}@media (hover:hover){.h{color:red}}}");
    expect(css).toContain("@container rh-web (min-width:48rem)");
    expect(css).toContain("height:100cqh;width:80cqw");
    expect(css).toContain("@media (hover:hover)");
  });

  it("removes or renames document-wide names", () => {
    const css = scoped("@property --tw-x{syntax:'*';inherits:false}@keyframes spin{to{rotate:1turn}}@layer utilities{.s{animation:spin 1s linear}}");
    expect(css).not.toContain("@property");
    expect(css).toContain("@keyframes rh-web-spin");
    expect(css).toContain("animation:rh-web-spin 1s linear");
    expect(findUnscopedCss(css)).toEqual([]);
  });

  it("reports anything that escapes the root", () => {
    expect(findUnscopedCss("body{margin:0}.rh-web-root .a,.b{color:red}.rh-web-rooted{color:red}@font-face{font-family:x}@keyframes spin{to{opacity:0}}"))
      .toEqual(["body", ".b", ".rh-web-rooted", "@font-face undefined", "@keyframes spin"].map((item) => item.replace(" undefined", " ")));
  });
});
