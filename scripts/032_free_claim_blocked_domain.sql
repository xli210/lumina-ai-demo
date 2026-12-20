-- 032: a verdict for email sign-ups whose domain is not on the allowlist (lib/email-allowlist.ts).
-- 'blocked_domain' next to 'blocked_email': the account still signs in, buys and can ask for a review;
-- only granted claims count against a device or network, so it costs nobody else anything.
-- Safe to run twice. Until it is applied, lib/free-claim.ts records these as 'blocked_email'.
-- Requires: 015, 020.

DO $$
DECLARE
  c TEXT;
BEGIN
  FOR c IN
    SELECT conname FROM pg_constraint
    WHERE conrelid = 'public.free_credit_claims'::regclass
      AND contype = 'c'
      AND pg_get_constraintdef(oid) ILIKE '%outcome%'
  LOOP
    EXECUTE format('ALTER TABLE public.free_credit_claims DROP CONSTRAINT %I', c);
  END LOOP;
END $$;

ALTER TABLE public.free_credit_claims
  ADD CONSTRAINT free_credit_claims_outcome_check
  CHECK (outcome IN ('granted', 'blocked_ip', 'blocked_device', 'blocked_email', 'blocked_domain', 'grandfathered'));
