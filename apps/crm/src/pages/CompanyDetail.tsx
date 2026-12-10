import { Fragment, useEffect, useMemo, useState } from "react";
import type { ReactNode } from "react";
import { Link, useParams } from "react-router-dom";
import { useCompanyDetail } from "../hooks/useCompanyDetail";
import { useCompanies } from "../hooks/useCompanies";
import { useContacts } from "../hooks/useContacts";
import { useOpportunities } from "../hooks/useOpportunities";
import { useProspects } from "../hooks/useProspects";
import { useTasks } from "../hooks/useTasks";
import { useContactLists } from "../hooks/useContactLists";
import { useMeetings } from "../hooks/useMeetings";
import { useStaffMembers } from "../hooks/useStaffMembers";
import { useCompanyTimeline } from "../hooks/useCompanyTimeline";
import { useCalendarConnections } from "../hooks/useCalendarConnections";
import { useCompanyLayout } from "../hooks/useCompanyLayout";
import { useFieldDefinitions } from "../hooks/useFieldDefinitions";
import { useClients } from "../hooks/useClients";
import { useSession } from "../lib/useSession";
import { Button } from "../components/ui/button";
import { Badge } from "../components/ui/badge";
import { useToast } from "../components/ui/toast";
import { supabase } from "../lib/supabase";
import { CustomFieldsCard } from "../components/CustomFieldsCard";
import { AssignedListCard } from "../components/AssignedListCard";
import { AddTaskDialog } from "../components/AddTaskDialog";
import { QuickMeetingDialog } from "../components/QuickMeetingDialog";
import { CompanyLayoutDialog } from "../components/CompanyLayoutDialog";
import { SearchableSelect } from "../components/ui/searchable-select";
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
import { formatScore, getScoreColor } from "../lib/score";
import { formatCurrency, getDealDisplayName } from "../lib/deals";
import { getDealStatusColor, getDealStatusLabel } from "../lib/dealStatus";
import { getTaskStatusColor, getTaskStatusLabel } from "../lib/taskStatus";
import { buildRecordTimeline } from "../lib/recordTimeline";
import { listFieldProvenance } from "../services/fieldProvenance";
import type { FieldProvenanceRow } from "../services/fieldProvenance";
import { groupFieldProvenance } from "../lib/fieldProvenance";
import { resolveFieldSource } from "../lib/propertySource";
import { createCallLog, createNote } from "../services/interactions";
import { fieldKeysInCustomBlocks, LAYOUT_COLUMNS } from "../lib/companyLayout";
import type { BuiltinBlockKey, LayoutBlock, LayoutColumn } from "../lib/companyLayout";
import { getStatusColor, getStatusLabel } from "../lib/status";

type ComposerKind = "note" | "call" | "email";

