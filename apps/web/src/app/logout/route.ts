import type { NextRequest } from "next/server";
import { goTo, isSameOrigin } from "@/server/session";
import { SESSION_COOKIE } from "@/server/token";

export async function POST(request: NextRequest) {
  if (!isSameOrigin(request)) return goTo(request, "/results");
  const response = goTo(request, "/");
  response.cookies.delete(SESSION_COOKIE);
  return response;
}
