import React from "react";
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { render, screen, cleanup, within } from "@testing-library/react";
import { readFileSync } from "fs";
import { resolve } from "path";
import { BioVisionShell, CurrentShell, BioVisionNav, BioVisionFooter, BV, BV_CSS_VARS, UI_MODES, UI_MODE_STORAGE_KEY, sb } from "./AppUnderTest.jsx";

const noop = () => {};
let originalFetch;
beforeEach(() => {
  vi.spyOn(console, "error").mockImplementation(() => {});
  originalFetch = global.fetch;
  global.fetch = vi.fn(async () => ({ ok: true, status: 200, json: async () => [], text: async () => "[]" }));
  sb._session = null;
});
afterEach(() => { vi.restoreAllMocks(); global.fetch = originalFetch; cleanup(); });

const props = (o = {}) => ({
  user: { full_name: "Test Student", xp: 120 }, page: "dashboard", chapter: null, syllabusLevel: "1st PU",
  isMobile: false, uiMode: "biovision", setUiMode: noop, setChapter: noop, setSyllabusLevel: noop, handleNav: noop, ...o,
});
const currentProps = (o = {}) => ({ ...props({ uiMode: "current", ...o }), sidebarOpen: false, setSidebarOpen: noop, pageTitles: { dashboard: "Dashboard" }, sidebarActive: "dashboard", setMode: noop });

// WCAG relative luminance / contrast
const lum = (hex) => { const c = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255).map(v => v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4)); return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; };
const contrast = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m); return (x + 0.05) / (y + 0.05); };

describe("MY VIZZION design tokens (approved palette)", () => {
  it("uses the approved palette values", () => {
    expect(BV.orange).toBe("#FF8C00");
    expect(BV.charcoal).toBe("#12141A");
    expect(BV.ivory).toBe("#F5F3EE");
    expect(BV.green).toBe("#16A34A");
  });
  it("exposes every token as a --bv-* CSS custom property", () => {
    expect(BV_CSS_VARS["--bv-orange"]).toBe(BV.orange);
    expect(BV_CSS_VARS["--bv-ivory"]).toBe(BV.ivory);
    expect(BV_CSS_VARS["--bv-charcoal"]).toBe(BV.charcoal);
    expect(BV_CSS_VARS["--bv-green"]).toBe(BV.green);
  });
  it("active-nav text/background and footer text meet WCAG AA contrast (>= 4.5:1)", () => {
    expect(contrast(BV.charcoal, BV.orange)).toBeGreaterThanOrEqual(4.5);
    expect(contrast(BV.ink, BV.ivory)).toBeGreaterThanOrEqual(4.5);
    expect(contrast("#F5F3EE", BV.charcoal)).toBeGreaterThanOrEqual(4.5);
  });
});

