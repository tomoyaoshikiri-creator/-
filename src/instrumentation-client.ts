import { announceNavigation } from "@/lib/navProgress";

// 画面の移り始めに、Next.jsが必ず呼ぶ関数。リンクだけでなく、ボタンや一覧の行からの
// router.push / router.replace、ブラウザの「戻る」も通る。確認ダイアログで移動をやめたときは呼ばれない。
export function onRouterTransitionStart(url: string) {
  announceNavigation(url, window.location.href, window);
}
