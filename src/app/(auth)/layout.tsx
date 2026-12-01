"use client";

import { useRealViewportHeight } from "@/lib/useRealViewportHeight";
import { DiagAuthViewportReadout } from "@/components/DiagAuthViewportReadout";

// 2026-11 実機QA第11弾: .app-shell--flowのmin-height:100dvhだけでは、
// ホーム画面追加(standalone)時にこのログイン等の画面(コンテンツが画面1枚分
// より短く、min-heightが実際に効く)で下部へ隙間が残ることが実機で見つかった。
// useRealViewportHeight()(詳細はsrc/lib/useRealViewportHeight.tsのコメント
// 参照)で実測した高さをstyleのminHeightとして直接渡す。
export default function AuthLayout({ children }: { children: React.ReactNode }) {
  const realViewportHeight = useRealViewportHeight();
  return (
    <div
      className="app-shell app-shell--flow auth-shell"
      style={realViewportHeight != null ? { minHeight: `${realViewportHeight}px` } : undefined}
    >
      <DiagAuthViewportReadout />
      <div className="flex-1 flex flex-col justify-center-safe px-6 py-10">{children}</div>
      <div className="flex-none text-center text-[10px] tracking-[0.15em] text-ink-soft pb-5">
        <div className="mb-1.5 flex items-center justify-center gap-3 normal-case tracking-normal">
          <a href="/help" className="underline">
            よくある質問
          </a>
          <a href="/privacy" className="underline">
            プライバシーポリシー
          </a>
          <a href="/terms" className="underline">
            利用規約
          </a>
          <a href="/tokushoho" className="underline">
            特定商取引法に基づく表記
          </a>
        </div>
        Powered by FAITH CREATION
      </div>
    </div>
  );
}
