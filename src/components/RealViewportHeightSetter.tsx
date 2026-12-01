"use client";

import { useRealViewportHeight } from "@/lib/useRealViewportHeight";

// src/lib/useRealViewportHeight.tsのコメント参照。アプリ全体で1回だけ
// マウントし、documentElementの--real-vhを常に最新に保つ。
export function RealViewportHeightSetter() {
  useRealViewportHeight();
  return null;
}
