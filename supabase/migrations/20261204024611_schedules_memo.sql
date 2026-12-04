-- スケジュール(予定)に自由記述のメモ欄を追加する。他のフィールド(場所・当番等)と
-- 同じく、既存のschedules_update RLS(そのチームの全ロールが編集可能)をそのまま
-- 使う。専用のRLS/RPCは設けない。
alter table public.schedules add column memo text;
