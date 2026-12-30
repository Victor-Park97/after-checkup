import type { Piece } from "./report";

export type PdfRead =
  | { status: "ok"; pages: Piece[][] }
  | { status: "locked"; wrong: boolean }
  /** PDF가 아니거나 손상됐다. */
  | { status: "broken" }
  /** 읽는 도구를 받지 못했다. */
  | { status: "failed" };

const MAX_PAGES = 60;

/** 파일을 기기 밖으로 보내지 않고 글자와 위치를 꺼낸다(P8-16). 용량이 커서 파일을 고른 뒤에 받는다. */
export async function readPdf(file: File, password?: string): Promise<PdfRead> {
  let worker: Worker | undefined;
  try {
    // 오래된 iPhone에서도 열리도록 legacy를 쓴다.
    const { PDFWorker, Util, getDocument } = await import("pdfjs-dist/legacy/build/pdf.mjs");
    const port = new Worker(new URL("pdfjs-dist/legacy/build/pdf.worker.min.mjs", import.meta.url), { type: "module" });
    worker = port;
    const stopped = new Promise<never>((_, reject) => port.addEventListener("error", reject));
    const read = async () => {
      const pdf = await getDocument({
        data: new Uint8Array(await file.arrayBuffer()),
        password,
        worker: PDFWorker.create({ port }),
        // 글꼴을 담지 않은 한글 PDF의 글자를 알아내는 표
        cMapUrl: "/pdfjs/cmaps/",
        cMapPacked: true,
        verbosity: 0,
      }).promise;
      const pages: Piece[][] = [];
      for (let number = 1; number <= Math.min(pdf.numPages, MAX_PAGES); number++) {
        const page = await pdf.getPage(number);
        const { transform } = page.getViewport({ scale: 1 });
        const { items } = await page.getTextContent();
        pages.push(
          items.flatMap((item) => {
            if (!("str" in item)) return [];
            const [, , c, d, x, y] = Util.transform(transform, item.transform);
            return { x, y, width: item.width, height: Math.hypot(c, d), text: item.str };
          }),
        );
      }
      return pages;
    };
    return { status: "ok", pages: await Promise.race([read(), stopped]) };
  } catch (error) {
    const { name, code } = error as { name?: string; code?: number };
    if (name === "PasswordException") return { status: "locked", wrong: code === 2 };
    return { status: name === "InvalidPDFException" ? "broken" : "failed" };
  } finally {
    worker?.terminate();
  }
}
