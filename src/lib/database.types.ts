// supabase/migrations/0001_init.sql のスキーマに対応する手書きの型定義
// (実プロジェクト作成後は `supabase gen types typescript` で自動生成した内容に置き換えてよい)

export type Role = "一般" | "運営" | "指導者" | "管理者";
export type UserStatus = "アクティブ" | "休止";
export type ScheduleType = "practice" | "game" | "event" | "other";
// 種別が"game"の予定にのみ意味を持つ区分。試合記録・試合結果一覧の絞り込みにも使う。
export type GameCategory = "練習試合" | "公式戦";
// 種別が"game"の予定にのみ意味を持つ。アウェイは車出し、ホームは会場設営のヒアリングになる。
export type VenueType = "ホーム" | "アウェイ";
export type NoticeAudience = "全員" | "指導者のみ" | "運営以上" | "学年指定";
// プラン体系(詳細はsrc/lib/plan.tsのPLAN_CONFIGを参照)。
// お試し/中間/フル/フルプラスはセルフ契約可能な通常販売プラン。
// Maxは正式販売プランだが個別見積もり制(セルフ契約不可、Stripe申し込み導線には出さない)。
// max_partnerはモニター・開発協力チーム向けの非売品、signature_editionは
// 都賀ビクトリーズ専用の完全非売品(いずれも運営が手動で付与する)。
export type TeamPlan = "お試し" | "中間" | "フル" | "フルプラス" | "Max" | "max_partner" | "signature_edition";
// チーム作成時に選ぶ競技。バスケットボール・ミニバスケットボールは同じ詳細スタッツ機能
// (クォーター制StatPad)を使うが、3ポイントの有無だけが異なる(src/lib/sport.ts参照)。
// それ以外の競技はチームが自由に定義するカスタムスタッツ項目を使う。
export type TeamSport =
  | "バスケットボール"
  | "ミニバスケットボール"
  | "サッカー"
  | "フットサル"
  | "野球"
  | "ハンドボール"
  | "ラグビー"
  | "バレーボール";
// チーム作成時に選ぶ年代カテゴリー。「ミニバスケットボール」は小学生カテゴリー専用
// (src/lib/category.ts参照)。「その他」は学年概念を持たない(Grade自体を使わない)。
export type TeamCategory = "小学生" | "中学生" | "高校生" | "大学生" | "その他";
// 出欠登録リマインドの種類。baseline_2daysは全種別共通(予定日2日前)、
// deadline_day/week_beforeは試合・イベントでattendance_deadlineを設定した場合のみ発火する。
export type ReminderType = "baseline_2days" | "deadline_day" | "week_before";
// 練習は4択(出席・欠席・遅刻早退・見学)、試合は画面上は出席・欠席の2択のみ(UI側で制御)。
export type AttendanceStatus = "出席" | "欠席" | "遅刻早退" | "見学";
export type YesNo = "あり" | "なし";
export type CarStatus = "可" | "不可";
export type PlayerStatus = "在籍" | "休部" | "退団" | "OB・OG";
// 重要通知のメールフォールバック(email_notifications、B-4)の記録対象イベント種別。
export type EmailNotificationEvent =
  | "invite_issued"
  | "attendance_deadline"
  | "billing_payment_failed"
  | "team_deletion_warning"
  | "dues_unpaid_reminder";
// 監査ログ(audit_logs)の記録対象イベント種別(B-3)。data_exportは将来のデータ
// エクスポート機能(B-6)向けに予約済みだが、現時点では発行箇所がない。
export type AuditAction =
  | "role_changed"
  | "invite_issued"
  | "invite_revoked"
  | "member_removed"
  | "team_leave"
  | "team_deletion_requested"
  | "ai_analysis_generated"
  | "billing_plan_changed"
  | "billing_subscription_canceled"
  | "data_export"
  | "players_bulk_imported"
  | "poll_voter_identity_viewed"
  | "member_profile_edited";
export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];
// 選手登録時に選べる学年(在籍中の選手のみ)。絶対値の17段階スケール
// (0=未就学,1-6=小学1-6年,7-9=中学1-3年,10-12=高校1-3年,13-16=大学1-4年、
// src/lib/category.ts参照)。OB・OGは年度更新のたびに卒団からの経過年数として
// 卒業学年より先の値(文字列)まで内部的に伸びていく。
export type Grade =
  | "0" | "1" | "2" | "3" | "4" | "5" | "6"
  | "7" | "8" | "9" | "10" | "11" | "12" | "13" | "14" | "15" | "16";
export type Position =
  | "PG" | "SG" | "SF" | "PF" | "C"                          // バスケットボール・ミニバスケットボール共通
  | "GK" | "DF" | "MF" | "FW"                                  // サッカー・フットサル共通
  | "投" | "捕" | "一" | "二" | "三" | "遊" | "左" | "中" | "右"  // 野球(投手/捕手/一塁/二塁/三塁/遊撃/左翼/中堅/右翼)
  | "S" | "OH" | "MB" | "OP" | "L"                             // バレーボール(セッター/アウトサイドヒッター/ミドルブロッカー/オポジット/リベロ)
  | "LB" | "CB" | "RB" | "LW" | "RW" | "PV"                    // ハンドボール(GKは共通、左右バック/センターバック/左右サイド/ピボット)
  | "PR" | "HO" | "LO" | "FL" | "N8" | "SH" | "SO" | "CTB" | "WTB" | "FB"; // ラグビー(プロップ/フッカー/ロック/フランカー/No8/SH/SO/センター/ウイング/フルバック)
export type AttachmentKind = "対戦表" | "配車表" | "その他";
export type ReactionType = "thumbs_up" | "ok_gesture" | "bow" | "pray";
export type StatEvent =
  | "fg_make"
  | "fg_miss"
  | "three_make"
  | "three_miss"
  | "ft_make"
  | "ft_miss"
  | "reb_off"
  | "reb_def"
  | "ast"
  | "stl"
  | "blk"
  | "tov"
  | "fouls";

