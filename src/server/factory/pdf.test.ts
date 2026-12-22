import { describe, expect, it } from "vitest";
import { extractReport, withPageMarkers } from "./pdf";

describe("withPageMarkers", () => {
  it("puts [page N] before each page and skips empty pages", () => {
    expect(withPageMarkers(["Revenue 100", "  ", "EBITDA 20"], 1000)).toEqual({
      text: "[page 1]\nRevenue 100\n\n[page 3]\nEBITDA 20",
      pages: 3,
      truncated: false,
    });
  });
  it("tidies whitespace inside a page", () => {
    expect(withPageMarkers(["a   b\n\n\n\nc"], 1000).text).toBe("[page 1]\na b\n\nc");
  });
  it("stops at whole pages when the text would pass the limit", () => {
    const r = withPageMarkers(["x".repeat(40), "y".repeat(40)], 60);
    expect(r.text).toBe(`[page 1]\n${"x".repeat(40)}`);
    expect(r.truncated).toBe(true);
  });
});

const admin = { id: "u1", isAdmin: true };
const pdf = (bytes = 10, type = "application/pdf") => new File([new Uint8Array(bytes)], "r.pdf", { type });
const fakeExtract = async () => ["[page 9] looks like a marker", "Revenue ₹1,04,444 crore"];

describe("extractReport", () => {
  it("is hidden from non-admins", async () => {
    expect((await extractReport(pdf(), null, fakeExtract)).status).toBe(404);
    expect((await extractReport(pdf(), { id: "u2", isAdmin: false }, fakeExtract)).status).toBe(404);
  });
  it("needs a PDF file", async () => {
    expect((await extractReport(null, admin, fakeExtract)).status).toBe(400);
    expect((await extractReport(pdf(10, "image/png"), admin, fakeExtract)).status).toBe(415);
  });
  it("refuses files over 15 MB", async () => {
    expect((await extractReport(pdf(15 * 1024 * 1024 + 1), admin, fakeExtract)).status).toBe(413);
  });
  it("returns page-marked text", async () => {
    const res = await extractReport(pdf(), admin, fakeExtract);
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body.text).toBe("[page 1]\n[page 9] looks like a marker\n\n[page 2]\nRevenue ₹1,04,444 crore");
    expect(body.pages).toBe(2);
  });
  it("says so when the PDF has no text layer (a scan)", async () => {
    const res = await extractReport(pdf(), admin, async () => ["", " "]);
    expect(res.status).toBe(422);
  });
  it("reports a broken PDF instead of crashing", async () => {
    const res = await extractReport(pdf(), admin, async () => {
      throw new Error("bad xref");
    });
    expect(res.status).toBe(422);
  });
});
