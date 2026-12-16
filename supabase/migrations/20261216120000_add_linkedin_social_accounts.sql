-- Enable LinkedIn member profiles as a first additional social provider.
alter table public.social_accounts
  drop constraint if exists social_accounts_provider_check;
alter table public.social_accounts
  add constraint social_accounts_provider_check check (provider in ('meta','linkedin'));

alter table public.social_accounts
  drop constraint if exists social_accounts_account_type_check;
alter table public.social_accounts
  add constraint social_accounts_account_type_check
  check (account_type in ('facebook_page','instagram_professional','linkedin_member'));
