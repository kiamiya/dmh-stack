import { useMemo, useState } from "react";
import { getDealDisplayName } from "../lib/deals";
import { LINKABLE_KINDS, LINKED_OBJECT_KIND_LABELS, linkableOptions } from "../lib/taskQueue";
import type { LinkableSources, LinkedObjectKind } from "../lib/taskQueue";
import { SearchableSelect } from "./ui/searchable-select";

export interface LinkedIds {
  contactId: string;
  companyId: string;
  dealId: string;
}

const KIND_FIELD: Record<LinkedObjectKind, keyof LinkedIds> = { contact: "contactId", company: "companyId", deal: "dealId" };
const KIND_PLURAL: Record<LinkedObjectKind, string> = { contact: "Contacts", company: "Entreprises", deal: "Opportunités" };
const KIND_PICK: Record<LinkedObjectKind, string> = {
  contact: "Choisir un contact…",
  company: "Choisir une entreprise…",
  deal: "Choisir une opportunité…",
};

/**
 * Champ « Lié à » (tâches liées aux objets) en deux menus : le type d'objet
 * (Contacts, Entreprises, Opportunités), puis la fiche de ce type (liste
 * avec recherche). Une tâche porte au plus un lien par type (colonnes
 * contact_id / company_id / deal_id) : choisir une fiche d'un type déjà lié
 * remplace la précédente. Les liens choisis s'affichent en pastilles.
 */
export function LinkedObjectPicker({
  id,
  value,
  onChange,
  sources,
}: {
  id: string;
  value: LinkedIds;
  onChange: (next: LinkedIds) => void;
  sources: LinkableSources;
}) {
  const [kind, setKind] = useState<LinkedObjectKind | "">("");
  const options = useMemo(() => (kind ? linkableOptions(kind, sources) : []), [kind, sources]);

  const chips = useMemo(() => {
    const out: Array<{ kind: LinkedObjectKind; label: string }> = [];
    if (value.contactId) {
      const c = sources.contacts.find((x) => x.id === value.contactId);
      out.push({ kind: "contact", label: c ? `${c.first_name} ${c.last_name}` : "Contact" });
    }
    if (value.companyId) out.push({ kind: "company", label: sources.companies.find((x) => x.id === value.companyId)?.name ?? "Entreprise" });
    if (value.dealId) {
      const d = sources.deals.find((x) => x.id === value.dealId);
      out.push({ kind: "deal", label: d ? getDealDisplayName(d) : "Opportunité" });
    }
    return out;
  }, [value, sources]);

  return (
    <div className="space-y-2">
      {chips.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {chips.map((c) => (
            <span key={c.kind} className="inline-flex items-center gap-1 rounded-full bg-muted px-2.5 py-1 text-xs font-medium text-foreground">
              <span className="text-muted-foreground">{LINKED_OBJECT_KIND_LABELS[c.kind]} ·</span> {c.label}
              <button
                type="button"
                aria-label={`Retirer le lien ${LINKED_OBJECT_KIND_LABELS[c.kind]} ${c.label}`}
                onClick={() => onChange({ ...value, [KIND_FIELD[c.kind]]: "" })}
                className="ml-0.5 rounded-full px-1 hover:bg-foreground/10"
              >
                ✕
              </button>
            </span>
          ))}
        </div>
      )}
      <div className="grid grid-cols-[minmax(0,10rem)_minmax(0,1fr)] gap-2">
        <select
          id={id}
          aria-label="Type d'objet"
          value={kind}
          onChange={(e) => setKind(e.target.value as LinkedObjectKind | "")}
          className="w-full rounded-md border border-border bg-transparent px-3 py-2 text-sm"
        >
          <option value="">Type d'objet…</option>
          {LINKABLE_KINDS.map((k) => (
            <option key={k} value={k}>
              {KIND_PLURAL[k]}
            </option>
          ))}
        </select>
        <SearchableSelect
          key={kind}
          value={kind ? value[KIND_FIELD[kind]] : ""}
          onChange={(objectId) => kind && onChange({ ...value, [KIND_FIELD[kind]]: objectId })}
          options={options}
          placeholder={kind ? KIND_PICK[kind] : "Choisir d'abord le type"}
          disabled={!kind}
        />
      </div>
      <p className="text-xs text-muted-foreground">Un lien par type au plus : choisir une autre fiche du même type la remplace.</p>
    </div>
  );
}
