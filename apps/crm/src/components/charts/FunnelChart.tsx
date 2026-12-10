import type { FunnelStage } from "../../lib/dashboardStats";

export interface FunnelChartProps {
  stages: FunnelStage[];
}

/** Étapes "aval" (rendez-vous et au-delà), en corail Closento — le reste en bleu. Les libellés restent toujours affichés (jamais la couleur seule). */
const DOWNSTREAM = new Set(["meeting_booked", "qualified", "proposal_sent", "won"]);

/** Funnel horizontal — largeur proportionnelle, labels directs (jamais couleur seule). */
export function FunnelChart({ stages }: FunnelChartProps) {
  const max = Math.max(1, ...stages.map((s) => s.reached));

  return (
    <div className="space-y-2.5">
      {stages.map((stage) => (
        <div key={stage.status} className="flex items-center gap-3">
          <span className="w-40 shrink-0 truncate text-sm font-medium text-foreground">{stage.label}</span>
          <div className="h-7 flex-1 overflow-hidden rounded-lg bg-secondary">
            <div
              className={`h-7 rounded-lg ${DOWNSTREAM.has(stage.status) ? "bg-brand" : "bg-accent"}`}
              style={{ width: `${Math.max(2, (stage.reached / max) * 100)}%` }}
            />
          </div>
          <span className="w-12 shrink-0 text-right text-sm font-medium text-foreground">{stage.reached}</span>
          <span className="w-14 shrink-0 text-right text-xs text-muted-foreground">
            {stage.conversionRate !== null ? `${stage.conversionRate}%` : "—"}
          </span>
        </div>
      ))}
    </div>
  );
}
