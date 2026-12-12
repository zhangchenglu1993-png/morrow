import nodemailer, { type Transporter } from "nodemailer";

type SendEmailInput = {
  to: string;
  subject: string;
  html: string;
  text?: string;
};

let smtpTransporter: Transporter | null = null;

function smtpTransport(): Transporter | null {
  const user = process.env.SMTP_USER?.trim();
  const pass = process.env.SMTP_PASS;
  if (!user || !pass) return null;
  if (!smtpTransporter) {
    smtpTransporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST?.trim() || "smtpdm.aliyun.com",
      port: Number(process.env.SMTP_PORT || 465),
      secure: process.env.SMTP_SECURE !== "false",
      auth: { user, pass }
    });
  }
  return smtpTransporter;
}

export async function sendEmail(input: SendEmailInput): Promise<boolean> {
  const from =
    process.env.MORROW_FROM_EMAIL?.trim() || process.env.SMTP_USER?.trim() || "";
  const smtp = smtpTransport();

  if (smtp) {
    try {
      await smtp.sendMail({
        from,
        to: input.to,
        subject: input.subject,
        html: input.html,
        text: input.text
      });
      return true;
    } catch (error) {
      console.error(
        "[morrow:mail] SMTP 发信失败：",
        error instanceof Error ? error.message : error
      );
    }
  }

  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey || !from) {
    console.info(`[morrow:mail] ${input.subject} -> ${input.to}`);
    return false;
  }

  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      from,
      to: [input.to],
      subject: input.subject,
      html: input.html,
      text: input.text
    })
  });
  return response.ok;
}

export async function sendVerificationEmail(
  email: string,
  token: string
): Promise<{ sent: boolean; devUrl: string | null }> {
  const appUrl = (process.env.MORROW_APP_URL ?? "http://localhost:3000").replace(
    /\/$/,
    ""
  );
  const verifyUrl = `${appUrl}/api/auth/verify?token=${encodeURIComponent(token)}`;
  const subject = "欢迎来到 Morrow：验证你的邮箱";
  const text = `欢迎来到 Morrow / 点滴美好。

请打开下面的链接验证邮箱并进入广场：
${verifyUrl}

这条链接 24 小时内有效。`;
  const html = `<div style="font-family:-apple-system,BlinkMacSystemFont,'PingFang SC','Microsoft YaHei',sans-serif;line-height:1.7;color:#24322a">
<p>欢迎来到 Morrow / 点滴美好。</p>
<p><a href="${verifyUrl}" style="display:inline-block;padding:12px 20px;border-radius:999px;background:#375d35;color:#fffdf7;text-decoration:none">验证邮箱并进入广场</a></p>
<p style="color:#5d6a60">如果按钮无法点击，请复制下面的链接到浏览器打开：</p>
<p style="word-break:break-all;color:#5d6a60;font-size:13px">${verifyUrl}</p>
<p>这条链接 24 小时内有效。</p>
</div>`;
  const sent = await sendEmail({ to: email, subject, html, text });
  return {
    sent,
    devUrl: process.env.NODE_ENV === "production" ? null : verifyUrl
  };
}
