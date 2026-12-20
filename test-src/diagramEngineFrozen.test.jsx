import React from "react";
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { render, cleanup } from "@testing-library/react";
import { readFileSync } from "fs";
import { createHash } from "crypto";
import { resolve } from "path";
import { BioVisionShell, BV_CSS_VARS, sb } from "./AppUnderTest.jsx";

const sha = (t) => createHash("sha256").update(t, "utf8").digest("hex");

function extractFrozenRegions(src) {
  const L = src.split("\n");
  const find = (pat, start = 0) => {
    const idx = L.findIndex((line, i) => i >= start && pat.test(line));
    if (idx === -1) throw new Error(`Marker not found: ${pat}`);
    return idx;
  };
  let a = find(/DIAGRAM ASSETS/);
  while (a > 0 && L[a - 1].startsWith("//")) a -= 1;
  let b = find(/^function NotesView/);
  while (b > 0 && (L[b - 1].startsWith("//") || L[b - 1].trim() === "")) b -= 1;

  const d0 = find(/^const DIAGRAM_DATA ?=/);
  let depth = 0;
  let d1 = d0;
  for (let i = d0; i < L.length; i++) {
    for (const ch of L[i]) {
      if (ch === "[") depth += 1;
      else if (ch === "]") depth -= 1;
    }
    if ((depth <= 0 && i > d0) || (depth <= 0 && L[i].includes("]"))) {
      d1 = i;
      break;
    }
  }

  let n0 = find(/normalizeDiagram/);
  while (!/^(function|const) /.test(L[n0])) n0 -= 1;
  depth = 0;
  let n1 = n0;
  for (let i = n0; i < L.length; i++) {
    for (const ch of L[i]) {
      if (ch === "{") depth += 1;
      else if (ch === "}") depth -= 1;
    }
    if (depth <= 0 && i > n0) {
      n1 = i;
      break;
    }
  }

  return {
    diagram_engine: sha(L.slice(a, b).join("\n")),
    DIAGRAM_DATA: sha(L.slice(d0, d1 + 1).join("\n")),
    normalizeDiagram: sha(L.slice(n0, n1 + 1).join("\n")),
  };
}

describe("Frozen diagram engine SHA-256 guards (Stage 3b)", () => {
  const src = readFileSync(resolve(__dirname, "../src/App.jsx"), "utf8");
  const frozenRef = JSON.parse(
    readFileSync(resolve(__dirname, "../../handoff-evidence/stage3-0/frozen-hashes.json"), "utf8")
  );
  const got = extractFrozenRegions(src);

  it("diagram_engine region matches the frozen SHA-256", () => {
    expect(got.diagram_engine).toBe("97e05ddd14dc173e960139e7378e9d4dfe87dab2f0a0678b5e2226b7b9ffd0ba");
    expect(got.diagram_engine).toBe(frozenRef.regions.diagram_engine.sha256);
  });

  it("DIAGRAM_DATA matches the frozen SHA-256", () => {
    expect(got.DIAGRAM_DATA).toBe("7ff4a81db2716c9b6ba09918ad672b144f9f634bbe7b97e126f2caf7e91d247b");
    expect(got.DIAGRAM_DATA).toBe(frozenRef.regions.DIAGRAM_DATA.sha256);
  });

  it("normalizeDiagram matches the frozen SHA-256", () => {
    expect(got.normalizeDiagram).toBe("1c928d686378197ab10c47a40ee1f36c67cea66e69937e25884f765c57b92ca9");
    expect(got.normalizeDiagram).toBe(frozenRef.regions.normalizeDiagram.sha256);
  });

  it("no converted token (g600-g900, text*, border, surface) uses hex-alpha suffix concatenation", () => {
    const converted = ["g900", "g800", "g700", "g600", "surface", "text", "textMid", "textLight", "textFaint", "border"];
    const reTpl = new RegExp(`\\$\\{T\\.(${converted.join("|")})\\}[0-9a-fA-F]{2}`, "g");
    const rePlus = new RegExp(`T\\.(${converted.join("|")})\\s*\\+\\s*['"][0-9a-fA-F]{2}['"]`, "g");
    expect(src.match(reTpl)).toBeNull();
    expect(src.match(rePlus)).toBeNull();
    // Also ensure QuestionsView's PU card does not pass T.g600 directly to c.c + "22"
    expect(src).toContain('borderIdle: "var(--bv-t-g600-13, #0A5C3622)"');
  });
});

