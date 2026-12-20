import React from "react";
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { render, screen, cleanup, fireEvent } from "@testing-library/react";
import { readFileSync } from "fs";
import { createHash } from "crypto";
import { resolve } from "path";
import {
  BioVisionShell, CurrentShell, ProfileView, UI_MODES, UI_MODE_STORAGE_KEY, sb,
} from "./AppUnderTest.jsx";

const noop = () => {};
const LOGO_SRC = "/brand/myvizzion-logo.png";
const baseUser = { full_name: "Test Student", xp: 120 };

let originalFetch;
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

function shellProps(overrides = {}) {
  return {
    user: baseUser, page: "dashboard", chapter: null, syllabusLevel: "1st PU",
    isMobile: false, uiMode: "biovision", setUiMode: noop,
    setChapter: noop, setSyllabusLevel: noop, handleNav: noop, ...overrides,
  };
}
const currentProps = (o = {}) => ({
  ...shellProps({ uiMode: "current", ...o }),
  sidebarOpen: false, setSidebarOpen: noop, pageTitles: { dashboard: "Dashboard" },
  sidebarActive: "dashboard", setMode: noop,
  ...o,   // caller overrides (e.g. a spy for setSidebarOpen) must win over the defaults above
});

describe("MyVizzion logo asset (original file, protected)", () => {
  const buf = readFileSync(resolve(__dirname, "../public/brand/myvizzion-logo.png"));
  it("is a real PNG with the supplied original dimensions (1220x1159)", () => {
    expect(buf.subarray(0, 8).toString("hex")).toBe("89504e470d0a1a0a");
    expect(buf.readUInt32BE(16)).toBe(1220);
    expect(buf.readUInt32BE(20)).toBe(1159);
  });
  it("is byte-identical to the approved original (SHA-256 integrity lock). Do NOT replace or re-encode the logo without explicit approval; if it is ever changed on purpose, update this hash in the same approved patch.", () => {
    expect(createHash("sha256").update(buf).digest("hex")).toBe("efa35b306e8e2ecc192e84cb484061a203283c9b4430ca8ea0d02a79f0a4716e");
    expect(buf.length).toBe(471919);
  });
});

