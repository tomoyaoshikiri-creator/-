"use client";

import { usePathname } from "next/navigation";
import { useSession } from "@/lib/session-context";
import { GAME_ICONS_BY_SPORT } from "@/components/SportGameIcons";
import type { Role } from "@/lib/database.types";
import { BOTTOM_NAV_TABS, TAB_LABELS, tabHrefForRole, type TabKey } from "@/lib/permissions";
import { TAB_ICONS } from "@/components/tabIcons";
import { PillNavBar, PillNavLink, PILL_NAV_BOTTOM_OFFSET } from "@/components/PillNavBar";

// Phase 3: 通常画面の下部5タブをフローティング型のピル型ナビゲーションに統一した
// (PillNavBar.tsx参照、スタッツ入力画面の専用操作バーと見た目の構成要素を共有)。
// 常時表示のSidebar(タブレット幅以上)は廃止したため、iPhone・iPadの縦横すべてで
// このTabBarがボトムナビとして表示される。
//
// 2026-11 実機QA第4弾: ホーム画面追加(standalone)時に、タブバーがホーム
// インジケーター手前(約68pt)で止まり、その下に意図しない余白が生じる不具合が
// 報告された(src/app/layout.tsxのコメント参照、過去にposition:fixedの
// 指定方法変更含む5方式を試して解決しなかった事案)。原因を再調査した結果、
// このTabBarだけがposition:fixedを使っており、しかもその直近の祖先である
// .app-shell自体もposition:fixedだったため、「fixedの中にネストしたfixed」に
// なっていたことが分かった。同じ下部固定要素でもPillNavPosition(スタッツ入力
// 画面の専用操作バー)・Fab(Modal.tsx)はposition:absoluteで実装されており、
// こちらには同様の余白不具合が出ていなかった。position:fixedな要素は(transform
// 等を使っていない限り)position:absoluteな要素と同じ祖先(ここでは
// .app-shell、position:fixedなのでabsolute子要素の包含ブロックになる)を基準に
// 配置できるため、position:fixedをposition:absoluteに変更した
// (配置計算式・見た目は変更していない)。
//
// 下端からの余白(bottom)自体の計算式は、スタッツ入力画面の専用操作バー
// (PillNavPosition)・Fab(Modal.tsx)と共通のPILL_NAV_BOTTOM_OFFSET
// (PillNavBar.tsx)を参照する。実機QA第1弾でTabBar.tsxだけ個別にこの式を
// 書き換えた結果、通常5タブとスタッツ専用4タブの位置がずれる不具合が発生した
// ため、一本化して再発を防ぐ(計算式自体の実測根拠・経緯はPillNavBar.tsxの
// コメント参照)。
export function TabBar({ role, badges = {} }: { role: Role; badges?: Partial<Record<TabKey, boolean>> }) {
  const pathname = usePathname();
  const { sport } = useSession();

  return (
    <div
      className="absolute left-3 right-3 z-20 mx-auto max-w-[480px] print:hidden"
      style={{ bottom: PILL_NAV_BOTTOM_OFFSET }}
    >
      <PillNavBar>
        {BOTTOM_NAV_TABS.map((tab) => {
          const href = tabHrefForRole(role, tab);
          const isActive = pathname === href || pathname.startsWith(href + "/");
          return (
            <PillNavLink
              key={tab}
              href={href}
              icon={tab === "game" ? GAME_ICONS_BY_SPORT[sport] : TAB_ICONS[tab]}
              label={TAB_LABELS[tab]}
              active={isActive}
              badge={badges[tab]}
            />
          );
        })}
      </PillNavBar>
    </div>
  );
}
