/**
 * POST /api/gps/simulate
 * Advances all BERJALAN vehicles one step along their simulated route.
 * Called by the client every few seconds when simulation mode is ON.
 *
 * GET /api/gps/simulate
 * Returns current simulation state (active routes).
 */
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

// ── Realistic road routes around Medan ─────────────────────────────────────
// Each route is an array of [lat, lng] waypoints along actual roads.
// Vehicles bounce back-and-forth between start and end.

const ROUTES: Record<string, [number, number][]> = {
  // Ambulans: RS Bina Kasih → RSUP H. Adam Malik (Jl. Bunga Lau)
  "AMB-01": [
    [3.5860, 98.6147],
    [3.5820, 98.6130],
    [3.5780, 98.6120],
    [3.5740, 98.6090],
    [3.5700, 98.6060],
    [3.5665, 98.6031],
    [3.5640, 98.6010],
    [3.5610, 98.5980],
    [3.5590, 98.5960],
    [3.5570, 98.5940],
    [3.5560, 98.5920],
  ],
  // Bus: RS Bina Kasih → Terminal Amplas (via Jl. Sisingamangaraja)
  "BUS-01": [
    [3.5860, 98.6147],
    [3.5900, 98.6180],
    [3.5930, 98.6210],
    [3.5960, 98.6250],
    [3.5940, 98.6320],
    [3.5920, 98.6400],
    [3.5890, 98.6480],
    [3.5850, 98.6550],
    [3.5810, 98.6610],
    [3.5770, 98.6680],
    [3.5730, 98.6740],
  ],
  // Mobil Ops: RS → Apotek Kimia Farma Gatot Subroto
  "OPS-01": [
    [3.5860, 98.6147],
    [3.5870, 98.6200],
    [3.5875, 98.6260],
    [3.5880, 98.6320],
    [3.5885, 98.6390],
    [3.5890, 98.6450],
    [3.5895, 98.6510],
    [3.5900, 98.6560],
    [3.5905, 98.6610],
    [3.5910, 98.6660],
  ],
  // Mobil Ops 09: RS → Dinas Kesehatan (Jl. Cik Ditiro)
  "OPS-03": [
    [3.5860, 98.6147],
    [3.5840, 98.6180],
    [3.5820, 98.6220],
    [3.5800, 98.6270],
    [3.5780, 98.6320],
    [3.5755, 98.6380],
    [3.5730, 98.6440],
    [3.5710, 98.6500],
    [3.5695, 98.6560],
    [3.5680, 98.6610],
  ],
};

// In-memory state: which waypoint index each vehicle is at, and direction
const simState: Record<string, { idx: number; dir: 1 | -1 }> = {};

function initState(code: string, routes: typeof ROUTES) {
  if (!simState[code]) {
    simState[code] = { idx: 0, dir: 1 };
  }
}

// Interpolate between two waypoints for smoother movement
function interpolate(
  a: [number, number],
  b: [number, number],
  t: number
): [number, number] {
  return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
}

// Calculate speed (km/h) based on distance between two points
function calcSpeed(a: [number, number], b: [number, number]): number {
  const R = 6371000;
  const dLat = ((b[0] - a[0]) * Math.PI) / 180;
  const dLng = ((b[1] - a[1]) * Math.PI) / 180;
  const dist = Math.sqrt(dLat * dLat + dLng * dLng) * R;
  // Simulate realistic urban speed 30-65 km/h
  const base = 35 + Math.random() * 30;
  return Math.round(Math.min(base, dist > 200 ? 65 : 40));
}

export async function POST() {
  try {
    // Get all BERJALAN vehicles that have a route
    const vehicles = await prisma.vehicle.findMany({
      where: { status: "BERJALAN" },
      select: { id: true, code: true, lastLatitude: true, lastLongitude: true },
    });

    const updates: Promise<unknown>[] = [];

    for (const v of vehicles) {
      const route = ROUTES[v.code];
      if (!route) continue;

      initState(v.code, ROUTES);
      const state = simState[v.code];

      const currentWp = route[state.idx];
      const nextIdx   = state.idx + state.dir;

      // Bounce at ends
      if (nextIdx >= route.length) {
        state.dir = -1;
      } else if (nextIdx < 0) {
        state.dir = 1;
      }

      const clampedNext = Math.max(0, Math.min(route.length - 1, state.idx + state.dir));
      const nextWp = route[clampedNext];

      // Smooth: pick a random interpolation step so movement looks fluid
      const t = 0.3 + Math.random() * 0.5;
      const [lat, lng] = interpolate(currentWp, nextWp, t);

      // Add small GPS jitter (simulates real GPS noise ±5m)
      const jitterLat = (Math.random() - 0.5) * 0.00008;
      const jitterLng = (Math.random() - 0.5) * 0.00008;

      const finalLat = lat + jitterLat;
      const finalLng = lng + jitterLng;
      const speed    = calcSpeed(currentWp, nextWp);

      // Advance waypoint
      state.idx = clampedNext;

      updates.push(
        prisma.$transaction([
          prisma.gpsLog.create({
            data: {
              vehicleId: v.id,
              latitude:  finalLat,
              longitude: finalLng,
              speed,
            },
          }),
          prisma.vehicle.update({
            where: { id: v.id },
            data: {
              lastLatitude:  finalLat,
              lastLongitude: finalLng,
              lastSpeed:     speed,
              lastSeenAt:    new Date(),
            },
          }),
        ])
      );
    }

    await Promise.all(updates);

    return NextResponse.json({
      success: true,
      updated: updates.length,
      ts: Date.now(),
    });
  } catch (e) {
    console.error("[GPS SIM]", e);
    return NextResponse.json({ success: false, error: "Simulation error" }, { status: 500 });
  }
}

export async function GET() {
  const active = Object.entries(simState).map(([code, s]) => ({
    code,
    waypointIdx: s.idx,
    direction: s.dir,
    totalWaypoints: ROUTES[code]?.length ?? 0,
  }));
  return NextResponse.json({ success: true, routes: active, available: Object.keys(ROUTES) });
}
