"use client";

import { useEffect, useState } from "react";

// 診断専用。マージしない。ログイン画面(.app-shell--flow、auth-shell)の下部に
// standalone時だけ隙間が残る件の実機調査用。
export function DiagAuthViewportReadout() {
  const [lines, setLines] = useState<string[]>(["計測中…"]);

  useEffect(() => {
    function measure() {
      const shell = document.querySelector(".app-shell") as HTMLElement | null;
      const shellRect = shell?.getBoundingClientRect();
      const shellCs = shell ? getComputedStyle(shell) : null;
      const probe = document.createElement("div");
      probe.style.position = "fixed";
      probe.style.top = "0";
      probe.style.left = "0";
      probe.style.height = "env(safe-area-inset-top, 0px)";
      probe.style.width = "0";
      probe.style.visibility = "hidden";
      document.body.appendChild(probe);
      const safeTop = getComputedStyle(probe).height;
      probe.style.height = "env(safe-area-inset-bottom, 0px)";
      const safeBottom = getComputedStyle(probe).height;
      document.body.removeChild(probe);

      const out: string[] = [];
      out.push(`window.innerHeight: ${window.innerHeight}`);
      out.push(`visualViewport.height: ${window.visualViewport?.height ?? "n/a"}`);
      out.push(`documentElement.clientHeight: ${document.documentElement.clientHeight}`);
      out.push(`standalone match: ${window.matchMedia("(display-mode: standalone)").matches}`);
      out.push(`---`);
      out.push(`safe-area-inset-top: ${safeTop}`);
      out.push(`safe-area-inset-bottom: ${safeBottom}`);
      out.push(`---`);
      out.push(`.app-shell style.minHeight: ${shell?.style.minHeight || "(未設定)"}`);
      out.push(`.app-shell computed min-height: ${shellCs?.minHeight ?? "n/a"}`);
      out.push(`.app-shell rect: top=${shellRect?.top.toFixed(1)} bottom=${shellRect?.bottom.toFixed(1)} height=${shellRect?.height.toFixed(1)}`);
      setLines(out);
    }
    measure();
    const t1 = window.setTimeout(measure, 300);
    const t2 = window.setTimeout(measure, 1000);
    window.addEventListener("resize", measure);
    window.visualViewport?.addEventListener("resize", measure);
    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      window.removeEventListener("resize", measure);
      window.visualViewport?.removeEventListener("resize", measure);
    };
  }, []);

  return (
    <div
      aria-hidden
      style={{
        position: "fixed",
        top: "calc(env(safe-area-inset-top, 0px) + 60px)",
        left: 8,
        right: 8,
        zIndex: 999999,
        background: "black",
        color: "#0f0",
        fontFamily: "monospace",
        fontSize: 11,
        lineHeight: 1.5,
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
