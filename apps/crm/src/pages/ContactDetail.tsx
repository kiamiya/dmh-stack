import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useContactDetail } from "../hooks/useContactDetail";
import { useCompanies } from "../hooks/useCompanies";
import { useContacts } from "../hooks/useContacts";
import { useProspects } from "../hooks/useProspects";
import { useCompanyTimeline } from "../hooks/useCompanyTimeline";
import { useMeetings } from "../hooks/useMeetings";
import { useStaffMembers } from "../hooks/useStaffMembers";
import { useCalendarConnections } from "../hooks/useCalendarConnections";
import { supabase } from "../lib/supabase";
import { useSession } from "../lib/useSession";
import { mergeContacts } from "../services/mergeContacts";
import { createCallLog, createNote } from "../services/interactions";
import { useOpportunities } from "../hooks/useOpportunities";
import { useTasks } from "../hooks/useTasks";
import { useContactLists } from "../hooks/useContactLists";
import { useCompanyLists } from "../hooks/useCompanyLists";
import { Button } from "../components/ui/button";
import { Badge } from "../components/ui/badge";
import { AddCompanyDialog } from "../components/AddCompanyDialog";
import { AddTaskDialog } from "../components/AddTaskDialog";
import { QuickMeetingDialog } from "../components/QuickMeetingDialog";
import { CustomFieldsCard } from "../components/CustomFieldsCard";
import { AssignedListCard } from "../components/AssignedListCard";
import { SearchableSelect } from "../components/ui/searchable-select";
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
import { formatCurrency, getDealDisplayName } from "../lib/deals";
import { getDealStatusColor, getDealStatusLabel } from "../lib/dealStatus";
import { getTaskStatusColor, getTaskStatusLabel } from "../lib/taskStatus";
import { getStatusColor, getStatusLabel } from "../lib/status";
import { formatScore } from "../lib/score";
import { MASKED_VALUE, useViewMode } from "../lib/viewMode";
import { listFieldProvenance } from "../services/fieldProvenance";
import type { FieldProvenanceRow } from "../services/fieldProvenance";
import { LEGAL_BASIS_OPTIONS, legalBasisLabel, parseLegalBasis } from "../lib/legalBasis";
import { groupFieldProvenance } from "../lib/fieldProvenance";
import { resolveFieldSource } from "../lib/propertySource";
import type { PropertySource } from "../lib/propertySource";
import { buildRecordTimeline, currentStatusSince } from "../lib/recordTimeline";

type ComposerKind = "note" | "call";

const DATE = new Intl.DateTimeFormat("fr-FR", { day: "2-digit", month: "2-digit", year: "numeric", timeZone: "Europe/Paris" });
const formatDate = (iso: string | null | undefined) => (iso ? DATE.format(new Date(iso)) : null);

const EMAIL_CONFIDENCE_LABELS: Record<string, string> = {
  valid: "valide",
  accept: "acceptée (catch-all)",
  risky: "risquée",
  not_found: "introuvable",
};

const COMPUTED: PropertySource = { kind: "computed", detail: "calculé par le CRM" };
const MANUAL: PropertySource = { kind: "manual", detail: null };

const INPUT_CLASS = "w-full rounded-lg border border-border bg-card px-3 py-2 text-sm";

/**
 * Fiche contact — refonte « objets » (2026-12-10), modèle à 3 zones commun à
 * toutes les fiches (`components/record/RecordParts`) :
 *   1. Propriétés : identité, actions rapides, informations avec l'origine de
 *      chaque valeur (manuelle, enrichie, automatique, calculée), champs perso.
 *   2. Historique : échanges, rendez-vous et événements système, filtrables.
 *   3. Associations : entreprises, opportunités, tâches, listes.
 */
