import React from "react";
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { render, screen, fireEvent, cleanup, waitFor, within } from "@testing-library/react";
import {
  PYQCenter,
  PYQManager,
  BioVisionShell,
  CurrentShell,
  PdfPageRenderer,
  PYQ_BUCKET,
  PYQ_MAX_BYTES,
  PYQ_EXAMS,
  PYQ_SECTIONS,
  PYQ_KEY_VERSIONS,
  sb,
} from "./AppUnderTest.jsx";

const noop = () => {};
const FAKE_SHA = "a".repeat(64);
const VERIFIED_PAPER = {
  id: "paper-1",
  exam_name: "KCET",
  exam_other_label: null,
  exam_year: 2024,
  biology_section: "Combined",
  title: "KCET 2024 Official Biology Paper",
  storage_path: "papers/2024/kcet/u1_kcet2024.pdf",
  original_filename: "kcet2024.pdf",
  file_size_bytes: 1024 * 500,
  file_sha256: FAKE_SHA,
  mime_type: "application/pdf",
  verification_status: "Verified",
  verification_notes: "Official KEA booklet",
  is_published: true,
  created_at: "2026-01-01T00:00:00Z",
};
const PAPER_NO_KEY = {
  ...VERIFIED_PAPER,
  id: "paper-2",
  exam_name: "NEET",
  exam_year: 2023,
  biology_section: "Botany",
  title: "NEET 2023 Botany Paper",
  storage_path: "papers/2023/neet/u2_neet2023.pdf",
  original_filename: "neet2023.pdf",
};
const PENDING_PAPER = { ...VERIFIED_PAPER, id: "paper-pending", title: "Pending Paper", verification_status: "Pending", is_published: true };
const DISPUTED_PAPER = { ...VERIFIED_PAPER, id: "paper-disputed", title: "Disputed Paper", verification_status: "Disputed", is_published: true };
const UNPUBLISHED_PAPER = { ...VERIFIED_PAPER, id: "paper-draft", title: "Draft Paper", verification_status: "Verified", is_published: false };

const CURRENT_KEY = {
  id: "key-cur",
  paper_id: "paper-1",
  version_type: "Final",
  version_number: 1,
  label: "Final Official Answer Key",
  storage_path: "answer-keys/paper-1/final_v1_k1.pdf",
  original_filename: "kcet2024_final_key.pdf",
  file_size_bytes: 256000,
  file_sha256: FAKE_SHA,
  mime_type: "application/pdf",
  verification_status: "Verified",
  is_current: true,
  is_published: true,
  created_at: "2026-01-02T00:00:00Z",
};
const HISTORICAL_KEY = {
  ...CURRENT_KEY,
  id: "key-old",
  version_type: "Provisional",
  label: "Provisional Answer Key (Superseded)",
  storage_path: "answer-keys/paper-1/prov_v1_k0.pdf",
  original_filename: "kcet2024_prov_key.pdf",
  is_current: false,
};

let origFetch;
let origCreateUrl;
let origRevokeUrl;
let renderPagesSpy;

beforeEach(() => {
  vi.spyOn(console, "error").mockImplementation(() => {});
  origFetch = global.fetch;
  origCreateUrl = URL.createObjectURL;
  origRevokeUrl = URL.revokeObjectURL;
  URL.createObjectURL = vi.fn(() => "blob:mock-pdf-url");
  URL.revokeObjectURL = vi.fn();
  renderPagesSpy = vi.spyOn(PdfPageRenderer, "renderPages").mockResolvedValue(["data:image/png;base64,PAGE1"]);
  sb._session = { access_token: "test-jwt", expires_at: Date.now() + 3600_000, user: { id: "user-1", email: "user@bioverse.in" } };
});

afterEach(() => {
  vi.restoreAllMocks();
  global.fetch = origFetch;
  URL.createObjectURL = origCreateUrl;
  URL.revokeObjectURL = origRevokeUrl;
  sb._session = null;
  cleanup();
});

