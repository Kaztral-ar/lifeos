-- Scope unique checklist/report records to each account.
alter table public.study_topic_checklist drop constraint if exists study_topic_checklist_subject_topic_key;
alter table public.study_topic_checklist add constraint study_topic_checklist_user_subject_topic_key unique (user_id, subject, topic);
alter table public.monthly_reports drop constraint if exists monthly_reports_month_start_key;
alter table public.monthly_reports add constraint monthly_reports_user_month_start_key unique (user_id, month_start);
