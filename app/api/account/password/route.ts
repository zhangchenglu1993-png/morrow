import { errorResponse, jsonResponse, requireMutationAuth } from "@/lib/api";
import { changePassword } from "@/lib/account";
import { createSession } from "@/lib/auth";
import { rateLimit } from "@/lib/rate-limit";
import { parseJson } from "@/lib/validation";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const auth = await requireMutationAuth(request);
  if (!auth.ok) return auth.response;

  const limited = rateLimit(request, "account-password", 10, 60 * 60_000);
  if (!limited.allowed) {
    return errorResponse("操作过于频繁，请稍后再试。", 429, {
      "Retry-After": String(limited.retryAfterSeconds)
    });
  }

  const body = parseJson<{ currentPassword?: string; newPassword?: string }>(
    await request.text()
  );
  if (!body) return errorResponse("信息格式不正确。");

  const result = changePassword(
    auth.session.user.id,
    body.currentPassword ?? "",
    body.newPassword ?? ""
  );
  if (!result.ok) return errorResponse(result.error);

  // 旧会话已被清除，给当前设备重新签发一个会话。
  await createSession(auth.session.user.id);
  return jsonResponse({ ok: true });
}
