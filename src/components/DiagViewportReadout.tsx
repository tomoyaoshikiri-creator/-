"use client";

import { useEffect, useState } from "react";

// 診断専用(一時的): 画面の実際の高さと.app-shellの高さが本当にズレているかを、
// スクリーンショットの目視比較ではなく正確な数値で確認するための一時的なコンポーネント。
// ステータスバー・ヘッダーと重ならないよう、十分下にずらして表示する。
// 本番コードではない。確認後に削除すること。
export function DiagViewportReadout() {
  const [lines, setLines] = useState<string[]>(["計測中…"]);

  useEffect(() => {
    function measure() {
      const shell = document.querySelector(".app-shell") as HTMLElement | null;
      const shellRect = shell?.getBoundingClientRect();
      const shellCs = shell ? getComputedStyle(shell) : null;
      const offsetVar = shellCs ? shellCs.getPropertyValue("--pill-nav-bottom-offset").trim() : "";

      const out: string[] = [];
      out.push(`window.innerHeight: ${window.innerHeight}`);
      out.push(`visualViewport.height: ${window.visualViewport?.height ?? "n/a"}`);
      out.push(`documentElement.clientHeight: ${document.documentElement.clientHeight}`);
      out.push(`standalone match: ${window.matchMedia("(display-mode: standalone)").matches}`);
      out.push(`---`);
      out.push(`app-shell.getBoundingClientRect:`);
      out.push(`  top=${shellRect ? shellRect.top.toFixed(1) : "n/a"} bottom=${shellRect ? shellRect.bottom.toFixed(1) : "n/a"} height=${shellRect ? shellRect.height.toFixed(1) : "n/a"}`);
      out.push(`---`);
      out.push(`--pill-nav-bottom-offset(app-shell上): ${offsetVar || "(未設定)"}`);
      setLines(out);
    }
    measure();
    window.addEventListener("resize", measure);
    window.visualViewport?.addEventListener("resize", measure);
    return () => {
      window.removeEventListener("resize", measure);
      window.visualViewport?.removeEventListener("resize", measure);
    };
  }, []);

  return (
    <div
      aria-hidden
      style={{
        position: "fixed",
        top: "calc(env(safe-area-inset-top, 0px) + 170px)",
        left: 8,
        right: 8,
        zIndex: 999999,
        background: "black",
        color: "#0f0",
        fontFamily: "monospace",
        fontSize: 12,
        lineHeight: 1.6,
        padding: "8px 10px",
        borderRadius: 6,
        whiteSpace: "pre-wrap",
        pointerEvents: "none",
        boxShadow: "0 0 0 2px #fff",
      }}
    >
      {lines.join("\n")}
    </div>
  );
}
