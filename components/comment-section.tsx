"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import type { CommentView } from "@/lib/queries";
import { mutationFetch, readApiError } from "@/lib/client";
import { formatDateTime } from "@/lib/time";

type Props = {
  postId: string;
  comments: CommentView[];
  currentUserId: string | null;
  readOnly?: boolean;
};

export function CommentSection({ postId, comments, currentUserId, readOnly = false }: Props) {
  const router = useRouter();
  const [body, setBody] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [loginNotice, setLoginNotice] = useState(false);
  const pressTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const pressOrigin = useRef<{ x: number; y: number } | null>(null);

  useEffect(() => {
    if (!message) return;
    const timer = setTimeout(() => setMessage(null), 2800);
    return () => clearTimeout(timer);
  }, [message]);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    if (!currentUserId) {
      setLoginNotice(true);
      return;
    }
    setBusy(true);
    try {
      const response = await mutationFetch(`/api/posts/${postId}/comments`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ body })
      });
      if (!response.ok) {
        setMessage(await readApiError(response));
        return;
      }
      setBody("");
      router.refresh();
    } catch {
      setMessage("网络没有连上，请稍后再试。");
    } finally {
      setBusy(false);
    }
  }

  async function flag(commentId: string) {
    if (!currentUserId) {
      setLoginNotice(true);
      return;
    }
    try {
      const response = await mutationFetch(`/api/comments/${commentId}/flag`, {
        method: "POST"
      });
      if (!response.ok) {
        setMessage(await readApiError(response));
        return;
      }
      setMessage("这条评论已交给社区共同判断。");
      router.refresh();
    } catch {
      setMessage("网络没有连上，请稍后再试。");
    }
  }

  function startPress(commentId: string, event: React.PointerEvent) {
    if (readOnly) return;
    pressOrigin.current = { x: event.clientX, y: event.clientY };
    if (pressTimer.current) clearTimeout(pressTimer.current);
    pressTimer.current = setTimeout(() => void flag(commentId), 700);
  }

  function clearPress() {
    pressOrigin.current = null;
    if (pressTimer.current) {
      clearTimeout(pressTimer.current);
      pressTimer.current = null;
    }
  }

  function movePress(event: React.PointerEvent) {
    if (!pressOrigin.current) return;
    const distance = Math.hypot(
      event.clientX - pressOrigin.current.x,
      event.clientY - pressOrigin.current.y
    );
    if (distance > 8) clearPress();
  }

  return (
    <section className="comments-card" aria-labelledby="comments-title">
      <h2 id="comments-title">真实回应 · {comments.length}</h2>
      {comments.length > 0 ? (
        <div className="comment-list">
          {comments.map((comment) => (
            <article
              className="comment-item"
              key={comment.id}
              tabIndex={0}
              onPointerDown={(event) => startPress(comment.id, event)}
              onPointerUp={clearPress}
              onPointerMove={movePress}
              onPointerLeave={clearPress}
              onPointerCancel={clearPress}
              onContextMenu={(event) => {
                event.preventDefault();
                void flag(comment.id);
              }}
              onKeyDown={(event) => {
                if (event.shiftKey && event.key === "F10") {
                  event.preventDefault();
                  void flag(comment.id);
                }
              }}
              aria-label={`${comment.author.displayName} 的评论`}
            >
              <span className="comment-avatar" aria-hidden="true">
                {comment.author.avatarEmoji}
              </span>
              <div>
                <div className="comment-head">
                  <strong>{comment.author.displayName}</strong>
                  <span>
                    第 {comment.author.level} 级 · {comment.author.title}
                  </span>
                  <span>{formatDateTime(comment.createdAt)}</span>
                </div>
                <p className="comment-body">{comment.body}</p>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <p className="field-hint">还没有评论。留下第一句真诚的回应。</p>
      )}

      {!currentUserId && loginNotice ? (
        <div className="login-nudge">
          <span>登录后，你也可以留下真实回应。</span>
          <Link href="/login">去登录</Link>
        </div>
      ) : null}
      {readOnly ? (
        <p className="field-hint">这条内容已由社区反馈隐藏，互动已经冻结。</p>
      ) : currentUserId ? (
        <form className="comment-form" onSubmit={(event) => void submit(event)}>
          <textarea
            value={body}
            maxLength={500}
            placeholder="写下真实、温柔的回应…"
            aria-label="评论内容"
            onChange={(event) => setBody(event.target.value)}
          />
          <button className="button button-primary" type="submit" disabled={busy || !body.trim()}>
            {busy ? "发送中…" : "回应"}
          </button>
        </form>
      ) : (
        <p className="field-hint">
          登录后可以回应。评论支持文字和表情，不支持外部链接。
        </p>
      )}
      {readOnly ? null : <p className="field-hint">长按评论，可把它交给社区共同判断。</p>}
      {message ? <div className="toast" role="status">{message}</div> : null}
    </section>
  );
}
