"use client";

import { useEffect, useState } from "react";

// 2026-11 実機QA第10弾: ホーム画面追加(standalone)時、「画面1枚分ちょうどの
// 高さ」をCSSのビューポート単位(100dvh)やposition:fixed; inset:0の暗黙の
// 高さ計算だけに頼ると、実際の描画が真の表示領域よりわずかに短くなり、下に
// 隙間が生じることが実機で確認された(ログイン画面の.app-shell--flow、
// NavDrawerパネルの両方で再現)。
//
// 2026-11 実機QA第11弾: 最初はwindow.visualViewport.heightを
// document.documentElement.style.setProperty()でCSSカスタムプロパティ
// (--real-vh)に反映する方式を試したが、実機では効果が無かった。診断PR #288で
// 見つかった「--pill-nav-bottom-offsetというCSSカスタムプロパティをJSから
// 書き換えても、getComputedStyle()では正しい値が確認できるのに実際の描画には
// 反映されないことがある」というのと同じ系統の、CSSカスタムプロパティ経由の
// 更新がstandalone時に確実に再描画されないWebKitの癖に当たった可能性が高い。
// そのため、CSSカスタムプロパティ経由ではなく、Reactのstateとして高さを
// 保持し、各コンポーネント側でstyle={{ height: `${height}px` }}のように
// 通常のReactの再レンダリング経由でインラインstyleに反映する方式に変更した。
//
// また、起動直後の1回だけの計測だと、iOS側のセーフエリア計算がまだ安定して
// いない値を拾ってしまう可能性も考慮し、マウント直後に加えて少し時間を
// おいてから再計測する(resize/visualViewport resizeイベントが来ない限り
// 値が更新されないままになるのを防ぐため)。
const RECHECK_DELAYS_MS = [100, 500, 1500];

export function useRealViewportHeight(): number | null {
  const [height, setHeight] = useState<number | null>(null);

  useEffect(() => {
    function measure() {
      setHeight(window.visualViewport?.height ?? window.innerHeight);
    }
    measure();
    const timers = RECHECK_DELAYS_MS.map((ms) => window.setTimeout(measure, ms));
    window.addEventListener("resize", measure);
    window.visualViewport?.addEventListener("resize", measure);
    return () => {
      timers.forEach((timer) => window.clearTimeout(timer));
      window.removeEventListener("resize", measure);
      window.visualViewport?.removeEventListener("resize", measure);
    };
  }, []);

  return height;
}
