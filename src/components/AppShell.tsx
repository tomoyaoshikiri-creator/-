"use client";

import { useFocusModeState } from "@/lib/focusMode";
import { useRealViewportHeight } from "@/lib/useRealViewportHeight";

// 2026-11 実機QA第7弾: .app-shellのposition:fixed型(内部スクロール)固定箱は、
// スタッツ入力画面(focusMode=true、GameStatsLandscape等)のような入れ子の
// min-h-0/overflow-y-auto前提レイアウトには必要だが、それ以外の通常画面では
// ホーム画面追加時に下部へ隙間が生じる原因だった(globals.cssの.app-shell/
// .app-shell--fixed/.app-shell--flowのコメント参照)。focusModeの値に応じて
// どちらの箱を使うかをここで出し分ける(.app-shell自体はFocusModeProviderの
// 内側でしか読めないため、layout.tsx側で直接classNameを出し分けられず、
// このClient Componentを介する)。
//
// 2026-11 実機QA第11弾: .app-shell--flowのmin-height:100dvhだけでは、
// コンテンツが画面1枚分より短い画面(ログイン画面等)でstandalone時に下部へ
// 隙間が残ることが実機で見つかった。useRealViewportHeight()(詳細は同ファイルの
// コメント参照)で実測した高さをstyleのminHeightとして直接渡す
// (focusMode=trueの.app-shell--fixedはposition:fixed; height:100dvhで
// 元々問題が出ていないため、focusMode=falseの時だけ適用する)。
export function AppShell({ children, style }: { children: React.ReactNode; style?: React.CSSProperties }) {
  const { focusMode } = useFocusModeState();
  const realViewportHeight = useRealViewportHeight();
  const measuredStyle: React.CSSProperties =
    !focusMode && realViewportHeight != null ? { minHeight: `${realViewportHeight}px` } : {};
  return (
    <div
      className={`app-shell ${focusMode ? "app-shell--fixed" : "app-shell--flow"}`}
      style={{ ...style, ...measuredStyle }}
    >
      {children}
    </div>
  );
}
