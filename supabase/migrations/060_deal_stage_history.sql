-- ============================================================
-- DMH & Associés — Journal des changements d'étape des opportunités
--
-- Refonte « objets » (2026-12-10) : la fiche opportunité affiche un
-- historique unifié (zone 2). Jusqu'ici, seule la création et la clôture
-- (signed_at) étaient datées : chaque passage d'étape est désormais tracé,
-- sur le modèle de prospect_status_history (migrations 010 / 012).
--
-- - Les noms d'étape sont recopiés au moment du changement : renommer ou
--   supprimer une étape ne réécrit pas l'historique (FK en `set null`).
-- - changed_by n'est renseigné que si l'utilisateur courant est un membre
--   staff (même correctif que 012 : un compte client ou une Edge Function
--   ne doit pas faire échouer la mise à jour de l'opportunité).
-- - Pas de reprise de l'existant : l'historique démarre à l'application de
--   cette migration (l'étape courante des opportunités existantes reste
--   visible sur la fiche).
-- ============================================================

create table if not exists deal_stage_history (
  id uuid primary key default gen_random_uuid(),
  deal_id uuid references deals(id) on delete cascade not null,
  client_id uuid references dmh_clients(id) on delete cascade not null,
  old_stage_id uuid references pipeline_stages(id) on delete set null,
  new_stage_id uuid references pipeline_stages(id) on delete set null,
  old_stage_name text,                          -- null à la création de l'opportunité
  new_stage_name text,
  changed_by uuid references staff_members(id), -- null si changement automatique ou hors staff
  changed_at timestamptz not null default now()
);

alter table deal_stage_history enable row level security;

drop policy if exists "client_isolation" on deal_stage_history;
create policy "client_isolation" on deal_stage_history
  using (client_id = (select id from dmh_clients where (select auth.uid())::text = id::text)
         or (select auth.role()) = 'service_role');

drop policy if exists "staff_full_access" on deal_stage_history;
create policy "staff_full_access" on deal_stage_history
  using (is_staff_member((select auth.uid())));

drop policy if exists "client_user_access" on deal_stage_history;
create policy "client_user_access" on deal_stage_history
  using (exists (select 1 from client_users
                 where id = (select auth.uid()) and client_id = deal_stage_history.client_id));

create index if not exists idx_deal_stage_history_deal_id on deal_stage_history(deal_id);
create index if not exists idx_deal_stage_history_client_id on deal_stage_history(client_id);

create or replace function log_deal_stage_change()
returns trigger language plpgsql security definer set search_path = public as $$
declare
  acting_staff_id uuid;
begin
  if (tg_op = 'INSERT' and new.stage_id is not null)
     or (tg_op = 'UPDATE' and new.stage_id is distinct from old.stage_id) then
    select id into acting_staff_id from staff_members where id = auth.uid();

    insert into deal_stage_history
      (deal_id, client_id, old_stage_id, new_stage_id, old_stage_name, new_stage_name, changed_by)
    values (
      new.id,
      new.client_id,
      case when tg_op = 'INSERT' then null else old.stage_id end,
      new.stage_id,
      case when tg_op = 'INSERT' then null
           else (select name from pipeline_stages where id = old.stage_id) end,
      (select name from pipeline_stages where id = new.stage_id),
      acting_staff_id
    );
  end if;
  return new;
end;
$$;

drop trigger if exists deal_stage_change on deals;
create trigger deal_stage_change
  after insert or update of stage_id on deals
  for each row execute function log_deal_stage_change();