describe("Biology PYQ Library — Admin workflow (PYQManager)", () => {
  it("keeps Biology-only configuration with required exam & section options", () => {
    expect(PYQ_BUCKET).toBe("pyq-pdfs");
    expect(PYQ_MAX_BYTES).toBe(20 * 1024 * 1024);
    expect(PYQ_EXAMS).toEqual(["KCET", "NEET", "PU Board", "Other"]);
    expect(PYQ_SECTIONS).toEqual(["Botany", "Zoology", "Combined"]);
    expect(PYQ_KEY_VERSIONS).toEqual(["Provisional", "Final", "Revised"]);
  });

  it("uploads a valid paper PDF with upsert:false, computes SHA-256, and supports creating a paper without an answer key", async () => {
    vi.spyOn(sb, "getAllPyqPapers").mockResolvedValue([]);
    vi.spyOn(sb, "getAllPyqAnswerKeys").mockResolvedValue([]);
    const uploadSpy = vi.spyOn(sb, "uploadFile").mockImplementation(async (_b, path) => path);
    const createPaperSpy = vi.spyOn(sb, "createPyqPaper").mockImplementation(async (data) => ({
      ...data, id: "created-paper-1", created_at: "2026-02-01T00:00:00Z",
    }));

    render(<PYQManager />);
    await screen.findByText(/No Biology PYQ papers uploaded yet/i);

    // Biology-only check: no Subject dropdown
    expect(screen.queryByLabelText(/Subject/i)).toBeNull();

    fireEvent.click(screen.getByRole("button", { name: "+ Upload Question Paper" }));
    fireEvent.change(screen.getByLabelText("Examination"), { target: { value: "PU Board" } });
    fireEvent.change(screen.getByLabelText("Year"), { target: { value: "2024" } });
    fireEvent.change(screen.getByLabelText("Biology Section"), { target: { value: "Zoology" } });
    fireEvent.change(screen.getByLabelText("Document Title *"), { target: { value: "2nd PU 2024 Biology Paper" } });
    fireEvent.change(screen.getByLabelText("Source / Review Notes"), { target: { value: "DPUE Model Booklet" } });

    const pdfFile = new File(["%PDF-1.4\nhello"], "pu_2024_bio.pdf", { type: "application/pdf" });
    fireEvent.change(screen.getByLabelText(/Question Paper PDF/i), { target: { files: [pdfFile] } });

    const modal = screen.getByText("Upload Biology PYQ Question Paper").closest("div").parentElement;
    fireEvent.click(within(modal).getByRole("button", { name: "Upload Question Paper" }));

    await waitFor(() => expect(createPaperSpy).toHaveBeenCalledTimes(1));
    expect(uploadSpy).toHaveBeenCalledWith(
      "pyq-pdfs",
      expect.stringMatching(/^papers\/2024\/pu-board\/.+_pu_2024_bio\.pdf$/),
      pdfFile,
      { upsert: false }
    );
    expect(createPaperSpy.mock.calls[0][0]).toMatchObject({
      exam_name: "PU Board",
      exam_other_label: null,
      exam_year: 2024,
      biology_section: "Zoology",
      title: "2nd PU 2024 Biology Paper",
      verification_status: "Pending",
      is_published: false,
      mime_type: "application/pdf",
    });
    expect(createPaperSpy.mock.calls[0][0].file_sha256).toMatch(/^[0-9a-f]{64}$/);
    expect(await screen.findByText("2nd PU 2024 Biology Paper")).toBeInTheDocument();
    expect(screen.getAllByText("Answer Key Pending").length).toBeGreaterThanOrEqual(2);
  });

  it("rejects non-PDF MIME types and files exceeding 20 MB before calling storage upload", async () => {
    vi.spyOn(sb, "getAllPyqPapers").mockResolvedValue([]);
    vi.spyOn(sb, "getAllPyqAnswerKeys").mockResolvedValue([]);
    const uploadSpy = vi.spyOn(sb, "uploadFile");

    render(<PYQManager />);
    await screen.findByText(/No Biology PYQ papers uploaded yet/i);
    fireEvent.click(screen.getByRole("button", { name: "+ Upload Question Paper" }));
    fireEvent.change(screen.getByLabelText("Document Title *"), { target: { value: "Invalid File Test" } });

    // 1. Invalid MIME type
    const badMime = new File(["not a pdf"], "malware.txt", { type: "text/plain" });
    fireEvent.change(screen.getByLabelText(/Question Paper PDF/i), { target: { files: [badMime] } });
    const modal = screen.getByText("Upload Biology PYQ Question Paper").closest("div").parentElement;
    fireEvent.click(within(modal).getByRole("button", { name: "Upload Question Paper" }));
    expect(await screen.findByRole("alert")).toHaveTextContent(/Only PDF files/i);
    expect(uploadSpy).not.toHaveBeenCalled();

    // 2. Oversized (> 20 MB)
    const oversized = { name: "huge.pdf", type: "application/pdf", size: PYQ_MAX_BYTES + 1 };
    fireEvent.change(screen.getByLabelText(/Question Paper PDF/i), { target: { files: [oversized] } });
    fireEvent.click(within(modal).getByRole("button", { name: "Upload Question Paper" }));
    expect(await screen.findByRole("alert")).toHaveTextContent(/20 MB/i);
    expect(uploadSpy).not.toHaveBeenCalled();
  });

  it("cleans up uploaded Storage file cleanly if DB insert fails (no misleading records)", async () => {
    vi.spyOn(sb, "getAllPyqPapers").mockResolvedValue([]);
    vi.spyOn(sb, "getAllPyqAnswerKeys").mockResolvedValue([]);
    vi.spyOn(sb, "uploadFile").mockImplementation(async (_b, path) => path);
    vi.spyOn(sb, "createPyqPaper").mockRejectedValue(new Error("DB constraint error"));
    const delFileSpy = vi.spyOn(sb, "deleteFile").mockResolvedValue(true);

    render(<PYQManager />);
    await screen.findByText(/No Biology PYQ papers uploaded yet/i);
    fireEvent.click(screen.getByRole("button", { name: "+ Upload Question Paper" }));
    fireEvent.change(screen.getByLabelText("Document Title *"), { target: { value: "Rollback Test Paper" } });
    const pdfFile = new File(["%PDF-1.4\nrollback"], "rollback.pdf", { type: "application/pdf" });
    fireEvent.change(screen.getByLabelText(/Question Paper PDF/i), { target: { files: [pdfFile] } });

    const modal = screen.getByText("Upload Biology PYQ Question Paper").closest("div").parentElement;
    fireEvent.click(within(modal).getByRole("button", { name: "Upload Question Paper" }));

    expect(await screen.findByRole("alert")).toHaveTextContent(/DB constraint error/i);
    expect(delFileSpy).toHaveBeenCalledWith("pyq-pdfs", expect.stringMatching(/rollback\.pdf$/));
    expect(screen.queryByText("Rollback Test Paper")).toBeNull();
  });

  it("uploads a new answer-key version independently and preserves historical versions", async () => {
    vi.spyOn(sb, "getAllPyqPapers").mockResolvedValue([VERIFIED_PAPER]);
    const getKeysSpy = vi.spyOn(sb, "getAllPyqAnswerKeys")
      .mockResolvedValueOnce([HISTORICAL_KEY])
      .mockResolvedValueOnce([
        { ...HISTORICAL_KEY, is_current: false },
        { ...CURRENT_KEY, version_type: "Revised", version_number: 1, label: "Revised Official Key v1", is_current: true },
      ]);

    const uploadSpy = vi.spyOn(sb, "uploadFile").mockImplementation(async (_b, path) => path);
    const patchSpy = vi.spyOn(sb, "_patch").mockResolvedValue([{ ...HISTORICAL_KEY, is_current: false }]);
    const getSpy = vi.spyOn(sb, "_get").mockResolvedValue([{ id: HISTORICAL_KEY.id }]);
    const postSpy = vi.spyOn(sb, "_post").mockResolvedValue([CURRENT_KEY]);

    render(<PYQManager />);
    await screen.findByText("KCET 2024 Official Biology Paper");
    expect(screen.getByText("Provisional Answer Key (Superseded)")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "+ Answer Key" }));
    fireEvent.change(screen.getByLabelText("Version Type"), { target: { value: "Revised" } });
    fireEvent.change(screen.getByLabelText("Version Label *"), { target: { value: "Revised Official Key v1" } });
    fireEvent.click(screen.getByLabelText("Mark as Current"));
    const keyPdf = new File(["%PDF-1.4\nkey"], "revised_key.pdf", { type: "application/pdf" });
    fireEvent.change(screen.getByLabelText(/Answer Key PDF/i), { target: { files: [keyPdf] } });

    const modal = screen.getByText("Upload Answer Key Version (PDF)").closest("div").parentElement;
    fireEvent.click(within(modal).getByRole("button", { name: "Upload Answer Key" }));

    await waitFor(() => expect(postSpy).toHaveBeenCalledTimes(1));
    expect(uploadSpy).toHaveBeenCalledWith(
      "pyq-pdfs",
      expect.stringMatching(/^answer-keys\/paper-1\/revised_v1\/.+_revised_key\.pdf$/),
      keyPdf,
      { upsert: false }
    );
    expect(getSpy).toHaveBeenCalledWith("pyq_answer_keys", expect.stringContaining("is_current=eq.true"));
    expect(patchSpy).toHaveBeenCalledWith("pyq_answer_keys", `id=eq.${HISTORICAL_KEY.id}`, { is_current: false });
    await waitFor(() => expect(getKeysSpy).toHaveBeenCalledTimes(2));
    // Historical key remains preserved alongside the new current key
    expect(screen.getByText("Provisional Answer Key (Superseded)")).toBeInTheDocument();
    expect(screen.getByText("Revised Official Key v1")).toBeInTheDocument();
  });
});

