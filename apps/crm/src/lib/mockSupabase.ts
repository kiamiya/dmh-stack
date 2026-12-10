import type { ProspectStatus } from "@dmh/types";
import {
  mockClients,
  mockCompanies,
  mockContacts,
  mockDeals,
  mockInteractions,
  mockMessages,
  mockProspects,
  mockStaffMembers,
  mockStatusHistory,
} from "./mockData";
import type { MockInteraction } from "./mockData";

/**
 * Client Supabase factice pour le mode démo local (`SUPABASE_DEMO_MODE=true`
 * dans `.env.local`, jamais commité/poussé) — reproduit le sous-ensemble de
 * l'API `@supabase/supabase-js` réellement utilisé par `apps/crm`
 * (auth.getSession/onAuthStateChange/signInWithPassword/signOut,
 * from().select().order()/.eq()/.single()/.maybeSingle()/.update()).
 * Sert uniquement quand le vrai projet Supabase est injoignable — jamais
 * une source de vérité, ne remplace pas un vrai test fonctionnel.
 */

type Listener = (event: string, session: MockSession | null) => void;

interface MockSession {
  user: { id: string; email: string };
}

function findCompany(id: string) {
  return mockCompanies.find((c) => c.id === id) ?? null;
}
function findContact(id: string) {
  return mockContacts.find((c) => c.id === id) ?? null;
}
function findClient(id: string) {
  return mockClients.find((c) => c.id === id) ?? null;
}

/** Contacts à plat, rattachés à l'entreprise et au client de leur prospect (le mode démo n'a qu'un client). */
/** Tâches de démo (file de tâches) : échéances relatives au jour courant, liées à des fiches de démo. */
interface MockTask {
  id: string;
  client_id: string;
  title: string;
  description: string | null;
  due_date: string | null;
  status: string;
  assigned_to: string | null;
  contact_id: string | null;
  company_id: string | null;
  deal_id: string | null;
  task_type: string | null;
  priority: string;
  origin: string;
  created_by: string | null;
}

