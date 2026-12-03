-- 登録設定開始(6桁確認コード送信)から2時間以内に完了しなかったアカウントを
-- 削除し、「やり直し」を必須にする。
--
-- 対象: auth.usersの作成から2時間以上経過していて、かつ以下の
-- いずれにも一度も登場しない(=一度も実際にチームへ参加した実績が無い)アカウント。
-- - team_memberships(現在どのチームにも所属していない)
-- - audit_logs(target_id/actor_idとして、過去にメンバー削除・ロール変更等の
--   対象/実行者になったことが無い。実機確認で「チームから削除された既存メンバー」は
--   team_membershipsの行が物理削除される(remove_team_member())ため、
--   team_membershipsの有無だけでは「退会済みの既存ユーザー」と「登録放棄」を
--   区別できない。audit_logsには削除時の記録が残るため、これを安全装置として使う)
-- - invites(used_by/created_byとして、過去に招待を受諾した、または自分で
--   招待を発行したことが無い)
-- これらいずれかに該当する場合は、現在team_membershipsが0件であっても
-- 「過去に実在していた正規のアカウント」とみなし、絶対に削除しない。
create or replace function public.cleanup_abandoned_signups()
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  delete from auth.users u
  where u.created_at < now() - interval '2 hours'
    and not exists (select 1 from public.team_memberships tm where tm.user_id = u.id)
    and not exists (
      select 1 from public.audit_logs al
      where al.target_id = u.id or al.actor_id = u.id
    )
    and not exists (
      select 1 from public.invites inv
      where inv.used_by = u.id or inv.created_by = u.id
    );
end;
$$;

create extension if not exists pg_cron;

select cron.schedule(
  'cleanup-abandoned-signups',
  '*/15 * * * *',
  $$select public.cleanup_abandoned_signups();$$
);
