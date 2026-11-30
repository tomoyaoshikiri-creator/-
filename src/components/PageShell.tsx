"use client";

// 2026-11 実機QA第5弾: 下部5タブ(TabBar.tsx)をposition:fixed/absoluteで
// コンテンツに重ねて浮かせる方式から、.app-shellの通常のflex子要素として実際に
// スペースを占有する方式に変更した。これにより、このスクロール領域がTabBarの
// 裏に隠れないよう下部余白を計算して確保する必要が無くなった(flex-1が自動的に
// TabBarの分だけ縮む)。専用作業画面(focusMode=true、現在はスタッツ入力画面の
// み)は、位置決め方式を変更していない専用操作バー(PillNavPosition、
// position:absolute)が引き続きコンテンツに重なるため、画面側で個別に下部余白を
// 用意する前提は変わらず、ここではfocusModeの別・同に関わらず通常のpb-5のみで
// 十分(以前のpb-28やその後の動的計算値のような、TabBarの裏に回す分の余白は
// もう不要)。
export function PageShell({
  header,
  children,
  fab,
}: {
  header: React.ReactNode;
  children: React.ReactNode;
  fab?: React.ReactNode;
}) {
  return (
    <>
      <div className="print:hidden">{header}</div>
      <div className="flex-1 overflow-y-auto px-4.5 pt-4 pb-5 relative min-[700px]:px-8 min-[700px]:pt-6 print:overflow-visible print:p-0">
        {children}
      </div>
      <div className="print:hidden">{fab}</div>
    </>
  );
}
