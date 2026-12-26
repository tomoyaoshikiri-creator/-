import assert from "node:assert/strict";
import { test } from "vitest";
import { NAV_START_EVENT, announceNavigation, isPageChange } from "./navProgress";

const HERE = "https://example.test/players?grade=5#top";

test("別のページへ移るときは線を出す", () => {
  assert.equal(isPageChange("/schedule", HERE), true);
  assert.equal(isPageChange("https://example.test/players/1", HERE), true);
});

test("同じページで検索条件だけ変わるときも線を出す", () => {
  assert.equal(isPageChange("/players?grade=6", HERE), true);
});

test("同じURL・ページ内の移動(#)では線を出さない", () => {
  assert.equal(isPageChange("/players?grade=5", HERE), false);
  assert.equal(isPageChange("/players?grade=5#bottom", HERE), false);
});

test("読めないURLでは線を出さない(画面の移動は止めない)", () => {
  assert.equal(isPageChange("http://[", HERE), false);
});

// Next.jsは移動の処理(transition)の中から呼ぶ。その場で知らせると、線を出すのも移動が終わるまで
// 後回しになり、線が一度も出ない(2026-12-26に実際に起きた)。
test("移動の知らせは、呼ばれたその場ではなく、直後に1回だけ届く", async () => {
  const target = new EventTarget();
  let count = 0;
  target.addEventListener(NAV_START_EVENT, () => count++);
  announceNavigation("/schedule", HERE, target);
  announceNavigation("/players?grade=5#bottom", HERE, target);
  assert.equal(count, 0);
  await new Promise((resolve) => setTimeout(resolve, 5));
  assert.equal(count, 1);
});
