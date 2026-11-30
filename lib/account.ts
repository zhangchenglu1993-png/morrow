import { getDb } from "./db";
import { hashPassword, validatePassword, verifyPassword } from "./security";
import { isValidEmail } from "./validation";

export type AccountResult = { ok: true } | { ok: false; error: string };

type UserRow = {
  email: string;
  password_hash: string;
  password_salt: string;
};

function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

function loadUser(userId: string): UserRow | null {
  const row = getDb()
    .prepare(
      "SELECT email, password_hash, password_salt FROM users WHERE id = ?"
    )
    .get(userId) as UserRow | undefined;
  return row ?? null;
}

export function changeEmail(
  userId: string,
  currentPassword: string,
  newEmail: string
): AccountResult {
  const email = normalizeEmail(newEmail);
  if (!isValidEmail(email)) return { ok: false, error: "请输入有效的邮箱地址。" };

  const user = loadUser(userId);
  if (!user) return { ok: false, error: "账号不存在。" };
  if (!verifyPassword(currentPassword, user.password_hash, user.password_salt)) {
    return { ok: false, error: "当前密码不正确。" };
  }
  if (email === user.email) {
    return { ok: false, error: "新邮箱和当前登录邮箱相同。" };
  }

  const db = getDb();
  const existing = db
    .prepare("SELECT id FROM users WHERE email = ? AND id <> ?")
    .get(email, userId);
  if (existing) {
    return { ok: false, error: "这个邮箱已经被其他账号使用。" };
  }

  db.prepare("UPDATE users SET email = ?, email_verified = 1 WHERE id = ?").run(
    email,
    userId
  );
  return { ok: true };
}

export function changePassword(
  userId: string,
  currentPassword: string,
  newPassword: string
): AccountResult {
  const passwordError = validatePassword(newPassword);
  if (passwordError) return { ok: false, error: passwordError };

  const user = loadUser(userId);
  if (!user) return { ok: false, error: "账号不存在。" };
  if (!verifyPassword(currentPassword, user.password_hash, user.password_salt)) {
    return { ok: false, error: "当前密码不正确。" };
  }
  if (newPassword === currentPassword) {
    return { ok: false, error: "新密码不能和当前密码相同。" };
  }

  const { hash, salt } = hashPassword(newPassword);
  const db = getDb();
  db.prepare(
    "UPDATE users SET password_hash = ?, password_salt = ? WHERE id = ?"
  ).run(hash, salt, userId);
  // 改密后让其他设备上的会话失效，接口层会给当前设备重新建立会话。
  db.prepare("DELETE FROM sessions WHERE user_id = ?").run(userId);
  return { ok: true };
}
