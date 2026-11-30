import { redirect } from "next/navigation";
import { AccountSettings } from "@/components/account-settings";
import { getCurrentUser } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function SettingsPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  return (
    <div className="narrow-page">
      <p className="page-kicker">Account</p>
      <h1 className="page-title">账号设置</h1>
      <p className="page-subtitle">
        这里修改的是登录凭据。修改邮箱或密码都需要输入当前密码。
      </p>
      <AccountSettings email={user.email} />
    </div>
  );
}