describe("Biology PYQ Library — Student visibility & security (PYQCenter)", () => {
  it("requests strictly Verified + Published papers and Verified + Published + is_current keys, and hides Pending/Disputed/Draft/historical rows", async () => {
    const getSpy = vi.spyOn(sb, "_get").mockImplementation(async (table) => {
      if (table === "pyq_papers") return [VERIFIED_PAPER, PAPER_NO_KEY, PENDING_PAPER, DISPUTED_PAPER, UNPUBLISHED_PAPER];
      if (table === "pyq_answer_keys") return [CURRENT_KEY, HISTORICAL_KEY];
      return [];
    });

    render(<PYQCenter />);
    await screen.findByText("KCET 2024 Official Biology Paper");

    expect(getSpy).toHaveBeenCalledWith("pyq_papers", expect.stringContaining("is_published=eq.true&verification_status=eq.Verified"));
    expect(getSpy).toHaveBeenCalledWith("pyq_answer_keys", expect.stringContaining("is_current=eq.true&is_published=eq.true&verification_status=eq.Verified"));

    expect(screen.getByText("NEET 2023 Botany Paper")).toBeInTheDocument();
    expect(screen.queryByText("Pending Paper")).toBeNull();
    expect(screen.queryByText("Disputed Paper")).toBeNull();
    expect(screen.queryByText("Draft Paper")).toBeNull();

    // Current eligible key shown; superseded historical key hidden; paper-2 shows Answer Key Pending
    expect(screen.getByText(/Current Answer Key: Final Official Answer Key/i)).toBeInTheDocument();
    expect(screen.queryByText(/Provisional Answer Key \(Superseded\)/i)).toBeNull();
    expect(screen.getAllByText(/Answer Key Pending/i).length).toBeGreaterThanOrEqual(1);

    // Zero admin controls in student PYQCenter
    expect(screen.queryByRole("button", { name: /\+ Upload/i })).toBeNull();
    expect(screen.queryByRole("button", { name: /Delete|Review/i })).toBeNull();

    // Exam/Year/Section filters work
    fireEvent.change(screen.getByLabelText("Biology Section"), { target: { value: "Botany" } });
    expect(screen.queryByText("KCET 2024 Official Biology Paper")).toBeNull();
    expect(screen.getByText("NEET 2023 Botany Paper")).toBeInTheDocument();
  });

  it("views private PDF in-page and downloads via authenticated blob URL with zero target=_blank links", async () => {
    vi.spyOn(sb, "getPublishedPyqPapers").mockResolvedValue([VERIFIED_PAPER]);
    vi.spyOn(sb, "getPublishedCurrentAnswerKeys").mockResolvedValue([CURRENT_KEY]);
    const fetchBlobSpy = vi.spyOn(sb, "fetchFileBlobUrl").mockResolvedValue("blob:private-pyq");

    const { container } = render(<PYQCenter />);
    await screen.findByText("KCET 2024 Official Biology Paper");

    fireEvent.click(screen.getByRole("button", { name: /Open question paper PDF: KCET 2024 Official Biology Paper/i }));
    expect(await screen.findByAltText("Page 1")).toBeInTheDocument();
    expect(fetchBlobSpy).toHaveBeenCalledWith("pyq-pdfs", VERIFIED_PAPER.storage_path);
    expect(container.querySelectorAll('[target="_blank"]')).toHaveLength(0);

    fireEvent.click(screen.getByRole("button", { name: /Download Paper/i }));
    expect(fetchBlobSpy).toHaveBeenCalledWith("pyq-pdfs", VERIFIED_PAPER.storage_path);
  });

  it("handles expired/denied private PDF access safely and shows Retry without exposing public URLs", async () => {
    vi.spyOn(sb, "getPublishedPyqPapers").mockResolvedValue([VERIFIED_PAPER]);
    vi.spyOn(sb, "getPublishedCurrentAnswerKeys").mockResolvedValue([]);
    vi.spyOn(sb, "fetchFileBlobUrl").mockRejectedValue(new Error("Could not load file (HTTP 403)"));

    render(<PYQCenter />);
    await screen.findByText("KCET 2024 Official Biology Paper");

    fireEvent.click(screen.getByRole("button", { name: /Open question paper PDF/i }));
    const alert = await screen.findByRole("alert");
    expect(alert).toHaveTextContent(/HTTP 403/i);
    expect(within(alert).getByRole("button", { name: "Retry" })).toBeInTheDocument();
    expect(renderPagesSpy).not.toHaveBeenCalled();
  });

  it("denies private PDF access when logged out (anonymous session)", async () => {
    sb._session = null;
    await expect(sb.fetchFileBlobUrl("pyq-pdfs", VERIFIED_PAPER.storage_path)).rejects.toThrow(/signed in/i);
    await expect(sb.uploadFile("pyq-pdfs", "papers/x.pdf", new File(["x"], "x.pdf", { type: "application/pdf" }), { upsert: false })).rejects.toThrow(/signed in/i);
  });
});

