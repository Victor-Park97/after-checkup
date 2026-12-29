import { isExample } from "@/server/examples";
import { safeNext, withNext } from "@/server/next-path";
import { goTo, isSameOrigin, startSession, withSecret } from "@/server/session";

export const POST = withSecret(async (request) => {
  const form = await request.formData();
  const next = safeNext(form.get("next"));
  const person = form.get("person");
  if (!isExample(person) || !isSameOrigin(request)) return goTo(request, withNext("/demo", next, "failed"));
  return startSession(request, "demo", person, next);
});
