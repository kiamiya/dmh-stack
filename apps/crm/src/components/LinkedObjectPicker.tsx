import { useMemo, useState } from "react";
import { getDealDisplayName } from "../lib/deals";
import { LINKED_OBJECT_KIND_LABELS, searchLinkableObjects } from "../lib/taskQueue";
import type { LinkableSources, LinkedObjectKind } from "../lib/taskQueue";

export interface LinkedIds {
  contactId: string;
  companyId: string;
  dealId: string;
}

const KIND_ORDER: LinkedObjectKind[] = ["company", "contact", "deal"];
const KIND_SECTION: Record<LinkedObjectKind, string> = { company: "Entreprises", contact: "Contacts", deal: "Opportunités" };
const KIND_FIELD: Record<LinkedObjectKind, keyof LinkedIds> = { contact: "contactId", company: "companyId", deal: "dealId" };
const CHIP_CLASS: Record<LinkedObjectKind, string> = {
  deal: "bg-accent/15 text-foreground",
  contact: "bg-brand/15 text-foreground",
  company: "bg-muted text-foreground",
};

/**
 * Champ « Lié à » (tâches liées aux objets) : une seule recherche sur les
 * contacts, entreprises et opportunités. Une tâche porte au plus un lien par
 * type (colonnes contact_id / company_id / deal_id) : choisir un objet d'un
 * type déjà lié remplace le précédent.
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
  const [query, setQuery] = useState("");
  const [focused, setFocused] = useState(false);

  const chips = useMemo(() => {
    const out: Array<{ kind: LinkedObjectKind; label: string }> = [];
    const deal = value.dealId ? sources.deals.find((d) => d.id === value.dealId) : null;
    if (value.dealId) out.push({ kind: "deal", label: deal ? getDealDisplayName(deal) : "Opportunité" });
    const contact = value.contactId ? sources.contacts.find((c) => c.id === value.contactId) : null;
    if (value.contactId) out.push({ kind: "contact", label: contact ? `${contact.first_name} ${contact.last_name}` : "Contact" });
    const company = value.companyId ? sources.companies.find((c) => c.id === value.companyId) : null;
    if (value.companyId) out.push({ kind: "company", label: company?.name ?? "Entreprise" });
    return out;
  }, [value, sources]);

  const results = useMemo(() => (query.trim() ? searchLinkableObjects(query, sources) : null), [query, sources]);
  const hasResults = results && KIND_ORDER.some((k) => results[k].length > 0);

  function pick(kind: LinkedObjectKind, objectId: string) {
    onChange({ ...value, [KIND_FIELD[kind]]: objectId });
    setQuery("");
  }

  return (
    <div className="relative">
      <div className="flex flex-wrap items-center gap-1.5 rounded-md border border-border px-2 py-1.5 focus-within:ring-2 focus-within:ring-ring">
        {chips.map((c) => (
          <span key={c.kind} className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium ${CHIP_CLASS[c.kind]}`}>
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
        <input
          id={id}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onFocus={() => setFocused(true)}
          onBlur={() => setTimeout(() => setFocused(false), 150)}
          placeholder={chips.length ? "Ajouter un autre lien…" : "Rechercher un contact, une entreprise, une opportunité…"}
          className="min-w-[10rem] flex-1 bg-transparent px-1 py-1 text-sm outline-none"
          autoComplete="off"
        />
      </div>
      {focused && results && (
        <div role="listbox" aria-label="Objets trouvés" className="absolute z-20 mt-1 max-h-72 w-full overflow-y-auto rounded-md border border-border bg-card p-1 shadow-lg">
          {!hasResults && <p className="px-3 py-2 text-sm text-muted-foreground">Aucun résultat.</p>}
          {KIND_ORDER.filter((k) => results[k].length > 0).map((kind) => (
            <div key={kind}>
              <div className="px-3 pb-1 pt-2 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">{KIND_SECTION[kind]}</div>
              {results[kind].map((r) => {
                const already = value[KIND_FIELD[kind]] === r.id;
                return (
                  <button
                    key={r.id}
                    type="button"
                    role="option"
                    aria-selected={already}
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => pick(kind, r.id)}
                    className="flex w-full items-center justify-between gap-3 rounded px-3 py-2 text-left text-sm hover:bg-muted"
                  >
                    <span className="truncate">{r.label}</span>
                    <span className="shrink-0 text-xs text-muted-foreground">{already ? "✓ déjà liée" : r.hint}</span>
                  </button>
                );
              })}
            </div>
          ))}
        </div>
      )}
      <p className="mt-1 text-xs text-muted-foreground">Un lien par type au plus : en choisir un autre du même type le remplace.</p>
    </div>
  );
}
