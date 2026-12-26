// ページを開くあいだ画面の上に出す線(components/NavProgress.tsx)のための共通部分。
// src/instrumentation-client.ts が画面の移り始めをこのイベントで知らせ、NavProgress が受け取る。
export const NAV_START_EVENT = "app:navigation-start";

// ページ(パスか検索条件)が変わる移動かどうか。同じURLやページ内(#)の移動では線を出さない。
export function isPageChange(url: string, current: string): boolean {
  try {
    const from = new URL(current);
    const to = new URL(url, from);
    return to.pathname !== from.pathname || to.search !== from.search;
  } catch {
    return false;
  }
}

// 画面の移り始めを知らせる。Next.jsの移動の処理(transition)の中から呼ばれるため、その場で知らせると
// 線を出す更新まで移動が終わるまで後回しにされる。処理を抜けた直後に知らせる。
export function announceNavigation(url: string, current: string, target: EventTarget): void {
  if (!isPageChange(url, current)) return;
  setTimeout(() => target.dispatchEvent(new Event(NAV_START_EVENT)), 0);
}