export function ContactDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { contact, companies, loading, error, save, linkCompany, unlinkCompany, reload } = useContactDetail(id!);
  const { viewMode } = useViewMode();
  const masked = viewMode === "client_portal";
  const allCompanies = useCompanies();
  const allContacts = useContacts();
  const { prospects } = useProspects();
  const contactProspects = useMemo(() => prospects.filter((p) => p.contact_id === contact?.id), [prospects, contact?.id]);
  const linkedProspect = contactProspects[0];
  const timeline = useCompanyTimeline(contactProspects.map((p) => p.id));
  const { meetings } = useMeetings();
  const staff = useStaffMembers();
  const { session } = useSession();
  const { connections } = useCalendarConnections();
  const { deals } = useOpportunities();
  const { tasks, create: createTaskFromDialog } = useTasks();
  const { toast } = useToast();
  const { lists, addContacts: addContactToList } = useContactLists(contact?.client_id ?? "");
  const [provenanceRows, setProvenanceRows] = useState<FieldProvenanceRow[]>([]);
  useEffect(() => {
    if (!contact) {
      setProvenanceRows([]);
      return;
    }
    listFieldProvenance(supabase, "contact", contact.id)
      .then(setProvenanceRows)
      .catch(() => setProvenanceRows([]));
  }, [contact]);
  const [addToListId, setAddToListId] = useState("");
  const [addingToList, setAddingToList] = useState(false);
  const [enriching, setEnriching] = useState(false);
  const { lists: companyLists, listMemberIds: listCompanyListMemberIds } = useCompanyLists(contact?.client_id ?? "");
  const [companyListMemberIds, setCompanyListMemberIds] = useState<string[]>([]);
  const [mergeTargetId, setMergeTargetId] = useState("");
  const [mergeConfirming, setMergeConfirming] = useState(false);
  const [merging, setMerging] = useState(false);

  const [editing, setEditing] = useState(false);
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [jobTitle, setJobTitle] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [linkedinUrl, setLinkedinUrl] = useState("");
  const [legalBasis, setLegalBasis] = useState("");
  const [saving, setSaving] = useState(false);
  const [linkCompanyId, setLinkCompanyId] = useState("");
  const [addCompanyOpen, setAddCompanyOpen] = useState(false);

  const [composer, setComposer] = useState<ComposerKind | null>(null);
  const [composerContent, setComposerContent] = useState("");
  const [composerSaving, setComposerSaving] = useState(false);
  const [taskOpen, setTaskOpen] = useState(false);
  const [meetingOpen, setMeetingOpen] = useState(false);

  function resetForm() {
    if (!contact) return;
    setFirstName(contact.first_name);
    setLastName(contact.last_name);
    setJobTitle(contact.job_title ?? "");
    setEmail(contact.email ?? "");
    setPhone(contact.phone ?? "");
    setLinkedinUrl(contact.linkedin_url ?? "");
    setLegalBasis(contact.legal_basis ?? "");
  }

  useEffect(() => {
    resetForm();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [contact]);

  useEffect(() => {
    if (!contact?.company_list_id) {
      setCompanyListMemberIds([]);
      return;
    }
    listCompanyListMemberIds(contact.company_list_id).then(setCompanyListMemberIds);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [contact?.company_list_id]);

  const timelineEvents = useMemo(
    () =>
      buildRecordTimeline({
        interactions: timeline.interactions,
        statusHistory: timeline.statusHistory,
        meetings: meetings.filter((m) => m.contact_id === contact?.id),
        staffNameById: new Map(staff.map((s) => [s.id, s.name])),
      }),
    [timeline.interactions, timeline.statusHistory, meetings, contact?.id, staff],
  );

  if (loading) return <div className="p-8 text-sm text-muted-foreground">Chargement…</div>;
  if (error) return <div className="p-8 text-sm text-destructive">{error}</div>;
  if (!contact) return <div className="p-8 text-sm text-muted-foreground">Contact introuvable.</div>;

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
        firstName,
        lastName,
        jobTitle: jobTitle.trim() || null,
        email: email.trim() || null,
        phone: phone.trim() || null,
        linkedinUrl: linkedinUrl.trim() || null,
        legalBasis: parseLegalBasis(legalBasis),
      });
      toast("Contact mis à jour.", "success");
      setEditing(false);
    } catch (err) {
      toast(`Échec : ${(err as Error).message}`, "destructive");
    } finally {
      setSaving(false);
    }
  }

  const linkedCompanyIds = new Set(companies.map((rel) => rel.company_id));
  const linkableCompanies = allCompanies.companies.filter((c) => !linkedCompanyIds.has(c.id));
  const primaryCompanyId = (companies.find((rel) => rel.is_primary) ?? companies[0])?.company_id;
  const primaryCompany = allCompanies.companies.find((c) => c.id === primaryCompanyId);
  const provenance = groupFieldProvenance(provenanceRows);
  const source = (field: string) => (masked ? undefined : resolveFieldSource(field, { dataSource: contact.data_source, provenance }));
  const relatedDeals = deals.filter((d) => d.contact_id === contact.id);
  const relatedTasks = tasks.filter((t) => t.contact_id === contact.id);
  const mergeCandidates = allContacts.contacts.filter((c) => c.id !== contact.id && c.client_id === contact.client_id);
  const owner = linkedProspect?.assigned_to ? staff.find((s) => s.id === linkedProspect.assigned_to)?.name : null;
  const statusSince = currentStatusSince(timeline.statusHistory.filter((s) => s.prospect_id === linkedProspect?.id));
  const fullName = `${contact.first_name} ${contact.last_name}`;

  async function handleAddToList() {
    if (!addToListId || !contact) return;
    setAddingToList(true);
    try {
      await addContactToList(addToListId, [contact.id]);
      toast("Contact ajouté à la liste.", "success");
      setAddToListId("");
    } catch (err) {
      toast(`Échec : ${(err as Error).message}`, "destructive");
    } finally {
      setAddingToList(false);
    }
  }

  /** Enrichissement à la demande (CR du 11/09/2026) : rafraîchit la confiance email Dropcontact sans attendre le pipeline automatique — nécessite un prospect lié (voir enrich-dropcontact/index.ts, mode "manual"). */
  async function handleEnrich() {
    if (!linkedProspect) return;
    setEnriching(true);
    try {
      const { data, error: invokeError } = await supabase.functions.invoke("enrich-dropcontact", {
        body: { prospect_id: linkedProspect.id, manual: true },
      });
      if (invokeError) throw invokeError;
      if (data?.status === "pending" || data?.status === "submitted") {
        toast("Enrichissement en cours (Dropcontact) — réessaie dans quelques secondes.", "default");
      } else {
        toast("Contact enrichi (Dropcontact).", "success");
        await reload();
      }
    } catch (err) {
      toast(`Échec de l'enrichissement : ${(err as Error).message}`, "destructive");
    } finally {
      setEnriching(false);
    }
  }

  async function handleMerge() {
    if (!mergeTargetId) return;
    setMerging(true);
    try {
      await mergeContacts(supabase, contact!.id, mergeTargetId);
      toast("Contacts fusionnés.", "success");
      navigate("/contacts");
    } catch (err) {
      toast(`Échec : ${(err as Error).message}`, "destructive");
    } finally {
      setMerging(false);
      setMergeConfirming(false);
    }
  }

  function openComposer(kind: ComposerKind) {
    setComposer((current) => (current === kind ? null : kind));
    setComposerContent("");
  }

  async function handleComposerSubmit() {
    if (!contact || !linkedProspect || !composerContent.trim()) return;
    setComposerSaving(true);
    try {
      const input = {
        prospectId: linkedProspect.id,
        clientId: contact.client_id,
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

  const noProspect = !linkedProspect;
  const needsProspect = "Une note ou un appel se rattache au parcours de prospection du contact — il n'en a pas encore.";
  const quickActions: QuickAction[] = [
    { key: "note", label: "Note", icon: "✎", onClick: () => openComposer("note"), disabled: noProspect, title: noProspect ? needsProspect : undefined },
    {
      key: "email",
      label: "E-mail",
      icon: "✉",
      onClick: () => (window.location.href = `mailto:${contact.email}`),
      disabled: masked || !contact.email,
      title: !contact.email ? "Aucun e-mail connu pour ce contact." : undefined,
    },
    {
      key: "call",
      label: "Appel",
      icon: "☏",
      onClick: () => {
        openComposer("call");
        if (!masked && contact.phone) window.location.href = `tel:${contact.phone}`;
      },
      disabled: noProspect,
      title: noProspect ? needsProspect : contact.phone ? `Appeler ${contact.phone} et journaliser l'appel` : "Journaliser un appel",
    },
    { key: "task", label: "Tâche", icon: "☑", onClick: () => setTaskOpen(true) },
    {
      key: "meeting",
      label: "Réunion",
      icon: "▦",
      onClick: () => setMeetingOpen(true),
      disabled: connections.length === 0,
      title: connections.length === 0 ? "Connecte un calendrier (Paramètres › Calendrier) pour planifier une réunion." : undefined,
    },
  ];

  const composerCard = composer && (
    <div className="space-y-2 rounded-xl border border-border bg-background p-3">
      <div className="text-sm font-semibold text-foreground">{composer === "call" ? "Journaliser un appel" : "Nouvelle note"}</div>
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
        <Button type="button" size="sm" onClick={handleComposerSubmit} disabled={composerSaving || !composerContent.trim()}>
          {composerSaving ? "…" : "Enregistrer"}
        </Button>
      </div>
    </div>
  );

  const emailValue = masked ? (
    MASKED_VALUE
  ) : contact.email ? (
    <>
      {contact.email}
      {contact.email_confidence && (
        <span className="text-muted-foreground"> · {EMAIL_CONFIDENCE_LABELS[contact.email_confidence] ?? contact.email_confidence}</span>
      )}
    </>
  ) : null;

  const properties = (
    <>
      <RecordIdentityCard
        name={fullName}
        subtitle={[contact.job_title, primaryCompany?.name].filter(Boolean).join(" · ") || "—"}
        badges={
          <>
            {linkedProspect && <Badge variant={getStatusColor(linkedProspect.status)}>{getStatusLabel(linkedProspect.status)}</Badge>}
            <Badge>{owner ?? "Non assigné"}</Badge>
          </>
        }
        actions={quickActions}
      />
      {!masked && <SourceLegend />}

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
              Prénom
              <input value={firstName} onChange={(e) => setFirstName(e.target.value)} className={INPUT_CLASS} />
            </label>
            <label className="flex flex-col gap-1 text-xs text-muted-foreground">
              Nom
              <input value={lastName} onChange={(e) => setLastName(e.target.value)} className={INPUT_CLASS} />
            </label>
            <label className="flex flex-col gap-1 text-xs text-muted-foreground">
              Fonction
              <input value={jobTitle} onChange={(e) => setJobTitle(e.target.value)} className={INPUT_CLASS} />
            </label>
            {!masked && (
              <>
                <label className="flex flex-col gap-1 text-xs text-muted-foreground">
                  E-mail
                  <input value={email} onChange={(e) => setEmail(e.target.value)} className={INPUT_CLASS} />
                </label>
                <label className="flex flex-col gap-1 text-xs text-muted-foreground">
                  Téléphone
                  <input value={phone} onChange={(e) => setPhone(e.target.value)} className={INPUT_CLASS} />
                </label>
              </>
            )}
            <label className="flex flex-col gap-1 text-xs text-muted-foreground">
              URL LinkedIn
              <input value={linkedinUrl} onChange={(e) => setLinkedinUrl(e.target.value)} className={INPUT_CLASS} />
            </label>
            <label className="flex flex-col gap-1 text-xs text-muted-foreground">
              Base juridique RGPD
              <select value={legalBasis} onChange={(e) => setLegalBasis(e.target.value)} className={`${INPUT_CLASS} text-foreground`}>
                <option value="">{legalBasisLabel(null)}</option>
                {LEGAL_BASIS_OPTIONS.map((o) => (
                  <option key={o.value} value={o.value}>
                    {o.label}
                  </option>
                ))}
              </select>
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
            <PropertyRow label="Prénom" value={contact.first_name} source={source("first_name")} />
            <PropertyRow label="Nom" value={contact.last_name} source={source("last_name")} />
            <PropertyRow label="Fonction" value={contact.job_title} source={source("job_title")} />
            <PropertyRow label="E-mail" value={emailValue} source={source("email")} />
            <PropertyRow label="Téléphone" value={masked ? MASKED_VALUE : contact.phone} source={source("phone")} />
            <PropertyRow
              label="LinkedIn"
              value={
                contact.linkedin_url && (
                  <a href={contact.linkedin_url} target="_blank" rel="noreferrer" className="hover:underline">
                    {contact.linkedin_url.replace(/^https?:\/\/(www\.)?/, "")}
                  </a>
                )
              }
              source={source("linkedin_url")}
            />
            <PropertyRow label="Base juridique RGPD" value={legalBasisLabel(contact.legal_basis)} source={masked ? undefined : MANUAL} />
          </>
        )}
      </PropertyGroup>

      <PropertyGroup
        title="Prospection"
        action={
          linkedProspect && (
            <Button type="button" size="sm" variant="ghost" onClick={handleEnrich} disabled={enriching} title="Rafraîchir la confiance e-mail via Dropcontact">
              {enriching ? "…" : "Enrichir"}
            </Button>
          )
        }
      >
        {linkedProspect ? (
          <>
            <PropertyRow
              label="Statut"
              value={getStatusLabel(linkedProspect.status)}
              source={masked ? undefined : { kind: "automatic", detail: "pipeline de prospection" }}
            />
            <PropertyRow label="Propriétaire" value={owner ?? "Non assigné"} source={masked ? undefined : MANUAL} />
            <PropertyRow label="Client DMH" value={linkedProspect.dmh_clients?.name} source={masked ? undefined : MANUAL} />
            <PropertyRow
              label="Score IA de l'entreprise"
              value={formatScore(linkedProspect.companies?.ai_score ?? null)}
              source={masked ? undefined : { kind: "automatic", detail: "score IA" }}
            />
          </>
        ) : (
          <p className="border-t border-border/60 py-2.5 text-sm text-muted-foreground">Ce contact n'est pas encore dans le pipeline de prospection.</p>
        )}
      </PropertyGroup>

      {linkedProspect && (
        <PropertyGroup title="Indicateurs">
          <PropertyRow label="Entré dans le CRM le" value={formatDate(linkedProspect.created_at)} source={masked ? undefined : COMPUTED} />
          <PropertyRow label="Dernière activité" value={formatDate(linkedProspect.last_activity_at)} source={masked ? undefined : COMPUTED} />
          <PropertyRow label="Dans le statut depuis" value={formatDate(statusSince)} source={masked ? undefined : COMPUTED} />
          <PropertyRow label="Événements dans l'historique" value={String(timelineEvents.length)} source={masked ? undefined : COMPUTED} />
        </PropertyGroup>
      )}

      <CustomFieldsCard entityType="contact" entityId={contact.id} clientId={contact.client_id} />

      <PropertyGroup title="Fusionner avec un doublon" defaultOpen={false}>
        <div className="space-y-2 border-t border-border/60 pt-3">
          <p className="text-xs text-muted-foreground">
            Le contact sélectionné sera supprimé, ses entreprises/opportunités/tâches liées seront réassignées à celui-ci.
          </p>
          <SearchableSelect
            value={mergeTargetId}
            onChange={(v) => {
              setMergeTargetId(v);
              setMergeConfirming(false);
            }}
            placeholder="Choisir un contact en double…"
            options={mergeCandidates.map((c) => ({ value: c.id, label: `${c.first_name} ${c.last_name}` }))}
          />
          {!mergeConfirming ? (
            <Button type="button" size="sm" variant="outline" disabled={!mergeTargetId} onClick={() => setMergeConfirming(true)}>
              Fusionner
            </Button>
          ) : (
            <Button
              type="button"
              size="sm"
              disabled={merging}
              onClick={handleMerge}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {merging ? "…" : "Confirmer la fusion"}
            </Button>
          )}
        </div>
      </PropertyGroup>
    </>
  );

  const history = (
    <RecordTimeline
      events={timelineEvents}
      composer={composerCard}
      emptyText={noProspect ? "Aucun historique : ce contact n'est pas encore dans le pipeline de prospection." : "Aucun événement pour ce filtre."}
    />
  );

  const associations = (
    <>
      <AssociationCard
        title="Entreprises"
        count={companies.length}
        emptyText="Aucune entreprise liée."
        action={
          <Button type="button" size="sm" variant="outline" onClick={() => setAddCompanyOpen(true)}>
            + Nouvelle
          </Button>
        }
      >
        {companies.map((rel) => {
          const company = allCompanies.companies.find((c) => c.id === rel.company_id);
          return (
            <div key={rel.id} className={`rounded-xl border border-border p-3 ${rel.is_primary ? "border-l-4 border-l-brand" : ""}`}>
              <div className="flex items-start justify-between gap-2">
                <Link to={`/companies/${rel.company_id}`} className="text-sm font-semibold text-foreground hover:underline">
                  {rel.companies?.name ?? "—"}
                </Link>
                {rel.is_primary && <Badge variant="blue">Principale</Badge>}
              </div>
              {company && (
                <div className="mt-1 text-xs text-muted-foreground">
                  {[company.city, company.naf_label].filter(Boolean).join(" · ") || "—"}
                  {(company.employee_range || company.revenue) && (
                    <div>{[company.employee_range, company.revenue ? `CA ${formatCurrency(company.revenue)}` : null].filter(Boolean).join(" · ")}</div>
                  )}
                </div>
              )}
              <div className="mt-2 flex items-center justify-between gap-2">
                <span className="text-xs text-muted-foreground">Score IA {formatScore(company?.ai_score ?? null)}</span>
                <Button type="button" variant="ghost" size="sm" onClick={() => unlinkCompany(rel.id)}>
                  Retirer
                </Button>
              </div>
            </div>
          );
        })}
      </AssociationCard>
      <div className="-mt-2 flex gap-2">
        <SearchableSelect
          value={linkCompanyId}
          onChange={setLinkCompanyId}
          placeholder="Lier une entreprise existante…"
          options={linkableCompanies.map((c) => ({ value: c.id, label: c.name }))}
        />
        <Button
          type="button"
          size="sm"
          variant="outline"
          disabled={!linkCompanyId}
          onClick={() => {
            linkCompany(linkCompanyId);
            setLinkCompanyId("");
          }}
        >
          Lier
        </Button>
      </div>

      <AssociationCard title="Opportunités" count={relatedDeals.length} emptyText="Aucune opportunité liée.">
        {relatedDeals.map((d) => (
          <Link key={d.id} to={`/opportunities/${d.id}`} className="flex items-center justify-between gap-2 rounded-xl border border-border px-3 py-2 text-sm hover:bg-secondary/60">
            <span className="min-w-0 truncate font-medium text-foreground">{getDealDisplayName(d)}</span>
            <span className="flex shrink-0 items-center gap-2">
              <span className="text-muted-foreground">{formatCurrency(d.deal_value)}</span>
              <Badge variant={getDealStatusColor(d.status)}>{getDealStatusLabel(d.status)}</Badge>
            </span>
          </Link>
        ))}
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

      <div className="rounded-[var(--radius)] border border-border bg-card p-5">
        <h2 className="font-heading text-base font-bold text-foreground">Listes</h2>
        <div className="mt-3 flex gap-2">
          <SearchableSelect
            value={addToListId}
            onChange={setAddToListId}
            placeholder="Ajouter à une liste…"
            options={lists.map((l) => ({ value: l.id, label: l.name }))}
          />
          <Button type="button" size="sm" variant="outline" disabled={!addToListId || addingToList} onClick={handleAddToList} className="shrink-0">
            {addingToList ? "…" : "Ajouter"}
          </Button>
        </div>
        {lists.length === 0 && <p className="mt-2 text-xs text-muted-foreground">Aucune liste pour ce client — crée-en une depuis la page Contacts.</p>}
      </div>

      <AssignedListCard
        title="Liste d'entreprises assignée"
        lists={companyLists}
        selectedListId={contact.company_list_id ?? ""}
        onAssign={handleAssignCompanyList}
        memberNames={companyListMemberIds
          .map((cid) => allCompanies.companies.find((c) => c.id === cid))
          .filter((c): c is NonNullable<typeof c> => !!c)
          .map((c) => c.name)}
      />
    </>
  );

  return (
    <div className="space-y-4 p-6">
      <nav aria-label="Fil d'Ariane" className="flex items-center gap-2 text-sm text-muted-foreground">
        <Link to="/contacts" className="hover:underline">
          Contacts
        </Link>
        <span aria-hidden="true">›</span>
        <span className="font-semibold text-foreground">{fullName}</span>
      </nav>

      <RecordLayout properties={properties} history={history} associations={associations} />

      <AddCompanyDialog open={addCompanyOpen} onOpenChange={setAddCompanyOpen} lockedClientId={contact.client_id} onCreated={(company) => linkCompany(company.id)} />
      <AddTaskDialog
        open={taskOpen}
        onOpenChange={setTaskOpen}
        onCreated={createTaskFromDialog}
        defaults={{ clientId: contact.client_id, contactId: contact.id, companyId: primaryCompanyId }}
      />
      {meetingOpen && (
        <QuickMeetingDialog
          onClose={() => setMeetingOpen(false)}
          connections={connections}
          defaults={{ clientId: contact.client_id, contactId: contact.id, companyId: primaryCompanyId }}
        />
      )}
    </div>
  );
}