export interface Database {
  public: {
    Tables: {
      teams: {
        Row: {
          id: string;
          name: string;
          slug: string;
          theme_primary: string | null;
          theme_accent: string | null;
          logo_path: string | null;
          plan: TeamPlan;
          sport: TeamSport;
          category: TeamCategory;
          // ホーム画面に表示するチーム目標(シーズンのスローガンなど)。未設定はnull。
          team_goal: string | null;
          // 選手に紐づいていない一般・運営メンバーにも「自分」名義の出欠登録を
          // 求めるかどうか。デフォルトtrue。
          require_unlinked_guardian_attendance: boolean;
          storage_limit_bytes: number;
          stripe_customer_id: string | null;
          stripe_subscription_id: string | null;
          // StripeのSubscription.statusをそのまま保持する
          // (active/trialing/past_due/canceled/unpaid/incomplete/incomplete_expired等)。
          subscription_status: string | null;
          // 退会申請日時(nullなら通常運用中)。設定後7日間は取り消し可能で、
          // 経過後は日次バッチが完全削除する。書き込みはservice_role経由のみ。
          deletion_requested_at: string | null;
          deletion_requested_by: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          name: string;
          slug?: string;
          theme_primary?: string | null;
          theme_accent?: string | null;
          logo_path?: string | null;
          plan?: TeamPlan;
          sport?: TeamSport;
          category?: TeamCategory;
          team_goal?: string | null;
          require_unlinked_guardian_attendance?: boolean;
          storage_limit_bytes?: number;
          stripe_customer_id?: string | null;
          stripe_subscription_id?: string | null;
          subscription_status?: string | null;
          deletion_requested_at?: string | null;
          deletion_requested_by?: string | null;
          created_at?: string;
        };
        Update: Partial<{
          name: string;
          theme_primary: string | null;
          theme_accent: string | null;
          logo_path: string | null;
          plan: TeamPlan;
          sport: TeamSport;
          category: TeamCategory;
          team_goal: string | null;
          require_unlinked_guardian_attendance: boolean;
          storage_limit_bytes: number;
          stripe_customer_id: string | null;
          stripe_subscription_id: string | null;
          subscription_status: string | null;
          deletion_requested_at: string | null;
          deletion_requested_by: string | null;
        }>;
        Relationships: [];
      };
      stripe_webhook_events: {
        Row: {
          id: string;
          type: string;
          payload_hash: string;
          status: "processing" | "succeeded" | "failed";
          created_at: string;
          processed_at: string | null;
        };
        Insert: {
          id: string;
          type: string;
          payload_hash: string;
          status?: "processing" | "succeeded" | "failed";
          created_at?: string;
          processed_at?: string | null;
        };
        Update: Partial<{
          status: "processing" | "succeeded" | "failed";
          processed_at: string | null;
        }>;
        Relationships: [];
      };
      team_billing_subscriptions: {
        Row: {
          id: string;
          team_id: string;
          platform: "stripe" | "apple" | "google";
          external_subscription_id: string;
          plan: "お試し" | "中間" | "フル" | "フルプラス";
          status: "active" | "canceled";
          current_period_end: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          team_id: string;
          platform: "stripe" | "apple" | "google";
          external_subscription_id: string;
          plan: "お試し" | "中間" | "フル" | "フルプラス";
          status: "active" | "canceled";
          current_period_end?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<{
          plan: "お試し" | "中間" | "フル" | "フルプラス";
          status: "active" | "canceled";
          current_period_end: string | null;
          updated_at: string;
        }>;
        Relationships: [];
      };
      audit_logs: {
        Row: {
          id: string;
          team_id: string;
          actor_id: string | null;
          action: AuditAction;
          target_type: string | null;
          target_id: string | null;
          detail: Json;
          created_at: string;
        };
        Insert: {
          id?: string;
          team_id: string;
          actor_id?: string | null;
          action: AuditAction;
          target_type?: string | null;
          target_id?: string | null;
          detail?: Json;
          created_at?: string;
        };
        Update: Partial<{
          detail: Json;
        }>;
        Relationships: [];
      };
      email_notifications: {
        Row: {
          id: string;
          team_id: string;
          recipient_email: string;
          event_type: EmailNotificationEvent;
          subject: string;
          html_body: string;
          status: "sent" | "failed";
          resend_message_id: string | null;
          last_error: string | null;
          attempt_count: number;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          team_id: string;
          recipient_email: string;
          event_type: EmailNotificationEvent;
          subject: string;
          html_body: string;
          status: "sent" | "failed";
          resend_message_id?: string | null;
          last_error?: string | null;
          attempt_count?: number;
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<{
          status: "sent" | "failed";
          resend_message_id: string | null;
          last_error: string | null;
          attempt_count: number;
          updated_at: string;
        }>;
        Relationships: [];
      };
      account_deletion_requests: {
        Row: {
          user_id: string;
          requested_at: string;
        };
        Insert: {
          user_id: string;
          requested_at?: string;
        };
        Update: Partial<{
          requested_at: string;
        }>;
        Relationships: [];
      };
      push_notify_rate_limits: {
        Row: {
          user_id: string;
          window_started_at: string;
          count: number;
        };
        Insert: {
          user_id: string;
          window_started_at?: string;
          count?: number;
        };
        Update: Partial<{
          window_started_at: string;
          count: number;
        }>;
        Relationships: [];
      };
      rate_limit_events: {
        Row: {
          id: number;
          event_type: string;
          key: string;
          created_at: string;
        };
        Insert: {
          id?: number;
          event_type: string;
          key: string;
          created_at?: string;
        };
        Update: Record<string, never>;
        Relationships: [];
      };
      profiles: {
        Row: {
          id: string;
          team_id: string;
          name: string;
          role: Role;
          status: UserStatus;
          email: string | null;
          // 月日のみ使う(年はダミー)。選手のbirthdayと同じ扱い。
          birthday: string | null;
          created_at: string;
          agreed_terms_version: string | null;
          agreed_terms_at: string | null;
        };
        Insert: {
          id: string;
          team_id: string;
          name: string;
          role?: Role;
          status?: UserStatus;
          email?: string | null;
          birthday?: string | null;
          created_at?: string;
          agreed_terms_version?: string | null;
          agreed_terms_at?: string | null;
        };
        Update: Partial<{
          name: string;
          role: Role;
          status: UserStatus;
          birthday: string | null;
        }>;
        Relationships: [];
      };
      team_memberships: {
        Row: {
          id: string;
          user_id: string;
          team_id: string;
          role: Role;
          status: UserStatus;
          joined_at: string;
          last_active_at: string | null;
        };
        Insert: {
          id?: string;
          user_id: string;
          team_id: string;
          role?: Role;
          status?: UserStatus;
          joined_at?: string;
          last_active_at?: string | null;
        };
        Update: Record<string, never>;
        Relationships: [];
      };
      invites: {
        Row: {
          id: string;
          team_id: string;
          role: "一般" | "指導者";
          token: string;
          created_by: string;
          expires_at: string;
          used_at: string | null;
          used_by: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          team_id: string;
          role: "一般" | "指導者";
          created_by: string;
        };
        Update: Record<string, never>;
        Relationships: [];
      };
      schedules: {
        Row: {
          id: string;
          team_id: string;
          type: ScheduleType;
          title: string;
          date: string;
          start_time: string | null;
          end_time: string | null;
          place: string | null;
          toban: string | null;
          // 対象学年の下限("○年生以上"のみが出欠登録対象になる)。nullは全員対象。
          target_grade_min: string | null;
          // type="game"の予定にのみ意味を持つ(練習試合/公式戦)。それ以外はnull。
          game_category: GameCategory | null;
          // type="game"の予定にのみ意味を持つ(ホーム/アウェイ)。それ以外はnull。
          venue_type: VenueType | null;
          // 練習・イベントの予定で、任意で車出し(乗り合わせ)のヒアリングを集約するかどうか。
          // 試合はvenue_typeでヒアリング内容が決まるため、この列は無視する。
          collect_car_info: boolean;
          // 試合・イベントのみ任意で設定できる出欠登録の期限日。未設定でも予定日2日前の
          // 共通リマインドでカバーされる(src/app/api/cron/attendance-reminders/route.ts参照)。
          attendance_deadline: string | null;
          // 出欠登録リマインドをこの予定で送るかどうか(既定true、全種別対象)。
          send_attendance_reminders: boolean;
          // 4月始まりの自動判定を上書きする年度(nullなら自動判定)。type="game"の予定にのみ意味を持つ。
          fiscal_year_override: number | null;
          // この予定で出欠登録そのものを求めるかどうか(既定true)。練習・試合・イベントは
          // 常にtrue固定で、type="other"の予定のみUI側で編集可能。falseの予定は出欠登録
          // フォーム・出欠一覧・リマインド・ホームの「要対応」集計のいずれにも出さない。
          requires_attendance: boolean;
          // 終日の予定かどうか(既定false、全種別対象)。trueの予定はstart_time/end_timeを
          // 使わず(登録・編集フォーム側でnullにする)、一覧・詳細では「終日」と表示する。
          is_all_day: boolean;
          // 自由記述のメモ欄。読める人(そのチームの全ロール)なら誰でも書き換えられる
          // (他の項目と同じくschedules_update RLSに乗るだけで、専用の権限制御は無い)。
          memo: string | null;
          created_by: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          team_id: string;
          type: ScheduleType;
          title: string;
          date: string;
          start_time?: string | null;
          end_time?: string | null;
          place?: string | null;
          toban?: string | null;
          target_grade_min?: string | null;
          game_category?: GameCategory | null;
          venue_type?: VenueType | null;
          collect_car_info?: boolean;
          attendance_deadline?: string | null;
          send_attendance_reminders?: boolean;
          fiscal_year_override?: number | null;
          requires_attendance?: boolean;
          is_all_day?: boolean;
          memo?: string | null;
          created_by?: string | null;
        };
        Update: Partial<Database["public"]["Tables"]["schedules"]["Insert"] & { updated_at: string }>;
        Relationships: [];
      };
      attendances: {
        Row: {
          id: string;
          schedule_id: string;
          user_id: string;
          player_id: string | null;
          status: AttendanceStatus;
          accompany: YesNo | null;
          accompany_count: number | null;
          car: CarStatus | null;
          seats: number | null;
          setup_available: YesNo | null;
          setup_count: number | null;
          note: string | null;
          updated_at: string;
        };
        Insert: {
          id?: string;
          schedule_id: string;
          user_id: string;
          player_id?: string | null;
          status: AttendanceStatus;
          accompany?: YesNo | null;
          accompany_count?: number | null;
          car?: CarStatus | null;
          seats?: number | null;
          setup_available?: YesNo | null;
          setup_count?: number | null;
          note?: string | null;
        };
        Update: Partial<Database["public"]["Tables"]["attendances"]["Insert"]>;
        Relationships: [];
      };
      notices: {
        Row: {
          id: string;
          team_id: string;
          title: string;
          body: string | null;
          sender_id: string | null;
          created_at: string;
          updated_at: string;
          audience: NoticeAudience;
          target_grade_min: string | null;
          // "YYYY-MM"。NEWSの分類用の表示対象年月(公開予約・表示開始日時ではない)。
          display_year_month: string;
          // 任意。同一チーム内の既存予定への紐づけ(最大1件)。予定削除時はnullに戻る
          // (on delete set null、NEWS本体は削除されない)。
          related_schedule_id: string | null;
        };
        Insert: {
          id?: string;
          team_id: string;
          title: string;
          body?: string | null;
          sender_id?: string | null;
          audience?: NoticeAudience;
          target_grade_min?: string | null;
          display_year_month: string;
          related_schedule_id?: string | null;
        };
        Update: Partial<{
          title: string;
          body: string | null;
          audience: NoticeAudience;
          target_grade_min: string | null;
          updated_at: string;
          display_year_month: string;
          related_schedule_id: string | null;
        }>;
        Relationships: [];
      };
      notice_attachments: {
        Row: {
          id: string;
          notice_id: string;
          kind: AttachmentKind;
          storage_path: string;
          file_name: string;
          size_bytes: number;
          thumbnail_path: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          notice_id: string;
          kind: AttachmentKind;
          storage_path: string;
          file_name: string;
          size_bytes?: number;
          thumbnail_path?: string | null;
        };
        Update: Record<string, never>;
        Relationships: [];
      };
      daily_report_attachments: {
        Row: {
          id: string;
          daily_report_id: string;
          storage_path: string;
          file_name: string;
          size_bytes: number;
          created_at: string;
        };
        Insert: {
          id?: string;
          daily_report_id: string;
          storage_path: string;
          file_name: string;
          size_bytes?: number;
        };
        Update: Record<string, never>;
        Relationships: [];
      };
      report_attachments: {
        Row: {
          id: string;
          report_id: string;
          storage_path: string;
          file_name: string;
          size_bytes: number;
          created_at: string;
        };
        Insert: {
          id?: string;
          report_id: string;
          storage_path: string;
          file_name: string;
          size_bytes?: number;
        };
        Update: Record<string, never>;
        Relationships: [];
      };
      library_categories: {
        Row: {
          id: string;
          team_id: string;
          name: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          team_id: string;
          name: string;
        };
        Update: Partial<{
          name: string;
        }>;
        Relationships: [];
      };
      library_folders: {
        Row: {
          id: string;
          team_id: string;
          parent_folder_id: string | null;
          name: string;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          team_id: string;
          parent_folder_id?: string | null;
          name: string;
        };
        Update: Partial<{
          parent_folder_id: string | null;
          name: string;
          updated_at: string;
        }>;
        Relationships: [];
      };
      library_items: {
        Row: {
          id: string;
          team_id: string;
          uploader_id: string | null;
          category_id: string | null;
          folder_id: string | null;
          title: string;
          allowed_roles: string[];
          created_at: string;
        };
        Insert: {
          id?: string;
          team_id: string;
          uploader_id?: string | null;
          category_id?: string | null;
          folder_id?: string | null;
          title: string;
          allowed_roles?: string[];
        };
        Update: Partial<{
          category_id: string | null;
          folder_id: string | null;
          title: string;
          allowed_roles: string[];
        }>;
        Relationships: [];
      };
      library_files: {
        Row: {
          id: string;
          library_item_id: string;
          storage_path: string;
          file_name: string;
          size_bytes: number;
          thumbnail_path: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          library_item_id: string;
          storage_path: string;
          file_name: string;
          size_bytes?: number;
          thumbnail_path?: string | null;
        };
        Update: Record<string, never>;
        Relationships: [];
      };
      reports: {
        Row: {
          id: string;
          team_id: string;
          author_id: string | null;
          date: string;
          body: string;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          team_id: string;
          author_id?: string | null;
          date: string;
          body: string;
        };
        Update: Partial<{
          date: string;
          body: string;
          updated_at: string;
        }>;
        Relationships: [];
      };
      report_reactions: {
        Row: {
          id: string;
          team_id: string;
          report_id: string;
          profile_id: string;
          reaction_type: ReactionType;
          created_at: string;
        };
        Insert: {
          id?: string;
          team_id: string;
          report_id: string;
          profile_id: string;
          reaction_type: ReactionType;
        };
        Update: Record<string, never>;
        Relationships: [];
      };
      report_comments: {
        Row: {
          id: string;
          team_id: string;
          report_id: string;
          profile_id: string;
          body: string;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          team_id: string;
          report_id: string;
          profile_id: string;
          body: string;
        };
        Update: Partial<{
          body: string;
          updated_at: string;
        }>;
        Relationships: [];
      };
      daily_reports: {
        Row: {
          id: string;
          team_id: string;
          author_id: string | null;
          date: string;
          body: string;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          team_id: string;
          author_id?: string | null;
          date: string;
          body: string;
        };
        Update: Partial<{
          date: string;
          body: string;
          updated_at: string;
        }>;
        Relationships: [];
      };
      daily_report_reactions: {
        Row: {
          id: string;
          team_id: string;
          daily_report_id: string;
          profile_id: string;
          reaction_type: ReactionType;
          created_at: string;
        };
        Insert: {
          id?: string;
          team_id: string;
          daily_report_id: string;
          profile_id: string;
          reaction_type: ReactionType;
        };
        Update: Record<string, never>;
        Relationships: [];
      };
      daily_report_comments: {
        Row: {
          id: string;
          team_id: string;
          daily_report_id: string;
          profile_id: string;
          body: string;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          team_id: string;
          daily_report_id: string;
          profile_id: string;
          body: string;
        };
        Update: Partial<{
          body: string;
          updated_at: string;
        }>;
        Relationships: [];
      };
      report_comment_reactions: {
        Row: {
          id: string;
          team_id: string;
          comment_id: string;
          profile_id: string;
          reaction_type: ReactionType;
          created_at: string;
        };
        Insert: {
          id?: string;
          team_id: string;
          comment_id: string;
          profile_id: string;
          reaction_type: ReactionType;
        };
        Update: Record<string, never>;
        Relationships: [];
      };
      daily_report_comment_reactions: {
        Row: {
          id: string;
          team_id: string;
          comment_id: string;
          profile_id: string;
          reaction_type: ReactionType;
          created_at: string;
        };
        Insert: {
          id?: string;
          team_id: string;
          comment_id: string;
          profile_id: string;
          reaction_type: ReactionType;
        };
        Update: Record<string, never>;
        Relationships: [];
      };
      players: {
        Row: {
          id: string;
          team_id: string;
          sei: string;
          mei: string;
          sei_kana: string | null;
          mei_kana: string | null;
          // OB・OGは年度更新のたびに増え続けるため "6" を超える値もあり得る
          grade: string | null;
          number: string | null;
          positions: Position[];
          status: PlayerStatus;
          birthday: string | null;
          birthday_visible: boolean;
          created_at: string;
        };
        Insert: {
          id?: string;
          team_id: string;
          sei: string;
          mei: string;
          sei_kana?: string | null;
          mei_kana?: string | null;
          grade?: Grade | null;
          number?: string | null;
          positions?: Position[];
          status?: PlayerStatus;
          birthday?: string | null;
          birthday_visible?: boolean;
        };
        Update: Partial<Omit<Database["public"]["Tables"]["players"]["Insert"], "grade">> & {
          // 編集画面からOB・OGの経過年数(6超)を直接入力できるようUpdateだけ広げる
          grade?: string | null;
          status?: PlayerStatus;
        };
        Relationships: [];
      };
      player_guardians: {
        Row: {
          id: string;
          team_id: string;
          player_id: string;
          profile_id: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          team_id: string;
          player_id: string;
          profile_id: string;
        };
        Update: Record<string, never>;
        Relationships: [];
      };
      player_notes: {
        Row: {
          id: string;
          team_id: string;
          player_id: string;
          author_id: string | null;
          body: string;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          team_id: string;
          player_id: string;
          author_id?: string | null;
          body: string;
        };
        Update: Partial<{
          body: string;
          updated_at: string;
        }>;
        Relationships: [];
      };
      player_note_reactions: {
        Row: {
          id: string;
          team_id: string;
          note_id: string;
          profile_id: string;
          reaction_type: ReactionType;
          created_at: string;
        };
        Insert: {
          id?: string;
          team_id: string;
          note_id: string;
          profile_id: string;
          reaction_type: ReactionType;
        };
        Update: Record<string, never>;
        Relationships: [];
      };
      game_match_notes: {
        Row: {
          id: string;
          team_id: string;
          game_match_id: string;
          author_id: string | null;
          body: string;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          team_id: string;
          game_match_id: string;
          author_id?: string | null;
          body: string;
        };
        Update: Partial<{
          body: string;
          updated_at: string;
        }>;
        Relationships: [];
      };
      game_match_note_reactions: {
        Row: {
          id: string;
          team_id: string;
          note_id: string;
          profile_id: string;
          reaction_type: ReactionType;
          created_at: string;
        };
        Insert: {
          id?: string;
          team_id: string;
          note_id: string;
          profile_id: string;
          reaction_type: ReactionType;
        };
        Update: Record<string, never>;
        Relationships: [];
      };
      notice_reactions: {
        Row: {
          id: string;
          team_id: string;
          notice_id: string;
          profile_id: string;
          reaction_type: ReactionType;
          created_at: string;
        };
        Insert: {
          id?: string;
          team_id: string;
          notice_id: string;
          profile_id: string;
          reaction_type: ReactionType;
        };
        Update: Record<string, never>;
        Relationships: [];
      };
      game_matches: {
        Row: {
          id: string;
          team_id: string;
          schedule_id: string;
          game_number: number;
          opponent: string | null;
          team_score: number | null;
          opponent_score: number | null;
          score_photo_path: string | null;
          video_url: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          team_id: string;
          schedule_id: string;
          game_number: number;
          opponent?: string | null;
          team_score?: number | null;
          opponent_score?: number | null;
          score_photo_path?: string | null;
          video_url?: string | null;
        };
        Update: Partial<Database["public"]["Tables"]["game_matches"]["Insert"]>;
        Relationships: [];
      };
      game_opponent_players: {
        Row: {
          id: string;
          team_id: string;
          match_id: string;
          number: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          team_id: string;
          match_id: string;
          number: string;
        };
        Update: Record<string, never>;
        Relationships: [];
      };
      game_opponent_records: {
        Row: {
          id: string;
          team_id: string;
          match_id: string;
          quarter: number;
          starter_opponent_player_ids: string[];
          sub_opponent_player_ids: string[];
          updated_at: string;
        };
        Insert: {
          id?: string;
          team_id: string;
          match_id: string;
          quarter: number;
          starter_opponent_player_ids?: string[];
          sub_opponent_player_ids?: string[];
        };
        Update: Partial<Database["public"]["Tables"]["game_opponent_records"]["Insert"]>;
        Relationships: [];
      };
      game_opponent_stat_lines: {
        Row: {
          id: string;
          team_id: string;
          match_id: string;
          opponent_player_id: string;
          fg_made: number;
          fg_att: number;
          three_made: number;
          three_att: number;
          ft_made: number;
          ft_att: number;
          pts: number;
          reb_off: number;
          reb_def: number;
          ast: number;
          blk: number;
          stl: number;
          tov: number;
          fouls: number;
          reb: number;
          eff: number;
          updated_at: string;
        };
        Insert: {
          id?: string;
          team_id: string;
          match_id: string;
          opponent_player_id: string;
        };
        Update: Record<string, never>;
        Relationships: [];
      };
      game_opponent_stat_events: {
        Row: {
          id: string;
          team_id: string;
          match_id: string;
          opponent_player_id: string;
          quarter: number;
          event: StatEvent;
          delta: number;
          created_at: string;
        };
        Insert: {
          id?: string;
          team_id: string;
          match_id: string;
          opponent_player_id: string;
          quarter: number;
          event: StatEvent;
          delta: number;
        };
        Update: { quarter?: number };
        Relationships: [];
      };
      practice_menus: {
        Row: {
          id: string;
          team_id: string;
          schedule_id: string;
          theme: string | null;
          content: string | null;
          created_by: string | null;
          updated_at: string;
          position: number;
        };
        Insert: {
          id?: string;
          team_id: string;
          schedule_id: string;
          theme?: string | null;
          content?: string | null;
          created_by?: string | null;
          position?: number;
        };
        Update: Partial<{
          theme: string | null;
          content: string | null;
          position: number;
        }>;
        Relationships: [];
      };
      game_records: {
        Row: {
          id: string;
          team_id: string;
          match_id: string;
          quarter: number;
          starter_player_ids: string[];
          sub_player_ids: string[];
          updated_at: string;
        };
        Insert: {
          id?: string;
          team_id: string;
          match_id: string;
          quarter: number;
          starter_player_ids?: string[];
          sub_player_ids?: string[];
        };
        Update: Partial<Database["public"]["Tables"]["game_records"]["Insert"]>;
        Relationships: [];
      };
      game_player_stat_lines: {
        Row: {
          id: string;
          team_id: string;
          match_id: string;
          player_id: string;
          fg_made: number;
          fg_att: number;
          three_made: number;
          three_att: number;
          ft_made: number;
          ft_att: number;
          pts: number;
          reb_off: number;
          reb_def: number;
          ast: number;
          blk: number;
          stl: number;
          tov: number;
          fouls: number;
          reb: number;
          eff: number;
          updated_at: string;
        };
        Insert: {
          id?: string;
          team_id: string;
          match_id: string;
          player_id: string;
        };
        Update: Record<string, never>;
        Relationships: [];
      };
      game_stat_events: {
        Row: {
          id: string;
          team_id: string;
          match_id: string;
          player_id: string;
          quarter: number;
          event: StatEvent;
          delta: number;
          created_at: string;
        };
        Insert: {
          id?: string;
          team_id: string;
          match_id: string;
          player_id: string;
          quarter: number;
          event: StatEvent;
          delta: number;
        };
        Update: { quarter?: number };
        Relationships: [];
      };
      game_timeout_events: {
        Row: {
          id: string;
          team_id: string;
          match_id: string;
          side: "own" | "opponent";
          quarter: number;
          created_at: string;
        };
        Insert: {
          id?: string;
          team_id: string;
          match_id: string;
          side: "own" | "opponent";
          quarter: number;
        };
        Update: Record<string, never>;
        Relationships: [];
      };
      team_stat_categories: {
        Row: {
          id: string;
          team_id: string;
          name: string;
          position: number;
          evaluation_direction: "HIGHER_IS_BETTER" | "LOWER_IS_BETTER" | "NEUTRAL" | null;
          unit: string | null;
          description: string | null;
          aggregation_type: "SUM" | "AVERAGE" | "RATE" | "NEUTRAL" | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          team_id: string;
          name: string;
          position?: number;
          evaluation_direction?: "HIGHER_IS_BETTER" | "LOWER_IS_BETTER" | "NEUTRAL" | null;
          unit?: string | null;
          description?: string | null;
          aggregation_type?: "SUM" | "AVERAGE" | "RATE" | "NEUTRAL" | null;
        };
        Update: Partial<{
          name: string;
          position: number;
          evaluation_direction: "HIGHER_IS_BETTER" | "LOWER_IS_BETTER" | "NEUTRAL" | null;
          unit: string | null;
          description: string | null;
          aggregation_type: "SUM" | "AVERAGE" | "RATE" | "NEUTRAL" | null;
        }>;
        Relationships: [];
      };
      game_player_stat_entries: {
        Row: {
          id: string;
          team_id: string;
          match_id: string;
          player_id: string;
          category_id: string;
          value: number;
          updated_at: string;
        };
        Insert: {
          id?: string;
          team_id: string;
          match_id: string;
          player_id: string;
          category_id: string;
          value?: number;
        };
        Update: Partial<{
          value: number;
        }>;
        Relationships: [];
      };
      skill_tests: {
        Row: {
          id: string;
          team_id: string;
          name: string;
          kyu_count: number;
          dan_count: number;
          // 各段の中に持たせる級(サブランク)の数。0の場合は段はサブランクなしの単一ランク。
          dan_kyu_count: number;
          // 級・段それぞれの呼び方(既定は「級」「段」)。
          kyu_label: string;
          dan_label: string;
          // 段を番号(初段/2段…)ではなく名前付きチャプターのリストとして扱う場合の設定。
          // 空配列の場合は、これまで通りdan_count/dan_kyu_countによる番号付きの段になる。
          // urlは任意で、お手本動画・写真集等そのチャプターに紐づく参考リンク。
          chapters: { name: string; kyu_count: number; url?: string }[];
          // level_indexをキーにしたカスタム名(未設定/空文字の場合は自動採番のラベルにフォールバック)。
          level_names: Record<string, string>;
          // level_indexをキーにした各級の内容(content)・ひとこと(reward。合格すると/注意点など)。
          // 未設定のlevel_indexはキー自体が存在しない。
          level_details: Record<string, { content: string; reward: string }>;
          created_at: string;
        };
        Insert: {
          id?: string;
          team_id: string;
          name: string;
          kyu_count?: number;
          dan_count?: number;
          dan_kyu_count?: number;
          kyu_label?: string;
          dan_label?: string;
          chapters?: { name: string; kyu_count: number; url?: string }[];
          level_names?: Record<string, string>;
          level_details?: Record<string, { content: string; reward: string }>;
        };
        Update: Partial<{
          name: string;
          kyu_count: number;
          dan_count: number;
          dan_kyu_count: number;
          kyu_label: string;
          dan_label: string;
          chapters: { name: string; kyu_count: number; url?: string }[];
          level_names: Record<string, string>;
          level_details: Record<string, { content: string; reward: string }>;
        }>;
        Relationships: [];
      };
      player_skill_test_progress: {
        Row: {
          id: string;
          team_id: string;
          player_id: string;
          skill_test_id: string;
          level_index: number;
          level_label: string;
          achieved_on: string;
          recorded_by: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          team_id: string;
          player_id: string;
          skill_test_id: string;
          level_index: number;
          level_label?: string;
          achieved_on?: string;
          recorded_by?: string | null;
        };
        Update: Record<string, never>;
        Relationships: [];
      };
      skill_test_promotion_requests: {
        Row: {
          id: string;
          team_id: string;
          player_id: string;
          skill_test_id: string;
          target_level_index: number;
          target_level_label: string;
          is_dan: boolean;
          progress_id: string | null;
          requested_by: string;
          status: "pending" | "approved" | "rejected";
          reject_reason: string | null;
          decided_by: string | null;
          decided_at: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          team_id: string;
          player_id: string;
          skill_test_id: string;
          target_level_index: number;
          target_level_label: string;
          is_dan: boolean;
          progress_id?: string | null;
          requested_by: string;
          status?: "pending" | "approved" | "rejected";
        };
        Update: {
          status?: "pending" | "approved" | "rejected";
          reject_reason?: string | null;
        };
        Relationships: [];
      };
      sports_test_records: {
        Row: {
          id: string;
          team_id: string;
          player_id: string;
          fiscal_year: number;
          quarter: number;
          wingspan_cm: number | null;
          sprint20m_1: number | null;
          sprint20m_2: number | null;
          long_jump_1: number | null;
          long_jump_2: number | null;
          change_direction_run_1: number | null;
          change_direction_run_2: number | null;
          lane_agility_1: number | null;
          lane_agility_2: number | null;
          side_step_1: number | null;
          side_step_2: number | null;
          shuttle_20m_x3: number | null;
          beep_test_reps: number | null;
          back_fist_right: number | null;
          back_fist_left: number | null;
          ball_throw_1: number | null;
          ball_throw_2: number | null;
          course_dribble_dominant_1: number | null;
          course_dribble_dominant_2: number | null;
          course_dribble_opposite_1: number | null;
          course_dribble_opposite_2: number | null;
          ft_golf: number | null;
          paint_shot: number | null;
          not_conducted: boolean;
          recorded_by: string | null;
          updated_at: string;
        };
        Insert: {
          id?: string;
          team_id: string;
          player_id: string;
          fiscal_year: number;
          quarter: number;
          not_conducted?: boolean;
          wingspan_cm?: number | null;
          sprint20m_1?: number | null;
          sprint20m_2?: number | null;
          long_jump_1?: number | null;
          long_jump_2?: number | null;
          change_direction_run_1?: number | null;
          change_direction_run_2?: number | null;
          lane_agility_1?: number | null;
          lane_agility_2?: number | null;
          side_step_1?: number | null;
          side_step_2?: number | null;
          shuttle_20m_x3?: number | null;
          beep_test_reps?: number | null;
          back_fist_right?: number | null;
          back_fist_left?: number | null;
          ball_throw_1?: number | null;
          ball_throw_2?: number | null;
          course_dribble_dominant_1?: number | null;
          course_dribble_dominant_2?: number | null;
          course_dribble_opposite_1?: number | null;
          course_dribble_opposite_2?: number | null;
          ft_golf?: number | null;
          paint_shot?: number | null;
          recorded_by?: string | null;
        };
        Update: Partial<Omit<Database["public"]["Tables"]["sports_test_records"]["Insert"], "player_id" | "fiscal_year" | "quarter">>;
        Relationships: [];
      };
      player_growth_records: {
        Row: {
          id: string;
          team_id: string;
          player_id: string;
          measured_on: string;
          height_cm: number | null;
          weight_kg: number | null;
          recorded_by: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          team_id: string;
          player_id: string;
          measured_on: string;
          height_cm?: number | null;
          weight_kg?: number | null;
          recorded_by?: string | null;
        };
        Update: Partial<{
          height_cm: number | null;
          weight_kg: number | null;
        }>;
        Relationships: [];
      };
      shooting_drill_records: {
        Row: {
          id: string;
          team_id: string;
          player_id: string;
          drill_key: string;
          recorded_on: string;
          target_points: number;
          time_sec: number;
          three_made: number;
          three_att: number;
          mid_made: number;
          mid_att: number;
          layup_made: number;
          layup_att: number;
          total_points: number;
          shots: boolean[] | null;
          input_method: string;
          recorded_by: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          team_id: string;
          player_id: string;
          drill_key?: string;
          recorded_on: string;
          target_points: number;
          time_sec: number;
          three_made: number;
          three_att: number;
          mid_made: number;
          mid_att: number;
          layup_made: number;
          layup_att: number;
          shots?: boolean[] | null;
          input_method: string;
          recorded_by?: string | null;
        };
        Update: Partial<{
          recorded_on: string;
          target_points: number;
          time_sec: number;
          three_made: number;
          three_att: number;
          mid_made: number;
          mid_att: number;
          layup_made: number;
          layup_att: number;
          shots: boolean[] | null;
          input_method: string;
          updated_at: string;
        }>;
        Relationships: [];
      };
      shaving_drill_records: {
        Row: {
          id: string;
          team_id: string;
          recorded_on: string;
          duration_sec: number;
          move1_count: number;
          move2_count: number;
          move3_count: number;
          move4_count: number;
          recorded_by: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          team_id: string;
          recorded_on: string;
          duration_sec: number;
          move1_count: number;
          move2_count: number;
          move3_count: number;
          move4_count: number;
          recorded_by?: string | null;
        };
        Update: Partial<{
          recorded_on: string;
          duration_sec: number;
          move1_count: number;
          move2_count: number;
          move3_count: number;
          move4_count: number;
          updated_at: string;
        }>;
        Relationships: [];
      };
      team_analysis_notes: {
        Row: {
          id: string;
          team_id: string;
          author_id: string | null;
          body: string;
          source: "staff" | "ai";
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          team_id: string;
          author_id?: string | null;
          body: string;
          source?: "staff" | "ai";
        };
        Update: Partial<{
          body: string;
          updated_at: string;
        }>;
        Relationships: [];
      };
      player_analysis_notes: {
        Row: {
          id: string;
          team_id: string;
          player_id: string;
          author_id: string | null;
          body: string;
          source: "staff" | "ai";
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          team_id: string;
          player_id: string;
          author_id?: string | null;
          body: string;
          source?: "staff" | "ai";
        };
        Update: Partial<{
          body: string;
          updated_at: string;
        }>;
        Relationships: [];
      };
      ai_analysis_usage: {
        Row: {
          id: string;
          team_id: string;
          year_month: string;
          request_id: string;
          status: "reserved" | "succeeded" | "failed";
          reserved_at: string;
          resolved_at: string | null;
          created_by: string | null;
        };
        Insert: never;
        Update: never;
        Relationships: [];
      };
      team_analysis_note_reactions: {
        Row: {
          id: string;
          team_id: string;
          note_id: string;
          profile_id: string;
          reaction_type: ReactionType;
          created_at: string;
        };
        Insert: {
          id?: string;
          team_id: string;
          note_id: string;
          profile_id: string;
          reaction_type: ReactionType;
        };
        Update: Record<string, never>;
        Relationships: [];
      };
      player_analysis_note_reactions: {
        Row: {
          id: string;
          team_id: string;
          note_id: string;
          profile_id: string;
          reaction_type: ReactionType;
          created_at: string;
        };
        Insert: {
          id?: string;
          team_id: string;
          note_id: string;
          profile_id: string;
          reaction_type: ReactionType;
        };
        Update: Record<string, never>;
        Relationships: [];
      };
      tab_last_seen: {
        Row: {
          user_id: string;
          tab: string;
          seen_at: string;
        };
        Insert: {
          user_id: string;
          tab: string;
          seen_at?: string;
        };
        Update: Partial<{
          seen_at: string;
        }>;
        Relationships: [];
      };
      item_last_seen: {
        Row: {
          user_id: string;
          item_type: string;
          item_id: string;
          seen_at: string;
        };
        Insert: {
          user_id: string;
          item_type: string;
          item_id: string;
          seen_at?: string;
        };
        Update: Partial<{
          seen_at: string;
        }>;
        Relationships: [];
      };
      push_subscriptions: {
        Row: {
          id: string;
          user_id: string;
          team_id: string;
          endpoint: string;
          p256dh: string;
          auth_key: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          team_id: string;
          endpoint: string;
          p256dh: string;
          auth_key: string;
          created_at?: string;
        };
        Update: Partial<{
          endpoint: string;
          p256dh: string;
          auth_key: string;
        }>;
        Relationships: [];
      };
      device_push_tokens: {
        Row: {
          id: string;
          user_id: string;
          team_id: string;
          platform: "ios" | "android";
          token: string;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          team_id: string;
          platform: "ios" | "android";
          token: string;
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<{
          token: string;
          updated_at: string;
        }>;
        Relationships: [];
      };
      attendance_reminder_log: {
        Row: {
          id: string;
          schedule_id: string;
          reminder_type: ReminderType;
          sent_at: string;
        };
        Insert: {
          id?: string;
          schedule_id: string;
          reminder_type: ReminderType;
          sent_at?: string;
        };
        Update: Record<string, never>;
        Relationships: [];
      };
      birthday_reminder_log: {
        Row: {
          id: string;
          player_id: string;
          notified_date: string;
          sent_at: string;
        };
        Insert: {
          id?: string;
          player_id: string;
          notified_date: string;
          sent_at?: string;
        };
        Update: Record<string, never>;
        Relationships: [];
      };
      polls: {
        Row: {
          id: string;
          team_id: string;
          created_by: string | null;
          title: string;
          description: string | null;
          multi_select: boolean;
          anonymous: boolean;
          allowed_roles: string[];
          status: "open" | "closed";
          closed_at: string | null;
          closed_by: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          team_id: string;
          created_by?: string | null;
          title: string;
          description?: string | null;
          multi_select?: boolean;
          anonymous?: boolean;
          allowed_roles: string[];
        };
        Update: Partial<{
          title: string;
          description: string | null;
          status: "open" | "closed";
          closed_at: string | null;
          closed_by: string | null;
          updated_at: string;
        }>;
        Relationships: [];
      };
      poll_options: {
        Row: {
          id: string;
          poll_id: string;
          label: string;
          position: number;
          created_at: string;
        };
        Insert: {
          id?: string;
          poll_id: string;
          label: string;
          position?: number;
        };
        Update: Record<string, never>;
        Relationships: [];
      };
      poll_votes: {
        Row: {
          id: string;
          poll_id: string;
          option_id: string;
          voter_id: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          poll_id: string;
          option_id: string;
          voter_id: string;
        };
        Update: Record<string, never>;
        Relationships: [];
      };
      accounting_categories: {
        Row: {
          id: string;
          team_id: string;
          kind: "income" | "expense";
          name: string;
          position: number;
          auto_managed: boolean;
          created_at: string;
        };
        Insert: {
          id?: string;
          team_id: string;
          kind: "income" | "expense";
          name: string;
          position?: number;
          auto_managed?: boolean;
        };
        Update: Partial<{
          kind: "income" | "expense";
          name: string;
          position: number;
          auto_managed: boolean;
        }>;
        Relationships: [];
      };
      accounting_fiscal_years: {
        Row: {
          id: string;
          team_id: string;
          fiscal_year: number;
          closed: boolean;
          closed_at: string | null;
          closed_by: string | null;
          carried_over_amount: number | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          team_id: string;
          fiscal_year: number;
          closed?: boolean;
          closed_at?: string | null;
          closed_by?: string | null;
          carried_over_amount?: number | null;
        };
        Update: Partial<{
          closed: boolean;
          closed_at: string | null;
          closed_by: string | null;
          carried_over_amount: number | null;
        }>;
        Relationships: [];
      };
      accounting_budgets: {
        Row: {
          id: string;
          team_id: string;
          fiscal_year: number;
          category_id: string;
          budgeted_amount: number;
          note: string | null;
          updated_at: string;
        };
        Insert: {
          id?: string;
          team_id: string;
          fiscal_year: number;
          category_id: string;
          budgeted_amount?: number;
          note?: string | null;
        };
        Update: Partial<{
          budgeted_amount: number;
          note: string | null;
          updated_at: string;
        }>;
        Relationships: [];
      };
      accounting_officers: {
        Row: {
          id: string;
          team_id: string;
          user_id: string;
          officer_role: "担当" | "監査";
          created_at: string;
        };
        Insert: {
          id?: string;
          team_id: string;
          user_id: string;
          officer_role: "担当" | "監査";
        };
        Update: Record<string, never>;
        Relationships: [];
      };
      accounting_transactions: {
        Row: {
          id: string;
          team_id: string;
          fiscal_year: number;
          category_id: string;
          transaction_date: string;
          payee: string;
          amount: number;
          note: string | null;
          created_by: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          team_id: string;
          fiscal_year: number;
          category_id: string;
          transaction_date: string;
          payee: string;
          amount: number;
          note?: string | null;
          created_by?: string | null;
        };
        Update: Partial<{
          category_id: string;
          transaction_date: string;
          payee: string;
          amount: number;
          note: string | null;
          updated_at: string;
        }>;
        Relationships: [];
      };
      accounting_approvals: {
        Row: {
          id: string;
          team_id: string;
          fiscal_year: number;
          officer_id: string;
          approved_at: string;
        };
        Insert: {
          id?: string;
          team_id: string;
          fiscal_year: number;
          officer_id: string;
        };
        Update: Record<string, never>;
        Relationships: [];
      };
      accounting_dues_items: {
        Row: {
          id: string;
          team_id: string;
          name: string;
          pricing_method: "flat" | "grade_band" | "per_player";
          flat_monthly_amount: number | null;
          flat_yearly_amount: number | null;
          rate_basis: "monthly" | "yearly";
          schedule_mode: "legacy" | "configured";
          collection_months: number[] | null;
          join_leave_rule: "prorated" | "full";
          cycle_months: number;
          payment_methods: string[];
          billing_unit: "player" | "household";
          income_category_id: string;
          reminder_days_after: number | null;
          active: boolean;
          position: number;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          team_id: string;
          name: string;
          pricing_method: "flat" | "grade_band" | "per_player";
          flat_monthly_amount?: number | null;
          flat_yearly_amount?: number | null;
          rate_basis?: "monthly" | "yearly";
          schedule_mode?: "legacy" | "configured";
          collection_months?: number[] | null;
          join_leave_rule?: "prorated" | "full";
          cycle_months: number;
          payment_methods?: string[];
          billing_unit: "player" | "household";
          income_category_id: string;
          reminder_days_after?: number | null;
          active?: boolean;
          position?: number;
        };
        Update: Partial<{
          name: string;
          pricing_method: "flat" | "grade_band" | "per_player";
          flat_monthly_amount: number | null;
          flat_yearly_amount: number | null;
          rate_basis: "monthly" | "yearly";
          schedule_mode: "legacy" | "configured";
          collection_months: number[] | null;
          join_leave_rule: "prorated" | "full";
          cycle_months: number;
          payment_methods: string[];
          billing_unit: "player" | "household";
          income_category_id: string;
          reminder_days_after: number | null;
          active: boolean;
          position: number;
          updated_at: string;
        }>;
        Relationships: [];
      };
      accounting_dues_grade_bands: {
        Row: {
          id: string;
          dues_item_id: string;
          grade_min: number;
          grade_max: number;
          monthly_amount: number;
          yearly_amount: number | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          dues_item_id: string;
          grade_min: number;
          grade_max: number;
          monthly_amount: number;
          yearly_amount?: number | null;
        };
        Update: Partial<{
          grade_min: number;
          grade_max: number;
          monthly_amount: number;
          yearly_amount: number | null;
        }>;
        Relationships: [];
      };
      accounting_dues_player_settings: {
        Row: {
          id: string;
          dues_item_id: string;
          player_id: string;
          monthly_amount: number | null;
          yearly_amount: number | null;
          exempt: boolean;
          start_date: string | null;
          stop_date: string | null;
          note: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          dues_item_id: string;
          player_id: string;
          monthly_amount?: number | null;
          yearly_amount?: number | null;
          exempt?: boolean;
          start_date?: string | null;
          stop_date?: string | null;
          note?: string | null;
        };
        Update: Partial<{
          monthly_amount: number | null;
          yearly_amount: number | null;
          exempt: boolean;
          start_date: string | null;
          stop_date: string | null;
          note: string | null;
          updated_at: string;
        }>;
        Relationships: [];
      };
      accounting_dues_billing_periods: {
        Row: {
          id: string;
          dues_item_id: string;
          fiscal_year: number;
          period_start: string;
          period_end: string;
          generated_at: string;
          transaction_id: string | null;
        };
        Insert: {
          id?: string;
          dues_item_id: string;
          fiscal_year: number;
          period_start: string;
          period_end: string;
        };
        Update: Record<string, never>;
        Relationships: [];
      };
      accounting_dues_charges: {
        Row: {
          id: string;
          billing_period_id: string;
          player_id: string;
          group_key: string;
          amount: number;
          status: "unpaid" | "paid";
          paid_at: string | null;
          paid_by: string | null;
          reminder_sent_at: string | null;
          cancelled_at: string | null;
          cancelled_by: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          billing_period_id: string;
          player_id: string;
          group_key: string;
          amount: number;
        };
        Update: Partial<{
          status: "unpaid" | "paid";
          paid_at: string | null;
          paid_by: string | null;
          reminder_sent_at: string | null;
          cancelled_at: string | null;
          cancelled_by: string | null;
          updated_at: string;
        }>;
        Relationships: [];
      };
    };
    Views: Record<string, never>;
    Functions: {
      create_team_and_admin: {
        Args: {
          team_name: string;
          admin_name: string;
          team_sport?: TeamSport;
          team_category?: TeamCategory;
          agreed_terms_version?: string | null;
          agreed_terms_at?: string | null;
        };
        Returns: string;
      };
      get_invite_info: {
        Args: { invite_token: string };
        Returns: { team_name: string; role: string; valid: boolean; category: TeamCategory }[];
      };
      get_invite_players: {
        Args: { invite_token: string };
        Returns: { id: string; sei: string; mei: string; grade: string | null; number: string | null; status: PlayerStatus }[];
      };
      accept_invite: {
        Args: {
          invite_token: string;
          member_name: string;
          player_ids?: string[];
          agreed_terms_version?: string | null;
          agreed_terms_at?: string | null;
        };
        Returns: string;
      };
      advance_academic_year: {
        Args: Record<string, never>;
        Returns: void;
      };
      switch_active_team: {
        Args: { target_team_id: string };
        Returns: void;
      };
      initialize_active_team: {
        Args: Record<string, never>;
        Returns: { status: string; team_id: string | null }[];
      };
      list_my_team_memberships: {
        Args: Record<string, never>;
        Returns: { team_id: string; team_name: string; role: string; status: string }[];
      };
      is_current_team_member: {
        Args: { p_profile_id: string };
        Returns: boolean;
      };
      notice_audience_recipient_ids: {
        Args: { p_notice_id: string };
        Returns: string[];
      };
      check_and_increment_push_notify_rate_limit: {
        Args: { p_user_id: string; p_window_seconds: number; p_max_count: number };
        Returns: boolean;
      };
      check_and_increment_rate_limit: {
        Args: { p_event_type: string; p_key: string; p_window_seconds: number; p_max_count: number };
        Returns: boolean;
      };
      update_team_member: {
        Args: { target_user_id: string; new_role?: Role | null; new_status?: UserStatus | null };
        Returns: void;
      };
      admin_update_member_profile: {
        Args: {
          target_user_id: string;
          new_name?: string | null;
          new_birthday?: string | null;
          clear_birthday?: boolean;
        };
        Returns: void;
      };
      remove_team_member: {
        Args: { target_user_id: string };
        Returns: void;
      };
      touch_last_active: {
        Args: Record<string, never>;
        Returns: void;
      };
      current_team_id: {
        Args: Record<string, never>;
        Returns: string | null;
      };
      current_role: {
        Args: Record<string, never>;
        Returns: string | null;
      };
      team_storage_usage_bytes: {
        Args: Record<string, never>;
        Returns: number;
      };
      team_stat_category_averages: {
        Args: { p_fiscal_year: number };
        Returns: {
          category_id: string;
          category_name: string;
          position: number;
          player_count: number;
          avg_value: number;
        }[];
      };
      team_game_stat_averages: {
        Args: { p_fiscal_year: number };
        Returns: {
          player_count: number;
          pts: number | null;
          fg_pct: number | null;
          ft_pct: number | null;
          ast: number | null;
          reb_off: number | null;
          reb_def: number | null;
          stl: number | null;
          blk: number | null;
          tov: number | null;
          eff: number | null;
          fg_made_total: number;
          fg_att_total: number;
          ft_made_total: number;
          ft_att_total: number;
          three_made_total: number;
          three_att_total: number;
        }[];
      };
      team_sports_test_averages: {
        Args: { p_fiscal_year: number; p_quarter: number };
        Returns: {
          record_count: number;
          wingspan_cm: number | null;
          sprint20m: number | null;
          long_jump: number | null;
          change_direction_run: number | null;
          lane_agility: number | null;
          side_step: number | null;
          shuttle_20m_x3: number | null;
          beep_test_reps: number | null;
          back_fist_right: number | null;
          back_fist_left: number | null;
          ball_throw: number | null;
          course_dribble_dominant: number | null;
          course_dribble_opposite: number | null;
          ft_golf: number | null;
          paint_shot: number | null;
        }[];
      };
      get_team_login_branding: {
        Args: { p_slug: string };
        Returns: { name: string; logo_path: string | null }[];
      };
      list_team_members: {
        Args: Record<string, never>;
        Returns: {
          id: string;
          name: string;
          role: Role;
          status: UserStatus;
          email: string | null;
          created_at: string;
          last_active_at: string | null;
        }[];
      };
      list_team_member_birthdays: {
        Args: Record<string, never>;
        Returns: { id: string; name: string; birthday: string | null }[];
      };
      list_roster_players: {
        Args: Record<string, never>;
        Returns: {
          id: string;
          sei: string;
          mei: string;
          grade: string | null;
          number: string | null;
          status: string;
          birthday: string | null;
        }[];
      };
      record_game_stat: {
        Args: {
          p_match_id: string;
          p_player_id: string;
          p_quarter: number;
          p_event: string;
          p_delta: number;
        };
        Returns: {
          line: {
            id: string;
            team_id: string;
            match_id: string;
            player_id: string;
            fg_made: number;
            fg_att: number;
            three_made: number;
            three_att: number;
            ft_made: number;
            ft_att: number;
            pts: number;
            reb_off: number;
            reb_def: number;
            ast: number;
            blk: number;
            stl: number;
            tov: number;
            fouls: number;
            reb: number;
            eff: number;
            updated_at: string;
          };
          event_id: string;
        }[];
      };
      record_opponent_game_stat: {
        Args: {
          p_match_id: string;
          p_opponent_player_id: string;
          p_quarter: number;
          p_event: string;
          p_delta: number;
        };
        Returns: {
          line: {
            id: string;
            team_id: string;
            match_id: string;
            opponent_player_id: string;
            fg_made: number;
            fg_att: number;
            three_made: number;
            three_att: number;
            ft_made: number;
            ft_att: number;
            pts: number;
            reb_off: number;
            reb_def: number;
            ast: number;
            blk: number;
            stl: number;
            tov: number;
            fouls: number;
            reb: number;
            eff: number;
            updated_at: string;
          };
          event_id: string;
        }[];
      };
      delete_game_stat_event: {
        Args: { p_event_id: string };
        Returns: void;
      };
      delete_opponent_game_stat_event: {
        Args: { p_event_id: string };
        Returns: void;
      };
      record_game_timeout: {
        Args: { p_match_id: string; p_side: string; p_quarter: number };
        Returns: {
          id: string;
          team_id: string;
          match_id: string;
          side: "own" | "opponent";
          quarter: number;
          created_at: string;
        };
      };
      delete_game_timeout_event: {
        Args: { p_event_id: string };
        Returns: void;
      };
      reset_match_stats: {
        Args: { p_match_id: string };
        Returns: void;
      };
      get_ai_analysis_usage: {
        Args: Record<string, never>;
        Returns: number;
      };
      reserve_ai_analysis_usage: {
        Args: { p_team_id: string; p_actor_id: string; p_request_id: string; p_monthly_limit: number };
        Returns: { reservation_id: string; usage_status: string; used_count: number }[];
      };
      resolve_ai_analysis_usage: {
        Args: { p_team_id: string; p_reservation_id: string; p_succeeded: boolean };
        Returns: void;
      };
      cast_poll_vote: {
        Args: { p_poll_id: string; p_option_ids: string[] };
        Returns: void;
      };
      poll_results: {
        Args: { p_poll_id: string };
        Returns: { option_id: string; option_label: string; vote_count: number; voter_ids: string[] | null }[];
      };
      team_attendance_report: {
        Args: { p_from: string; p_to: string; p_schedule_type?: string | null };
        Returns: {
          player_id: string;
          sei: string;
          mei: string;
          grade: string | null;
          number: string | null;
          eligible_count: number;
          present_count: number;
          absent_count: number;
          late_count: number;
          observe_count: number;
        }[];
      };
    };
  };
}

export type Team = Database["public"]["Tables"]["teams"]["Row"];
export type Profile = Database["public"]["Tables"]["profiles"]["Row"];
export type Invite = Database["public"]["Tables"]["invites"]["Row"];
export type Schedule = Database["public"]["Tables"]["schedules"]["Row"];
export type Attendance = Database["public"]["Tables"]["attendances"]["Row"];
export type Notice = Database["public"]["Tables"]["notices"]["Row"];
export type NoticeAttachment = Database["public"]["Tables"]["notice_attachments"]["Row"];
export type Report = Database["public"]["Tables"]["reports"]["Row"];
export type ReportReaction = Database["public"]["Tables"]["report_reactions"]["Row"];
export type ReportComment = Database["public"]["Tables"]["report_comments"]["Row"];
export type DailyReport = Database["public"]["Tables"]["daily_reports"]["Row"];
export type DailyReportReaction = Database["public"]["Tables"]["daily_report_reactions"]["Row"];
export type DailyReportComment = Database["public"]["Tables"]["daily_report_comments"]["Row"];
export type ReportCommentReaction = Database["public"]["Tables"]["report_comment_reactions"]["Row"];
export type DailyReportCommentReaction = Database["public"]["Tables"]["daily_report_comment_reactions"]["Row"];
export type DailyReportAttachment = Database["public"]["Tables"]["daily_report_attachments"]["Row"];
export type ReportAttachment = Database["public"]["Tables"]["report_attachments"]["Row"];
export type LibraryCategory = Database["public"]["Tables"]["library_categories"]["Row"];
export type LibraryFolder = Database["public"]["Tables"]["library_folders"]["Row"];
export type LibraryItem = Database["public"]["Tables"]["library_items"]["Row"];
export type LibraryFile = Database["public"]["Tables"]["library_files"]["Row"];
export type Player = Database["public"]["Tables"]["players"]["Row"];
export type PlayerGuardian = Database["public"]["Tables"]["player_guardians"]["Row"];
export type PlayerNote = Database["public"]["Tables"]["player_notes"]["Row"];
export type PlayerNoteReaction = Database["public"]["Tables"]["player_note_reactions"]["Row"];
export type TeamAnalysisNote = Database["public"]["Tables"]["team_analysis_notes"]["Row"];
export type PlayerAnalysisNote = Database["public"]["Tables"]["player_analysis_notes"]["Row"];
export type TeamAnalysisNoteReaction = Database["public"]["Tables"]["team_analysis_note_reactions"]["Row"];
export type PlayerAnalysisNoteReaction = Database["public"]["Tables"]["player_analysis_note_reactions"]["Row"];
export type NoticeReaction = Database["public"]["Tables"]["notice_reactions"]["Row"];
export type TabLastSeen = Database["public"]["Tables"]["tab_last_seen"]["Row"];
export type SkillTest = Database["public"]["Tables"]["skill_tests"]["Row"];
export type PlayerSkillTestProgress = Database["public"]["Tables"]["player_skill_test_progress"]["Row"];
export type SkillTestPromotionRequest = Database["public"]["Tables"]["skill_test_promotion_requests"]["Row"];
export type ItemLastSeen = Database["public"]["Tables"]["item_last_seen"]["Row"];
export type GameMatch = Database["public"]["Tables"]["game_matches"]["Row"];
export type GameMatchNote = Database["public"]["Tables"]["game_match_notes"]["Row"];
export type GameMatchNoteReaction = Database["public"]["Tables"]["game_match_note_reactions"]["Row"];
export type GameRecord = Database["public"]["Tables"]["game_records"]["Row"];
export type PracticeMenu = Database["public"]["Tables"]["practice_menus"]["Row"];
export type SportsTestRecord = Database["public"]["Tables"]["sports_test_records"]["Row"];
export type PlayerGrowthRecord = Database["public"]["Tables"]["player_growth_records"]["Row"];
export type ShootingDrillRecord = Database["public"]["Tables"]["shooting_drill_records"]["Row"];
export type ShavingDrillRecord = Database["public"]["Tables"]["shaving_drill_records"]["Row"];
export type Poll = Database["public"]["Tables"]["polls"]["Row"];
export type PollOption = Database["public"]["Tables"]["poll_options"]["Row"];
export type PollVote = Database["public"]["Tables"]["poll_votes"]["Row"];
export type GamePlayerStatLine = Database["public"]["Tables"]["game_player_stat_lines"]["Row"];
export type GameStatEvent = Database["public"]["Tables"]["game_stat_events"]["Row"];
export type GameOpponentPlayer = Database["public"]["Tables"]["game_opponent_players"]["Row"];
export type GameOpponentRecord = Database["public"]["Tables"]["game_opponent_records"]["Row"];
export type GameOpponentStatLine = Database["public"]["Tables"]["game_opponent_stat_lines"]["Row"];
export type GameOpponentStatEvent = Database["public"]["Tables"]["game_opponent_stat_events"]["Row"];
export type GameTimeoutEvent = Database["public"]["Tables"]["game_timeout_events"]["Row"];
export type TeamStatCategory = Database["public"]["Tables"]["team_stat_categories"]["Row"];
export type GamePlayerStatEntry = Database["public"]["Tables"]["game_player_stat_entries"]["Row"];
export type TeamMember = Database["public"]["Functions"]["list_team_members"]["Returns"][number];
export type RosterPlayer = Database["public"]["Functions"]["list_roster_players"]["Returns"][number];
export type AccountingCategory = Database["public"]["Tables"]["accounting_categories"]["Row"];
export type AccountingFiscalYear = Database["public"]["Tables"]["accounting_fiscal_years"]["Row"];
export type AccountingBudget = Database["public"]["Tables"]["accounting_budgets"]["Row"];
export type AccountingOfficer = Database["public"]["Tables"]["accounting_officers"]["Row"];
export type AccountingTransaction = Database["public"]["Tables"]["accounting_transactions"]["Row"];
export type AccountingApproval = Database["public"]["Tables"]["accounting_approvals"]["Row"];
export type AccountingDuesItem = Database["public"]["Tables"]["accounting_dues_items"]["Row"];
export type AccountingDuesGradeBand = Database["public"]["Tables"]["accounting_dues_grade_bands"]["Row"];
export type AccountingDuesPlayerSetting = Database["public"]["Tables"]["accounting_dues_player_settings"]["Row"];
export type AccountingDuesBillingPeriod = Database["public"]["Tables"]["accounting_dues_billing_periods"]["Row"];
export type AccountingDuesCharge = Database["public"]["Tables"]["accounting_dues_charges"]["Row"];
export type TeamBillingSubscription = Database["public"]["Tables"]["team_billing_subscriptions"]["Row"];
