import { describe, expect, it } from "vitest";
import { refreshQueue } from "./refresh-queue";

const c = (id: string, company: string) => ({ id, company });
const today = new Date("2027-02-20T12:00:00+05:30");

describe("refreshQueue", () => {
  it("keeps each company's newest case and flags it when newer results are out", () => {
    const q = refreshQueue(
      [c("trent-q1-fy27", "Trent"), c("trent-q2-fy27", "Trent"), c("asian-paints-q3-fy27", "Asian Paints")],
      today
    );
    expect(q).toEqual([
      expect.objectContaining({ company: "Trent", caseId: "trent-q2-fy27", due: true, next: "Q3 FY27", nseSymbol: "TRENT" }),
      expect.objectContaining({ company: "Asian Paints", caseId: "asian-paints-q3-fy27", due: false, nseSymbol: "ASIANPAINT" }),
    ]);
  });
  it("lists due companies first, then by name", () => {
    const q = refreshQueue([c("havells-q3-fy27", "Havells India"), c("eternal-q2-fy27", "Eternal"), c("trent-q2-fy27", "Trent")], today);
    expect(q.map((r) => r.company)).toEqual(["Eternal", "Trent", "Havells India"]);
  });
  it("ignores cases with no quarter (market sizing and the like)", () => {
    expect(refreshQueue([c("market-sizing-evs-pune", "Market sizing")], today)).toEqual([]);
  });
  it("links to NSE only when the symbol is known", () => {
    const [row] = refreshQueue([c("newco-q2-fy27", "NewCo")], today);
    expect(row.nseSymbol).toBeUndefined();
  });
});
