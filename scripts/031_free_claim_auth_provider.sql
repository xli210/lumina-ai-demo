-- 031: how each account signed in when it claimed the welcome credits ('email', 'google', ...), for the email sign-up burst rule
-- in lib/farm-rules.ts (EMAIL_SIGNUP_BURST_*). Safe to run twice.
alter table public.free_credit_claims add column if not exists auth_provider text;

create index if not exists free_credit_claims_email_granted_idx
  on public.free_credit_claims (created_at)
  where outcome = 'granted' and auth_provider = 'email';

-- The last 7 days, so the window is right from the first deploy.
update public.free_credit_claims f
   set auth_provider = a.raw_app_meta_data->>'provider'
  from auth.users a
 where a.id = f.user_id
   and f.auth_provider is null
   and f.created_at > now() - interval '7 days';