const LOGO_TESTID = "myvizzion-logo";
const logosIn = (el) => Array.from(el.querySelectorAll(`[data-testid="${LOGO_TESTID}"]`));
const headerOf = (container) => container.querySelector("div[style*='sticky']");   // UI-1 header and UI-2 topbar are both the sticky bar
const sidebarOf = (container) => container.querySelector("nav").parentElement;       // UI-2 sidebar root (holds the <nav>)
const assertUntouched = (strip, height) => {
  const img = strip.querySelector("img");
  const style = img.getAttribute("style") || "";
  expect(style).not.toMatch(/filter|transform|object-fit|clip|mask|opacity|mix-blend/i);
  expect(img.style.width).toBe("auto");
  expect(img.style.height).toBe(`${height}px`);
  expect(img.getAttribute("src")).toBe(LOGO_SRC);
  expect(strip.style.background).toMatch(/^(#000|#000000|rgb\(0, 0, 0\))$/);
};

describe("Patch 3a -- BioVizzion-style UI (UI-1): logo top-left, BioVerse branding removed", () => {
  [false, true].forEach((isMobile) => {
    const label = isMobile ? "mobile" : "desktop";
    it(`${label}: the header's FIRST item is the original logo; header logo is not in the right-hand controls`, () => {
      const { container } = render(<BioVisionShell {...shellProps({ isMobile })} />);
      const header = headerOf(container);
      const row = header.firstElementChild;                       // inner flex row
      expect(row.firstElementChild.getAttribute("data-testid")).toBe(LOGO_TESTID);
      expect(logosIn(header)).toHaveLength(1);                    // exactly one logo in the header
      const right = Array.from(row.children).at(-1);              // right-hand controls cluster
      expect(right.querySelector(`[data-testid="${LOGO_TESTID}"]`)).toBeNull();
      assertUntouched(logosIn(header)[0], isMobile ? 34 : 44);
    });
    it(`${label}: no BioVerse tile (🧬) or "BioVerse" wordmark remains in the UI-1 header`, () => {
      const { container } = render(<BioVisionShell {...shellProps({ isMobile })} />);
      const header = headerOf(container);
      expect(header.textContent).not.toMatch(/BioVerse/i);
      expect(header.textContent).not.toContain("🧬");
    });
    it(`${label}: the charcoal footer carries ONE original logo image, no BioVerse text, and keeps the tagline`, () => {
      const { container } = render(<BioVisionShell {...shellProps({ isMobile })} />);
      const footer = container.querySelector("footer");
      expect(footer).toBeTruthy();
      expect(logosIn(footer)).toHaveLength(1);
      assertUntouched(logosIn(footer)[0], isMobile ? 34 : 44);
      expect(footer.textContent).not.toMatch(/BioVerse/i);
      expect(footer.textContent).toMatch(/Understand the method/);
      expect(footer.style.background).toMatch(/18, 20, 26|#12141a/i);
    });
    it(`${label}: exactly two logos in the whole UI-1 shell (header + footer) -- no leftover right-side logo`, () => {
      const { container } = render(<BioVisionShell {...shellProps({ isMobile })} />);
      expect(logosIn(container)).toHaveLength(2);
      expect(screen.getAllByRole("img", { name: "MyVizzion" })).toHaveLength(2);
    });
  });
});

describe("Patch 3a -- BioVizzion-style UI-2: logo moves only", () => {
  [false].forEach(() => {
    it("desktop/tablet: the logo is the first item at the top-left of the green sidebar; the BioVerse block is gone", () => {
      const { container } = render(<CurrentShell {...currentProps({ isMobile: false })} />);
      const sidebar = sidebarOf(container);
      expect(sidebar.firstElementChild.querySelector(`[data-testid="${LOGO_TESTID}"]`)).toBeTruthy();
      expect(sidebar.firstElementChild.firstElementChild.getAttribute("data-testid")).toBe(LOGO_TESTID);
      expect(sidebar.textContent).not.toMatch(/Karnataka PU · AI \+ Community/);
      expect(sidebar.firstElementChild.textContent).not.toMatch(/BioVerse/);
      expect(sidebar.firstElementChild.textContent).not.toContain("🧬");
      assertUntouched(logosIn(sidebar)[0], 44);
    });
    it("desktop/tablet: exactly one logo in UI-2, and none in the topbar", () => {
      const { container } = render(<CurrentShell {...currentProps({ isMobile: false })} />);
      expect(logosIn(container)).toHaveLength(1);
      expect(logosIn(headerOf(container))).toHaveLength(0);
    });
  });

  it("mobile: the logo is the FIRST item of the horizontal topbar; the drawer header holds no logo", () => {
    const { container } = render(<CurrentShell {...currentProps({ isMobile: true })} />);
    const topbar = headerOf(container);
    expect(topbar.firstElementChild.firstElementChild.getAttribute("data-testid")).toBe(LOGO_TESTID);   // first item (inside its order wrapper)
    expect(logosIn(container)).toHaveLength(1);
    expect(logosIn(sidebarOf(container))).toHaveLength(0);
    assertUntouched(logosIn(topbar)[0], 34);
  });

  it("mobile drawer: BioVerse block removed, the standalone ✕ stays and closes the drawer; backdrop still closes it", () => {
    const setSidebarOpen = vi.fn();
    const { container } = render(<CurrentShell {...currentProps({ isMobile: true, sidebarOpen: true, setSidebarOpen })} />);
    const sidebar = sidebarOf(container);
    const head = sidebar.firstElementChild;
    expect(head.textContent).toBe("");                             // no BioVerse / subtitle text
    const closeBtn = head.querySelector("button");
    expect(closeBtn).toBeTruthy();                                 // visible close control preserved
    expect(head.children).toHaveLength(1);                         // only the ✕ remains
    fireEvent.click(closeBtn);
    expect(setSidebarOpen).toHaveBeenLastCalledWith(false);
    setSidebarOpen.mockClear();
    const backdrop = container.querySelector("div[style*='rgba(0, 0, 0, 0.48)']");
    expect(backdrop).toBeTruthy();
    fireEvent.click(backdrop);                                     // backdrop closing preserved
    expect(setSidebarOpen).toHaveBeenLastCalledWith(false);
  });

  it("UI-2 has no footer (none added) and keeps its topbar subtitle", () => {
    [false, true].forEach((m) => {
      const { container, unmount } = render(<CurrentShell {...currentProps({ isMobile: m })} />);
      expect(container.querySelector("footer")).toBeNull();
      expect(headerOf(container).textContent).toMatch(/BioVerse · Karnataka PU Biology/);
      unmount();
    });
  });

  it("no text-based substitute logo: the word MyVizzion is not rendered as text in either shell", () => {
    [false, true].forEach((m) => {
      const a = render(<BioVisionShell {...shellProps({ isMobile: m })} />);
      expect(a.container.textContent).not.toMatch(/MyVizzion/i);
      a.unmount();
      const b = render(<CurrentShell {...currentProps({ isMobile: m })} />);
      expect(b.container.textContent).not.toMatch(/MyVizzion/i);
      b.unmount();
    });
  });

  it("source guard: MyVizzionLogo only sets height + width:auto (no filter/transform/objectFit/clip styling)", () => {
    const src = readFileSync(resolve(__dirname, "../src/App.jsx"), "utf-8");
    const start = src.indexOf("function MyVizzionLogo(");
    const body = src.slice(start, src.indexOf("\n}\n", start));
    expect(start).toBeGreaterThan(0);
    expect(body).not.toMatch(/filter|transform|objectFit|clip|mask|mixBlend|opacity/);
    expect(body).toContain('width: "auto"');
  });
});

describe("UI labels + persistence contract (Patch 1)", () => {
  it("Interface Style shows exactly 'BioVizzion-style UI' (Default) and 'BioVizzion-style UI-2'", () => {
    render(<ProfileView user={baseUser} uiMode={UI_MODES.BIOVISION} onUiModeChange={noop} />);
    expect(screen.getByText("BioVizzion-style UI")).toBeInTheDocument();
    expect(screen.getByText("BioVizzion-style UI-2")).toBeInTheDocument();
    expect(screen.queryByText(/BioVision-style/)).toBeNull();
    expect(screen.queryByText(/Current BioVerse UI/)).toBeNull();
  });

  it("selecting each option still emits the unchanged internal mode keys", () => {
    const onChange = vi.fn();
    render(<ProfileView user={baseUser} uiMode={UI_MODES.BIOVISION} onUiModeChange={onChange} />);
    fireEvent.click(screen.getByRole("button", { name: /BioVizzion-style UI-2/ }));
    fireEvent.click(screen.getByRole("button", { name: /BioVizzion-style UI(?!-2)/ }));
    expect(onChange.mock.calls.map((c) => c[0])).toEqual(["current", "biovision"]);
  });

  it("storage key and mode values are unchanged (existing users' saved choice keeps working)", () => {
    expect(UI_MODE_STORAGE_KEY).toBe("bioverse-ui-mode");
    expect(UI_MODES).toEqual({ BIOVISION: "biovision", CURRENT: "current" });
  });
});
