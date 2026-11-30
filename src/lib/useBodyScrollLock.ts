"use client";

import { useEffect } from "react";

// 2026-11 実機QA第8弾: .app-shellが内部スクロール無しで自然にスクロールする
// 設計(.app-shell--flow)に変わったことで、モーダル・NavDrawer(左側メニュー)を
// 開いている間も背景のページ自体がスクロールできてしまう不具合が実機で見つかった。
// 以前は.app-shellが常にposition:fixed; overflow:hiddenでスクロール不可だった
// ため、意図せずこの問題が起きていなかっただけだった。モーダル等が開いている間
// だけbodyのスクロールを止める(閉じたら元のinline style値・スクロール位置に戻す)。
//
// overflow:hiddenだけだとiOS Safariではスクロール途中の状態で開いた際に先頭まで
// 巻き戻ってしまうことがあるため、bodyをposition:fixedにして現在のスクロール位置
// (window.scrollY)をtopのマイナス値として固定し、閉じたときにwindow.scrollTo()で
// 元の位置へ戻す、より確実な方式にしている。
export function useBodyScrollLock(active: boolean) {
  useEffect(() => {
    if (!active) return;
    const scrollY = window.scrollY;
    const body = document.body;
    const previous = {
      position: body.style.position,
      top: body.style.top,
      left: body.style.left,
      right: body.style.right,
      width: body.style.width,
      overflow: body.style.overflow,
    };
    body.style.position = "fixed";
    body.style.top = `-${scrollY}px`;
    body.style.left = "0";
    body.style.right = "0";
    body.style.width = "100%";
    body.style.overflow = "hidden";
    return () => {
      body.style.position = previous.position;
      body.style.top = previous.top;
      body.style.left = previous.left;
      body.style.right = previous.right;
      body.style.width = previous.width;
      body.style.overflow = previous.overflow;
      window.scrollTo(0, scrollY);
    };
  }, [active]);
}
