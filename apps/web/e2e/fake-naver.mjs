import { createServer } from "node:http";

const ANSWERS = {
  "28세 여성으로 동의": { code: "F_20-29" },
  "성별과 연령대 없이 동의": { code: "_" },
  취소: { error: "access_denied" },
  "다른 state로 돌아가기": { code: "F_20-29", state: "other" },
  "토큰 실패": { code: "no-token" },
  "회원 정보 실패": { code: "no-profile" },
};

/** 네이버 대신 답한다. 네이버처럼 실패해도 200으로 답하고, 토큰 자리에 받은 code를 그대로 돌려준다. */
createServer(async (request, response) => {
  const url = new URL(request.url, "http://localhost:3199");
  if (url.pathname === "/oauth2.0/authorize") {
    const links = Object.entries(ANSWERS).map(([name, answer]) => {
      const back = new URL(url.searchParams.get("redirect_uri"));
      back.search = new URLSearchParams({ state: url.searchParams.get("state"), ...answer });
      return `<p><a href="${back.href.replaceAll("&", "&amp;")}">${name}</a></p>`;
    });
    response.setHeader("content-type", "text/html; charset=utf-8");
    return response.end(`<title>가짜 네이버</title>${links.join("")}`);
  }
  response.setHeader("content-type", "application/json");
  if (url.pathname === "/oauth2.0/token") {
    const form = new URLSearchParams(await new Response(request).text());
    const ok = form.get("client_secret") === "test-secret" && form.get("state") && form.get("code") !== "no-token";
    return response.end(JSON.stringify(ok ? { access_token: form.get("code") } : { error: "invalid_request" }));
  }
  const token = request.headers.authorization?.replace("Bearer ", "") ?? "";
  if (token === "no-profile") return response.end(JSON.stringify({ resultcode: "024" }));
  const [gender, age] = token.split("_");
  response.end(JSON.stringify({ resultcode: "00", response: { id: "test", name: "홍길동", ...(gender && { gender }), ...(age && { age }) } }));
}).listen(3199);