function demoDay(offset: number): string {
  const d = new Date();
  d.setDate(d.getDate() + offset);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

const mockTasks: MockTask[] = [
  ["Appeler Sophie pour suivre la proposition", "Vérifier qu'elle a lu le devis, lever les objections sur le délai, proposer un rendez-vous.", -1, "contact-2", "company-2", null, "call", "high"],
  ["Envoyer la proposition révisée", "Intégrer la remise de 5 % validée en interne.", 0, null, "company-1", "deal-1", "email", "high"],
  ["Valider le mapping Pharow", null, -2, null, null, null, "data", "low"],
  ["Qualifier le besoin", "Premier appel : budget, calendrier, décideur.", 0, "contact-3", null, null, "call", "normal"],
  ["Relance LinkedIn", null, 1, "contact-1", "company-1", null, null, "normal"],
].map(([title, description, offset, contact, company, deal, type, priority], i) => ({
  id: `task-${i + 1}`,
  client_id: "client-1",
  title: title as string,
  description: description as string | null,
  due_date: demoDay(offset as number),
  status: "to_do",
  assigned_to: "staff-1",
  contact_id: contact as string | null,
  company_id: company as string | null,
  deal_id: deal as string | null,
  task_type: type as string | null,
  priority: priority as string,
  origin: "manual",
  created_by: null,
}));

function taskRows() {
  return mockTasks.map((t) => {
    const contact = mockContacts.find((c) => c.id === t.contact_id);
    const company = mockCompanies.find((c) => c.id === t.company_id);
    const deal = mockDeals.find((d) => d.id === t.deal_id);
    return {
      ...t,
      contacts: contact ? { first_name: contact.first_name, last_name: contact.last_name } : null,
      companies: company ? { name: company.name } : null,
      deals: deal ? { company_name: deal.company_name, name: null } : null,
    };
  });
}

function contactRows() {
  return mockContacts.map((c) => {
    const prospect = mockProspects.find((p) => p.contact_id === c.id);
    const company = prospect ? findCompany(prospect.company_id) : null;
    return {
      ...c,
      client_id: prospect?.client_id ?? mockClients[0]!.id,
      company_id: company?.id ?? null,
      phone: null,
      data_source: "pharow",
      legal_basis: null,
      company_list_id: null,
      companies: company ? { id: company.id, name: company.name } : null,
    };
  });
}
function companyRows() {
  return mockCompanies.map((c) => ({
    ...c,
    client_id: mockClients[0]!.id,
    website: null,
    parent_company_id: null,
    parent: null,
    contact_list_id: null,
    updated_at: null,
  }));
}
/** Fiche opportunité en mode démo : opportunités complétées (entreprise et contact retrouvés par le nom). */
function dealRows() {
  return mockDeals.map((d) => {
    const company = mockCompanies.find((c) => c.name === d.company_name) ?? null;
    const prospect = company ? mockProspects.find((p) => p.company_id === company.id) : undefined;
    const contact = prospect ? findContact(prospect.contact_id) : null;
    const closedAt = d.signed_at ?? "2026-08-01";
    const createdAt = new Date(new Date(closedAt).getTime() - 30 * 86_400_000).toISOString();
    return {
      ...d,
      client_id: mockClients[0]!.id,
      name: null,
      contact_id: contact?.id ?? null,
      company_id: company?.id ?? null,
      pipeline_id: null,
      stage_id: null,
      probability: d.status === "won" ? 100 : d.status === "lost" ? 0 : null,
      expected_close_date: d.signed_at,
      created_at: createdAt,
      updated_at: `${closedAt}T09:00:00.000Z`,
      contact_list_id: null,
      company_list_id: null,
      assigned_to: "staff-1",
      contacts: contact ? { first_name: contact.first_name, last_name: contact.last_name } : null,
      companies: company ? { name: company.name } : null,
    };
  });
}
function dealContactRows() {
  return dealRows()
    .filter((d) => d.contact_id)
    .map((d) => ({
      id: `dc-${d.id}`,
      deal_id: d.id,
      contact_id: d.contact_id,
      is_primary: true,
      role: null,
      contacts: d.contacts ? { id: d.contact_id, ...d.contacts } : null,
    }));
}
/** Journal des étapes en mode démo (migration 060). */
const dealStageHistoryRows = [
  { id: "dsh-1", deal_id: "deal-1", old_stage_name: null, new_stage_name: "Découverte", changed_by: "staff-1", changed_at: "2026-07-20T09:30:00.000Z" },
  { id: "dsh-2", deal_id: "deal-1", old_stage_name: "Découverte", new_stage_name: "Proposition", changed_by: "staff-1", changed_at: "2026-08-02T14:00:00.000Z" },
  { id: "dsh-3", deal_id: "deal-1", old_stage_name: "Proposition", new_stage_name: "Gagnée", changed_by: null, changed_at: "2026-08-15T10:00:00.000Z" },
];
function contactCompanyRows() {
  return mockProspects.map((p) => {
    const company = findCompany(p.company_id);
    const contact = findContact(p.contact_id);
    return {
      id: `cc-${p.contact_id}-${p.company_id}`,
      client_id: p.client_id,
      contact_id: p.contact_id,
      company_id: p.company_id,
      is_primary: true,
      role: null,
      companies: company ? { id: company.id, name: company.name } : null,
      contacts: contact ? { id: contact.id, first_name: contact.first_name, last_name: contact.last_name } : null,
    };
  });
}

class MockQuery<T> implements PromiseLike<{ data: T | null; error: { message: string } | null }> {
  private eqFilters: Array<[string, string]> = [];
  private inFilters: Array<[string, string[]]> = [];
  private mode: "list" | "single" | "maybeSingle" = "list";
  private updatePatch: Record<string, unknown> | null = null;
  private insertPayload: Record<string, unknown> | null = null;
  private deleting = false;

  constructor(
    private table: string,
    private getCurrentUserId: () => string | null,
  ) {}

  select(_columns: string) {
    return this;
  }

  insert(payload: Record<string, unknown>) {
    this.insertPayload = payload;
    return this;
  }

  order(_column: string, _opts?: { ascending?: boolean }) {
    return this;
  }

  limit(_n: number) {
    return this;
  }

  eq(column: string, value: string) {
    this.eqFilters.push([column, value]);
    return this;
  }

  in(column: string, values: string[]) {
    this.inFilters.push([column, values]);
    return this;
  }

  single() {
    this.mode = "single";
    return this;
  }

  maybeSingle() {
    this.mode = "maybeSingle";
    return this;
  }

  delete() {
    this.deleting = true;
    return this;
  }

  update(patch: Record<string, unknown>) {
    this.updatePatch = patch;
    return this;
  }

  private execute(): { data: unknown; error: { message: string } | null } {
    if (this.insertPayload) return this.executeInsert();
    if (this.updatePatch) return this.executeUpdate();
    if (this.deleting) return this.executeDelete();

    if (this.table === "prospects") return this.executeProspectsSelect();
    if (this.table === "messages_generated") return this.executeMessagesSelect();
    if (this.table === "interactions") return this.executeInteractionsSelect();
    if (this.table === "staff_members") return this.executeStaffSelect();
    if (this.table === "prospect_status_history") return { data: this.applyFilters(mockStatusHistory.slice()), error: null };
    if (this.table === "contacts") return this.asResult(this.applyFilters(contactRows()), "Contact");
    if (this.table === "companies") return this.asResult(this.applyFilters(companyRows()), "Entreprise");
    if (this.table === "contact_companies") return this.asResult(this.applyFilters(contactCompanyRows()), "Relation");
    if (this.table === "deals") return this.executeDealsSelect();
    if (this.table === "deal_stage_history") return this.asResult(this.applyFilters(dealStageHistoryRows.slice()), "Journal");
    if (this.table === "deal_contacts") return this.asResult(this.applyFilters(dealContactRows()), "Lien");
    if (this.table === "tasks") return this.asResult(this.applyFilters(taskRows()), "Tâche");
    if (this.table === "dmh_clients") return this.asResult(mockClients.slice(), "Client");

    return { data: this.mode === "list" ? [] : null, error: null };
  }

  private executeInsert(): { data: unknown; error: { message: string } | null } {
    if (this.table === "interactions") {
      const payload = this.insertPayload as Omit<MockInteraction, "id">;
      const row: MockInteraction = { id: `interaction-${mockInteractions.length + 1}`, ...payload };
      mockInteractions.unshift(row);
      return { data: row, error: null };
    }
    if (this.table === "tasks") {
      const payload = this.insertPayload as Partial<MockTask>;
      const row: MockTask = {
        id: `task-${mockTasks.length + 1}-${Date.now()}`,
        client_id: payload.client_id ?? "client-1",
        title: payload.title ?? "",
        description: payload.description ?? null,
        due_date: payload.due_date ?? null,
        status: "to_do",
        assigned_to: payload.assigned_to ?? null,
        contact_id: payload.contact_id ?? null,
        company_id: payload.company_id ?? null,
        deal_id: payload.deal_id ?? null,
        task_type: payload.task_type ?? null,
        priority: payload.priority ?? "normal",
        origin: "manual",
        created_by: payload.created_by ?? null,
      };
      mockTasks.push(row);
      return { data: { id: row.id }, error: null };
    }
    return { data: null, error: { message: `insert non supporté pour ${this.table} (mock)` } };
  }

  /** Applique les filtres .eq()/.in() sur des lignes à plat (fiche contact en mode démo, refonte « objets »). */
  private applyFilters<R>(rows: R[]): R[] {
    const value = (row: R, col: string) => (row as Record<string, unknown>)[col];
    return rows.filter(
      (row) =>
        this.eqFilters.every(([col, v]) => value(row, col) === v) &&
        this.inFilters.every(([col, vs]) => vs.includes(value(row, col) as string)),
    );
  }

  private asResult<R>(rows: R[], label: string): { data: unknown; error: { message: string } | null } {
    if (this.mode === "single") return { data: rows[0] ?? null, error: rows[0] ? null : { message: `${label} introuvable (mock)` } };
    if (this.mode === "maybeSingle") return { data: rows[0] ?? null, error: null };
    return { data: rows, error: null };
  }

  private executeInteractionsSelect() {
    let rows = this.applyFilters(mockInteractions.slice());
    rows.sort((a, b) => b.occurred_at.localeCompare(a.occurred_at));
    return { data: rows, error: null };
  }

  private executeStaffSelect() {
    return { data: mockStaffMembers.slice(), error: null };
  }

  private executeDealsSelect() {
    const rows = this.applyFilters(dealRows()).sort((a, b) => (b.signed_at ?? "").localeCompare(a.signed_at ?? ""));
    return this.asResult(rows, "Opportunité");
  }

  private executeDelete(): { data: unknown; error: { message: string } | null } {
    if (this.table !== "tasks") return { data: null, error: { message: `delete non supporté pour ${this.table} (mock)` } };
    const doomed = this.applyFilters(mockTasks.slice());
    if (doomed.length === 0 && this.eqFilters.length === 0 && this.inFilters.length === 0) {
      return { data: null, error: { message: "delete sans filtre (mock)" } };
    }
    for (const t of doomed) mockTasks.splice(mockTasks.indexOf(t), 1);
    return { data: doomed.map((t) => ({ id: t.id })), error: null };
  }

  private executeUpdate(): { data: unknown; error: { message: string } | null } {
    const idFilter = this.eqFilters.find(([col]) => col === "id");
    if (!idFilter) return { data: null, error: { message: "update sans filtre id (mock)" } };
    const [, id] = idFilter;

    if (this.table === "prospects") {
      const prospect = mockProspects.find((p) => p.id === id);
      if (prospect && this.updatePatch) {
        const patch = this.updatePatch as { status?: ProspectStatus };
        // Reproduit le trigger `prospect_status_change` (migration 010) : la
        // vraie base journalise automatiquement tout changement de statut
        // dans prospect_status_history — sans ça, le fil d'activité et le
        // funnel du mode démo divergeraient du comportement réel.
        if (patch.status && patch.status !== prospect.status) {
          mockStatusHistory.push({
            prospect_id: prospect.id,
            old_status: prospect.status,
            new_status: patch.status,
            changed_by: this.getCurrentUserId(),
            changed_at: new Date().toISOString(),
          });
        }
        Object.assign(prospect, patch);
      }
    }
    if (this.table === "tasks") {
      const task = mockTasks.find((t) => t.id === id);
      if (task && this.updatePatch) Object.assign(task, this.updatePatch);
    }
    if (this.table === "messages_generated") {
      const message = mockMessages.find((m) => m.id === id);
      if (message && this.updatePatch) {
        Object.assign(message, this.updatePatch);
      }
    }
    return { data: null, error: null };
  }

  private executeProspectsSelect() {
    let rows = mockProspects.slice();
    const idFilter = this.eqFilters.find(([col]) => col === "id");
    if (idFilter) rows = rows.filter((p) => p.id === idFilter[1]);

    const joined = rows.map((p) => ({
      id: p.id,
      client_id: p.client_id,
      status: p.status,
      assigned_to: p.assigned_to,
      contact_id: p.contact_id,
      company_id: p.company_id,
      last_activity_at: p.last_activity_at,
      created_at: p.created_at,
      companies: findCompany(p.company_id),
      contacts: findContact(p.contact_id),
      dmh_clients: findClient(p.client_id),
    }));

    if (this.mode === "single") {
      return { data: joined[0] ?? null, error: joined[0] ? null : { message: "Prospect introuvable (mock)" } };
    }
    if (this.mode === "maybeSingle") {
      return { data: joined[0] ?? null, error: null };
    }
    return { data: joined, error: null };
  }

  private executeMessagesSelect() {
    let rows = mockMessages.slice();
    const prospectFilter = this.eqFilters.find(([col]) => col === "prospect_id");
    if (prospectFilter) rows = rows.filter((m) => m.prospect_id === prospectFilter[1]);
    rows = rows.slice().sort((a, b) => b.created_at.localeCompare(a.created_at));

    if (this.mode === "maybeSingle" || this.mode === "single") {
      return { data: rows[0] ?? null, error: null };
    }
    return { data: rows, error: null };
  }

  then<TResult1 = { data: T | null; error: { message: string } | null }, TResult2 = never>(
    onfulfilled?:
      | ((value: { data: T | null; error: { message: string } | null }) => TResult1 | PromiseLike<TResult1>)
      | null,
    onrejected?: ((reason: unknown) => TResult2 | PromiseLike<TResult2>) | null,
  ): PromiseLike<TResult1 | TResult2> {
    const result = this.execute() as { data: T | null; error: { message: string } | null };
    return Promise.resolve(result).then(onfulfilled, onrejected);
  }
}

export function createMockSupabaseClient() {
  let session: MockSession | null = null;
  const listeners = new Set<Listener>();

  const auth = {
    async getSession() {
      return { data: { session } };
    },
    onAuthStateChange(callback: Listener) {
      listeners.add(callback);
      return { data: { subscription: { unsubscribe: () => listeners.delete(callback) } } };
    },
    async signInWithPassword({ email }: { email: string; password: string }) {
      session = { user: { id: "mock-staff-id", email: email || "demo@dmhassocies.com" } };
      listeners.forEach((cb) => cb("SIGNED_IN", session));
      return { data: { session }, error: null };
    },
    async signOut() {
      session = null;
      listeners.forEach((cb) => cb("SIGNED_OUT", null));
      return { error: null };
    },
    async resetPasswordForEmail(_email: string, _options?: { redirectTo?: string }) {
      // Mode démo : aucun e-mail n'est envoyé.
      return { data: {}, error: null };
    },
    async updateUser(_attrs: { password?: string }) {
      // Mode démo : accepte toujours, ne persiste rien (pas de vrai mot de passe à changer).
      return { data: { user: session?.user ?? null }, error: null };
    },
  };

  return {
    auth,
    from(table: string) {
      return new MockQuery(table, () => session?.user.id ?? null);
    },
  };
}
