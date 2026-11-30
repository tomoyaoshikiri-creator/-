"use client";

import { useFocusModeState } from "@/lib/focusMode";

// Phase 3で下部ナビをフローティング型のピルに変更したため(TabBar.tsx)、
// 通常画面(focusMode=false)ではコンテンツ最下部がピルの裏に隠れないよう、
// 共通レイアウト側でこのスクロール領域に十分な下部余白を確保する。
// 専用作業画面(focusMode=true、現在はスタッツ入力画面のみ)は画面側で既に
// 専用操作バー分の余白を個別に用意しているため、ここでは従来通りの余白(pb-5)の
// まま変更しない(二重に余白が付くのを防ぐため)。スケジュール詳細画面は実機
// フィードバックにより通常5タブ常時表示(focusMode=false)に変更したため、
// 通常画面と同じ下部余白を使う。
//
// この下部余白は、以前は固定のpb-28(112px)だった。ピル自体の高さ
// (PILL_NAV_TAB_HEIGHT_PX、実測64px)やピルの浮かせ量(PILL_NAV_BOTTOM_OFFSET、
// 通常6px程度)より明らかに大きく、ボトムナビが画面下端に貼り付いた他アプリ
// より表示領域(スクロールせずに見える範囲)が狭くなっているとのフィードバックを
// 受け、Modal.tsxのFab位置と同じ式(ピル高さ+オフセット+0.875rem(14px)の隙間)で
// 動的に計算する値に変更した。固定値をただ縮めるのではなく、ピルの実際の
// 位置・高さとの関係から導くことで、将来ピルの高さやセーフエリアの扱いが
// 変わっても追従する(Modal.tsxのFab・TabBar.tsx参照)。
//
// 2026-11 実機QA第7弾: 通常画面(focusMode=false)は.app-shell--flow(内部スクロール
// 無し、ドキュメント全体がスクロールする)に変わったため、ヘッダーを従来通り
// 常時表示させるにはposition:fixedの箱に頼らずposition:stickyを使う。専用作業画面
// (focusMode=true)は従来通り.app-shell--fixed+内部のflex-1 overflow-y-autoの
// ままなので、ここも変更しない(GameStatsLandscape等が前提とする入れ子の
// min-h-0/overflow-y-auto構造を壊さないため)。
export function PageShell({
  header,
  children,
  fab,
}: {
  header: React.ReactNode;
  children: React.ReactNode;
  fab?: React.ReactNode;
}) {
  const { focusMode } = useFocusModeState();
  return (
    <>
      <div className={`print:hidden ${focusMode ? "" : "sticky top-0 z-10"}`}>{header}</div>
      <div
        className={`relative px-4.5 pt-4 min-[700px]:px-8 min-[700px]:pt-6 print:overflow-visible print:p-0 ${
          focusMode
            ? "flex-1 overflow-y-auto pb-5"
            : "pb-[calc(env(safe-area-inset-bottom,0px)_+_64px_+_0.875rem)]"
        }`}
      >
        {children}
      </div>
      <div className="print:hidden">{fab}</div>
    </>
  );
}
