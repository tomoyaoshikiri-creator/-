"use client";

import { usePathname, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { NAV_START_EVENT } from "@/lib/navProgress";

// 押してから次のページが出るまで、画面の上に細い線を流す(VICTORYS LABOと同じ)。
// 進み具合ではなく「いま開いています」を知らせるだけの表示。
const GIVE_UP_MS = 10000;

export function NavProgressBar() {
  return <div className="nav-progress" role="progressbar" aria-label="ページを開いています" />;
}

export function NavProgress() {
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

  return leaving === null ? null : <NavProgressBar />;
}
