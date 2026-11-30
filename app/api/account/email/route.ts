import { errorResponse, jsonResponse, requireMutationAuth } from "@/lib/api";
import { changeEmail } from "@/lib/account";
import { rateLimit } from "@/lib/rate-limit";
import { parseJson } from "@/lib/validation";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const auth = await requireMutationAuth(request);
  if (!auth.ok) return auth.response;

  const limited = rateLimit(request, "account-email", 10, 60 * 60_000);
  if (!limited.allowed) {
    return errorResponse("操作过于频繁，请稍后再试。", 429, {
      "Retry-After": String(limited.retryAfterSeconds)
    });
  }

  const body = parseJson<{ currentPassword?: string; newEmail?: string }>(
    await request.text()
  );
  if (!body) return errorResponse("信息格式不正确。");

  const result = changeEmail(
    auth.session.user.id,
    body.currentPassword ?? "",
    body.newEmail ?? ""
  );
  if (!result.ok) return errorResponse(result.error);
  return jsonResponse({ ok: true });
}
