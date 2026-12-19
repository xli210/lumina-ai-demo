-- 031: for the email sign-up farm rules in lib/farm-rules.ts. Safe to run twice; adds two nullable columns, deletes nothing.
--   auth_provider: how the account signed in when it claimed ('email', 'google', ...), for the burst breaker (EMAIL_SIGNUP_BURST_*);
--   watch_family:  for a watched address (2+ of . - _ + in the name, email sign-up), its domain plus whether the name has digits.
alter table public.free_credit_claims add column if not exists auth_provider text;
alter table public.free_credit_claims add column if not exists watch_family text;

create index if not exists free_credit_claims_email_granted_idx
  on public.free_credit_claims (created_at)
  where outcome = 'granted' and auth_provider = 'email';
create index if not exists free_credit_claims_watch_family_idx
  on public.free_credit_claims (watch_family, created_at)
  where watch_family is not null;

-- The last 7 days, so both rules see the recent accounts from the first deploy (same logic as watchFamily()).
update public.free_credit_claims f
   set auth_provider = a.raw_app_meta_data->>'provider',
       watch_family = case
         when a.raw_app_meta_data->>'provider' = 'email'
          and length(split_part(lower(a.email), '@', 1)) - length(translate(split_part(lower(a.email), '@', 1), '._+-', '')) >= 2
         then (case when split_part(lower(a.email), '@', 2) = 'googlemail.com' then 'gmail.com' else split_part(lower(a.email), '@', 2) end)
              || '|' || (case when split_part(lower(a.email), '@', 1) ~ '[0-9]' then '9' else 'a' end)
       end
  from auth.users a
 where a.id = f.user_id
   and f.auth_provider is null
   and f.created_at > now() - interval '7 days';
