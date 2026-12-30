import { describe, expect, test } from "vitest";
import { readReport, type Piece } from "./report";
import { OFFICIAL_FORM } from "./report.fixture";

const piece = (x: number, y: number, text: string): Piece => ({ x, y, text, height: 9, width: text.length * 6 });
/** 한 줄을 `칸 | 칸`으로 적는다. 칸마다 100씩 떨어뜨린다. */
const table = (...rows: string[]) => rows.flatMap((row, y) => row.split("|").flatMap((cell, x) => (cell.trim() ? [piece(x * 100, 20 + y * 16, cell.trim())] : [])));
const read = (...rows: string[]) => readReport([table(...rows)]).values;

const form = (values: [x: number, y: number, text: string][]) =>
  readReport([[...OFFICIAL_FORM.map(([x, y, width, height, text]) => ({ x, y, width, height, text })), ...values.map(([x, y, text]) => piece(x, y, text))]]).values;

describe("고시의 결과통보서 서식", () => {
  test("S12-25 빈 서식에서는 참고치를 값으로 읽지 않는다", () => expect(form([])).toEqual({}));

  test("S12-25 S12-27 채운 값만 읽는다", () => {
    const at = (name: string) => OFFICIAL_FORM.find(([, , , , text]) => text.includes(name) && !text.includes("□"))![1];
    const rows = { 체질량지수: "22.8", 허리둘레: "84.5", 혈색소: "14.8", 공복혈당: "103", 총콜레스테롤: "212", "고밀도 콜레스테롤": "55", 중성지방: "148", "저밀도 콜레스테롤": "127" };
    const more = { 크레아티닌: "0.9", 신사구체여과율: "96", "(AST)": "27", "(ALT)": "31", GTP: "42" };
    const values = Object.entries({ ...rows, ...more }).map(([name, text]): [number, number, string] => [285, at(name), text]);
    const pressure = at("mmHg");
    expect(form([...values, [175, pressure, "128"], [205, pressure, "82"]])).toEqual({
      ...{ bmi: 22.8, waist: 84.5, systolic: 128, diastolic: 82, hemoglobin: 14.8, glucose: 103, totalCholesterol: 212, hdl: 55 },
      ...{ triglyceride: 148, ldl: 127, creatinine: 0.9, egfr: 96, ast: 27, alt: 31, ggt: 42 },
    });
  });

  test("S12-27 검사하지 않은 칸은 옆 줄의 값으로 채우지 않는다", () => {
    const y = OFFICIAL_FORM.find(([, , , , text]) => text.includes("(ALT)"))![1];
    expect(form([[285, y, "31"]])).toEqual({ alt: 31 });
  });
});

