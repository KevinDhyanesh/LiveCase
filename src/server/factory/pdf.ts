import "server-only";
import { MAX_SOURCE_CHARS } from "./handlers";

export const MAX_PDF_BYTES = 15 * 1024 * 1024;
export const MAX_PDF_PAGES = 120;

const error = (status: number, message: string) => Response.json({ error: message }, { status });

/** Page texts -> "[page N]" blocks, empty pages skipped, cut at whole pages to stay under maxChars. */
export function withPageMarkers(pages: string[], maxChars: number): { text: string; pages: number; truncated: boolean } {
  const blocks: string[] = [];
  let length = 0;
  let truncated = false;
  pages.forEach((raw, i) => {
    if (truncated) return;
    const body = raw
      .replace(/[^\S\n]+/g, " ")
      .replace(/ *\n */g, "\n")
      .replace(/\n{3,}/g, "\n\n")
      .trim();
    if (!body) return;
    const block = `[page ${i + 1}]\n${body}`;
    const added = (blocks.length ? 2 : 0) + block.length;
    if (length + added > maxChars) {
      truncated = true;
      return;
    }
    blocks.push(block);
    length += added;
  });
  return { text: blocks.join("\n\n"), pages: pages.length, truncated };
}

export type PdfExtractor = (bytes: Uint8Array) => Promise<string[]>;

/** The real extractor: unpdf (PDF.js), first MAX_PDF_PAGES pages, one string per page. */
export const unpdfExtractor: PdfExtractor = async (bytes) => {
  const { extractText, getDocumentProxy } = await import("unpdf");
  const doc = await getDocumentProxy(bytes);
  const pages = Array.from({ length: Math.min(doc.numPages, MAX_PDF_PAGES) }, (_, i) => i + 1);
  const { text } = await extractText(doc, { pages, mergePages: false });
  return text;
};

/** POST a results PDF; get back page-marked text for the case factory. Admins only. */
export async function extractReport(
  file: File | null,
  user: { id: string; isAdmin: boolean } | null,
  extract: PdfExtractor = unpdfExtractor
): Promise<Response> {
  if (!user?.isAdmin) return error(404, "Not found.");
  if (!file || typeof file === "string") return error(400, "Choose a PDF file.");
  // Trust the browser type when it gives one; fall back to the name only when it doesn't.
  const isPdf = file.type ? file.type === "application/pdf" : file.name.toLowerCase().endsWith(".pdf");
  if (!isPdf) return error(415, "That isn't a PDF.");
  if (file.size > MAX_PDF_BYTES) return error(413, "Keep the PDF under 15 MB.");
  let pageTexts: string[];
  try {
    pageTexts = await extract(new Uint8Array(await file.arrayBuffer()));
  } catch {
    return error(422, "Couldn't read that PDF. Try downloading it again.");
  }
  const result = withPageMarkers(pageTexts, MAX_SOURCE_CHARS);
  if (!result.text) return error(422, "This PDF has no text layer (it's probably a scan), so there's nothing to read.");
  return Response.json(result);
}