describe("Biology PYQ Library — Regression & Dual UI preservation", () => {
  it("preserves legacy Practice MCQs tab inside PYQCenter", async () => {
    vi.spyOn(sb, "getPublishedPyqPapers").mockResolvedValue([]);
    vi.spyOn(sb, "getPublishedCurrentAnswerKeys").mockResolvedValue([]);
    render(<PYQCenter />);

    fireEvent.click(screen.getByRole("button", { name: /Practice MCQs/i }));
    expect(await screen.findByText(/Showing KCET PYQs/i)).toBeInTheDocument();
    expect(screen.getByText(/PU Board Questions/i)).toBeInTheDocument();
    const showBtns = screen.getAllByRole("button", { name: "Show Solution" });
    expect(showBtns.length).toBeGreaterThan(0);
    fireEvent.click(showBtns[0]);
    expect(screen.getByRole("button", { name: "Hide Solution" })).toBeInTheDocument();
  });

  it("renders PYQCenter cleanly inside both UI-1 (BioVisionShell) and UI-2 (CurrentShell) without changing routes", async () => {
    vi.spyOn(sb, "getPublishedPyqPapers").mockResolvedValue([VERIFIED_PAPER]);
    vi.spyOn(sb, "getPublishedCurrentAnswerKeys").mockResolvedValue([]);
    const shellCommon = {
      user: { full_name: "Student", xp: 100 }, page: "pyq", chapter: null, syllabusLevel: "1st PU",
      isMobile: true, setUiMode: noop, setChapter: noop, setSyllabusLevel: noop, handleNav: noop,
    };

    const { unmount } = render(<BioVisionShell {...shellCommon} uiMode="biovision" />);
    expect(await screen.findByText("KCET 2024 Official Biology Paper")).toBeInTheDocument();
    unmount();

    render(
      <CurrentShell
        {...shellCommon}
        uiMode="current"
        sidebarOpen={false}
        setSidebarOpen={noop}
        pageTitles={{ pyq: "PYQ Center" }}
        sidebarActive="pyq"
        setMode={noop}
      />
    );
    expect(await screen.findByText("KCET 2024 Official Biology Paper")).toBeInTheDocument();
  });
});