describe("BioVizzion-style UI (default) shell redesign", () => {
  it.each([[false], [true]])("root is the ivory MY VIZZION surface carrying the --bv-* tokens (mobile=%s)", (m) => {
    const { container } = render(<BioVisionShell {...props({ isMobile: m })} />);
    const root = container.querySelector('[data-ui="biovizzion"]');
    expect(root).toBeTruthy();
    expect(root.style.background).toMatch(/245, 243, 238|#f5f3ee/i);
    expect(root.style.getPropertyValue("--bv-orange")).toBe("#FF8C00");
    expect(root.style.getPropertyValue("--bv-green")).toBe("#16A34A");
  });

  it("header is charcoal with the orange rule and stays sticky", () => {
    const { container } = render(<BioVisionShell {...props()} />);
    const header = container.querySelector("div[style*='sticky']");
    expect(header.style.position).toBe("sticky");
    expect(header.style.background).toMatch(/18, 20, 26|#12141a/i);
    expect(header.style.borderBottom).toMatch(/3px solid/);
    expect(header.style.borderBottom).toMatch(/255, 140, 0|#ff8c00/i);
    expect(container.querySelectorAll("footer")).toHaveLength(1);
  });

  it("the active nav item is orange with charcoal text; inactive items are transparent", () => {
    render(<BioVisionNav page="questions" isMobile={false} user={{ xp: 1 }} onNav={noop} mobileNavOpen={false} onToggleMobileNav={noop} onCloseMobileNav={noop} />);
    const nav = screen.getByRole("navigation", { name: "Main navigation" });
    const active = within(nav).getByRole("button", { name: "Practice" });
    expect(active.getAttribute("aria-current")).toBe("page");
    expect(active.style.background).toMatch(/255, 140, 0|#ff8c00/i);
    expect(active.style.color).toMatch(/18, 20, 26|#12141a/i);
    const inactive = within(nav).getByRole("button", { name: "Home" });
    expect(inactive.getAttribute("aria-current")).toBeNull();
    expect(inactive.style.background).toBe("transparent");
  });

  it("footer carries the MY VIZZION tagline and is the shell's contentinfo landmark", () => {
    render(<BioVisionFooter />);
    expect(screen.getByRole("contentinfo")).toHaveTextContent("Understand the method.");
    expect(screen.getByRole("contentinfo").textContent).not.toMatch(/BioVerse/i);
  });

  it("all eight nav destinations, Ask AI, Admin and Account controls are still present", () => {
    render(<BioVisionShell {...props()} />);
    const nav = screen.getByRole("navigation", { name: "Main navigation" });
    ["Home", "Chapters", "Practice", "PYQ's", "Flashcards", "Quiz", "Progress", "Profile"].forEach(l =>
      expect(within(nav).getByRole("button", { name: l })).toBeInTheDocument());
    expect(screen.getByRole("button", { name: /Ask AI/ })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Admin panel" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Account" })).toBeInTheDocument();
  });
});

describe("BioVizzion-style UI-2 is isolated from the redesign (visual identity preserved)", () => {
  it.each([[false], [true]])("CurrentShell has no UI-1 root, tokens, footer or orange/charcoal chrome (mobile=%s)", (m) => {
    const { container } = render(<CurrentShell {...currentProps({ isMobile: m })} />);
    expect(container.querySelector('[data-ui="biovizzion"]')).toBeNull();
    expect(container.querySelector("footer")).toBeNull();
    const root = container.firstElementChild;
    expect(root.style.getPropertyValue("--bv-orange")).toBe("");
    expect(root.style.background).toMatch(/248, 255, 254|#f8fffe/i);
    expect(container.innerHTML).not.toMatch(/bvx-/);
  });
  it("global T tokens are unchanged (UI-2 and shared pages keep their green identity)", async () => {
    const mod = await import("./AppUnderTest.jsx");
    // T is not exported; assert through rendered UI-2 topbar styling instead: Ask AI keeps the purple gradient
    render(<CurrentShell {...currentProps()} />);
    const ask = screen.getByRole("button", { name: /Ask AI/ });
    expect(ask.style.background).toMatch(/7C3AED|124, 58, 237/i);
    expect(mod.BV).toBeTruthy();
  });
});

describe("Stage 3c UI-1 palette, roles, typography, shared widgets & isolation", () => {
  it("UI-1 root applies all locked Stage 3c --bv-t-*, --bv-role-*, --bv-serif, --bv-xp-*, and --bv-level4-* overrides", () => {
    const { container } = render(<BioVisionShell {...props()} />);
    const root = container.querySelector('[data-ui="biovizzion"]');
    expect(root.style.getPropertyValue("--bv-t-g900")).toBe("#12141A");
    expect(root.style.getPropertyValue("--bv-t-g800")).toBe("#1E2028");
    expect(root.style.getPropertyValue("--bv-t-g700")).toBe("#272A33");
    expect(root.style.getPropertyValue("--bv-t-g600")).toBe("#15803D");
    expect(root.style.getPropertyValue("--bv-t-text")).toBe("#12141A");
    expect(root.style.getPropertyValue("--bv-t-text-light")).toBe("#525763");
    expect(root.style.getPropertyValue("--bv-t-text-faint")).toBe("#5B616E");
    expect(root.style.getPropertyValue("--bv-t-border")).toBe("#E4DFD3");
    expect(root.style.getPropertyValue("--bv-role-primary-bg")).toBe("#FF8C00");
    expect(root.style.getPropertyValue("--bv-role-primary-text")).toBe("#12141A");
    expect(root.style.getPropertyValue("--bv-role-accent")).toBe("#FF8C00");
    expect(root.style.getPropertyValue("--bv-role-accent-soft")).toBe("#FFF1DC");
    expect(root.style.getPropertyValue("--bv-role-accent-text")).toBe("#9A4B00");
    expect(root.style.getPropertyValue("--bv-role-bio-green")).toBe("#166534");
    expect(root.style.getPropertyValue("--bv-role-ai-accent")).toBe("#FF8C00");
    expect(root.style.getPropertyValue("--bv-role-ai-bg")).toMatch(/#12141A|18, 20, 26/i);
    expect(root.style.getPropertyValue("--bv-role-ai-shadow")).toBe("0 6px 20px rgba(18,20,26,0.35)");
    expect(root.style.getPropertyValue("--bv-role-ai-ripple")).toBe("rgba(255,140,0,0.28)");
    expect(root.style.getPropertyValue("--bv-ai-border")).toBe("1.5px solid #FF8C00");
    expect(root.style.getPropertyValue("--bv-serif")).toMatch(/Georgia/);
    expect(root.style.getPropertyValue("--bv-xp-bg")).toBe("#FFF1DC");
    expect(root.style.getPropertyValue("--bv-xp-color")).toBe("#9A4B00");
    expect(root.style.getPropertyValue("--bv-level4-bg")).toBe("#FFF1DC");
    expect(root.style.getPropertyValue("--bv-level4-color")).toBe("#9A4B00");
  });

  it("CurrentShell never receives any Stage 3c CSS variables or UI-1 focus/scrollbar rules", () => {
    const { container } = render(<CurrentShell {...currentProps()} />);
    const root = container.firstElementChild;
    [
      "--bv-t-g600", "--bv-t-border", "--bv-t-text", "--bv-role-primary-bg",
      "--bv-role-accent-text", "--bv-role-ai-shadow", "--bv-role-ai-ripple",
      "--bv-ai-border", "--bv-xp-bg", "--bv-xp-color", "--bv-level4-bg",
      "--bv-level4-color", "--bv-serif",
    ].forEach((v) => expect(root.style.getPropertyValue(v)).toBe(""));
    expect(container.innerHTML).not.toContain('[data-ui="biovizzion"]');
  });

  it("Stage 3c UI-1 text/surface pairings all meet WCAG AA contrast (>= 4.5:1)", () => {
    expect(contrast("#12141A", "#FF8C00")).toBeGreaterThanOrEqual(4.5);
    expect(contrast("#12141A", "#E67E00")).toBeGreaterThanOrEqual(4.5);
    expect(contrast("#9A4B00", "#FFF1DC")).toBeGreaterThanOrEqual(4.5);
    expect(contrast("#9A4B00", "#FFFFFF")).toBeGreaterThanOrEqual(4.5);
    expect(contrast("#9A4B00", "#F5F3EE")).toBeGreaterThanOrEqual(4.5);
    expect(contrast("#166534", "#E8F6EC")).toBeGreaterThanOrEqual(4.5);
    expect(contrast("#166534", "#FFFFFF")).toBeGreaterThanOrEqual(4.5);
    expect(contrast("#15803D", "#FFFFFF")).toBeGreaterThanOrEqual(4.5);
    expect(contrast("#FFFFFF", "#15803D")).toBeGreaterThanOrEqual(4.5);
    expect(contrast("#525763", "#F5F3EE")).toBeGreaterThanOrEqual(4.5);
    expect(contrast("#5B616E", "#F5F3EE")).toBeGreaterThanOrEqual(4.5);
    expect(contrast("#5B616E", "#FFFFFF")).toBeGreaterThanOrEqual(4.5);
    expect(contrast("#FF8C00", "#12141A")).toBeGreaterThanOrEqual(4.5);
    expect(contrast("#FF8C00", "#272A33")).toBeGreaterThanOrEqual(4.5);
  });

  it("BioVisionFooter reserves clearance for FloatingAIButton on desktop and mobile", () => {
    const { container: desk } = render(<BioVisionFooter isMobile={false} />);
    const deskInner = desk.querySelector("footer > div");
    expect(deskInner.style.paddingRight).toBe("104px");
    const { container: mob } = render(<BioVisionFooter isMobile={true} />);
    const mobInner = mob.querySelector("footer > div");
    expect(mobInner.style.paddingBottom).toBe("96px");
  });

  it("ProfileView/AppUnderTest keeps UI_MODES and UI_MODE_STORAGE_KEY persistence contract intact", () => {
    expect(UI_MODE_STORAGE_KEY).toBe("bioverse-ui-mode");
    expect(UI_MODES).toEqual({ BIOVISION: "biovision", CURRENT: "current" });
  });

  it("remapped T tokens and BV_ROLES keep exact legacy hex fallbacks and preserve literal g25-g500 / semantic colours", () => {
    const src = readFileSync(resolve(__dirname, "../src/App.jsx"), "utf8");
    expect(src).toContain('g900:"var(--bv-t-g900, #022C22)"');
    expect(src).toContain('g800:"var(--bv-t-g800, #064E3B)"');
    expect(src).toContain('g700:"var(--bv-t-g700, #065F46)"');
    expect(src).toContain('g600:"var(--bv-t-g600, #0A5C36)"');
    expect(src).toContain('g500:"#059669", g400:"#10B981", g300:"#34D399", g200:"#6EE7B7"');
    expect(src).toContain('surface:"var(--bv-t-surface, #FFFFFF)"');
    expect(src).toContain('text:"var(--bv-t-text, #0D1F17)"');
    expect(src).toContain('textMid:"var(--bv-t-text-mid, #374151)"');
    expect(src).toContain('textLight:"var(--bv-t-text-light, #6B7280)"');
    expect(src).toContain('textFaint:"var(--bv-t-text-faint, #9CA3AF)"');
    expect(src).toContain('border:"var(--bv-t-border, #E5F7EF)"');
    expect(src).toContain('purple:"#7C3AED", blue:"#2563EB", amber:"#D97706", red:"#DC2626", sky:"#0EA5E9"');
    expect(src).toContain('accentText: "var(--bv-role-accent-text, #0A5C36)"');
    expect(src).toContain('aiShadow: "var(--bv-role-ai-shadow, 0 6px 20px rgba(124,58,237,0.45))"');
    expect(src).toContain('aiRipple: "var(--bv-role-ai-ripple, rgba(124,58,237,0.2))"');
    expect(src).toContain('border:"var(--bv-ai-border, none)"');
    expect(src).toContain('S.badge("var(--bv-xp-color, #D97706)","var(--bv-xp-bg, #FEF3C7)")');
  });
});

describe("Stage 3d learning pages tokens, NotesView unit render & UI-2 isolation", () => {
  it("UI-1 root sets Stage 3d tag, Q-badge, Flashcard, and GameHub overrides; CurrentShell omits them", () => {
    const { container } = render(<BioVisionShell {...props()} />);
    const root = container.querySelector('[data-ui="biovizzion"]');
    expect(root.style.getPropertyValue("--bv-tag-kcet-c")).toBe("#9A4B00");
    expect(root.style.getPropertyValue("--bv-tag-pu-c")).toBe("#166534");
    expect(root.style.getPropertyValue("--bv-tag-hard-c")).toBe("#991B1B");
    expect(root.style.getPropertyValue("--bv-qnum-bg")).toBe("#FFF1DC");
    expect(root.style.getPropertyValue("--bv-fc-hint")).toBe("rgba(255,255,255,0.72)");
    expect(root.style.getPropertyValue("--bv-mode-speed-bg")).toBe("#92400E");
    expect(root.style.getPropertyValue("--bv-mode-topic-bg")).toBe("#12141A");
    expect(root.style.getPropertyValue("--bv-note-btn-c")).toBe("#9A4B00");
    expect(root.style.getPropertyValue("--bv-t-g600-80")).toBe("#166534");

    cleanup();
    const { container: c2 } = render(<CurrentShell {...currentProps()} />);
    const r2 = c2.firstElementChild;
    ["--bv-tag-kcet-c", "--bv-qnum-bg", "--bv-fc-hint", "--bv-mode-speed-bg", "--bv-mode-topic-bg", "--bv-note-btn-c"].forEach(k =>
      expect(r2.style.getPropertyValue(k)).toBe("")
    );
  });

  it("NotesView unit-renders inside BioVisionShell with Stage 3d vars and no added nav item", async () => {
    global.fetch = vi.fn(async () => ({
      ok: true, status: 200,
      json: async () => [{ id: "n1", title: "Cell Notes", note_type: "PDF", pdf_url: "cell.pdf", download_count: 5, chapters: { chapter_name: "Cell" } }],
      text: async () => "[]",
    }));
    const { container } = render(<BioVisionShell {...props({ page: "notes" })} />);
    expect(await screen.findByText("Cell Notes")).toBeInTheDocument();
    const openBtn = screen.getByRole("button", { name: /Open notes: Cell Notes/i });
    expect(openBtn.style.background).toContain("--bv-note-btn-bg");
    const nav = screen.getByRole("navigation", { name: "Main navigation" });
    expect(within(nav).queryByRole("button", { name: /Notes/i })).toBeNull();
    expect(container.querySelector('[data-ui="biovizzion"]')).toBeTruthy();
  });

  it("QuestionsView uses responsive useIsNarrow(640) count-card grid (Stage 3f)", () => {
    const src = readFileSync(resolve(__dirname, "../src/App.jsx"), "utf8");
    const qStart = src.indexOf("function QuestionsView()");
    const qBlock = src.slice(qStart, qStart + 2600);
    expect(qBlock).toContain("const isCompact = useIsNarrow(640);");
    expect(qBlock).toContain('gridTemplateColumns: isCompact ? "1fr" : "repeat(3,1fr)"');
  });
});

describe("Stage 3f QuestionsView responsive count-card grid (both UIs)", () => {
  const sampleQuestions = [
    { id: "q1", exam_type: "PU", difficulty: "Easy", chapter_id: "c1", question: "Cell powerhouse?", option_a: "Mitochondria", option_b: "Nucleus", option_c: "Ribosome", option_d: "Golgi" },
  ];
  const mockQFetch = () => {
    global.fetch = vi.fn(async (url) => {
      const s = String(url);
      if (s.includes("student_questions")) return { ok: true, status: 200, json: async () => sampleQuestions, text: async () => JSON.stringify(sampleQuestions) };
      return { ok: true, status: 200, json: async () => [{ id: "c1", chapter_name: "Cell" }], text: async () => "[]" };
    });
  };
  const findCountGrid = (container) =>
    [...container.querySelectorAll("div")].find(
      d => d.style.display === "grid" && d.textContent.includes("PU Board Questions") && d.textContent.includes("KCET Questions") && d.textContent.includes("NEET Questions")
    );

  it.each([
    [1280, "repeat(3,1fr)"],
    [768, "repeat(3,1fr)"],
    [640, "repeat(3,1fr)"],
    [639, "1fr"],
    [390, "1fr"],
    [360, "1fr"],
  ])("UI-1 QuestionsView renders %ipx count-card grid as %s", async (width, expected) => {
    const origW = window.innerWidth;
    Object.defineProperty(window, "innerWidth", { configurable: true, writable: true, value: width });
    mockQFetch();
    try {
      const { container } = render(<BioVisionShell {...props({ page: "questions" })} />);
      expect(await screen.findByText("PU Board Questions")).toBeInTheDocument();
      const grid = findCountGrid(container);
      expect(grid).toBeTruthy();
      expect(grid.style.gridTemplateColumns).toBe(expected);
    } finally {
      Object.defineProperty(window, "innerWidth", { configurable: true, writable: true, value: origW });
    }
  });

  it.each([
    [1280, "repeat(3,1fr)"],
    [390, "1fr"],
  ])("UI-2 QuestionsView renders %ipx count-card grid as %s without UI-1 root", async (width, expected) => {
    const origW = window.innerWidth;
    Object.defineProperty(window, "innerWidth", { configurable: true, writable: true, value: width });
    mockQFetch();
    try {
      const { container } = render(<CurrentShell {...currentProps({ page: "questions" })} />);
      expect(await screen.findByText("PU Board Questions")).toBeInTheDocument();
      expect(container.querySelector('[data-ui="biovizzion"]')).toBeNull();
      const grid = findCountGrid(container);
      expect(grid).toBeTruthy();
      expect(grid.style.gridTemplateColumns).toBe(expected);
    } finally {
      Object.defineProperty(window, "innerWidth", { configurable: true, writable: true, value: origW });
    }
  });
});

describe("Stage 3e remaining pages, 12 unreachable unit-renders & UI-2 isolation", () => {
  it("UI-1 root sets Stage 3e vars incl. --bv-ai-minw: 0; CurrentShell omits them", () => {
    const { container } = render(<BioVisionShell {...props()} />);
    const root = container.querySelector('[data-ui="biovizzion"]');
    expect(root.style.getPropertyValue("--bv-ai-minw")).toBe("0");
    expect(root.style.getPropertyValue("--bv-3e-purple-c")).toBe("#9A4B00");
    expect(root.style.getPropertyValue("--bv-3e-purple-bg")).toBe("#FFF1DC");
    expect(root.style.getPropertyValue("--bv-3e-indigo-c")).toBe("#9A4B00");
    expect(root.style.getPropertyValue("--bv-3e-amber-c")).toBe("#92400E");
    expect(root.style.getPropertyValue("--bv-3e-ring-avg")).toBe("#12141A");
    expect(root.style.getPropertyValue("--bv-3e-mem-flip-border")).toBe("2px solid #FF8C00");
    expect(root.style.getPropertyValue("--bv-3e-speed-active-bg")).toBe("#FF8C00");

    cleanup();
    const { container: c2 } = render(<CurrentShell {...currentProps()} />);
    const r2 = c2.firstElementChild;
    [
      "--bv-ai-minw", "--bv-ai-coach-bg", "--bv-ai-avatar-bg", "--bv-3e-purple-c",
      "--bv-3e-indigo-c", "--bv-3e-amber-c", "--bv-3e-ring-avg", "--bv-3e-speed-active-bg",
    ].forEach(k => expect(r2.style.getPropertyValue(k)).toBe(""));
  });

  const UNREACHABLE_12 = [
    ["aiDash", /AI Learning Dashboard/i],
    ["achievements", /Achievements/i],
    ["planner", /Smart Study Planner/i],
    ["kcet", /KCET Biology Readiness/i],
    ["neet", /NEET Biology Readiness/i],
    ["leaderboard", /Leaderboard/i],
    ["weeklyChallenges", /Weekly Challenges/i],
    ["community", /Student Community/i],
    ["memoryGame", /Biology Memory Game/i],
    ["quickRevision", /Quick Revision Mode/i],
    ["liveClasses", /Live Classes/i],
    ["rewardsStore", /Rewards Store/i],
  ];

  it.each(UNREACHABLE_12)("unreachable UI-1 page '%s' unit-renders cleanly inside BioVisionShell with no added nav", async (pageKey, headingRe) => {
    const { container } = render(<BioVisionShell {...props({ page: pageKey })} />);
    expect(await screen.findByRole("heading", { name: headingRe })).toBeInTheDocument();
    expect(container.querySelector('[data-ui="biovizzion"]')).toBeTruthy();
    const nav = screen.getByRole("navigation", { name: "Main navigation" });
    expect(within(nav).getAllByRole("button")).toHaveLength(8);
  });

  it("preserves all 6 Virtual Lab T.g400 hex-alpha shadow expressions", () => {
    const src = readFileSync(resolve(__dirname, "../src/App.jsx"), "utf8");
    const matches = src.match(/\$\{T\.g400\}(?:55|66)/g) || [];
    expect(matches).toHaveLength(6);
  });
});
