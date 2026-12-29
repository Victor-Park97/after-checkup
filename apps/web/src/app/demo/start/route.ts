import type { NextRequest } from "next/server";
import { PEOPLE } from "@/data/people";
import { safeNext, withNext } from "@/server/next-path";
import { goTo, isSameOrigin, startSession } from "@/server/session";

export async function POST(request: NextRequest) {
  const form = await request.formData();
  const next = safeNext(form.get("next"));
  const person = PEOPLE.find((p) => p.id === form.get("person"));
  if (!person || !isSameOrigin(request)) return goTo(request, withNext("/demo", next, "failed"));
  return startSession(request, "demo", person.id, next);
}