describe("Biology PYQ Library — Post-audit storage rollback, promotion, blob lifecycle & validation", () => {
  it("does NOT invoke rollback DELETE when Storage upload itself fails", async () => {
    vi.spyOn(sb, "getAllPyqPapers").mockResolvedValue([]);
    vi.spyOn(sb, "getAllPyqAnswerKeys").mockResolvedValue([]);
    vi.spyOn(sb, "uploadFile").mockRejectedValue(new Error("HTTP 413 Payload Too Large"));
    const delFileSpy = vi.spyOn(sb, "deleteFile").mockResolvedValue(true);

    render(<PYQManager />);
    await screen.findByText(/No Biology PYQ papers uploaded yet/i);
    fireEvent.click(screen.getByRole("button", { name: "+ Upload Question Paper" }));
    fireEvent.change(screen.getByLabelText("Document Title *"), { target: { value: "Upload Fail Test" } });
    const pdfFile = new File(["%PDF-1.4\ncontent"], "fail_upload.pdf", { type: "application/pdf" });
    fireEvent.change(screen.getByLabelText(/Question Paper PDF/i), { target: { files: [pdfFile] } });

    const modal = screen.getByText("Upload Biology PYQ Question Paper").closest("div").parentElement;
    fireEvent.click(within(modal).getByRole("button", { name: "Upload Question Paper" }));

    expect(await screen.findByRole("alert")).toHaveTextContent(/HTTP 413 Payload Too Large/i);
    expect(delFileSpy).not.toHaveBeenCalled();
  });

  it("displays an explicit orphan-object warning when DB insert fails AND Storage cleanup also fails", async () => {
    vi.spyOn(sb, "getAllPyqPapers").mockResolvedValue([]);
    vi.spyOn(sb, "getAllPyqAnswerKeys").mockResolvedValue([]);
    vi.spyOn(sb, "uploadFile").mockImplementation(async (_b, path) => path);
    vi.spyOn(sb, "createPyqPaper").mockRejectedValue(new Error("DB insert error"));
    vi.spyOn(sb, "deleteFile").mockRejectedValue(new Error("HTTP 500 Storage down"));

    render(<PYQManager />);
    await screen.findByText(/No Biology PYQ papers uploaded yet/i);
    fireEvent.click(screen.getByRole("button", { name: "+ Upload Question Paper" }));
    fireEvent.change(screen.getByLabelText("Document Title *"), { target: { value: "Orphan Warning Test" } });
    const pdfFile = new File(["%PDF-1.4\ncontent"], "orphan_warn.pdf", { type: "application/pdf" });
    fireEvent.change(screen.getByLabelText(/Question Paper PDF/i), { target: { files: [pdfFile] } });

    const modal = screen.getByText("Upload Biology PYQ Question Paper").closest("div").parentElement;
    fireEvent.click(within(modal).getByRole("button", { name: "Upload Question Paper" }));

    const alert = await screen.findByRole("alert");
    expect(alert).toHaveTextContent(/DB insert error/i);
    expect(alert).toHaveTextContent(/pyq-pdfs/i);
    expect(alert).toHaveTextContent(/orphan_warn\.pdf/i);
    expect(alert).toHaveTextContent(/HTTP 500 Storage down/i);
  });

  it("reports partial failure explicitly when DB deletion succeeds but Storage deletion fails", async () => {
    vi.spyOn(sb, "getAllPyqPapers").mockResolvedValue([PAPER_NO_KEY]);
    vi.spyOn(sb, "getAllPyqAnswerKeys").mockResolvedValue([]);
    vi.spyOn(sb, "_deleteStrict").mockResolvedValue([PAPER_NO_KEY]);
    vi.spyOn(sb, "deleteFile").mockRejectedValue(new Error("Storage permission denied"));

    render(<PYQManager />);
    await screen.findByText("NEET 2023 Botany Paper");
    fireEvent.click(screen.getByRole("button", { name: "🗑" }));
    fireEvent.click(await screen.findByRole("button", { name: "Confirm" }));

    expect(await screen.findByText(/Storage cleanup failed/i)).toBeInTheDocument();
    expect(screen.getByText(new RegExp(PAPER_NO_KEY.storage_path.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")))).toBeInTheDocument();
  });

  it("handles answer-key promotion: demotes old key, attempts restore on failure, and surfaces explicit error if restore also fails", async () => {
    const oldCurrent = { ...CURRENT_KEY, id: "key-old-cur", is_current: true };
    const candidate = { ...HISTORICAL_KEY, id: "key-cand", is_current: false };

    // 1. Failed promotion + successful restoration
    vi.spyOn(sb, "_get").mockResolvedValue([{ id: oldCurrent.id }]);
    const patchSpy = vi.spyOn(sb, "_patch")
      .mockResolvedValueOnce([{ ...oldCurrent, is_current: false }])
      .mockRejectedValueOnce(new Error("Promote blocked"))
      .mockResolvedValueOnce([{ ...oldCurrent, is_current: true }]);

    await expect(sb.updatePyqAnswerKey(candidate, { is_current: true })).rejects.toThrow("Promote blocked");
    expect(patchSpy).toHaveBeenNthCalledWith(1, "pyq_answer_keys", `id=eq.${oldCurrent.id}`, { is_current: false });
    expect(patchSpy).toHaveBeenNthCalledWith(3, "pyq_answer_keys", `id=eq.${oldCurrent.id}`, { is_current: true });

    // 2. Failed promotion + failed restoration surfaces explicit combined error
    patchSpy.mockReset();
    patchSpy
      .mockResolvedValueOnce([{ ...oldCurrent, is_current: false }])
      .mockRejectedValueOnce(new Error("Promote failed 409"))
      .mockRejectedValueOnce(new Error("Restore failed 500"));

    await expect(sb.updatePyqAnswerKey(candidate, { is_current: true })).rejects.toThrow(/restoring the previous current key.*failed/i);
  });

  it("revokes and clears failed Blob URL on PDF render failure so Retry fetches a fresh URL", async () => {
    vi.spyOn(sb, "getPublishedPyqPapers").mockResolvedValue([VERIFIED_PAPER]);
    vi.spyOn(sb, "getPublishedCurrentAnswerKeys").mockResolvedValue([]);
    let blobSeq = 0;
    const fetchBlobSpy = vi.spyOn(sb, "fetchFileBlobUrl").mockImplementation(async () => `blob:pyq-${++blobSeq}`);
    renderPagesSpy
      .mockRejectedValueOnce(new Error("Corrupt stream"))
      .mockResolvedValueOnce(["data:image/png;base64,FRESH_PAGE1"]);

    render(<PYQCenter />);
    await screen.findByText("KCET 2024 Official Biology Paper");

    fireEvent.click(screen.getByRole("button", { name: /Open question paper PDF/i }));
    const alert = await screen.findByRole("alert");
    expect(alert).toHaveTextContent(/Click Retry to fetch a fresh copy/i);
    expect(URL.revokeObjectURL).toHaveBeenCalledWith("blob:pyq-1");

    fireEvent.click(within(alert).getByRole("button", { name: "Retry" }));
    expect(await screen.findByAltText("Page 1")).toBeInTheDocument();
    expect(fetchBlobSpy).toHaveBeenCalledTimes(2);
  });

  it("revokes deleted document Blob URL on admin delete, but keeps shared active Blob URLs intact", async () => {
    vi.spyOn(sb, "getAllPyqPapers").mockResolvedValue([VERIFIED_PAPER, PAPER_NO_KEY]);
    vi.spyOn(sb, "getAllPyqAnswerKeys").mockResolvedValue([]);
    // Both papers resolve to distinct vs shared blob URLs
    const fetchBlobSpy = vi.spyOn(sb, "fetchFileBlobUrl").mockResolvedValue("blob:shared-doc-url");
    vi.spyOn(sb, "_deleteStrict").mockResolvedValue([PAPER_NO_KEY]);
    vi.spyOn(sb, "deleteFile").mockResolvedValue(true);

    render(<PYQManager />);
    await screen.findByText("KCET 2024 Official Biology Paper");

    const viewBtns = screen.getAllByRole("button", { name: /View PDF/i });
    fireEvent.click(viewBtns[0]);
    await waitFor(() => expect(fetchBlobSpy).toHaveBeenCalledTimes(1));
    fireEvent.click(viewBtns[1]);
    await waitFor(() => expect(fetchBlobSpy).toHaveBeenCalledTimes(2));

    // Delete second paper while first still holds "blob:shared-doc-url" -> must NOT revoke yet
    const delBtns = screen.getAllByRole("button", { name: "🗑" });
    fireEvent.click(delBtns[1]);
    fireEvent.click(await screen.findByRole("button", { name: "Confirm" }));
    await screen.findByText(/Question paper deleted/i);
    expect(URL.revokeObjectURL).not.toHaveBeenCalledWith("blob:shared-doc-url");

    // Now delete first paper too -> no remaining references, MUST revoke
    vi.spyOn(sb, "_deleteStrict").mockResolvedValue([VERIFIED_PAPER]);
    fireEvent.click(screen.getAllByRole("button", { name: "🗑" })[0]);
    fireEvent.click(await screen.findByRole("button", { name: "Confirm" }));
    await waitFor(() => expect(URL.revokeObjectURL).toHaveBeenCalledWith("blob:shared-doc-url"));
  });

  it("encodes Storage path segments with spaces, #, ?, % while preserving / separators", async () => {
    const fetchMock = vi.fn(async () => new Response("%PDF-1.4\nok", { status: 200 }));
    global.fetch = fetchMock;
    const trickyPath = "nested folder/2024/bio paper #1?v=2%draft.pdf";

    await sb.fetchFileBlobUrl("pyq-pdfs", trickyPath);
    expect(fetchMock).toHaveBeenCalledWith(
      expect.stringContaining("/storage/v1/object/pyq-pdfs/nested%20folder/2024/bio%20paper%20%231%3Fv%3D2%25draft.pdf"),
      expect.any(Object)
    );
  });

  it("rejects decimal years, decimal version numbers, invalid PDF magic bytes, and sets calculated default key label", async () => {
    vi.spyOn(sb, "getAllPyqPapers").mockResolvedValue([VERIFIED_PAPER]);
    vi.spyOn(sb, "getAllPyqAnswerKeys").mockResolvedValue([HISTORICAL_KEY]);
    const uploadSpy = vi.spyOn(sb, "uploadFile");

    render(<PYQManager />);
    await screen.findByText("KCET 2024 Official Biology Paper");

    // 1. Paper modal: decimal year & invalid %PDF- magic bytes rejected
    fireEvent.click(screen.getByRole("button", { name: "+ Upload Question Paper" }));
    fireEvent.change(screen.getByLabelText("Document Title *"), { target: { value: "Validation Test Paper" } });
    fireEvent.change(screen.getByLabelText("Year"), { target: { value: "2024.5" } });
    const fakePdf = new File(["NOT A PDF"], "spoofed.pdf", { type: "application/pdf" });
    fireEvent.change(screen.getByLabelText(/Question Paper PDF/i), { target: { files: [fakePdf] } });

    const paperModal = screen.getByText("Upload Biology PYQ Question Paper").closest("div").parentElement;
    fireEvent.click(within(paperModal).getByRole("button", { name: "Upload Question Paper" }));
    expect(await screen.findByRole("alert")).toHaveTextContent(/integer between 1990 and 2100/i);

    fireEvent.change(screen.getByLabelText("Year"), { target: { value: "2024" } });
    fireEvent.click(within(paperModal).getByRole("button", { name: "Upload Question Paper" }));
    expect(await screen.findByRole("alert")).toHaveTextContent(/missing %PDF- header/i);
    expect(uploadSpy).not.toHaveBeenCalled();
    fireEvent.click(within(paperModal).getByRole("button", { name: "Cancel" }));

    // 2. Answer Key modal: default label reflects computed next version (v2 when v1 exists) & rejects decimal version #
    fireEvent.click(screen.getByRole("button", { name: "+ Answer Key" }));
    expect(screen.getByLabelText("Version #").value).toBe("2");
    expect(screen.getByLabelText("Version Label *").value).toBe("Provisional Key v2");

    fireEvent.change(screen.getByLabelText("Version #"), { target: { value: "2.5" } });
    const validPdf = new File(["%PDF-1.4\nvalid"], "key_v2.pdf", { type: "application/pdf" });
    fireEvent.change(screen.getByLabelText(/Answer Key PDF/i), { target: { files: [validPdf] } });
    const keyModal = screen.getByText("Upload Answer Key Version (PDF)").closest("div").parentElement;
    fireEvent.click(within(keyModal).getByRole("button", { name: "Upload Answer Key" }));
    expect(await screen.findByRole("alert")).toHaveTextContent(/positive integer/i);
    expect(uploadSpy).not.toHaveBeenCalled();
  });

  it("preserves existing verified_by and verified_at when editing paper metadata without changing verification status", async () => {
    const verifiedPaperWithAudit = {
      ...VERIFIED_PAPER,
      verified_by: "orig-admin-uuid",
      verified_at: "2026-10-15T08:30:00Z",
    };
    vi.spyOn(sb, "getAllPyqPapers").mockResolvedValue([verifiedPaperWithAudit]);
    vi.spyOn(sb, "getAllPyqAnswerKeys").mockResolvedValue([]);
    const updateSpy = vi.spyOn(sb, "updatePyqPaper").mockImplementation(async (_id, data) => ({
      ...verifiedPaperWithAudit,
      ...data,
    }));

    render(<PYQManager />);
    await screen.findByText("KCET 2024 Official Biology Paper");
    fireEvent.click(screen.getByRole("button", { name: /Review/i }));

    const editModal = screen.getByText("Review & Edit Question Paper").closest("div").parentElement;
    const titleInput = within(editModal).getByDisplayValue("KCET 2024 Official Biology Paper");
    fireEvent.change(titleInput, { target: { value: "KCET 2024 Official Biology Paper (Updated Title)" } });
    fireEvent.click(within(editModal).getByRole("button", { name: "Save Changes" }));

    await waitFor(() => expect(updateSpy).toHaveBeenCalledTimes(1));
    expect(updateSpy.mock.calls[0][1]).toMatchObject({
      title: "KCET 2024 Official Biology Paper (Updated Title)",
      verification_status: "Verified",
      verified_by: "orig-admin-uuid",
      verified_at: "2026-10-15T08:30:00Z",
    });
  });
});
