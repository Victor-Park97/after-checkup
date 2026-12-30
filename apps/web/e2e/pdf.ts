type Cell = [x: number, y: number, text: string];

/** 가짜 결과지. 글꼴을 담지 않은 한글 PDF라 글자를 알아내는 표(`public/pdfjs/cmaps`)까지 확인한다. */
export function makePdf(...pages: Cell[][]) {
  const utf16 = (text: string) => [...text].map((letter) => letter.charCodeAt(0).toString(16).padStart(4, "0")).join("");
  const objects = [
    "<</Type/Catalog/Pages 2 0 R>>",
    `<</Type/Pages/Count ${pages.length}/Kids[${pages.map((_, i) => `${5 + i * 2} 0 R`).join(" ")}]>>`,
    "<</Type/Font/Subtype/Type0/BaseFont/Batang/Encoding/UniKS-UTF16-H/DescendantFonts[4 0 R]>>",
    "<</Type/Font/Subtype/CIDFontType0/BaseFont/Batang/CIDSystemInfo<</Registry(Adobe)/Ordering(Korea1)/Supplement 2>>/DW 1000/W[1 95 500]/FontDescriptor<</Type/FontDescriptor/FontName/Batang/Flags 4/FontBBox[0 -200 1000 900]/ItalicAngle 0/Ascent 800/Descent -200/CapHeight 700/StemV 80>>>>",
    ...pages.flatMap((cells, i) => {
      const draw = cells.map(([x, y, text]) => `BT /F 9 Tf ${x} ${842 - y} Td <${utf16(text)}> Tj ET`).join("\n");
      return [`<</Type/Page/Parent 2 0 R/MediaBox[0 0 595 842]/Resources<</Font<</F 3 0 R>>>>/Contents ${6 + i * 2} 0 R>>`, `<</Length ${draw.length}>>stream\n${draw}\nendstream`];
    }),
  ];
  let body = "%PDF-1.5\n";
  const offsets = objects.map((object, i) => {
    const at = body.length;
    body += `${i + 1} 0 obj${object}endobj\n`;
    return at;
  });
  const table = offsets.map((at) => `${`${at}`.padStart(10, "0")} 00000 n \n`).join("");
  return Buffer.from(`${body}xref\n0 ${objects.length + 1}\n0000000000 65535 f \n${table}trailer<</Size ${objects.length + 1}/Root 1 0 R>>\nstartxref\n${body.length}\n%%EOF`, "latin1");
}

/** 칸을 100씩 떨어뜨린 표 */
export const sheet = (...rows: string[]): Cell[] => rows.flatMap((row, y) => row.split("|").flatMap((cell, x): Cell[] => (cell.trim() ? [[40 + x * 120, 60 + y * 18, cell.trim()]] : [])));
