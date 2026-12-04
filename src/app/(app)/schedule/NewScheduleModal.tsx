"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { useSession } from "@/lib/session-context";
import { useToast } from "@/components/ui/Toast";
import { Modal } from "@/components/ui/Modal";
import { SegButton, SubmitButton, FieldLabel, inputClass } from "@/components/ui/SegButton";
import { Switch } from "@/components/ui/Switch";
import { useUnsavedChangesGuard } from "@/lib/navigationGuard";
import { fiscalYearLabel, fiscalYearOf, formatDateLabel, gradeLabel, todayDateStr } from "@/lib/format";
import { GRADES_BY_CATEGORY } from "@/lib/playerOptions";
import type { GameCategory, Schedule, ScheduleType, VenueType } from "@/lib/database.types";
import { MiniCalendarPicker } from "./MiniCalendarPicker";

const HOURS = Array.from({ length: 24 }, (_, i) => String(i).padStart(2, "0"));
const MINUTES = ["00", "15", "30", "45"];
const CURRENT_FISCAL_YEAR = fiscalYearOf(todayDateStr());
const FISCAL_YEAR_OPTIONS = Array.from({ length: 6 }, (_, i) => CURRENT_FISCAL_YEAR - 4 + i);

export function NewScheduleModal({
  open,
  onClose,
  onCreated,
  onDeleted,
  editSchedule,
  copySource,
  initialDates,
}: {
  open: boolean;
  onClose: () => void;
  // 登録・更新した予定の日付(複数登録時は全件)。呼び出し側が、保存後にどの月へ
  // 戻るか(カレンダー表示の初期表示月)を決めるのに使う。
  onCreated: (dates: string[]) => void;
  onDeleted?: () => void;
  editSchedule?: Schedule;
  copySource?: Schedule;
  // 新規登録時のみ有効。カレンダーで選択中の日付を初期選択状態にするのに使う。
  initialDates?: string[];
}) {
  const supabase = createClient();
  const { userId, teamId, category } = useSession();
  const gradeOptions = GRADES_BY_CATEGORY[category].filter((g) => g.value !== "0");
  const toast = useToast();
  const isEdit = Boolean(editSchedule);

  const [type, setType] = useState<ScheduleType>("practice");
  const [gameCategory, setGameCategory] = useState<GameCategory>("練習試合");
  const [venueType, setVenueType] = useState<VenueType>("アウェイ");
  const [collectCarInfo, setCollectCarInfo] = useState(false);
  const [attendanceDeadline, setAttendanceDeadline] = useState("");
  const [sendAttendanceReminders, setSendAttendanceReminders] = useState(true);
  const [requiresAttendance, setRequiresAttendance] = useState(true);
  // 出欠登録自体を求めるかどうか。「その他」以外は常に求める(requiresAttendanceは
  // type="other"のときだけUIで編集可能なため、それ以外の種別では意味を持たせない)。
  const attendanceOn = type !== "other" || requiresAttendance;
  const [isAllDay, setIsAllDay] = useState(false);
  const [title, setTitle] = useState("");
  const [dates, setDates] = useState<string[]>([]);
  const [startHour, setStartHour] = useState("");
  const [startMin, setStartMin] = useState("");
  const [endHour, setEndHour] = useState("");
  const [endMin, setEndMin] = useState("");
  const [place, setPlace] = useState("");
  const [toban, setToban] = useState("");
  const [memo, setMemo] = useState("");
  const [targetGradeMin, setTargetGradeMin] = useState("");
  const [fiscalYearOverride, setFiscalYearOverride] = useState("");
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState(false);
  const [initialSnapshot, setInitialSnapshot] = useState("");

  const currentSnapshot = JSON.stringify({
    type,
    gameCategory,
    venueType,
    collectCarInfo,
    attendanceDeadline,
    sendAttendanceReminders,
    requiresAttendance,
    isAllDay,
    title,
    dates,
    startHour,
    startMin,
    endHour,
    endMin,
    place,
    toban,
    memo,
    targetGradeMin,
    fiscalYearOverride,
  });
  useUnsavedChangesGuard(open && initialSnapshot !== "" && currentSnapshot !== initialSnapshot);

  function reset() {
    setType("practice");
    setGameCategory("練習試合");
    setVenueType("アウェイ");
    setCollectCarInfo(false);
    setAttendanceDeadline("");
    setSendAttendanceReminders(true);
    setRequiresAttendance(true);
    setIsAllDay(false);
    setTitle("");
    setDates([]);
    setStartHour("");
    setStartMin("");
    setEndHour("");
    setEndMin("");
    setPlace("");
    setToban("");
    setMemo("");
    setTargetGradeMin("");
    setFiscalYearOverride("");
  }

  useEffect(() => {
    if (!open) {
      setInitialSnapshot("");
      return;
    }
    setDeleteConfirm(false);
    const source = editSchedule ?? copySource;
    let fields;
    if (source) {
      const [sh, sm] = (source.start_time ?? "").split(":");
      const [eh, em] = (source.end_time ?? "").split(":");
      fields = {
        type: source.type,
        gameCategory: source.game_category ?? ("練習試合" as GameCategory),
        venueType: source.venue_type ?? ("アウェイ" as VenueType),
        collectCarInfo: source.collect_car_info,
        attendanceDeadline: editSchedule ? (source.attendance_deadline ?? "") : "",
        sendAttendanceReminders: source.send_attendance_reminders,
        requiresAttendance: source.requires_attendance,
        isAllDay: source.is_all_day,
        title: source.title,
        dates: editSchedule ? [source.date] : [],
        startHour: sh ?? "",
        startMin: sm ?? "",
        endHour: eh ?? "",
        endMin: em ?? "",
        place: source.place ?? "",
        toban: editSchedule ? (source.toban ?? "") : "",
        memo: editSchedule ? (source.memo ?? "") : "",
        targetGradeMin: source.target_grade_min ?? "",
        fiscalYearOverride:
          editSchedule && source.fiscal_year_override != null ? String(source.fiscal_year_override) : "",
      };
      setType(fields.type);
      setGameCategory(fields.gameCategory);
      setVenueType(fields.venueType);
      setCollectCarInfo(fields.collectCarInfo);
      setAttendanceDeadline(fields.attendanceDeadline);
      setSendAttendanceReminders(fields.sendAttendanceReminders);
      setRequiresAttendance(fields.requiresAttendance);
      setIsAllDay(fields.isAllDay);
      setTitle(fields.title);
      setDates(fields.dates);
      setStartHour(fields.startHour);
      setStartMin(fields.startMin);
      setEndHour(fields.endHour);
      setEndMin(fields.endMin);
      setPlace(fields.place);
      setToban(fields.toban);
      setMemo(fields.memo);
      setTargetGradeMin(fields.targetGradeMin);
      setFiscalYearOverride(fields.fiscalYearOverride);
    } else {
      reset();
      const initialDatesValue = initialDates && initialDates.length > 0 ? initialDates : [];
      if (initialDatesValue.length > 0) setDates(initialDatesValue);
      fields = {
        type: "practice" as ScheduleType,
        gameCategory: "練習試合" as GameCategory,
        venueType: "アウェイ" as VenueType,
        collectCarInfo: false,
        attendanceDeadline: "",
        sendAttendanceReminders: true,
        requiresAttendance: true,
        isAllDay: false,
        title: "",
        dates: initialDatesValue,
        startHour: "",
        startMin: "",
        endHour: "",
        endMin: "",
        place: "",
        toban: "",
        memo: "",
        targetGradeMin: "",
        fiscalYearOverride: "",
      };
    }
    setInitialSnapshot(JSON.stringify(fields));
  }, [open, editSchedule, copySource, initialDates]);

  function toggleDate(d: string) {
    setDates((prev) => (prev.includes(d) ? prev.filter((x) => x !== d) : [...prev, d].sort()));
  }

  async function handleSubmit() {
    if (!title.trim()) {
      toast.warning("タイトルを入力してください");
      return;
    }
    if (dates.length === 0) {
      toast.warning("日付を選択してください");
      return;
    }
    setSaving(true);
    const base = {
      type,
      title: title.trim(),
      start_time: !isAllDay && startHour && startMin ? `${startHour}:${startMin}` : null,
      end_time: !isAllDay && endHour && endMin ? `${endHour}:${endMin}` : null,
      is_all_day: isAllDay,
      place: place.trim() || null,
      toban: type === "practice" ? toban.trim() || null : null,
      memo: memo.trim() || null,
      target_grade_min: attendanceOn ? targetGradeMin || null : null,
      game_category: type === "game" ? gameCategory : null,
      venue_type: type === "game" ? venueType : null,
      collect_car_info: type !== "game" && attendanceOn && collectCarInfo,
      attendance_deadline: type !== "practice" && attendanceOn && attendanceDeadline ? attendanceDeadline : null,
      send_attendance_reminders: attendanceOn && sendAttendanceReminders,
      fiscal_year_override: type === "game" && fiscalYearOverride ? Number(fiscalYearOverride) : null,
      requires_attendance: type === "other" ? requiresAttendance : true,
    };
    const { error } = editSchedule
      ? await supabase
          .from("schedules")
          .update({ ...base, date: dates[0] })
          .eq("id", editSchedule.id)
      : await supabase
          .from("schedules")
          .insert(dates.map((date) => ({ ...base, date, team_id: teamId, created_by: userId })));
    setSaving(false);
    if (error) {
      toast.error(`${isEdit ? "更新" : "登録"}に失敗しました: ${error.message}`);
      return;
    }
    if (!isEdit) reset();
    onCreated(editSchedule ? [dates[0]] : dates);
  }

  async function handleDelete() {
    if (!editSchedule) return;
    if (!deleteConfirm) {
      setDeleteConfirm(true);
      setTimeout(() => setDeleteConfirm(false), 3000);
      return;
    }
    setDeleting(true);
    const { error } = await supabase.from("schedules").delete().eq("id", editSchedule.id);
    setDeleting(false);
    setDeleteConfirm(false);
    if (error) {
      toast.error(`削除に失敗しました: ${error.message}`);
      return;
    }
    onDeleted?.();
  }

  return (
    <Modal open={open} onClose={onClose} title={isEdit ? "予定を編集" : "予定を登録"}>
      <FieldLabel>種別</FieldLabel>
      <div className="flex gap-2">
        <SegButton active={type === "practice"} onClick={() => setType("practice")}>
          練習
        </SegButton>
        <SegButton active={type === "game"} onClick={() => setType("game")}>
          試合
        </SegButton>
        <SegButton active={type === "event"} onClick={() => setType("event")}>
          イベント
        </SegButton>
        <SegButton active={type === "other"} onClick={() => setType("other")}>
          その他
        </SegButton>
      </div>

      {type === "other" && (
        <div className="mt-3">
          <div className="flex items-center gap-2">
            <Switch checked={requiresAttendance} onChange={setRequiresAttendance} />
            <span className="text-[11.5px] text-ink-soft font-bold">出欠を求める</span>
          </div>
          <div className="text-xs text-ink-soft mt-1">
            オフにすると、この予定では出欠登録フォーム・出欠一覧・出欠登録リマインドが表示されなくなります。
          </div>
        </div>
      )}

      {type === "game" && (
        <div className="mt-3">
          <FieldLabel>試合の区分</FieldLabel>
          <div className="flex gap-2">
            <SegButton active={gameCategory === "練習試合"} onClick={() => setGameCategory("練習試合")}>
              練習試合
            </SegButton>
            <SegButton active={gameCategory === "公式戦"} onClick={() => setGameCategory("公式戦")}>
              公式戦
            </SegButton>
          </div>
        </div>
      )}

      {type === "game" && (
        <div className="mt-3">
          <FieldLabel>開催地</FieldLabel>
          <div className="flex gap-2">
            <SegButton active={venueType === "アウェイ"} onClick={() => setVenueType("アウェイ")}>
              アウェイ
            </SegButton>
            <SegButton active={venueType === "ホーム"} onClick={() => setVenueType("ホーム")}>
              ホーム
            </SegButton>
          </div>
          <div className="text-xs text-ink-soft mt-1">
            出欠登録のヒアリング項目が変わります(アウェイ:車出し / ホーム:会場設営)。
          </div>
        </div>
      )}

      {type === "game" && (
        <div className="mt-3">
          <FieldLabel htmlFor="schedule-fiscal-year">年度</FieldLabel>
          <select
            id="schedule-fiscal-year"
            className={inputClass()}
            value={fiscalYearOverride}
            onChange={(e) => setFiscalYearOverride(e.target.value)}
          >
            <option value="">自動判定({fiscalYearLabel(fiscalYearOf(dates[0] ?? todayDateStr()))})</option>
            {FISCAL_YEAR_OPTIONS.map((y) => (
              <option key={y} value={y}>
                {fiscalYearLabel(y)}に固定
              </option>
            ))}
          </select>
          <div className="text-xs text-ink-soft mt-1">
            試合結果一覧の年度は通常4月始まりで試合日から自動判定されますが、新チーム発足など実態に合わせて固定できます。
          </div>
        </div>
      )}

      <div className="mt-3">
        <FieldLabel htmlFor="schedule-title">タイトル</FieldLabel>
        <input
          id="schedule-title"
          className={inputClass()}
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="例:練習"
        />
      </div>

      <div className="mt-3">
        <FieldLabel>{isEdit ? "日付" : "日付(複数選択可)"}</FieldLabel>
        {isEdit ? (
          <>
            <MiniCalendarPicker
              selected={dates}
              onToggle={(d) => setDates([d])}
              initialDate={editSchedule?.date}
            />
            {dates[0] && (
              <div className="text-xs text-ink-soft mt-1.5">選択中:{formatDateLabel(dates[0])}</div>
            )}
          </>
        ) : (
          <>
            <MiniCalendarPicker selected={dates} onToggle={toggleDate} initialDate={initialDates?.[0]} />
            {dates.length > 0 && (
              <div className="mt-2 flex gap-1.5 flex-wrap">
                {dates.map((d) => (
                  <button
                    key={d}
                    type="button"
                    onClick={() => toggleDate(d)}
                    className="font-mono text-[10.5px] font-bold px-2 py-0.5 rounded-lg bg-navy/8 text-navy"
                  >
                    {formatDateLabel(d)} ×
                  </button>
                ))}
              </div>
            )}
          </>
        )}
      </div>

      <div className="mt-3">
        <div className="flex items-center gap-2">
          <Switch checked={isAllDay} onChange={setIsAllDay} />
          <span className="text-[11.5px] text-ink-soft font-bold">終日</span>
        </div>
        <div className="text-xs text-ink-soft mt-1">オンにすると、時刻を指定せず終日の予定として登録します。</div>
      </div>

      {!isAllDay && (
        <>
          <div className="mt-3">
            <FieldLabel>時刻(開始)</FieldLabel>
            <div className="flex gap-1.5 items-center">
              <select className={inputClass()} value={startHour} onChange={(e) => setStartHour(e.target.value)}>
                <option value="">--</option>
                {HOURS.map((h) => (
                  <option key={h} value={h}>
                    {h}時
                  </option>
                ))}
              </select>
              <span>:</span>
              <select className={inputClass()} value={startMin} onChange={(e) => setStartMin(e.target.value)}>
                <option value="">--</option>
                {MINUTES.map((m) => (
                  <option key={m} value={m}>
                    {m}分
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="mt-3">
            <FieldLabel>時刻(終了)</FieldLabel>
            <div className="flex gap-1.5 items-center">
              <select className={inputClass()} value={endHour} onChange={(e) => setEndHour(e.target.value)}>
                <option value="">--</option>
                {HOURS.map((h) => (
                  <option key={h} value={h}>
                    {h}時
                  </option>
                ))}
              </select>
              <span>:</span>
              <select className={inputClass()} value={endMin} onChange={(e) => setEndMin(e.target.value)}>
                <option value="">--</option>
                {MINUTES.map((m) => (
                  <option key={m} value={m}>
                    {m}分
                  </option>
                ))}
              </select>
            </div>
          </div>
        </>
      )}

      <div className="mt-3">
        <FieldLabel htmlFor="schedule-place">場所</FieldLabel>
        <input
          id="schedule-place"
          className={inputClass()}
          value={place}
          onChange={(e) => setPlace(e.target.value)}
          placeholder="例:体育館A面"
        />
      </div>

      {type !== "game" && attendanceOn && (
        <div className="mt-3">
          <div className="flex items-center justify-between">
            <FieldLabel>車出しの集約</FieldLabel>
            <Switch checked={collectCarInfo} onChange={setCollectCarInfo} />
          </div>
          <div className="text-xs text-ink-soft mt-1">
            オンにすると、出欠登録で車出し可否・乗車可能人数を聞くようになります。
          </div>
        </div>
      )}

      {type !== "practice" && attendanceOn && (
        <div className="mt-3">
          <FieldLabel htmlFor="schedule-attendance-deadline">出欠登録の期限日(任意)</FieldLabel>
          <input
            id="schedule-attendance-deadline"
            type="date"
            className={inputClass()}
            value={attendanceDeadline}
            max={dates[0] || undefined}
            onChange={(e) => setAttendanceDeadline(e.target.value)}
          />
          <div className="text-xs text-ink-soft mt-1">
            設定すると、期限日当日と(期限を過ぎてもなお未登録の場合)予定日の1週間前に追加でリマインド通知が届きます。
            未設定でも、下記がオンなら予定日の2日前にリマインド通知が届きます。
          </div>
        </div>
      )}

      {attendanceOn && (
        <div className="mt-3">
          <div className="flex items-center justify-between">
            <FieldLabel>出欠登録リマインド通知</FieldLabel>
            <Switch checked={sendAttendanceReminders} onChange={setSendAttendanceReminders} />
          </div>
          <div className="text-xs text-ink-soft mt-1">
            オンにすると、この予定について出欠未登録の人にプッシュ通知でリマインドします。
          </div>
        </div>
      )}

      {category !== "その他" && attendanceOn && (
        <div className="mt-3">
          <FieldLabel htmlFor="schedule-target-grade">対象</FieldLabel>
          <select
            id="schedule-target-grade"
            className={inputClass()}
            value={targetGradeMin}
            onChange={(e) => setTargetGradeMin(e.target.value)}
          >
            <option value="">全員</option>
            {gradeOptions.map((g) => (
              <option key={g.value} value={g.value}>
                {gradeLabel(g.value, category)}以上
              </option>
            ))}
          </select>
          <div className="text-xs text-ink-soft mt-1">
            「○年生以上」を選ぶと、対象外の学年の選手は出欠登録の対象から外れます。
          </div>
        </div>
      )}

      {type === "practice" && (
        <div className="mt-3">
          <FieldLabel htmlFor="schedule-toban">当番</FieldLabel>
          <input
            id="schedule-toban"
            className={inputClass()}
            value={toban}
            onChange={(e) => setToban(e.target.value)}
            placeholder="例:田中家・佐藤家"
          />
        </div>
      )}

      <div className="mt-3">
        <FieldLabel htmlFor="schedule-memo">メモ</FieldLabel>
        <textarea
          id="schedule-memo"
          rows={3}
          className={inputClass()}
          value={memo}
          onChange={(e) => setMemo(e.target.value)}
          placeholder="例:持ち物や注意事項など"
        />
      </div>

      <SubmitButton onClick={handleSubmit} disabled={saving || deleting}>
        {saving
          ? "処理中…"
          : isEdit
            ? "この内容で更新する"
            : dates.length > 1
              ? `この内容で${dates.length}件登録する`
              : "この内容で登録する"}
      </SubmitButton>

      {isEdit && (
        <button
          type="button"
          onClick={handleDelete}
          disabled={saving || deleting}
          className="w-full mt-2.5 text-center py-2 rounded-lg font-bold text-[12.5px] border bg-white disabled:opacity-50"
          style={{ color: "var(--danger-text)", borderColor: "var(--danger)" }}
        >
          {deleting ? "削除中…" : deleteConfirm ? "もう一度タップで削除確定" : "この予定を削除する"}
        </button>
      )}
    </Modal>
  );
}
