import type { NextRequest } from "next/server";
import { isExample } from "@/server/examples";
import { safeNext, withNext } from "@/server/next-path";
import { goTo, isSameOrigin, startSession } from "@/server/session";

export async function POST(request: NextRequest) {
  const form = await request.formData();
  const next = safeNext(form.get("next"));
  const person = form.get("person");
  if (!isExample(person) || !isSameOrigin(request)) return goTo(request, withNext("/demo", next, "failed"));
  return startSession(request, "demo", person, next);
}
