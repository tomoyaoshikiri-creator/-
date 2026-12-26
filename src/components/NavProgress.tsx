"use client";

import { usePathname, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { NAV_START_EVENT } from "@/lib/navProgress";

// 押してから次のページが出るまで、画面の上に細い線を流す(VICTORYS LABOと同じ)。
// 進み具合ではなく「いま開いています」を知らせるだけの表示。
const GIVE_UP_MS = 10000;

// 共通ヘッダー(AppHeader)のある画面ではヘッダーのすぐ下に(underHeader)、ログイン画面など
// ヘッダーのない画面では画面のいちばん上に出す。両方出たときに上の線を隠すのはglobals.css側。
export function NavProgress({ underHeader = false }: { underHeader?: boolean }) {
  const here = `${usePathname()}?${useSearchParams()}`;
  // 移り始めたときにいたページ。いまのページと違えば、もう移り終わっている
  const [leaving, setLeaving] = useState<string | null>(null);
  if (leaving !== null && leaving !== here) setLeaving(null);

  useEffect(() => {
    const onStart = () => setLeaving(here);
    window.addEventListener(NAV_START_EVENT, onStart);
    return () => window.removeEventListener(NAV_START_EVENT, onStart);
  }, [here]);

  // いつまでも変わらないとき(通信エラーや、同じページへ戻されたとき)は消す
  useEffect(() => {
    if (leaving === null) return;
    const timer = setTimeout(() => setLeaving(null), GIVE_UP_MS);
    return () => clearTimeout(timer);
  }, [leaving]);

  if (leaving === null) return null;
  return (
    <div
      className={`nav-progress ${underHeader ? "nav-progress--under-header" : ""}`}
      role="progressbar"
      aria-label="ページを開いています"
    />
  );
}