const INPUT_CLASS = "w-full rounded-lg border border-border bg-card px-3 py-2 text-sm";
const MEETING_DATE = new Intl.DateTimeFormat("fr-FR", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", timeZone: "Europe/Paris" });
/** Champs que seul Pappers renseigne : sans trace de provenance (données antérieures à la traçabilité), on les considère enrichis par Pappers. */
const PAPPERS_FIELDS = new Set(["siren", "legal_form", "naf_label", "employee_range", "revenue"]);

/**
 * Fiche entreprise — S38-8 (CR du 17/09, modèle HubSpot) : 3 colonnes.
 * Gauche : informations clés + actions rapides (note, email, appel, tâche,
 * réunion). Centre : historique (échanges et statuts de tous les prospects
 * de l'entreprise, rendez-vous). Droite : connexions (contacts, opportunités,
 * groupe, tâches, liste assignée).
 *
 * S38-9 : chaque client DMH peut masquer/réordonner/déplacer ces blocs et
 * ajouter des blocs de champs qui lui sont propres (`CompanyLayoutDialog`,
 * table `company_layouts`) — l'affichage ci-dessus reste le défaut.
 *
 * Refonte « objets » (2026-12-10) : blocs rendus avec les briques communes à
 * toutes les fiches (`components/record/RecordParts`) — origine de chaque
 * valeur, historique unifié filtrable, associations.
 */
export function CompanyDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { company, contacts, subsidiaries, loading, error, save, linkContact, unlinkContact, reload } = useCompanyDetail(id!);
  const allContacts = useContacts();
  const { companies: allCompanies } = useCompanies();
  const { deals } = useOpportunities();
  const { tasks, create: createTaskFromDialog } = useTasks();
  const { prospects } = useProspects();
  const { meetings } = useMeetings();
  const staff = useStaffMembers();
  const { session } = useSession();
  const { connections } = useCalendarConnections();
  const clients = useClients();
  const { toast } = useToast();
  const { lists: contactLists, listMemberIds: listContactListMemberIds } = useContactLists(company?.client_id ?? "");
  const [contactListMemberIds, setContactListMemberIds] = useState<string[]>([]);

  const companyProspects = useMemo(() => prospects.filter((p) => p.company_id === company?.id), [prospects, company?.id]);
  const linkedProspect = companyProspects[0];
  const timeline = useCompanyTimeline(companyProspects.map((p) => p.id));

  const [name, setName] = useState("");
  const [city, setCity] = useState("");
  const [website, setWebsite] = useState("");
  const [saving, setSaving] = useState(false);
  const [enriching, setEnriching] = useState(false);
  const [linkContactId, setLinkContactId] = useState("");
  const [parentCompanyId, setParentCompanyId] = useState("");

  const [composer, setComposer] = useState<ComposerKind | null>(null);
  const [composerProspectId, setComposerProspectId] = useState("");
  const [composerContent, setComposerContent] = useState("");
  const [composerSaving, setComposerSaving] = useState(false);
  const [editing, setEditing] = useState(false);
  const [provenanceRows, setProvenanceRows] = useState<FieldProvenanceRow[]>([]);
  const [taskOpen, setTaskOpen] = useState(false);
  const [meetingOpen, setMeetingOpen] = useState(false);
  const [layoutOpen, setLayoutOpen] = useState(false);
  // S38-9 : composition de la fiche propre au client de cette entreprise.
  const { layout, isCustom: layoutIsCustom, save: saveLayout, reset: resetLayout } = useCompanyLayout(company?.client_id);
  const { definitions: companyFieldDefinitions } = useFieldDefinitions("company", company?.client_id ?? null);

  function resetForm() {
    if (!company) return;
    setName(company.name);
    setCity(company.city ?? "");
    setWebsite(company.website ?? "");
  }

  useEffect(() => {
    resetForm();
    if (!company) {
      setProvenanceRows([]);
      return;
    }
    listFieldProvenance(supabase, "company", company.id)
      .then(setProvenanceRows)
      .catch(() => setProvenanceRows([]));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [company]);

  useEffect(() => {
    if (!company?.contact_list_id) {
      setContactListMemberIds([]);
      return;
    }
    listContactListMemberIds(company.contact_list_id).then(setContactListMemberIds);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [company?.contact_list_id]);

  const timelineEvents = useMemo(
    () =>
      buildRecordTimeline({
        interactions: timeline.interactions,
        statusHistory: timeline.statusHistory,
        meetings: meetings.filter((m) => m.company_id === company?.id),
        contactNameByProspectId: new Map(
          companyProspects.map((p) => [p.id, p.contacts ? `${p.contacts.first_name} ${p.contacts.last_name}` : "—"]),
        ),
        staffNameById: new Map(staff.map((s) => [s.id, s.name])),
      }),
    [timeline.interactions, timeline.statusHistory, meetings, company?.id, companyProspects, staff],
  );

  if (loading) return <div className="p-8 text-sm text-muted-foreground">Chargement…</div>;
  if (error) return <div className="p-8 text-sm text-destructive">{error}</div>;
  if (!company) return <div className="p-8 text-sm text-muted-foreground">Entreprise introuvable.</div>;

  async function handleAssignContactList(listId: string | null) {
    try {
      await save({ contactListId: listId });
    } catch (err) {
      toast(`Échec : ${(err as Error).message}`, "destructive");
    }
  }

  async function handleSetParent(nextParentId: string | null) {
    try {
      await save({ parentCompanyId: nextParentId });
      setParentCompanyId("");
      toast(nextParentId ? "Maison mère mise à jour." : "Maison mère retirée.", "success");
    } catch (err) {
      toast(`Échec : ${(err as Error).message}`, "destructive");
    }
  }

  async function handleSave() {
    setSaving(true);
    try {
      await save({ name, city: city.trim() || null, website: website.trim() || null });
      toast("Entreprise mise à jour.", "success");
      setEditing(false);
    } catch (err) {
      toast(`Échec : ${(err as Error).message}`, "destructive");
    } finally {
      setSaving(false);
    }
  }

  /** Enrichissement à la demande (CR du 11/09/2026) : rafraîchit les données Pappers sans attendre le pipeline automatique — nécessite un prospect lié (voir enrich-pappers/index.ts, mode "manual"). */
  async function handleEnrich() {
    if (!linkedProspect) return;
    setEnriching(true);
    try {
      const { error: invokeError } = await supabase.functions.invoke("enrich-pappers", {
        body: { prospect_id: linkedProspect.id, manual: true },
      });
      if (invokeError) throw invokeError;
      toast("Entreprise enrichie (Pappers).", "success");
      await reload();
    } catch (err) {
      toast(`Échec de l'enrichissement : ${(err as Error).message}`, "destructive");
    } finally {
      setEnriching(false);
    }
  }

  function openComposer(kind: ComposerKind) {
    setComposer((current) => (current === kind ? null : kind));
    setComposerProspectId(companyProspects[0]?.id ?? "");
    setComposerContent("");
  }

  async function handleComposerSubmit() {
    if (!company || !composerProspectId || !composerContent.trim()) return;
    setComposerSaving(true);
    try {
      const input = {
        prospectId: composerProspectId,
        clientId: company.client_id,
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

  const linkedContactIds = new Set(contacts.map((rel) => rel.contact_id));
  const linkableContacts = allContacts.contacts.filter((c) => !linkedContactIds.has(c.id));
  const contactsWithEmail = allContacts.contacts.filter((c) => linkedContactIds.has(c.id) && c.email);
  const relatedDeals = deals.filter((d) => d.company_id === company.id);
  const relatedTasks = tasks.filter((t) => t.company_id === company.id);
  const subsidiaryIds = new Set(subsidiaries.map((s) => s.id));
  const linkableParentCompanies = allCompanies.filter(
    (c) => c.client_id === company.client_id && c.id !== company.id && c.id !== company.parent_company_id && !subsidiaryIds.has(c.id),
  );
  const noProspect = companyProspects.length === 0;
  const provenance = groupFieldProvenance(provenanceRows);
  const source = (field: string) =>
    resolveFieldSource(field, { dataSource: PAPPERS_FIELDS.has(field) ? "pappers" : null, provenance });
  const companyMeetings = meetings.filter((m) => m.company_id === company.id);

  const quickActions: QuickAction[] = [
    {
      key: "note",
      icon: "✎",
      label: "Note",
      onClick: () => openComposer("note"),
      disabled: noProspect,
      title: noProspect ? "Une note se rattache à un contact prospect de l'entreprise — aucun pour l'instant." : undefined,
    },
    {
      key: "email",
      icon: "✉",
      label: "E-mail",
      onClick: () => openComposer("email"),
      disabled: contactsWithEmail.length === 0,
      title: contactsWithEmail.length === 0 ? "Aucun contact lié n'a d'email." : undefined,
    },
    {
      key: "call",
      icon: "☏",
      label: "Appel",
      onClick: () => openComposer("call"),
      disabled: noProspect,
      title: noProspect ? "Un appel se rattache à un contact prospect de l'entreprise — aucun pour l'instant." : undefined,
    },
    { key: "task", icon: "☑", label: "Tâche", onClick: () => setTaskOpen(true), disabled: false },
    {
      key: "meeting",
      icon: "▦",
      label: "Réunion",
      onClick: () => setMeetingOpen(true),
      disabled: connections.length === 0,
      title: connections.length === 0 ? "Connecte un calendrier (Paramètres › Calendrier) pour planifier une réunion." : undefined,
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
          {companyProspects.length > 1 && (
            <select
              aria-label="Contact concerné"
              value={composerProspectId}
              onChange={(e) => setComposerProspectId(e.target.value)}
              className={INPUT_CLASS}
            >
              {companyProspects.map((p) => (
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

  // S38-9 : le compositeur (note/appel/email) s'affiche au-dessus de l'historique ; si ce client a masqué
  // l'historique, il s'affiche sous les actions rapides pour rester utilisable.
  const timelineVisible = LAYOUT_COLUMNS.some((c) => layout.columns[c].some((b) => b.id === "timeline" && b.visible));
  const customBlockFieldKeys = fieldKeysInCustomBlocks(layout);

  const blocks: Record<BuiltinBlockKey, ReactNode> = {
    summary: (
      <>
        <RecordIdentityCard
          name={company.name}
          subtitle={[company.naf_label, company.city].filter(Boolean).join(" · ") || "—"}
          badges={
            <>
              <Badge variant={getScoreColor(company.ai_score)}>Score IA {formatScore(company.ai_score)}</Badge>
              {linkedProspect && <Badge variant={getStatusColor(linkedProspect.status)}>{getStatusLabel(linkedProspect.status)}</Badge>}
            </>
          }
          actions={quickActions}
        />
        <SourceLegend />
        {!timelineVisible && composerCard}
      </>
    ),
    info: (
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
              Nom
              <input value={name} onChange={(e) => setName(e.target.value)} className={INPUT_CLASS} />
            </label>
            <label className="flex flex-col gap-1 text-xs text-muted-foreground">
              Ville
              <input value={city} onChange={(e) => setCity(e.target.value)} className={INPUT_CLASS} />
            </label>
            <label className="flex flex-col gap-1 text-xs text-muted-foreground">
              Site web
              <input value={website} onChange={(e) => setWebsite(e.target.value)} className={INPUT_CLASS} />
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
            <PropertyRow label="Nom" value={company.name} source={source("name")} />
            <PropertyRow label="Secteur" value={company.naf_label} source={company.naf_label ? source("naf_label") : undefined} />
            <PropertyRow label="Effectif" value={company.employee_range} source={company.employee_range ? source("employee_range") : undefined} />
            <PropertyRow label="Chiffre d'affaires" value={company.revenue ? formatCurrency(company.revenue) : null} source={company.revenue ? source("revenue") : undefined} />
            <PropertyRow label="Ville" value={company.city} source={source("city")} />
            <PropertyRow
              label="Site web"
              value={
                company.website && (
                  <a href={company.website} target="_blank" rel="noreferrer" className="hover:underline">
                    {company.website.replace(/^https?:\/\/(www\.)?/, "")}
                  </a>
                )
              }
              source={source("website")}
            />
          </>
        )}
      </PropertyGroup>
    ),
    pappers: (
      <PropertyGroup
        title="Données légales et score"
        action={
          linkedProspect && (
            <Button type="button" size="sm" variant="ghost" onClick={handleEnrich} disabled={enriching} title="Rafraîchir les données via Pappers">
              {enriching ? "…" : "Enrichir"}
            </Button>
          )
        }
      >
        <PropertyRow label="SIREN" value={company.siren} source={company.siren ? source("siren") : undefined} />
        <PropertyRow label="Forme juridique" value={company.legal_form} source={company.legal_form ? source("legal_form") : undefined} />
        <PropertyRow label="Score IA" value={formatScore(company.ai_score)} source={company.ai_score !== null ? { kind: "automatic", detail: "score IA" } : undefined} />
        {company.ai_score_reason && (
          <PropertyRow label="Justification du score" value={company.ai_score_reason} source={{ kind: "automatic", detail: "score IA" }} />
        )}
      </PropertyGroup>
    ),
    prospecting_fields: (
      <CustomFieldsCard
        entityType="company"
        entityId={company.id}
        clientId={company.client_id}
        section="system"
        excludeFieldKeys={customBlockFieldKeys}
      />
    ),
    custom_fields: (
      <CustomFieldsCard
        entityType="company"
        entityId={company.id}
        clientId={company.client_id}
        section="custom"
        excludeFieldKeys={customBlockFieldKeys}
      />
    ),
    timeline: (
      <RecordTimeline
        events={timelineEvents}
        composer={composerCard}
        loading={timeline.loading}
        error={timeline.error}
        emptyText={noProspect ? "Aucun historique : aucun contact de l'entreprise n'est encore dans le pipeline de prospection." : "Aucun événement pour ce filtre."}
      />
    ),
    contacts: (
      <AssociationCard title="Contacts" count={contacts.length} emptyText="Aucun contact lié.">
        {contacts.map((rel) => {
          const prospect = companyProspects.find((p) => p.contact_id === rel.contact_id);
          return (
            <div key={rel.id} className={`rounded-xl border border-border p-3 ${rel.is_primary ? "border-l-4 border-l-brand" : ""}`}>
              <div className="flex items-start justify-between gap-2">
                <Link to={`/contacts/${rel.contact_id}`} className="text-sm font-semibold text-foreground hover:underline">
                  {rel.contacts ? `${rel.contacts.first_name} ${rel.contacts.last_name}` : "—"}
                </Link>
                {rel.is_primary && <Badge variant="blue">Principale</Badge>}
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
    ),
    deals: (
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
    ),
    group: (
      <div className="rounded-[var(--radius)] border border-border bg-card p-5 text-sm">
        <h2 className="font-heading text-base font-bold text-foreground">Groupe</h2>
        <div className="mt-3 flex items-center justify-between gap-2">
          <span className="text-muted-foreground">Maison mère</span>
          {company.parent ? (
            <div className="flex items-center gap-2">
              <Link to={`/companies/${company.parent.id}`} className="font-medium text-foreground hover:underline">
                {company.parent.name}
              </Link>
              <Button type="button" variant="ghost" size="sm" onClick={() => handleSetParent(null)}>
                Retirer
              </Button>
            </div>
          ) : (
            <span className="text-muted-foreground">Aucune</span>
          )}
        </div>
        <div className="mt-2 flex gap-2">
          <SearchableSelect
            value={parentCompanyId}
            onChange={setParentCompanyId}
            placeholder="Choisir une maison mère…"
            options={linkableParentCompanies.map((c) => ({ value: c.id, label: c.name }))}
          />
          <Button type="button" size="sm" variant="outline" disabled={!parentCompanyId} onClick={() => handleSetParent(parentCompanyId)}>
            {company.parent ? "Changer" : "Lier"}
          </Button>
        </div>
        <div className="mt-3 border-t border-border pt-3">
          <span className="text-muted-foreground">Filiales · {subsidiaries.length}</span>
          <div className="mt-2 space-y-1.5">
            {subsidiaries.map((s) => (
              <Link key={s.id} to={`/companies/${s.id}`} className="block font-medium text-foreground hover:underline">
                {s.name}
              </Link>
            ))}
            {subsidiaries.length === 0 && <p className="text-muted-foreground">Aucune filiale.</p>}
          </div>
        </div>
      </div>
    ),
    tasks: (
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
    ),
    assigned_list: (
      <AssignedListCard
        title="Liste de contacts assignée"
        lists={contactLists}
        selectedListId={company.contact_list_id ?? ""}
        onAssign={handleAssignContactList}
        memberNames={contactListMemberIds
          .map((cid) => allContacts.contacts.find((c) => c.id === cid))
          .filter((c): c is NonNullable<typeof c> => !!c)
          .map((c) => `${c.first_name} ${c.last_name}`)}
      />
    ),
    meetings: (
      <AssociationCard title="Réunions" count={companyMeetings.length} emptyText="Aucune réunion liée.">
        {companyMeetings.map((m) => (
          <div key={m.id} className="flex items-center justify-between gap-2 rounded-xl border border-border px-3 py-2 text-sm">
            <span className="min-w-0 truncate">{m.title}</span>
            <span className="shrink-0 text-xs text-muted-foreground">
              {m.status === "pending" ? "À valider · " : ""}
              {MEETING_DATE.format(new Date(m.starts_at))}
            </span>
          </div>
        ))}
      </AssociationCard>
    ),
  };

  function renderBlock(block: LayoutBlock) {
    if (!company) return null;
    if (block.type === "builtin") return <Fragment key={block.id}>{blocks[block.key]}</Fragment>;
    return (
      <CustomFieldsCard
        key={block.id}
        entityType="company"
        entityId={company.id}
        clientId={company.client_id}
        onlyFieldKeys={block.fieldKeys}
        title={block.title}
      />
    );
  }

  const column = (c: LayoutColumn) => layout.columns[c].filter((b) => b.visible).map(renderBlock);

  return (
    <div className="space-y-4 p-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <nav aria-label="Fil d'Ariane" className="flex items-center gap-2 text-sm text-muted-foreground">
          <Link to="/?view=companies" className="hover:underline">
            Prospects › Entreprises
          </Link>
          <span aria-hidden="true">›</span>
          <span className="font-semibold text-foreground">{company.name}</span>
        </nav>
        <Button size="sm" variant="ghost" onClick={() => setLayoutOpen(true)} title="Blocs affichés pour ce client">
          Personnaliser la fiche
        </Button>
      </div>

      <RecordLayout properties={column("left")} history={column("center")} associations={column("right")} />

      <AddTaskDialog
        open={taskOpen}
        onOpenChange={setTaskOpen}
        onCreated={createTaskFromDialog}
        defaults={{ clientId: company.client_id, companyId: company.id }}
      />
      {meetingOpen && (
        <QuickMeetingDialog
          onClose={() => setMeetingOpen(false)}
          connections={connections}
          defaults={{ clientId: company.client_id, companyId: company.id }}
        />
      )}
      <CompanyLayoutDialog
        open={layoutOpen}
        clientName={clients.find((c) => c.id === company.client_id)?.name ?? "ce client"}
        layout={layout}
        isCustom={layoutIsCustom}
        fieldOptions={companyFieldDefinitions.map((d) => ({ key: d.field_key, label: d.label }))}
        onClose={() => setLayoutOpen(false)}
        onSave={async (next) => {
          await saveLayout(next, session?.user.id && staff.some((s) => s.id === session.user.id) ? session.user.id : null);
          toast("Composition de la fiche enregistrée pour ce client.", "success");
        }}
        onReset={async () => {
          await resetLayout();
          toast("Affichage par défaut rétabli pour ce client.", "success");
        }}
      />
    </div>
  );
}
