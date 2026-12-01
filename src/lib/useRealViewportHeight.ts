"use client";

import { useEffect, useState } from "react";

// 2026-11 実機QA第10弾: ホーム画面追加(standalone)時、「画面1枚分ちょうどの
// 高さ」をCSSのビューポート単位(100dvh)やposition:fixed; inset:0の暗黙の
// 高さ計算だけに頼ると、実際の描画が真の表示領域よりわずかに短くなり、下に
// 隙間が生じることが実機で確認された(ログイン画面の.app-shell--flow、
// NavDrawerパネルの両方で再現)。
//
// 2026-11 実機QA第11弾: 最初はCSSカスタムプロパティ経由(--real-vh)で反映
// したが効果が無く、次にReactのstate経由のinline styleに変えたが、それでも
// ログイン画面で隙間が残った。診断用readoutで実測したところ、
// window.innerHeightは正しく844pxなのに、.app-shellに設定したminHeightは
// 497px(≒844-347px、一般的なiOSキーボードの高さとほぼ一致)になっていた。
// つまり、画面内の入力欄にフォーカスしてソフトウェアキーボードが開いた瞬間の
// 縮んだvisualViewport.heightを計測してしまい、キーボードが閉じた後も
// その縮んだ値のまま更新されずに固定されてしまっていたと考えられる。
//
// キーボード表示中の縮みは一時的なもので、画面の「本当の高さ」ではないため、
// 単純に最新の計測値を使うのではなく、それまでに観測した最大値を採用する
// (キーボードは画面を縮める方向にしか作用しないため、最大値が実際の画面の
// 高さに最も近いと考えられる)。横向き/縦向きの切り替え(画面幅の変化)で
// 本当に画面サイズが変わった場合だけ、最大値をリセットして計測し直す。
export function useRealViewportHeight(): number | null {
  const [height, setHeight] = useState<number | null>(null);

  useEffect(() => {
    let maxHeight = 0;
    let lastWidth = window.innerWidth;

    function measure() {
      const currentWidth = window.innerWidth;
      const currentHeight = window.visualViewport?.height ?? window.innerHeight;
      if (currentWidth !== lastWidth) {
        // 画面の向きが変わった(≒本当にサイズが変わった)ので最大値をリセットする。
        lastWidth = currentWidth;
        maxHeight = 0;
      }
      if (currentHeight > maxHeight) {
        maxHeight = currentHeight;
        setHeight(maxHeight);
      }
    }
    measure();
    const timers = [100, 500, 1500, 3000].map((ms) => window.setTimeout(measure, ms));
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