describe("병원마다 다른 모양", () => {
  test("S12-27 값이 두 줄 사이에 있으면 가까운 이름의 것으로 본다", () => {
    expect(readReport([[piece(0, 20, "AST"), piece(0, 31, "ALT"), piece(100, 27, "31")]]).values).toEqual({ alt: 31 });
    expect(readReport([[piece(0, 20, "AST"), piece(0, 32, "ALT"), piece(100, 26, "31")]]).values).toEqual({});
  });
  test("S12-25 한 줄에 검사가 둘이고 이름이 다르다", () => {
    expect(read("혈 색 소 | 13.2 g/dL | 식전혈당 | 98 mg/dL", "트리글리세라이드 | 1,204 | LDL-콜레스테롤 | 131", "AST(SGOT) | 27 U/L | ALT(SGPT) | 31 U/L", "감마지티피(γ-GTP) | 42")).toEqual({
      ...{ hemoglobin: 13.2, glucose: 98, triglyceride: 1204, ldl: 131, ast: 27, alt: 31, ggt: 42 },
    });
  });
  test("S12-27 이전 결과와 참고치 열은 빼고 읽는다", () => {
    expect(read("검사항목 | 결과 | 이전결과 | 참고치", "공복혈당 | 98 | 91 | 100", "HDL 콜레스테롤 | | 61 | 60")).toEqual({ glucose: 98 });
    expect(read("검사항목 | 참고치 | 이전결과 | 현재결과", "공복혈당 | 70~99 | 91 | 98")).toEqual({ glucose: 98 });
    expect(read("항목 | 2022년 | 2024년 | 2026년", "공복혈당 | 88 | 91 | 98", "중성지방 | 140 | 150 |")).toEqual({ glucose: 98 });
  });
  test("S12-27 머리글이 없어 어느 값인지 모르면 비운다", () => expect(read("공복혈당 | 98 | 91", "중성지방 | 148")).toEqual({ triglyceride: 148 }));
  test("S12-27 쪽마다 값이 다르면 비우고 같으면 읽는다", () => {
    expect(readReport([table("공복혈당 | 98", "중성지방 | 148"), table("공복혈당 | 98", "중성지방 | 150")]).values).toEqual({ glucose: 98 });
  });
  test("S12-27 이름이 비슷한 다른 검사를 읽지 않는다", () => {
    expect(read("당화혈색소(HbA1c) | 5.6", "Hb A1c | 5.6", "평균혈색소량 | 21", "식후 혈당 | 140", "non-HDL 콜레스테롤 | 150", "크레아티닌 청소율 | 21", "AST/ALT | 27/31", "총콜레스테롤/HDL 비 | 3.9")).toEqual({});
  });
  test.each(["100 미만", "< 100", "70 - 99", "70~99", "(100이하)", "9800", "98.5", "해당없음", "2026-03-02"])("S12-27 공복혈당 %s은 값이 아니다", (text) => expect(read(`공복혈당 | ${text}`)).toEqual({}));
  test("S12-27 겹쳐 찍은 글자를 두 번 읽지 않는다", () => {
    expect(readReport([[piece(0, 20, "공복혈당"), piece(100, 20, "98"), piece(100.4, 20, "98")]]).values).toEqual({ glucose: 98 });
  });
  test("S12-25 한 글자씩 나뉘어도 읽는다", () => {
    expect(readReport([[..."공복혈당"].map((letter, i) => piece(i * 6, 20, letter)).concat(piece(100, 20, "1"), piece(106, 20, "0"), piece(112, 20, "3"))]).values).toEqual({ glucose: 103 });
  });
});

describe("혈압", () => {
  test.each([
    ["혈압(최고/최저) | 128 / 82 mmHg"],
    ["혈압 | 128/82"],
    ["수축기 혈압 | 128 | 이완기 혈압 | 82"],
  ])("S12-25 %s", (row) => expect(read(row)).toEqual({ systolic: 128, diastolic: 82 }));
  test.each([["혈압 | 82/128"], ["수축기 혈압 | 128"], ["혈압 | 128/82 | 130/80"], ["고혈압 전단계 (수축기 120-139 또는 이완기 80-89)"]])("S12-27 %s은 비운다", (row) => expect(read(row)).toEqual({}));
});

describe("성별과 검진 연도", () => {
  const about = (text: string) => {
    const { sex, year } = readReport([table(text)]);
    return { sex, year };
  };
  test.each([
    ["검진일 | 2026.03.02", { year: 2026 }],
    ["건강검진일자 : 2024년 11월 3일", { year: 2024 }],
    ["검진일 | 2022-03-02 | 2026-04-01", { year: 2026 }],
    ["판정일 | 2026.03.02", {}],
    ["성 별 | 남", { sex: "male" }],
    ["성별/나이 : 여/45", { sex: "female" }],
    ["성별 | 남 / 여", {}],
    ["성별 | □ 남 | □ 여", {}],
  ])("S12-25 %s", (text, expected) => expect(about(text)).toEqual({ sex: undefined, year: undefined, ...expected }));
  test("S12-27 검진일이 서로 다르면 비운다", () => expect(readReport([table("검진일 | 2026.03.02"), table("검진일 | 2024.03.02")]).year).toBeUndefined());
});
