"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { mutationFetch, readApiError } from "@/lib/client";

export function AccountSettings({ email }: { email: string }) {
  const router = useRouter();

  const [newEmail, setNewEmail] = useState("");
  const [emailPassword, setEmailPassword] = useState("");
  const [emailBusy, setEmailBusy] = useState(false);
  const [emailError, setEmailError] = useState<string | null>(null);
  const [emailMessage, setEmailMessage] = useState<string | null>(null);

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [passwordBusy, setPasswordBusy] = useState(false);
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [passwordMessage, setPasswordMessage] = useState<string | null>(null);

  async function submitEmail(event: React.FormEvent) {
    event.preventDefault();
    setEmailBusy(true);
    setEmailError(null);
    setEmailMessage(null);
    try {
      const response = await mutationFetch("/api/account/email", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ currentPassword: emailPassword, newEmail })
      });
      if (!response.ok) {
        setEmailError(await readApiError(response));
        return;
      }
      setEmailPassword("");
      setNewEmail("");
      setEmailMessage("登录邮箱已更新，下次登录请使用新邮箱。");
      router.refresh();
    } catch {
      setEmailError("网络没有连上，请稍后再试。");
    } finally {
      setEmailBusy(false);
    }
  }

  async function submitPassword(event: React.FormEvent) {
    event.preventDefault();
    setPasswordError(null);
    setPasswordMessage(null);
    if (newPassword !== confirmPassword) {
      setPasswordError("两次输入的新密码不一致。");
      return;
    }
    setPasswordBusy(true);
    try {
      const response = await mutationFetch("/api/account/password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ currentPassword, newPassword })
      });
      if (!response.ok) {
        setPasswordError(await readApiError(response));
        return;
      }
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setPasswordMessage("密码已更新，其他设备上的登录已失效。");
      router.refresh();
    } catch {
      setPasswordError("网络没有连上，请稍后再试。");
    } finally {
      setPasswordBusy(false);
    }
  }

  return (
    <div className="form-stack">
      <section className="proposal-card">
        <p className="eyebrow">Sign in</p>
        <h2 style={{ marginTop: 0, fontFamily: "var(--serif)" }}>登录邮箱</h2>
        <p className="field-hint">
          当前登录邮箱：<strong>{email}</strong>。修改后立即生效，下一次登录请使用新邮箱。
          请仔细核对拼写。
        </p>
        <form className="form-stack" onSubmit={(event) => void submitEmail(event)}>
          <div className="field">
            <label htmlFor="new-email">新邮箱</label>
            <input
              id="new-email"
              type="email"
              autoComplete="email"
              value={newEmail}
              onChange={(event) => setNewEmail(event.target.value)}
              required
            />
          </div>
          <div className="field">
            <label htmlFor="email-current-password">当前密码</label>
            <input
              id="email-current-password"
              type="password"
              autoComplete="current-password"
              value={emailPassword}
              onChange={(event) => setEmailPassword(event.target.value)}
              required
            />
          </div>
          {emailError ? <p className="form-error">{emailError}</p> : null}
          {emailMessage ? <p className="form-success">{emailMessage}</p> : null}
          <button className="button button-primary" type="submit" disabled={emailBusy}>
            {emailBusy ? "更新中…" : "更新登录邮箱"}
          </button>
        </form>
      </section>

      <section className="proposal-card">
        <p className="eyebrow">Security</p>
        <h2 style={{ marginTop: 0, fontFamily: "var(--serif)" }}>登录密码</h2>
        <p className="field-hint">
          修改后，其他设备上的登录会自动失效。当前设备会保持登录。
        </p>
        <form className="form-stack" onSubmit={(event) => void submitPassword(event)}>
          <div className="field">
            <label htmlFor="current-password">当前密码</label>
            <input
              id="current-password"
              type="password"
              autoComplete="current-password"
              value={currentPassword}
              onChange={(event) => setCurrentPassword(event.target.value)}
              required
            />
          </div>
          <div className="field">
            <label htmlFor="new-password">新密码</label>
            <input
              id="new-password"
              type="password"
              autoComplete="new-password"
              minLength={8}
              value={newPassword}
              onChange={(event) => setNewPassword(event.target.value)}
              required
            />
            <span className="field-hint">至少 8 个字符。</span>
          </div>
          <div className="field">
            <label htmlFor="confirm-password">再输入一次新密码</label>
            <input
              id="confirm-password"
              type="password"
              autoComplete="new-password"
              minLength={8}
              value={confirmPassword}
              onChange={(event) => setConfirmPassword(event.target.value)}
              required
            />
          </div>
          {passwordError ? <p className="form-error">{passwordError}</p> : null}
          {passwordMessage ? <p className="form-success">{passwordMessage}</p> : null}
          <button className="button button-primary" type="submit" disabled={passwordBusy}>
            {passwordBusy ? "更新中…" : "更新密码"}
          </button>
        </form>
      </section>
    </div>
  );
}
