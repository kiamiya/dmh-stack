import { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useOpportunityDetail } from "../hooks/useOpportunityDetail";
import { useContactLists } from "../hooks/useContactLists";
import { useCompanyLists } from "../hooks/useCompanyLists";
import { useContacts } from "../hooks/useContacts";
import { useCompanies } from "../hooks/useCompanies";
import { useProspects } from "../hooks/useProspects";
import { useCompanyTimeline } from "../hooks/useCompanyTimeline";
import { useMeetings } from "../hooks/useMeetings";
import { useStaffMembers } from "../hooks/useStaffMembers";
import { useCalendarConnections } from "../hooks/useCalendarConnections";
import { useTasks } from "../hooks/useTasks";
import { supabase } from "../lib/supabase";
import { useSession } from "../lib/useSession";
import { createCallLog, createNote } from "../services/interactions";
import { Button } from "../components/ui/button";
import { Badge } from "../components/ui/badge";
import { CustomFieldsCard } from "../components/CustomFieldsCard";
import { AssignedListCard } from "../components/AssignedListCard";
import { SearchableSelect } from "../components/ui/searchable-select";
import { AddContactDialog } from "../components/AddContactDialog";
import { AddTaskDialog } from "../components/AddTaskDialog";
import { QuickMeetingDialog } from "../components/QuickMeetingDialog";
import { useToast } from "../components/ui/toast";
import {
  AssociationCard,
  PropertyGroup,
  PropertyRow,
  RecordIdentityCard,
  RecordLayout,
  RecordTimeline,
  SourceLegend,
} from "../components/record/RecordParts";
import type { QuickAction } from "../components/record/RecordParts";
import type { PropertySource } from "../lib/propertySource";
import { formatCurrency, getDealDisplayName } from "../lib/deals";
import { getDealStatusColor, getDealStatusLabel } from "../lib/dealStatus";
import { getTaskStatusColor, getTaskStatusLabel } from "../lib/taskStatus";
import { getStatusColor, getStatusLabel } from "../lib/status";
import { buildRecordTimeline } from "../lib/recordTimeline";
import { daysSince, dealLifecycleEvents, mergeTimelines, stageChangeEvents, weightedAmount } from "../lib/dealTimeline";
import { listDealStageHistory } from "../services/dealStageHistory";
import type { DealStageChangeRow } from "../services/dealStageHistory";

type ComposerKind = "note" | "call" | "email";

const INPUT_CLASS = "w-full rounded-lg border border-border bg-card px-3 py-2 text-sm";
const DATE = new Intl.DateTimeFormat("fr-FR", {
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: "Europe/Paris",
});
const MEETING_DATE = new Intl.DateTimeFormat("fr-FR", {
  day: "numeric",
  month: "short",
  hour: "2-digit",
  minute: "2-digit",
  timeZone: "Europe/Paris",
});

const MANUAL: PropertySource = { kind: "manual", detail: null };
const COMPUTED = (detail: string): PropertySource => ({
  kind: "computed",
  detail,
});
const AUTOMATIC = (detail: string): PropertySource => ({
  kind: "automatic",
  detail,
});

/**
 * Fiche opportunité — refonte « objets » (2026-12-10), sur les briques
 * communes à toutes les fiches (`components/record/RecordParts`) :
 * zone 1 propriétés (avec leur origine), zone 2 historique des contacts liés
 * + jalons de l'opportunité, zone 3 associations.
 */
