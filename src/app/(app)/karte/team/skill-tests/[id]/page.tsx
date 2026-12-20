"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { useSession } from "@/lib/session-context";
import { useToast } from "@/components/ui/Toast";
import { AppHeader } from "@/components/AppHeader";
import { PageShell } from "@/components/PageShell";
import { EmptyState, SectionLabel, cardClass, tableWrapperClass } from "@/components/ui/Card";
import { FieldLabel, SubmitButton, inputClass } from "@/components/ui/SegButton";
import { Modal } from "@/components/ui/Modal";
import { Pill } from "@/components/ui/Pill";
import { ChevronRightIcon, PencilIcon } from "@/components/icons";
import { sendPushNotification } from "@/lib/pushNotify";
import { canViewKarte } from "@/lib/permissions";
import { hasSkillTestAccess } from "@/lib/plan";
import { isSkillTestDanCrossing, skillTestLevelGroups, skillTestLevelLabels } from "@/lib/skillTest";
import { playerFullName, sortPlayers } from "@/lib/format";
import type { Player, PlayerSkillTestProgress, SkillTest, SkillTestPromotionRequest, TeamMember } from "@/lib/database.types";

// ランク選択欄(申請モーダル専用)。チャプターが1つもない検定はフラットな1つのプルダウンに
// するが、チャプターがある検定は「チャプター」「その中の級」の2段階セレクトにする
// (級だけでも数十件並ぶフラットな1つのプルダウンは選びにくいため)。
function LevelPicker({
  test,
  levels,
  valueIndex,
  onChange,
}: {
  test: SkillTest;
  levels: string[];
  valueIndex: number | null;
  onChange: (index: number) => void;
}) {
  if (test.chapters.length === 0) {
    return (
      <select
        className={inputClass()}
        value={valueIndex ?? ""}
        onChange={(e) => e.target.value !== "" && onChange(Number(e.target.value))}
      >
        <option value="">未設定</option>
        {levels.map((label, idx) => (
          <option key={idx} value={idx}>
            {label}
          </option>
        ))}
      </select>
    );
  }

  const groups = skillTestLevelGroups(test.kyu_count, test.kyu_label, test.chapters);
  const groupIdx = valueIndex === null ? -1 : groups.findIndex((g) => valueIndex >= g.startIndex && valueIndex < g.startIndex + g.count);
  const group = groupIdx >= 0 ? groups[groupIdx] : null;

  return (
    <div className="flex gap-1.5">
      <select
        className={inputClass("flex-1")}
        value={groupIdx}
        onChange={(e) => {
          const g = groups[Number(e.target.value)];
          if (g) onChange(g.startIndex);
        }}
      >
        <option value={-1}>未設定</option>
        {groups.map((g, i) => (
          <option key={i} value={i}>
            {g.label}
          </option>
        ))}
      </select>
      <select
        className={inputClass("flex-1")}
        value={group && valueIndex !== null ? valueIndex - group.startIndex : ""}
        disabled={!group}
        onChange={(e) => {
          if (!group || e.target.value === "") return;
          onChange(group.startIndex + Number(e.target.value));
        }}
      >
        {group ? (
          Array.from({ length: group.count }, (_, i) => {
            const idx = group.startIndex + i;
            const label = test.level_names[String(idx)]?.trim() || `${group.count - i}${test.kyu_label}`;
            return (
              <option key={i} value={i}>
                {label}
              </option>
            );
          })
        ) : (
          <option value="">-</option>
        )}
      </select>
    </div>
  );
}

export default function KarteTeamSkillTestDetailPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const { role, teamId, plan, userId } = useSession();
  const toast = useToast();
  const isStaff = canViewKarte(role);

  useEffect(() => {
    if (!hasSkillTestAccess(plan)) router.replace("/karte/team");
  }, [plan, router]);

  const [test, setTest] = useState<SkillTest | null>(null);
  const [players, setPlayers] = useState<Player[]>([]);
  const [progress, setProgress] = useState<PlayerSkillTestProgress[]>([]);
  const [requests, setRequests] = useState<SkillTestPromotionRequest[]>([]);
  const [teamMembers, setTeamMembers] = useState<TeamMember[]>([]);
  const [loading, setLoading] = useState(true);

  // 申請モーダル(全ロール共通): 選手を選んでランクを指定し、申請する。指導者・管理者自身の
  // 申請は承認不要で即座に反映されるが、一般・運営からの申請は承認されるまで反映されない。
  const [requestPlayer, setRequestPlayer] = useState<Player | null>(null);
  const [requestLevelIdx, setRequestLevelIdx] = useState("");
  const [submittingRequest, setSubmittingRequest] = useState(false);

  // 承認キュー(指導者・管理者向け): 誰でも承認待ちキューの項目を承認・却下できる。
  // 却下時のみ理由コメントの入力を求める。
  const [decidingId, setDecidingId] = useState<string | null>(null);
  const [rejectingRequest, setRejectingRequest] = useState<SkillTestPromotionRequest | null>(null);
  const [rejectReason, setRejectReason] = useState("");

  // 検定の設定編集(指導者・管理者向け): 段(チャプター)の一覧、各レベルの任意の名前、
  // 検定自体の削除を行える。級の呼び方は常に「級」固定(kyu_count/kyu_labelはチャプター
  // 未使用の旧来検定のみが使うフォールバック用の列で、この画面からは編集させない)。
  const [editingSettings, setEditingSettings] = useState(false);
  const [chapterDrafts, setChapterDrafts] = useState<{ name: string; kyuCount: string }[]>([]);
  const [levelNameDrafts, setLevelNameDrafts] = useState<string[]>([]);
  const [savingSettings, setSavingSettings] = useState(false);
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const [deletingTest, setDeletingTest] = useState(false);

  // 検定表(各級の内容・ひとこと)の編集(指導者・管理者向け): 級ごとに個別のテキスト欄を
  // 開いて保存する(レベル名と違い自由記述で長くなりうるため、一覧で一括編集はしない)。
  const [editingDetailIndex, setEditingDetailIndex] = useState<number | null>(null);
  const [detailContentDraft, setDetailContentDraft] = useState("");
  const [detailRewardDraft, setDetailRewardDraft] = useState("");
  const [savingDetail, setSavingDetail] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    const supabase = createClient();
    const [{ data: t }, { data: p }, { data: links }, { data: members }] = await Promise.all([
      supabase.from("skill_tests").select("*").eq("id", params.id).maybeSingle(),
      supabase.from("players").select("*"),
      // 一般・運営は自分に紐づく選手の分しか見られない(player_skill_test_progressの
      // RLSと同じ方針)。playersテーブル自体はRLS上チーム全員分が見えてしまうため、
      // 選手一覧はここでクライアント側から絞り込む。
      isStaff ? Promise.resolve({ data: null }) : supabase.from("player_guardians").select("player_id").eq("profile_id", userId),
      // 承認者(指導者・管理者)の存在確認・申請者の表示名解決に使う。
      // list_team_members()はロールを問わず呼び出せる(email/last_active_atのみ管理者限定)。
      supabase.rpc("list_team_members"),
    ]);
    setTest(t ?? null);
    let activePlayers = sortPlayers((p ?? []).filter((row) => row.status !== "OB・OG"));
    if (!isStaff) {
      const linkedIds = new Set((links ?? []).map((l) => l.player_id));
      activePlayers = activePlayers.filter((row) => linkedIds.has(row.id));
    }
    setPlayers(activePlayers);
    setTeamMembers(members ?? []);
    setLoading(false);
  }, [params.id, isStaff, userId]);

  useEffect(() => {
    if (!hasSkillTestAccess(plan)) return;
    load();
  }, [load, plan]);

  const loadProgress = useCallback(async () => {
    if (!hasSkillTestAccess(plan)) {
      setProgress([]);
      setRequests([]);
      return;
    }
    const supabase = createClient();
    const [{ data: prog }, { data: reqs }] = await Promise.all([
      supabase
        .from("player_skill_test_progress")
        .select("*")
        .eq("skill_test_id", params.id)
        .order("created_at", { ascending: false }),
      supabase
        .from("skill_test_promotion_requests")
        .select("*")
        .eq("skill_test_id", params.id)
        .order("created_at", { ascending: false }),
    ]);
    setProgress(prog ?? []);
    setRequests(reqs ?? []);
  }, [params.id, plan]);

  useEffect(() => {
    loadProgress();
  }, [loadProgress]);

  // defaultLevelsは自動採番のみ(設定編集画面のプレースホルダ用)、levelsはカスタム名を反映した表示用。
  const defaultLevels = test
    ? skillTestLevelLabels(
        test.kyu_count,
        test.dan_count,
        null,
        test.dan_kyu_count,
        test.kyu_label,
        test.dan_label,
        test.chapters,
      )
    : [];
  const levels = test
    ? skillTestLevelLabels(
        test.kyu_count,
        test.dan_count,
        test.level_names,
        test.dan_kyu_count,
        test.kyu_label,
        test.dan_label,
        test.chapters,
      )
    : [];
  const instructors = teamMembers.filter((m) => m.role === "指導者" || m.role === "管理者");
  // 検定表セクション用のグループ分け。チャプター制でない旧来の検定(番号付きの段のみ)は
  // skillTestLevelGroupsがチャプター前提のためそのままでは使えず、levels全体を1グループとして扱う。
  const detailGroups = test
    ? test.chapters.length > 0
      ? skillTestLevelGroups(test.kyu_count, test.kyu_label, test.chapters)
      : [{ label: test.name, startIndex: 0, count: levels.length }]
    : [];

  function memberName(id: string) {
    return teamMembers.find((m) => m.id === id)?.name ?? "不明なメンバー";
  }

  function playerName(id: string) {
    const p = players.find((row) => row.id === id);
    return p ? playerFullName(p) : "不明な選手";
  }

  // 却下された申請に紐づくprogress行(承認フロー変更前、級の即時反映が残っていた頃の
  // 過去データ用)は「現在のランク」の判定から除外する(追記型ログのため行自体は消さない)。
  function latestFor(playerId: string) {
    const rejectedProgressIds = new Set(
      requests.filter((r) => r.status === "rejected" && r.progress_id).map((r) => r.progress_id),
    );
    return progress.find((row) => row.player_id === playerId && !rejectedProgressIds.has(row.id)) ?? null;
  }

  function pendingRequestFor(playerId: string) {
    return requests.find((row) => row.player_id === playerId && row.status === "pending") ?? null;
  }

  function openRequestModal(player: Player) {
    setRequestPlayer(player);
    setRequestLevelIdx("");
  }

  // 指導者・管理者自身の申請は承認不要で即座に反映する。一般・運営からの申請は、級・段を
  // 問わず承認されるまでplayer_skill_test_progressには反映しない。
  async function submitRequest() {
    if (!test || !requestPlayer || requestLevelIdx === "") return;
    const targetIndex = Number(requestLevelIdx);
    setSubmittingRequest(true);
    const supabase = createClient();

    if (isStaff) {
      const { data, error } = await supabase
        .from("player_skill_test_progress")
        .insert({
          team_id: teamId,
          player_id: requestPlayer.id,
          skill_test_id: test.id,
          level_index: targetIndex,
          recorded_by: userId,
        })
        .select("*")
        .single();
      setSubmittingRequest(false);
      if (error || !data) {
        toast.error(`登録に失敗しました: ${error?.message ?? ""}`);
        return;
      }
      toast.success("ランクを登録しました");
      setRequestPlayer(null);
      await loadProgress();
      return;
    }

    const isDan = isSkillTestDanCrossing(test.kyu_count, test.dan_kyu_count, targetIndex, test.chapters);
    const label = levels[targetIndex];
    const { data, error } = await supabase
      .from("skill_test_promotion_requests")
      .insert({
        team_id: teamId,
        player_id: requestPlayer.id,
        skill_test_id: test.id,
        target_level_index: targetIndex,
        target_level_label: label,
        is_dan: isDan,
        requested_by: userId,
      })
      .select("*")
      .single();
    setSubmittingRequest(false);
    if (error || !data) {
      toast.error(`申請の送信に失敗しました: ${error?.message ?? ""}`);
      return;
    }
    toast.success("申請を送信しました。承認をお待ちください");
    sendPushNotification("skill_test_promotion_requested", data.id);
    setRequestPlayer(null);
    await loadProgress();
  }

  async function handleApprove(request: SkillTestPromotionRequest) {
    setDecidingId(request.id);
    const supabase = createClient();
    const { error } = await supabase
      .from("skill_test_promotion_requests")
      .update({ status: "approved" })
      .eq("id", request.id);
    setDecidingId(null);
    if (error) {
      toast.error(`承認に失敗しました: ${error.message}`);
      return;
    }
    toast.success("承認しました");
    await loadProgress();
  }

  async function handleReject() {
    if (!rejectingRequest) return;
    if (!rejectReason.trim()) {
      toast.warning("却下理由を入力してください");
      return;
    }
    setDecidingId(rejectingRequest.id);
    const supabase = createClient();
    const { error } = await supabase
      .from("skill_test_promotion_requests")
      .update({ status: "rejected", reject_reason: rejectReason.trim() })
      .eq("id", rejectingRequest.id);
    setDecidingId(null);
    if (error) {
      toast.error(`却下に失敗しました: ${error.message}`);
      return;
    }
    toast.success("却下しました");
    setRejectingRequest(null);
    setRejectReason("");
    await loadProgress();
  }

  function openSettingsEditor() {
    if (!test) return;
    // chaptersは後発のマイグレーションで追加した列のため、未適用の環境(マイグレーション
    // 未実行のDB)ではundefinedで返ってくることがある。その場合でもモーダルが開けるよう、
    // 既定値にフォールバックする。
    setChapterDrafts((test.chapters ?? []).map((c) => ({ name: c.name, kyuCount: String(c.kyu_count) })));
    setLevelNameDrafts(defaultLevels.map((_, idx) => test.level_names[String(idx)] ?? ""));
    setConfirmingDelete(false);
    setEditingSettings(true);
  }

  // チャプターの追加・削除・級数変更は、それより後ろの区切り(level_index)を変えるため、
  // カスタム名はいったんリセットする(チャプター名だけの変更はlevel_indexに影響しないため、
  // この関数は呼ばない)。
  function resetDanLevelNameDrafts(chapters: { name: string; kyuCount: string }[]) {
    const newDefaults = skillTestLevelLabels(
      0,
      0,
      null,
      0,
      "級",
      "段",
      chapters.map((c) => ({ name: c.name, kyu_count: Number(c.kyuCount) || 0 })),
    );
    setLevelNameDrafts(newDefaults.map(() => ""));
  }

  function addChapterDraft() {
    setChapterDrafts((prev) => {
      const next = [...prev, { name: "", kyuCount: "10" }];
      resetDanLevelNameDrafts(next);
      return next;
    });
  }

  function removeChapterDraft(idx: number) {
    setChapterDrafts((prev) => {
      const next = prev.filter((_, i) => i !== idx);
      resetDanLevelNameDrafts(next);
      return next;
    });
  }

  function updateChapterName(idx: number, name: string) {
    setChapterDrafts((prev) => prev.map((row, i) => (i === idx ? { ...row, name } : row)));
  }

  function updateChapterKyuCount(idx: number, kyuCount: string) {
    setChapterDrafts((prev) => {
      const next = prev.map((row, i) => (i === idx ? { ...row, kyuCount } : row));
      resetDanLevelNameDrafts(next);
      return next;
    });
  }

  async function saveSettings() {
    if (!test) return;
    if (chapterDrafts.some((c) => !c.name.trim() || c.name.trim().length > 20)) {
      toast.warning("チャプター名を正しく入力してください");
      return;
    }
    if (
      chapterDrafts.some((c) => !Number.isInteger(Number(c.kyuCount)) || Number(c.kyuCount) < 1 || Number(c.kyuCount) > 30)
    ) {
      toast.warning("チャプター内の級数を正しく入力してください");
      return;
    }
    if (chapterDrafts.length === 0 && test.dan_count === 0) {
      toast.warning("チャプターを1つ以上追加してください");
      return;
    }
    setSavingSettings(true);
    const levelNames: Record<string, string> = {};
    levelNameDrafts.forEach((value, idx) => {
      const trimmed = value.trim();
      if (trimmed) levelNames[String(idx)] = trimmed;
    });
    const supabase = createClient();
    const { data, error } = await supabase
      .from("skill_tests")
      .update({
        // kyu_count/kyu_labelはチャプター未使用の旧来検定のみが使うフォールバック用の列。
        // この画面で保存するとチャプターに一本化されるため、常に0/既定値へ揃える
        // (これにより、まだ残っていた古い級の範囲もこの保存で消える)。
        kyu_count: 0,
        kyu_label: "級",
        chapters: chapterDrafts.map((c) => ({ name: c.name.trim(), kyu_count: Number(c.kyuCount) })),
        level_names: levelNames,
      })
      .eq("id", test.id)
      .select("*")
      .single();
    setSavingSettings(false);
    if (error || !data) {
      toast.error(`保存に失敗しました: ${error?.message ?? ""}`);
      return;
    }
    setTest(data);
    setEditingSettings(false);
    toast.success("検定の設定を更新しました");
  }

  // 検定自体の削除(記録・申請もon delete cascadeで一緒に消える)。誤タップ防止のため2回タップで確定する。
  async function handleDeleteTest() {
    if (!test) return;
    if (!confirmingDelete) {
      setConfirmingDelete(true);
      return;
    }
    setDeletingTest(true);
    const supabase = createClient();
    const { error } = await supabase.from("skill_tests").delete().eq("id", test.id);
    setDeletingTest(false);
    if (error) {
      toast.error(`削除に失敗しました: ${error.message}`);
      return;
    }
    toast.success("検定を削除しました");
    router.push("/karte/team/skill-tests");
  }

  function openDetailEditor(index: number) {
    if (!test) return;
    const current = test.level_details[String(index)];
    setDetailContentDraft(current?.content ?? "");
    setDetailRewardDraft(current?.reward ?? "");
    setEditingDetailIndex(index);
  }

  async function saveDetail() {
    if (!test || editingDetailIndex === null) return;
    setSavingDetail(true);
    const supabase = createClient();
    const nextDetails = {
      ...test.level_details,
      [String(editingDetailIndex)]: { content: detailContentDraft.trim(), reward: detailRewardDraft.trim() },
    };
    const { data, error } = await supabase
      .from("skill_tests")
      .update({ level_details: nextDetails })
      .eq("id", test.id)
      .select("*")
      .single();
    setSavingDetail(false);
    if (error || !data) {
      toast.error(`保存に失敗しました: ${error?.message ?? ""}`);
      return;
    }
    setTest(data);
    setEditingDetailIndex(null);
    toast.success("検定表を更新しました");
  }

  const pendingQueue = requests.filter((r) => r.status === "pending");
  const myRequests = requests.filter((r) => r.requested_by === userId);

  return (
    <PageShell
      header={
        <AppHeader title={test ? test.name : "検定"} variant="detail" backHref="/karte/team/skill-tests" />
      }
    >
      {loading ? (
        <EmptyState>読み込み中…</EmptyState>
      ) : !test ? (
        <div className={cardClass}>
          <EmptyState>検定が見つかりません</EmptyState>
        </div>
      ) : (
        <>
          {isStaff && (
            <button
              type="button"
              onClick={openSettingsEditor}
              className="mb-3 text-[11px] font-bold text-orange-text underline"
            >
              設定を編集
            </button>
          )}

          {players.length === 0 ? (
            <div className={cardClass}>
              <EmptyState>{isStaff ? "選手が登録されていません" : "紐づく選手が登録されていません"}</EmptyState>
            </div>
          ) : (
            <div className={`${tableWrapperClass} overflow-auto max-h-[65vh]`}>
              <table className="border-collapse text-[11.5px] w-full">
                <thead>
                  <tr>
                    <th className="sticky left-0 top-0 h-11 bg-paper z-30 text-left px-2.5 border-b border-line whitespace-nowrap">
                      選手
                    </th>
                    <th className="sticky top-0 h-11 bg-paper z-20 text-left px-2.5 border-b border-line font-bold whitespace-nowrap text-ink-soft">
                      現在のランク
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {players.map((p) => {
                    const current = latestFor(p.id);
                    const pending = pendingRequestFor(p.id);
                    return (
                      <tr key={p.id}>
                        <td className="sticky left-0 bg-white z-10 px-2.5 py-2 whitespace-nowrap border-b border-line last:border-b-0">
                          <Link href={`/karte/players/${p.id}`} className="font-bold">
                            #{p.number ?? "-"} {playerFullName(p)}
                          </Link>
                        </td>
                        <td className="px-2.5 py-1.5 border-b border-line last:border-b-0">
                          <div className="flex items-center gap-2">
                            <span className="font-bold text-[12px]">{current ? current.level_label : "未設定"}</span>
                            {pending ? (
                              <Pill tone="pending">{pending.target_level_label}へ申請中</Pill>
                            ) : (
                              <button
                                type="button"
                                disabled={instructors.length === 0}
                                onClick={() => openRequestModal(p)}
                                className="text-[11px] font-bold text-orange-text underline disabled:opacity-40 disabled:no-underline"
                              >
                                ランクを申請
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}

          {!isStaff && instructors.length === 0 && players.length > 0 && (
            <div className="text-[11px] text-ink-soft mb-2.5">承認者となる指導者・管理者が登録されていないため、申請できません。</div>
          )}

          {/* 検定表(各級の内容・ひとこと)。既定では畳んでおき、見たい人だけ開く。 */}
          <details className="group mb-2.5">
            <summary className="cursor-pointer font-bold text-[12.5px] text-orange-text list-none flex items-center gap-1 [&::-webkit-details-marker]:hidden">
              検定表を見る
              <ChevronRightIcon className="w-3 h-3 flex-shrink-0 transition-transform group-open:rotate-90" />
            </summary>
            <div className="mt-2 flex flex-col gap-2.5">
              {detailGroups.map((g) => (
                <div key={g.label} className={cardClass}>
                  <div className="font-bold text-[13px] mb-2">{g.label}</div>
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
                                onClick={() => openDetailEditor(idx)}
                                className="flex-none text-ink-soft"
                                aria-label={`${levels[idx]}の内容を編集`}
                              >
                                <PencilIcon className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </div>
                          {detail?.content && (
                            <div className="text-[11.5px] text-ink whitespace-pre-wrap mt-1">{detail.content}</div>
                          )}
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
          </details>

          {myRequests.length > 0 && (
            <>
              <SectionLabel>あなたの申請状況</SectionLabel>
              <div className={`${cardClass} mb-2.5`}>
                <div className="flex flex-col gap-2.5">
                  {myRequests.map((r) => (
                    <div key={r.id} className="flex items-start justify-between gap-2 text-[12px]">
                      <div>
                        <div className="font-bold">
                          {playerName(r.player_id)} ・ {r.target_level_label}
                        </div>
                        {r.status === "rejected" && r.reject_reason && (
                          <div className="text-[11px] text-danger-text mt-0.5">却下理由: {r.reject_reason}</div>
                        )}
                      </div>
                      <Pill tone={r.status === "approved" ? "ok" : r.status === "rejected" ? "absent" : "pending"}>
                        {r.status === "approved" ? "承認済み" : r.status === "rejected" ? "却下" : "承認待ち"}
                      </Pill>
                    </div>
                  ))}
                </div>
              </div>
            </>
          )}

          {isStaff && pendingQueue.length > 0 && (
            <>
              <SectionLabel>承認待ちの申請</SectionLabel>
              <div className={`${cardClass} mb-2.5`}>
                <div className="flex flex-col gap-3">
                  {pendingQueue.map((r) => (
                    <div key={r.id} className="flex items-start justify-between gap-2 text-[12px]">
                      <div>
                        <div className="font-bold">
                          {playerName(r.player_id)} ・ {r.target_level_label}
                        </div>
                        <div className="text-[11px] text-ink-soft mt-0.5">申請者: {memberName(r.requested_by)}</div>
                      </div>
                      <div className="flex gap-1.5 flex-shrink-0">
                        <button
                          type="button"
                          disabled={decidingId === r.id}
                          onClick={() => handleApprove(r)}
                          className="px-2.5 py-1 rounded-lg font-bold text-[11px] border border-orange text-orange-text disabled:opacity-50"
                        >
                          承認
                        </button>
                        <button
                          type="button"
                          disabled={decidingId === r.id}
                          onClick={() => {
                            setRejectingRequest(r);
                            setRejectReason("");
                          }}
                          className="px-2.5 py-1 rounded-lg font-bold text-[11px] border border-line text-ink-soft disabled:opacity-50"
                        >
                          却下
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </>
          )}
        </>
      )}

      <Modal open={!!requestPlayer} onClose={() => setRequestPlayer(null)} title="ランクを申請">
        {requestPlayer && test && (
          <>
            <div className="text-[12.5px] font-bold mb-3">{playerFullName(requestPlayer)}</div>
            <FieldLabel>申請するランク</FieldLabel>
            <LevelPicker
              test={test}
              levels={levels}
              valueIndex={requestLevelIdx === "" ? null : Number(requestLevelIdx)}
              onChange={(idx) => setRequestLevelIdx(String(idx))}
            />
            <div className="text-[11px] text-ink-soft mt-3">
              {isStaff
                ? "この操作は承認不要で、すぐにランクへ反映されます。"
                : "指導者・管理者が承認するまでランクには反映されません。"}
            </div>
            <SubmitButton onClick={submitRequest} disabled={submittingRequest || requestLevelIdx === ""}>
              {submittingRequest ? "送信中…" : "申請する"}
            </SubmitButton>
          </>
        )}
      </Modal>

      <Modal open={editingSettings} onClose={() => setEditingSettings(false)} title="設定を編集">
        {test &&
          (() => {
            const draftDefaultLevels = skillTestLevelLabels(
              0,
              0,
              null,
              0,
              "級",
              "段",
              chapterDrafts.map((c) => ({ name: c.name, kyu_count: Number(c.kyuCount) || 0 })),
            );
            return (
              <>
                <FieldLabel>チャプター(段)</FieldLabel>
                <div className="text-[11px] text-ink-soft mb-2">
                  「スタート編」「入門編」のように名前を付け、それぞれの中の級の数を個別に設定できます(例:スタート編=4級まで、入門編=10級まで)。次のチャプターへ進む昇格のみ要承認で、チャプター内の級への昇格はこれまでの級と同じ扱いになります。
                </div>
                <div className="flex flex-col gap-2 mb-2">
                  {chapterDrafts.map((c, idx) => (
                    <div key={idx} className="flex items-center gap-2">
                      <input
                        className={inputClass("flex-1")}
                        value={c.name}
                        onChange={(e) => updateChapterName(idx, e.target.value)}
                        placeholder="例:スタート編"
                        maxLength={20}
                      />
                      <input
                        type="number"
                        min={1}
                        max={30}
                        className={inputClass("!w-16 flex-none")}
                        value={c.kyuCount}
                        onChange={(e) => updateChapterKyuCount(idx, e.target.value)}
                      />
                      <button
                        type="button"
                        onClick={() => removeChapterDraft(idx)}
                        className="flex-none w-8 h-8 rounded-lg border border-line text-ink-soft font-bold"
                        aria-label="このチャプターを削除"
                      >
                        ×
                      </button>
                    </div>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={addChapterDraft}
                  className="w-full text-center py-2 rounded-lg font-bold text-[12px] border border-line text-ink-soft bg-white"
                >
                  + チャプターを追加
                </button>

                <div className="mt-4">
                  <FieldLabel>レベル名(空欄は自動採番のまま)</FieldLabel>
                  <div className="flex flex-col gap-2">
                    {draftDefaultLevels.map((defaultLabel, idx) => (
                      <div key={idx} className="flex items-center gap-2">
                        <span className="text-[11px] text-ink-soft w-16 flex-shrink-0">{defaultLabel}</span>
                        <input
                          className={inputClass("flex-1")}
                          value={levelNameDrafts[idx] ?? ""}
                          onChange={(e) =>
                            setLevelNameDrafts((prev) => {
                              const next = [...prev];
                              next[idx] = e.target.value;
                              return next;
                            })
                          }
                          placeholder={defaultLabel}
                        />
                      </div>
                    ))}
                  </div>
                </div>
                <SubmitButton onClick={saveSettings} disabled={savingSettings}>
                  {savingSettings ? "保存中…" : "保存する"}
                </SubmitButton>
                <button
                  type="button"
                  onClick={handleDeleteTest}
                  disabled={deletingTest}
                  className="mt-3 w-full text-center py-2.5 rounded-lg font-bold text-[13px] border bg-white disabled:opacity-50"
                  style={{ color: "var(--danger-text)", borderColor: "var(--danger)" }}
                >
                  {deletingTest ? "削除中…" : confirmingDelete ? "本当に削除しますか?(記録もすべて消えます・もう一度タップで削除)" : "この検定を削除"}
                </button>
              </>
            );
          })()}
      </Modal>

      <Modal open={!!rejectingRequest} onClose={() => setRejectingRequest(null)} title="申請を却下">
        {rejectingRequest && (
          <>
            <div className="text-[12.5px] font-bold mb-3">
              {playerName(rejectingRequest.player_id)} ・ {rejectingRequest.target_level_label}
            </div>
            <FieldLabel>却下理由</FieldLabel>
            <textarea
              className={inputClass()}
              rows={3}
              value={rejectReason}
              onChange={(e) => setRejectReason(e.target.value)}
              placeholder="却下する理由を入力してください"
            />
            <SubmitButton onClick={handleReject} disabled={decidingId === rejectingRequest.id || !rejectReason.trim()}>
              {decidingId === rejectingRequest.id ? "送信中…" : "却下する"}
            </SubmitButton>
          </>
        )}
      </Modal>

      <Modal
        open={editingDetailIndex !== null}
        onClose={() => setEditingDetailIndex(null)}
        title={editingDetailIndex !== null ? `${levels[editingDetailIndex]}の内容を編集` : "内容を編集"}
      >
        <FieldLabel>内容(やる練習メニュー)</FieldLabel>
        <textarea
          className={inputClass()}
          rows={4}
          value={detailContentDraft}
          onChange={(e) => setDetailContentDraft(e.target.value)}
          placeholder="例:右手でドリブル 50回!"
        />
        <div className="mt-3">
          <FieldLabel>ポイント(合格すると・注意点など)</FieldLabel>
          <textarea
            className={inputClass()}
            rows={3}
            value={detailRewardDraft}
            onChange={(e) => setDetailRewardDraft(e.target.value)}
            placeholder="例:合格すると…みんなの前で発表できる!"
          />
        </div>
        <SubmitButton onClick={saveDetail} disabled={savingDetail}>
          {savingDetail ? "保存中…" : "保存する"}
        </SubmitButton>
      </Modal>
    </PageShell>
  );
}
