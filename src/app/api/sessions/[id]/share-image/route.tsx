import type { NextRequest } from "next/server";
import { ImageResponse } from "next/og";
import { getShareCard } from "@/server/api/handlers";
import { requestCtx } from "@/server/api/context";

// GET /api/sessions/:id/share-image -> a 1200x630 PNG of the owner's scorecard (scores only, safe to post)
export async function GET(_request: NextRequest, ctx: RouteContext<"/api/sessions/[id]/share-image">) {
  const { id } = await ctx.params;
  const card = await getShareCard(id, await requestCtx());
  if (card instanceof Response) return card;

  const ember = "#f2782b";
  const ink = "#f6ecdf";
  const muted = "#b8a693";

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          padding: "64px 72px",
          background: "radial-gradient(120% 80% at 50% -20%, #3a2112 0%, #18100b 60%)",
          color: ink,
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 12, fontSize: 30 }}>
          <div style={{ width: 14, height: 14, borderRadius: 7, background: ember }} />
          <span>Live</span>
          <span style={{ color: ember, fontStyle: "italic", marginLeft: -12 }}>Case</span>
        </div>

        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", marginTop: 48 }}>
          <div style={{ display: "flex", flexDirection: "column", maxWidth: 700 }}>
            <span style={{ fontSize: 22, color: muted, textTransform: "uppercase", letterSpacing: 4 }}>{card.company}</span>
            <span style={{ fontSize: 52, lineHeight: 1.05, marginTop: 12 }}>{card.caseTitle}</span>
          </div>
          <div style={{ display: "flex", alignItems: "baseline" }}>
            <span style={{ fontSize: 120, color: ember, fontWeight: 700, lineHeight: 1 }}>{card.overall.toFixed(1)}</span>
            <span style={{ fontSize: 40, color: muted, marginLeft: 8 }}>/ 5</span>
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 16, marginTop: 44 }}>
          {card.skills.map((s) => (
            <div key={s.label} style={{ display: "flex", alignItems: "center", gap: 24 }}>
              <span style={{ width: 220, fontSize: 26 }}>{s.label}</span>
              <div style={{ display: "flex", flex: 1, height: 14, borderRadius: 7, background: "#2f241c" }}>
                <div style={{ width: `${(s.score / 5) * 100}%`, height: 14, borderRadius: 7, background: ember }} />
              </div>
              <span style={{ width: 70, fontSize: 26, textAlign: "right" }}>{s.score}/5</span>
            </div>
          ))}
        </div>

        <span style={{ marginTop: "auto", fontSize: 20, color: muted }}>
          Case interview practice on real Indian company results
        </span>
      </div>
    ),
    {
      width: 1200,
      height: 630,
      headers: { "Content-Disposition": 'attachment; filename="livecase-scorecard.png"', "Cache-Control": "private, no-store" },
    }
  );
}
