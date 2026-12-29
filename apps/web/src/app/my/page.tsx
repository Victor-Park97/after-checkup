import type { Metadata } from "next";
import { MyPage } from "@/features/my/my-page";
import { KEY } from "@/features/my/record";

export const metadata: Metadata = { title: "내 결과 | 바디로그", robots: { index: false } };

/** 저장된 결과가 있는 사람에게 빈 양식이 잠깐 보이지 않게, 양식보다 먼저 실행한다. */
const MARK_SAVED = `try{if(localStorage.getItem("${KEY}")!==null)document.documentElement.dataset.saved=""}catch{}`;

export default function Page() {
  return (
    <>
      <script dangerouslySetInnerHTML={{ __html: MARK_SAVED }} />
      <MyPage />
    </>
  );
}