describe("DiagramCenter CSS-variable isolation in BioVisionShell (Stage 3b)", () => {
  let originalFetch;
  const noop = () => {};
  const shellProps = (page) => ({
    user: { full_name: "Test Student", xp: 120 },
    page,
    chapter: null,
    syllabusLevel: "1st PU",
    isMobile: false,
    uiMode: "biovision",
    setUiMode: noop,
    setChapter: noop,
    setSyllabusLevel: noop,
    handleNav: noop,
  });

  beforeEach(() => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    originalFetch = global.fetch;
    global.fetch = vi.fn(async () => ({ ok: true, status: 200, json: async () => [], text: async () => "[]" }));
    sb._session = null;
  });

  afterEach(() => {
    vi.restoreAllMocks();
    global.fetch = originalFetch;
    cleanup();
  });

  it("resets every --bv-* variable on BioVisionShell's existing content div when page === 'diagrams' without adding a DOM wrapper", () => {
    const { container } = render(<BioVisionShell {...shellProps("diagrams")} />);
    const root = container.querySelector('[data-ui="biovizzion"]');
    const contentDiv = root.querySelector('[data-diagram-isolated="true"]');
    expect(contentDiv).toBeTruthy();
    // Existing shell content container sits directly under [data-ui="biovizzion"] between header (div[0]) and footer
    expect(contentDiv.parentElement).toBe(root);
    // Every key set on BioVisionShell via BV_CSS_VARS must be explicitly overridden/reset on the isolated diagram container
    Object.keys(BV_CSS_VARS).forEach((k) => {
      expect(contentDiv.style.getPropertyValue(k)).not.toBe("");
    });
    // All base BV_* variables and --bv-serif are reset to initial
    [
      "--bv-orange", "--bv-orange-dark", "--bv-orange-soft",
      "--bv-green", "--bv-green-dark", "--bv-green-soft",
      "--bv-charcoal", "--bv-charcoal-2", "--bv-charcoal-3",
      "--bv-ivory", "--bv-ivory-deep", "--bv-surface",
      "--bv-ink", "--bv-ink-mid", "--bv-ink-soft", "--bv-border",
      "--bv-serif",
    ].forEach((k) => {
      expect(contentDiv.style.getPropertyValue(k)).toBe("initial");
    });
    // All Stage 3b/3c token, role, and widget variables are pinned to exact legacy fallbacks
    expect(contentDiv.style.getPropertyValue("--bv-t-g600")).toBe("#0A5C36");
    expect(contentDiv.style.getPropertyValue("--bv-t-g700")).toBe("#065F46");
    expect(contentDiv.style.getPropertyValue("--bv-t-g800")).toBe("#064E3B");
    expect(contentDiv.style.getPropertyValue("--bv-t-g900")).toBe("#022C22");
    expect(contentDiv.style.getPropertyValue("--bv-t-border")).toBe("#E5F7EF");
    expect(contentDiv.style.getPropertyValue("--bv-t-surface")).toBe("#FFFFFF");
    expect(contentDiv.style.getPropertyValue("--bv-t-text")).toBe("#0D1F17");
    expect(contentDiv.style.getPropertyValue("--bv-t-text-mid")).toBe("#374151");
    expect(contentDiv.style.getPropertyValue("--bv-t-text-light")).toBe("#6B7280");
    expect(contentDiv.style.getPropertyValue("--bv-t-text-faint")).toBe("#9CA3AF");
    expect(contentDiv.style.getPropertyValue("--bv-role-primary-text")).toBe("#fff");
    expect(contentDiv.style.getPropertyValue("--bv-role-accent")).toBe("#0A5C36");
    expect(contentDiv.style.getPropertyValue("--bv-role-accent-text")).toBe("#0A5C36");
    expect(contentDiv.style.getPropertyValue("--bv-role-bio-green")).toBe("#059669");
    expect(contentDiv.style.getPropertyValue("--bv-role-ai-accent")).toBe("#7C3AED");
    expect(contentDiv.style.getPropertyValue("--bv-role-ai-shadow")).toBe("0 6px 20px rgba(124,58,237,0.45)");
    expect(contentDiv.style.getPropertyValue("--bv-role-ai-ripple")).toBe("rgba(124,58,237,0.2)");
    expect(contentDiv.style.getPropertyValue("--bv-ai-border")).toBe("none");
    expect(contentDiv.style.getPropertyValue("--bv-xp-bg")).toBe("#FEF3C7");
    expect(contentDiv.style.getPropertyValue("--bv-xp-color")).toBe("#D97706");
    expect(contentDiv.style.getPropertyValue("--bv-level4-bg")).toBe("#EDE9FE");
    expect(contentDiv.style.getPropertyValue("--bv-level4-color")).toBe("#7C3AED");
  });

  it("does not mark the content div as diagram-isolated on non-diagram pages", () => {
    const { container } = render(<BioVisionShell {...shellProps("questions")} />);
    expect(container.querySelector('[data-diagram-isolated="true"]')).toBeNull();
  });
});
