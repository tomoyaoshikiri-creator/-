"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { SubmitButton } from "@/components/ui/SegButton";
import { cardClass } from "@/components/ui/Card";
import { useRealViewportHeight } from "@/lib/useRealViewportHeight";

// (app)/layout.tsx がinitialize_active_team()の失敗を検知した際、
// または(auth)/setup がprofileはあるが所属チームを確認できない異常状態を
// 検知した際に、通常のUIの代わりに表示する画面。自動リダイレクトはせず、
// ユーザーの能動的な操作による再ログインを促す。
export function ActiveTeamErrorScreen({
  title = "アクセス状況を確認できませんでした",
  message = "お手数ですが、再度ログインをお試しください。解消しない場合は運営までご連絡ください。",
}: {
  title?: string;
  message?: string;
}) {
  const router = useRouter();
  const [loggingOut, setLoggingOut] = useState(false);
  const [logoutError, setLogoutError] = useState<string | null>(null);
  // 実機QA第11弾: .app-shell--flowのmin-height:100dvhだけではstandalone時に
  // 下部へ隙間が残ることがあるため、実測した高さを直接指定する
  // (src/lib/useRealViewportHeight.ts参照)。
  const realViewportHeight = useRealViewportHeight();

  async function handleRelogin() {
    setLoggingOut(true);
    setLogoutError(null);

    try {
      const supabase = createClient();
      const { error } = await supabase.auth.signOut();

      if (error) {
        console.error("signOut failed", error);
        setLogoutError("ログアウトに失敗しました。もう一度お試しください。");
        setLoggingOut(false);
        return;
      }

      router.push("/login");
      router.refresh();
    } catch (err) {
      console.error("signOut threw", err);
      setLogoutError("ログアウトに失敗しました。もう一度お試しください。");
      setLoggingOut(false);
    }
  }

  return (
    <div
      className="app-shell app-shell--flow"
      style={realViewportHeight != null ? { minHeight: `${realViewportHeight}px` } : undefined}
    >
      <div className="flex-1 flex flex-col justify-center px-6 py-10">
        <div className={`max-w-md mx-auto w-full ${cardClass} text-center`}>
          <div className="font-bold text-[15px] mb-2">{title}</div>
          <div className="text-[12.5px] text-ink-soft leading-relaxed mb-3">{message}</div>
          {logoutError && <div className="mb-3 text-[12.5px] text-danger-text">{logoutError}</div>}
          <SubmitButton onClick={handleRelogin} disabled={loggingOut}>
            {loggingOut ? "処理中…" : "ログインし直す"}
          </SubmitButton>
        </div>
      </div>
    </div>
  );
}