export function OpportunityDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { deal, stages, contacts, loading, error, changeStage, save, linkContact, unlinkContact } = useOpportunityDetail(id!);
  const { toast } = useToast();

  const { lists: contactLists, listMemberIds: listContactListMemberIds } = useContactLists(deal?.client_id ?? "");
  const { lists: companyLists, listMemberIds: listCompanyListMemberIds } = useCompanyLists(deal?.client_id ?? "");
  const { contacts: allContacts } = useContacts();
  const { companies: allCompanies } = useCompanies();
  const { prospects } = useProspects();
  const { meetings } = useMeetings();
  const staff = useStaffMembers();
  const { session } = useSession();
  const { connections } = useCalendarConnections();
  const { tasks, create: createTaskFromDialog } = useTasks();

  const [contactListMemberIds, setContactListMemberIds] = useState<string[]>([]);
  const [companyListMemberIds, setCompanyListMemberIds] = useState<string[]>([]);
  const [linkContactId, setLinkContactId] = useState("");
  const [linkContactRole, setLinkContactRole] = useState("");
  const [addContactOpen, setAddContactOpen] = useState(false);
  const [taskOpen, setTaskOpen] = useState(false);
  const [meetingOpen, setMeetingOpen] = useState(false);

  const [editing, setEditing] = useState(false);
  const [dealValue, setDealValue] = useState("");
  const [probability, setProbability] = useState("");
  const [expectedCloseDate, setExpectedCloseDate] = useState("");
  const [saving, setSaving] = useState(false);

  const [composer, setComposer] = useState<ComposerKind | null>(null);
  const [composerContent, setComposerContent] = useState("");
  const [composerProspectId, setComposerProspectId] = useState("");
  const [composerSaving, setComposerSaving] = useState(false);
  const [stageHistory, setStageHistory] = useState<DealStageChangeRow[]>([]);

  // Historique : celui des contacts liés à l'opportunité (via leur parcours de prospection).
  const dealContactIds = useMemo(() => new Set(contacts.map((c) => c.contact_id)), [contacts]);
  const dealProspects = useMemo(
    () => prospects.filter((p) => p.contact_id && dealContactIds.has(p.contact_id)),
    [prospects, dealContactIds],
  );
  const timeline = useCompanyTimeline(dealProspects.map((p) => p.id));

  function resetForm() {
    if (!deal) return;
    setDealValue(String(deal.deal_value));
    setProbability(deal.probability !== null ? String(deal.probability) : "");
    setExpectedCloseDate(deal.expected_close_date ?? "");
  }

  useEffect(() => {
    resetForm();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [deal]);

  // Journal des étapes (migration 060) : rechargé à chaque changement d'étape. Tant que la migration
  // n'est pas appliquée, la lecture échoue — l'historique reste alors sans les passages d'étape.
  useEffect(() => {
    if (!deal?.id) return;
    listDealStageHistory(supabase, deal.id)
      .then(setStageHistory)
      .catch(() => setStageHistory([]));
  }, [deal?.id, deal?.stage_id]);

  useEffect(() => {
    if (!composerProspectId && dealProspects[0]) setComposerProspectId(dealProspects[0].id);
  }, [dealProspects, composerProspectId]);

  useEffect(() => {
    if (!deal?.contact_list_id) {
      setContactListMemberIds([]);
      return;
    }
    listContactListMemberIds(deal.contact_list_id).then(setContactListMemberIds);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [deal?.contact_list_id]);

  useEffect(() => {
    if (!deal?.company_list_id) {
      setCompanyListMemberIds([]);
      return;
    }
    listCompanyListMemberIds(deal.company_list_id).then(setCompanyListMemberIds);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [deal?.company_list_id]);

  const dealMeetings = useMemo(() => meetings.filter((m) => m.deal_id === deal?.id), [meetings, deal?.id]);
  const timelineEvents = useMemo(
    () =>
      deal
        ? mergeTimelines(
            buildRecordTimeline({
              interactions: timeline.interactions,
              statusHistory: timeline.statusHistory,
              meetings: dealMeetings,
              staffNameById: new Map(staff.map((s) => [s.id, s.name])),
              contactNameByProspectId: new Map(
                dealProspects.map((p) => [p.id, p.contacts ? `${p.contacts.first_name} ${p.contacts.last_name}` : "—"]),
              ),
            }),
            dealLifecycleEvents(deal),
            stageChangeEvents(stageHistory, new Map(staff.map((s) => [s.id, s.name]))),
          )
        : [],
    [deal, timeline.interactions, timeline.statusHistory, dealMeetings, staff, dealProspects, stageHistory],
  );

  if (loading) return <div className="p-8 text-sm text-muted-foreground">Chargement…</div>;
  if (error) return <div className="p-8 text-sm text-destructive">{error}</div>;
  if (!deal) return <div className="p-8 text-sm text-muted-foreground">Opportunité introuvable.</div>;

  async function handleAssignContactList(listId: string | null) {
    try {
      await save({ contactListId: listId });
    } catch (err) {
      toast(`Échec : ${(err as Error).message}`, "destructive");
    }
  }

  async function handleAssignCompanyList(listId: string | null) {
    try {
      await save({ companyListId: listId });
    } catch (err) {
      toast(`Échec : ${(err as Error).message}`, "destructive");
    }
  }

  async function handleSave() {
    setSaving(true);
    try {
      await save({
        dealValue: Number(dealValue),
        probability: probability ? Number(probability) : null,
        expectedCloseDate: expectedCloseDate || null,
      });
      toast("Opportunité mise à jour.", "success");
      setEditing(false);
    } catch (err) {
      toast(`Échec : ${(err as Error).message}`, "destructive");
    } finally {
      setSaving(false);
    }
  }

  async function handleStageChange(stageId: string) {
    try {
      await changeStage(stageId);
      toast("Étape mise à jour.", "success");
    } catch (err) {
      toast(`Échec : ${(err as Error).message}`, "destructive");
    }
  }

  function openComposer(kind: ComposerKind) {
    setComposer((current) => (current === kind ? null : kind));
    setComposerContent("");
  }

  async function handleComposerSubmit() {
    if (!deal || !composerProspectId || !composerContent.trim()) return;
    setComposerSaving(true);
    try {
      const input = {
        prospectId: composerProspectId,
        clientId: deal.client_id,
        content: composerContent.trim(),
        createdBy: session?.user.id && staff.some((s) => s.id === session.user.id) ? session.user.id : null,
      };
      if (composer === "call") await createCallLog(supabase, input);
      else await createNote(supabase, input);
      toast(composer === "call" ? "Appel journalisé." : "Note ajoutée.", "success");
      setComposer(null);
      setComposerContent("");
      await timeline.reload();
    } catch (err) {
      toast(`Échec : ${(err as Error).message}`, "destructive");
    } finally {
      setComposerSaving(false);
    }
  }

  const companyName = deal.companies?.name ?? deal.company_name;
  const stage = stages.find((s) => s.id === deal.stage_id);
  const owner = staff.find((s) => s.id === deal.assigned_to);
  const weighted = weightedAmount(deal.deal_value, deal.probability);
  const primaryContactId = contacts.find((c) => c.is_primary)?.contact_id ?? deal.contact_id ?? undefined;
  const contactsWithEmail = allContacts.filter((c) => dealContactIds.has(c.id) && c.email);
  const relatedTasks = tasks.filter((t) => t.deal_id === deal.id);

  const noProspect = dealProspects.length === 0;
  const needsProspect = "Une note ou un appel se rattache au parcours de prospection d'un contact lié — aucun pour l'instant.";
  const quickActions: QuickAction[] = [
    {
      key: "note",
      icon: "✎",
      label: "Note",
      onClick: () => openComposer("note"),
      disabled: noProspect,
      title: noProspect ? needsProspect : undefined,
    },
    {
      key: "email",
      icon: "✉",
      label: "E-mail",
      onClick: () => openComposer("email"),
      disabled: contactsWithEmail.length === 0,
      title: contactsWithEmail.length === 0 ? "Aucun contact lié n'a d'e-mail." : undefined,
    },
    {
      key: "call",
      icon: "☏",
      label: "Appel",
      onClick: () => openComposer("call"),
      disabled: noProspect,
      title: noProspect ? needsProspect : undefined,
    },
    {
      key: "task",
      icon: "☑",
      label: "Tâche",
      onClick: () => setTaskOpen(true),
      disabled: false,
    },
    {
      key: "meeting",
      icon: "▦",
      label: "Réunion",
      onClick: () => setMeetingOpen(true),
      disabled: connections.length === 0,
      title:
        connections.length === 0 ? "Connecte un calendrier (Paramètres › Calendrier) pour planifier une réunion." : undefined,
    },
  ];

  const composerCard = composer && (
    <div className="space-y-2 rounded-xl border border-border bg-background p-3">
      <div className="text-sm font-semibold text-foreground">
        {composer === "note" ? "Nouvelle note" : composer === "call" ? "Journaliser un appel" : "Écrire un e-mail"}
      </div>
      {composer === "email" ? (
        <ul className="space-y-1 text-sm">
          {contactsWithEmail.map((c) => (
            <li key={c.id}>
              <a href={`mailto:${c.email}`} className="text-foreground hover:underline">
                {c.first_name} {c.last_name} — {c.email}
              </a>
            </li>
          ))}
        </ul>
      ) : (
        <>
          {dealProspects.length > 1 && (
            <select
              aria-label="Contact concerné"
              value={composerProspectId}
              onChange={(e) => setComposerProspectId(e.target.value)}
              className={INPUT_CLASS}
            >
              {dealProspects.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.contacts ? `${p.contacts.first_name} ${p.contacts.last_name}` : p.id}
                </option>
              ))}
            </select>
          )}
          <textarea
            aria-label={composer === "call" ? "Compte rendu de l'appel" : "Note"}
            value={composerContent}
            onChange={(e) => setComposerContent(e.target.value)}
            placeholder={composer === "call" ? "Compte rendu de l'appel…" : "Note…"}
            rows={3}
            className={INPUT_CLASS}
          />
          <div className="flex justify-end gap-2">
            <Button type="button" size="sm" variant="outline" onClick={() => setComposer(null)}>
              Annuler
            </Button>
            <Button
              type="button"
              size="sm"
              onClick={handleComposerSubmit}
              disabled={composerSaving || !composerContent.trim() || !composerProspectId}
            >
              {composerSaving ? "…" : "Enregistrer"}
            </Button>
          </div>
        </>
      )}
    </div>
  );

  const properties = (
    <>
      <RecordIdentityCard
        name={getDealDisplayName(deal)}
        subtitle={getDealDisplayName(deal) === companyName ? formatCurrency(deal.deal_value) : `${companyName} · ${formatCurrency(deal.deal_value)}`}
        badges={
          <>
            <Badge variant={getDealStatusColor(deal.status)}>{getDealStatusLabel(deal.status)}</Badge>
            {stage && <Badge variant="default">{stage.name}</Badge>}
          </>
        }
        actions={quickActions}
      />
      <SourceLegend />

      <PropertyGroup
        title="Informations clés"
        action={
          !editing && (
            <Button type="button" size="sm" variant="ghost" onClick={() => setEditing(true)}>
              Modifier
            </Button>
          )
        }
      >
        {editing ? (
          <div className="grid grid-cols-1 gap-2.5 border-t border-border/60 pt-3">
            <label className="flex flex-col gap-1 text-xs text-muted-foreground">
              Montant (€)
              <input type="number" value={dealValue} onChange={(e) => setDealValue(e.target.value)} className={INPUT_CLASS} />
            </label>
            <label className="flex flex-col gap-1 text-xs text-muted-foreground">
              Probabilité (%)
              <input
                type="number"
                min={0}
                max={100}
                value={probability}
                onChange={(e) => setProbability(e.target.value)}
                className={INPUT_CLASS}
              />
            </label>
            <label className="flex flex-col gap-1 text-xs text-muted-foreground">
              Date de clôture prévue
              <input
                type="date"
                value={expectedCloseDate}
                onChange={(e) => setExpectedCloseDate(e.target.value)}
                className={INPUT_CLASS}
              />
            </label>
            <div className="flex gap-2 pb-1 pt-1">
              <Button type="button" size="sm" onClick={handleSave} disabled={saving}>
                {saving ? "…" : "Enregistrer"}
              </Button>
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() => {
                  resetForm();
                  setEditing(false);
                }}
              >
                Annuler
              </Button>
            </div>
          </div>
        ) : (
          <>
            <PropertyRow label="Montant" value={formatCurrency(deal.deal_value)} source={MANUAL} />
            <PropertyRow
              label="Probabilité"
              value={deal.probability !== null ? `${deal.probability} %` : null}
              source={deal.probability !== null ? MANUAL : undefined}
            />
            <PropertyRow
              label="Montant pondéré"
              value={weighted !== null ? formatCurrency(weighted) : null}
              source={weighted !== null ? COMPUTED("montant × probabilité") : undefined}
            />
            <PropertyRow
              label="Clôture prévue"
              value={deal.expected_close_date ? DATE.format(new Date(deal.expected_close_date)) : null}
              source={deal.expected_close_date ? MANUAL : undefined}
            />
            <PropertyRow label="Propriétaire" value={owner?.name ?? null} source={owner ? MANUAL : undefined} />
          </>
        )}
      </PropertyGroup>

      <PropertyGroup title="Pipeline">
        <div className="border-t border-border/60 py-2.5">
          <label className="flex flex-col gap-1 text-xs text-muted-foreground">
            Étape
            <select value={deal.stage_id ?? ""} onChange={(e) => handleStageChange(e.target.value)} className={INPUT_CLASS}>
              <option value="" disabled>
                Sélectionner…
              </option>
              {stages.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>
          </label>
        </div>
        <PropertyRow label="Statut" value={getDealStatusLabel(deal.status)} source={AUTOMATIC("selon l'étape")} />
        {deal.status === "won" && (
          <>
            <PropertyRow
              label="Attribuée à DMH"
              value={deal.attributed_to_dmh ? "Oui" : "Non"}
              source={AUTOMATIC("règle d'attribution")}
            />
            <PropertyRow
              label="Commission"
              value={formatCurrency(deal.commission_amount)}
              source={COMPUTED("montant × taux du contrat")}
            />
          </>
        )}
      </PropertyGroup>

      <PropertyGroup title="Indicateurs">
        <PropertyRow label="Créée le" value={DATE.format(new Date(deal.created_at))} source={AUTOMATIC("CRM")} />
        <PropertyRow label="Âge" value={`${daysSince(deal.created_at)} j`} source={COMPUTED("depuis la création")} />
        {deal.signed_at && <PropertyRow label="Clôturée le" value={DATE.format(new Date(deal.signed_at))} source={MANUAL} />}
        <PropertyRow label="Dernière mise à jour" value={DATE.format(new Date(deal.updated_at))} source={AUTOMATIC("CRM")} />
      </PropertyGroup>

      <CustomFieldsCard entityType="opportunity" entityId={deal.id} clientId={deal.client_id} />
    </>
  );

  const history = (
    <RecordTimeline
      events={timelineEvents}
      composer={composerCard}
      loading={timeline.loading}
      error={timeline.error}
      emptyText="Aucun événement pour ce filtre."
    />
  );

  const associations = (
    <>
      <AssociationCard title="Entreprise" count={1} emptyText="Aucune entreprise liée.">
        {deal.company_id ? (
          <Link
            to={`/companies/${deal.company_id}`}
            className="block rounded-xl border border-l-4 border-border border-l-brand p-3 text-sm font-semibold text-foreground hover:bg-secondary/60"
          >
            {companyName}
          </Link>
        ) : (
          <div className="rounded-xl border border-border p-3 text-sm">
            {companyName} <span className="text-xs text-muted-foreground">(non rattachée à une fiche)</span>
          </div>
        )}
      </AssociationCard>

      <AssociationCard
        title="Contacts"
        count={contacts.length}
        emptyText="Aucun contact lié."
        footer={
          <>
            <SearchableSelect
              value={linkContactId}
              onChange={setLinkContactId}
              placeholder="Lier un contact existant…"
              options={allContacts
                .filter((c) => !dealContactIds.has(c.id))
                .map((c) => ({
                  value: c.id,
                  label: `${c.first_name} ${c.last_name}`,
                }))}
            />
            <div className="flex gap-2">
              <input
                value={linkContactRole}
                onChange={(e) => setLinkContactRole(e.target.value)}
                placeholder="Rôle (ex. achat, juridique…)"
                aria-label="Rôle du contact"
                className={INPUT_CLASS}
              />
              <Button
                type="button"
                size="sm"
                variant="outline"
                disabled={!linkContactId}
                onClick={() => {
                  linkContact(linkContactId, linkContactRole.trim() || null);
                  setLinkContactId("");
                  setLinkContactRole("");
                }}
              >
                Lier
              </Button>
            </div>
          </>
        }
        action={
          <Button type="button" size="sm" variant="outline" onClick={() => setAddContactOpen(true)}>
            + Nouveau
          </Button>
        }
      >
        {contacts.map((rel) => {
          const prospect = dealProspects.find((p) => p.contact_id === rel.contact_id);
          return (
            <div
              key={rel.id}
              className={`rounded-xl border border-border p-3 ${rel.is_primary ? "border-l-4 border-l-brand" : ""}`}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <Link to={`/contacts/${rel.contact_id}`} className="text-sm font-semibold text-foreground hover:underline">
                    {rel.contacts ? `${rel.contacts.first_name} ${rel.contacts.last_name}` : "—"}
                  </Link>
                  {rel.role && <div className="text-xs text-muted-foreground">{rel.role}</div>}
                </div>
                {rel.is_primary && <Badge variant="blue">Principal</Badge>}
              </div>
              <div className="mt-2 flex items-center justify-between gap-2">
                {prospect ? <Badge variant={getStatusColor(prospect.status)}>{getStatusLabel(prospect.status)}</Badge> : <span />}
                <Button type="button" variant="ghost" size="sm" onClick={() => unlinkContact(rel.id)}>
                  Retirer
                </Button>
              </div>
            </div>
          );
        })}
      </AssociationCard>

      <AssociationCard
        title="Tâches"
        count={relatedTasks.length}
        emptyText="Aucune tâche liée."
        action={
          <Button type="button" size="sm" variant="outline" onClick={() => setTaskOpen(true)}>
            + Ajouter
          </Button>
        }
      >
        {relatedTasks.map((t) => (
          <div key={t.id} className="flex items-center justify-between gap-2 rounded-xl border border-border px-3 py-2 text-sm">
            <span className="min-w-0 truncate">{t.title}</span>
            <Badge variant={getTaskStatusColor(t.status)}>{getTaskStatusLabel(t.status)}</Badge>
          </div>
        ))}
      </AssociationCard>

      <AssociationCard title="Réunions" count={dealMeetings.length} emptyText="Aucune réunion liée.">
        {dealMeetings.map((m) => (
          <div key={m.id} className="flex items-center justify-between gap-2 rounded-xl border border-border px-3 py-2 text-sm">
            <span className="min-w-0 truncate">{m.title}</span>
            <span className="shrink-0 text-xs text-muted-foreground">
              {m.status === "pending" ? "À valider · " : ""}
              {MEETING_DATE.format(new Date(m.starts_at))}
            </span>
          </div>
        ))}
      </AssociationCard>

      <AssignedListCard
        title="Liste de contacts assignée"
        lists={contactLists}
        selectedListId={deal.contact_list_id ?? ""}
        onAssign={handleAssignContactList}
        memberNames={contactListMemberIds
          .map((cid) => allContacts.find((c) => c.id === cid))
          .filter((c): c is NonNullable<typeof c> => !!c)
          .map((c) => `${c.first_name} ${c.last_name}`)}
      />
      <AssignedListCard
        title="Liste d'entreprises assignée"
        lists={companyLists}
        selectedListId={deal.company_list_id ?? ""}
        onAssign={handleAssignCompanyList}
        memberNames={companyListMemberIds
          .map((cid) => allCompanies.find((c) => c.id === cid))
          .filter((c): c is NonNullable<typeof c> => !!c)
          .map((c) => c.name)}
      />
    </>
  );

  return (
    <div className="space-y-4 p-6">
      <nav aria-label="Fil d'Ariane" className="flex items-center gap-2 text-sm text-muted-foreground">
        <Link to="/opportunities" className="hover:underline">
          Opportunités
        </Link>
        <span aria-hidden="true">›</span>
        <span className="font-semibold text-foreground">{getDealDisplayName(deal)}</span>
      </nav>

      <RecordLayout properties={properties} history={history} associations={associations} />

      <AddContactDialog
        open={addContactOpen}
        onOpenChange={setAddContactOpen}
        onCreated={(contact) => linkContact(contact.id, null)}
      />
      <AddTaskDialog
        open={taskOpen}
        onOpenChange={setTaskOpen}
        onCreated={createTaskFromDialog}
        defaults={{
          clientId: deal.client_id,
          companyId: deal.company_id ?? undefined,
          contactId: primaryContactId,
          dealId: deal.id,
        }}
      />
      {meetingOpen && (
        <QuickMeetingDialog
          onClose={() => setMeetingOpen(false)}
          connections={connections}
          defaults={{
            clientId: deal.client_id,
            companyId: deal.company_id ?? undefined,
            contactId: primaryContactId,
          }}
        />
      )}
    </div>
  );
}
