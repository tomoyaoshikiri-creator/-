"use client";

import { useEffect, useState } from "react";

// 診断専用(一時的): 画面の実際の高さと.app-shellの高さが本当にズレているかを、
// スクリーンショットの目視比較ではなく正確な数値で確認するための一時的なコンポーネント。
// 本番コードではない。確認後に削除すること。
export function DiagViewportReadout() {
  const [lines, setLines] = useState<string[]>(["計測中…"]);

  useEffect(() => {
    function measure() {
      const shell = document.querySelector(".app-shell") as HTMLElement | null;
      const shellRect = shell?.getBoundingClientRect();
      const cs = shell ? getComputedStyle(shell) : null;
      const rootCs = getComputedStyle(document.documentElement);
      const offsetVar = rootCs.getPropertyValue("--pill-nav-bottom-offset").trim();

      const out: string[] = [];
      out.push(`innerHeight: ${window.innerHeight}`);
      out.push(`visualViewport.height: ${window.visualViewport?.height ?? "n/a"}`);
      out.push(`documentElement.clientHeight: ${document.documentElement.clientHeight}`);
      out.push(`standalone match: ${window.matchMedia("(display-mode: standalone)").matches}`);
      out.push(`app-shell height: ${shellRect ? shellRect.height.toFixed(1) : "n/a"}`);
      out.push(`app-shell bottom (viewport基準): ${shellRect ? shellRect.bottom.toFixed(1) : "n/a"}`);
      out.push(`app-shell computed height: ${cs ? cs.height : "n/a"}`);
      out.push(`--pill-nav-bottom-offset 変数: ${offsetVar || "(未設定=フォールバック式を使用)"}`);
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
        top: 4,
        left: 4,
        right: 4,
        zIndex: 999999,
        background: "black",
        color: "#0f0",
        fontFamily: "monospace",
        fontSize: 11,
        lineHeight: 1.5,
        padding: "6px 8px",
        borderRadius: 6,
        whiteSpace: "pre-wrap",
        pointerEvents: "none",
      }}
    >
      {lines.join("\n")}
    </div>
  );
}
