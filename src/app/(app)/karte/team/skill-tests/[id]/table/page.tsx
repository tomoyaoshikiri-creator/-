"use client";

import { useCallback, useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { useSession } from "@/lib/session-context";
import { useToast } from "@/components/ui/Toast";
import { AppHeader } from "@/components/AppHeader";
import { PageShell } from "@/components/PageShell";
import { EmptyState, cardClass } from "@/components/ui/Card";
import { FieldLabel, SubmitButton, inputClass } from "@/components/ui/SegButton";
import { Modal } from "@/components/ui/Modal";
import { PencilIcon } from "@/components/icons";
import { canViewKarte } from "@/lib/permissions";
import { hasSkillTestAccess } from "@/lib/plan";
import { skillTestLevelGroups, skillTestLevelLabels } from "@/lib/skillTest";
import type { SkillTest } from "@/lib/database.types";

// 検定表(各級の内容・ひとこと)専用ページ。選手ごとのランク一覧(詳細画面)とは
// 見る目的が違う(こちらは練習メニューそのものの参照・編集)ため、別ページに分けている。
export default function KarteTeamSkillTestTablePage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const { role, plan } = useSession();
  const toast = useToast();
  const isStaff = canViewKarte(role);

  useEffect(() => {
    if (!hasSkillTestAccess(plan)) router.replace("/karte/team");
  }, [plan, router]);

  const [test, setTest] = useState<SkillTest | null>(null);
  const [loading, setLoading] = useState(true);

  const [editingIndex, setEditingIndex] = useState<number | null>(null);
  const [contentDraft, setContentDraft] = useState("");
  const [rewardDraft, setRewardDraft] = useState("");
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    const supabase = createClient();
    const { data } = await supabase.from("skill_tests").select("*").eq("id", params.id).maybeSingle();
    setTest(data ?? null);
    setLoading(false);
  }, [params.id]);

  useEffect(() => {
    if (!hasSkillTestAccess(plan)) return;
    load();
  }, [load, plan]);

  const levels = test
    ? skillTestLevelLabels(test.kyu_count, test.dan_count, test.level_names, test.dan_kyu_count, test.kyu_label, test.dan_label, test.chapters)
    : [];
  // チャプター制でない旧来の検定(番号付きの段のみ)はskillTestLevelGroupsがチャプター前提の
  // ため使えず、levels全体を1グループとして扱う。
  const groups = test
    ? test.chapters.length > 0
      ? skillTestLevelGroups(test.kyu_count, test.kyu_label, test.chapters)
      : [{ label: test.name, startIndex: 0, count: levels.length }]
    : [];

  function openEditor(index: number) {
    if (!test) return;
    const current = test.level_details[String(index)];
    setContentDraft(current?.content ?? "");
    setRewardDraft(current?.reward ?? "");
    setEditingIndex(index);
  }

  async function save() {
    if (!test || editingIndex === null) return;
    setSaving(true);
    const supabase = createClient();
    const nextDetails = {
      ...test.level_details,
      [String(editingIndex)]: { content: contentDraft.trim(), reward: rewardDraft.trim() },
    };
    const { data, error } = await supabase
      .from("skill_tests")
      .update({ level_details: nextDetails })
      .eq("id", test.id)
      .select("*")
      .single();
    setSaving(false);
    if (error || !data) {
      toast.error(`保存に失敗しました: ${error?.message ?? ""}`);
      return;
    }
    setTest(data);
    setEditingIndex(null);
    toast.success("検定表を更新しました");
  }

  return (
    <PageShell
      header={<AppHeader title={test ? `${test.name} 検定表` : "検定表"} variant="detail" backHref={`/karte/team/skill-tests/${params.id}`} />}
    >
      {loading ? (
        <EmptyState>読み込み中…</EmptyState>
      ) : !test ? (
        <div className={cardClass}>
          <EmptyState>検定が見つかりません</EmptyState>
        </div>
      ) : (
        <div className="flex flex-col gap-2.5">
          {groups.map((g) => (
            <div key={g.label} className={cardClass}>
              <div className="flex items-center justify-between gap-2 mb-2">
                <div className="font-bold text-[13px]">{g.label}</div>
                {g.url && (
                  <a
                    href={g.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-none text-[11px] font-bold text-orange-text underline"
                  >
                    お手本を見る
                  </a>
                )}
              </div>
              <div className="flex flex-col gap-2">
                {Array.from({ length: g.count }, (_, i) => g.startIndex + i).map((idx) => {
                  const detail = test.level_details[String(idx)];
                  return (
                    <div key={idx} className="border-t border-line pt-2 first:border-t-0 first:pt-0">
                      <div className="flex items-center justify-between gap-2">
                        <div className="font-bold text-[12px]">{levels[idx]}</div>
                        {isStaff && (
                          <button
                            type="button"
                            onClick={() => openEditor(idx)}
                            className="flex-none text-ink-soft"
                            aria-label={`${levels[idx]}の内容を編集`}
                          >
                            <PencilIcon className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                      {detail?.content && <div className="text-[11.5px] text-ink whitespace-pre-wrap mt-1">{detail.content}</div>}
                      {detail?.reward && (
                        <div className="text-[11px] text-ink-soft whitespace-pre-wrap mt-1">
                          <span className="font-bold">ポイント: </span>
                          {detail.reward}
                        </div>
                      )}
                      {!detail?.content && !detail?.reward && (
                        <div className="text-[11px] text-ink-soft mt-1">{isStaff ? "まだ内容が登録されていません" : "内容は未登録です"}</div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal
        open={editingIndex !== null}
        onClose={() => setEditingIndex(null)}
        title={editingIndex !== null ? `${levels[editingIndex]}の内容を編集` : "内容を編集"}
      >
        <FieldLabel>内容(やる練習メニュー)</FieldLabel>
        <textarea
          className={inputClass()}
          rows={4}
          value={contentDraft}
          onChange={(e) => setContentDraft(e.target.value)}
          placeholder="例:右手でドリブル 50回!"
        />
        <div className="mt-3">
          <FieldLabel>ポイント(合格すると・注意点など)</FieldLabel>
          <textarea
            className={inputClass()}
            rows={3}
            value={rewardDraft}
            onChange={(e) => setRewardDraft(e.target.value)}
            placeholder="例:合格すると…みんなの前で発表できる!"
          />
        </div>
        <SubmitButton onClick={save} disabled={saving}>
          {saving ? "保存中…" : "保存する"}
        </SubmitButton>
      </Modal>
    </PageShell>
  );
}
