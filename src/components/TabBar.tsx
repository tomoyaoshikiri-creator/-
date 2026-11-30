"use client";

import { usePathname } from "next/navigation";
import { useSession } from "@/lib/session-context";
import { GAME_ICONS_BY_SPORT } from "@/components/SportGameIcons";
import type { Role } from "@/lib/database.types";
import { BOTTOM_NAV_TABS, TAB_LABELS, tabHrefForRole, type TabKey } from "@/lib/permissions";
import { TAB_ICONS } from "@/components/tabIcons";
import { PillNavBar, PillNavLink } from "@/components/PillNavBar";

// Phase 3: 通常画面の下部5タブをフローティング型のピル型ナビゲーションに統一した
// (PillNavBar.tsx参照、スタッツ入力画面の専用操作バーと見た目の構成要素を共有)。
// 常時表示のSidebar(タブレット幅以上)は廃止したため、iPhone・iPadの縦横すべてで
// このTabBarがボトムナビとして表示される。
//
// 2026-11 実機QA第5弾: ホーム画面追加(standalone)時に、タブバーがホーム
// インジケーター手前(約68pt)で止まり、その下に意図しない余白が生じる不具合が
// 報告された(src/app/layout.tsxのコメント参照)。過去にposition:fixed/absolute
// の指定方法変更・padding拡張・portal化・manifest変更・viewport-fit撤去を
// 試したが解決せず、実機確認でも再現し続けた。これらはいずれも「position:fixed
// またはabsoluteで画面に重ねて浮かせる」という前提自体は変えていなかったため、
// 今回はその前提ごと変更し、position指定を一切やめて.app-shell(display:flex;
// flex-direction:column)の通常のflex子要素としてTabBarを配置する(AppNav.tsx側で
// 既にscrollable contentの直後に並んでいるため、JSX上の変更は不要)。これにより
// TabBarは他アプリのボトムナビ同様、コンテンツの下に実際にスペースを占有する形で
// 並ぶようになり、「コンテンツに重ねて浮かせる」ための諸々(PageShellの下部
// 余白確保・position:fixed/absolute特有のiOS standalone時の不具合)が丸ごと
// 不要になる。見た目(角丸・枠線・左右の浮いた余白)はこのdiv自体のmargin/
// paddingで再現し、位置決め用のposition/bottom/PILL_NAV_BOTTOM_OFFSETは
// 使わない。Fab(Modal.tsx)の位置計算式もこの変更に合わせて更新した
// (Modal.tsxのコメント参照)。
export function TabBar({ role, badges = {} }: { role: Role; badges?: Partial<Record<TabKey, boolean>> }) {
  const pathname = usePathname();
  const { sport } = useSession();

  return (
    <div className="flex-shrink-0 px-3 pt-3.5 pb-[max(0.375rem,env(safe-area-inset-bottom))] print:hidden">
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
