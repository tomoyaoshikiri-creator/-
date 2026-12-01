"use client";

import { useEffect } from "react";

// 2026-11 実機QA第10弾: ホーム画面追加(standalone)時、「画面1枚分ちょうどの
// 高さ」をCSSのビューポート単位(100dvh)やposition:fixed; inset:0の暗黙の
// 高さ計算だけに頼ると、実際の描画が真の表示領域よりわずかに短くなり、下に
// 隙間が生じることが実機で確認された(ログイン画面の.app-shell--flow、
// NavDrawerパネルの両方で再現)。診断では高さの不一致はJS計測上出てこない
// (window.innerHeight等は正しい値を返す)にもかかわらず、実際の描画だけが
// それより短くなるという、CSS側の単位計算というよりWebKitの描画タイミングに
// 起因すると見られる食い違いだった。
//
// window.visualViewport(無ければwindow.innerHeight)で実測した高さを
// documentElementのCSSカスタムプロパティ(--real-vh、px単位)として持ち、
// CSS側はvar(--real-vh, 100dvh)のようにフォールバック付きで参照することで、
// JS実行後は実測値を、JS実行前(初回ペイント)や非対応環境では100dvhを使う。
export function useRealViewportHeight() {
  useEffect(() => {
    function update() {
      const height = window.visualViewport?.height ?? window.innerHeight;
      document.documentElement.style.setProperty("--real-vh", `${height}px`);
    }
    update();
    window.addEventListener("resize", update);
    window.visualViewport?.addEventListener("resize", update);
    return () => {
      window.removeEventListener("resize", update);
      window.visualViewport?.removeEventListener("resize", update);
    };
  }, []);
}
