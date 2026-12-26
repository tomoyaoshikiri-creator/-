-- 検定の各級(level_index)ごとに「内容」(やるべき練習メニュー)と「ひとこと」(合格すると/注意点など)
-- を自由記述で持てるようにする。level_namesと同じくlevel_indexをキーにしたjsonbで持つ。
-- 既存のskill_tests_select/skill_tests_update RLSがそのまま適用されるため、新規のRLSは不要
-- (閲覧は検定を見られる人全員、編集は指導者・管理者のみ)。
alter table public.skill_tests
  add column level_details jsonb not null default '{}'::jsonb;
