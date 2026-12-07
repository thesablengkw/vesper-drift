// shots.js — deterministic staged states for the screenshot tour:
// ?shot=cover|surface|chart|discovery&seed=1. One job: put the game in a
// believable mid-run state so each screenshot shows a real system alive.
//
// S2 ledger (reconciled, 2026-12-07 — every number derives from the finds
// the log shows, and every shot's deltas equal the yields between shots):
//   start: DATA 22, ORE 14, score 0, credits 340, fuel 100.
//   Pelagia (Sky-Whale Chorus +46 DATA) → DATA 68, score 460.
//   Kestrel Belt (Widowmaker Vein +38 ORE +6 DATA) → DATA 74, ORE 52, score 748.
//   Vharun (Drowned Moon +64 DATA) → DATA 138, score 1388. [cover]
//   Ossuary (Ark's Last Garden +52 DATA +8 ORE) → DATA 190, ORE 60, score 1956. [surface, chart]
//   Halcyon (Singing Ice Choir +71 DATA) → DATA 261, score 2666.
//   Cinder Mere (Glass Lake Sextant +44 DATA +12 ORE) → DATA 305, ORE 72, score 3178.
//   Vesper Gate (Gatekeeper's Ledger +120 DATA +20 ORE) → DATA 425, ORE 92, score 4498. [discovery]
// Fuel: legs cost |Δly| × 2.4, scans cost 3, trades add 18 per 10 ORE.
//   cover fuel 62 (spent 38: legs + scans), surface/chart fuel 47
//   (Vharun→Selene Verde 12.5 fuel + scan 3), discovery fuel 4
//   (outer legs 34 + scans 9 on top of the 53). Fuel spent totals:
//   38 / 53 / 53 / 96 — and fuel = 100 − fuelSpent in every shot.
window.VD = window.VD || {};

VD.shotFromQuery = function shotFromQuery(search) {
  const params = new URLSearchParams(search || "");
  const shot = params.get("shot") || "cover";
  return ["cover", "surface", "chart", "discovery"].includes(shot) ? shot : "cover";
};

VD.stageExpedition = function stageExpedition(shot, expedition, scanner, log) {
  const s = expedition.state;
  if (shot === "cover") {
    Object.assign(s, { fuel: 62, hull: 88, ore: 52, data: 138, credits: 340, score: 1388, sol: 14, sitesCharted: 7, discoveries: 3, scansRun: 11, fuelSpent: 38, sectorsOpened: 2, bestFind: "The Drowned Moon of Vharun", currentPlaceId: "vharun", targetPlaceId: "vesper-gate" });
    log.add(14, "ARRIVED — Vharun, the Ringed Giant · DISCOVERY: The Drowned Moon · +64 DATA", "find");
    log.add(13, "Widowmaker Vein mined in the Kestrel Belt · +38 ORE · +6 DATA", "find");
    log.add(12, "Sky-Whale Chorus recorded at Pelagia Prime · +46 DATA", "find");
    log.add(11, "Route plotted: Tesselline → Pelagia → Belt → Vharun · 38 fuel spent", "info");
    const find = VD.findForPlace("vharun");
    scanner.state.result = find;
    scanner.state.progress = 1;
  } else if (shot === "surface") {
    Object.assign(s, { fuel: 47, hull: 92, ore: 60, data: 190, credits: 340, score: 1956, sol: 17, sitesCharted: 8, discoveries: 4, scansRun: 14, fuelSpent: 53, sectorsOpened: 2, bestFind: "The Ark's Last Garden", currentPlaceId: "selene-verde", targetPlaceId: "selene-verde" });
    log.add(17, "SCAN — Star-Reaching Grove resolving… 68% · roots track the Vesper", "scan");
    log.add(16, "DISCOVERY — The Ark's Last Garden · +52 DATA · +8 ORE · seeds alive", "find");
    log.add(15, "Rover deployed at Selene Verde — Site 8 of 12", "info");
    log.add(14, "DISCOVERY — The Drowned Moon of Vharun · +64 DATA", "find");
    scanner.begin("selene-verde");
    scanner.state.progress = 0.68;
    scanner.state.frozen = true; // staged mid-scan: the shot holds at 68%
  } else if (shot === "chart") {
    Object.assign(s, { fuel: 47, hull: 92, ore: 60, data: 190, credits: 340, score: 1956, sol: 17, sitesCharted: 8, discoveries: 4, scansRun: 14, fuelSpent: 53, sectorsOpened: 2, bestFind: "The Ark's Last Garden", currentPlaceId: "selene-verde", targetPlaceId: "halcyon" });
    log.add(17, "Route decision: Halcyon Deep (8.7 ly · 21 fuel) vs Cinder Mere (5.2 ly · 12 fuel)", "info");
    log.add(16, "DISCOVERY — The Ark's Last Garden · +52 DATA · +8 ORE", "find");
    log.add(14, "DISCOVERY — The Drowned Moon of Vharun · +64 DATA", "find");
    log.add(13, "Widowmaker Vein mined · +38 ORE · +6 DATA", "find");
    const find = VD.findForPlace("ossuary");
    scanner.state.result = find;
    scanner.state.progress = 1;
  } else if (shot === "discovery") {
    Object.assign(s, { fuel: 4, hull: 84, ore: 92, data: 425, credits: 340, score: 4498, sol: 23, sitesCharted: 11, discoveries: 7, scansRun: 21, fuelSpent: 96, sectorsOpened: 3, bestFind: "The Gatekeeper's Ledger", currentPlaceId: "vesper-gate", targetPlaceId: "vesper-gate" });
    // fuel = 100 − fuelSpent in every shot. The SOL 17→23 legs (Selene
    // Verde→Cinder Mere 5.2 ly, →Halcyon 3.5 ly, →Gate 5.6 ly = 14.3 ly ×
    // 2.4 ≈ 34 fuel) + 3 scans (9) = 43 spent, exactly 53→96. Fuel 4 is
    // the honest endgame state: the tank is nearly dry at the Gate.
    log.add(23, "DISCOVERY — The Gatekeeper's Ledger · +120 DATA · +20 ORE · 11 of 12 sites", "find");
    log.add(22, "The Singing Ice Choir gave up its cache · +71 DATA", "find");
    log.add(21, "Glass Lake Sextant aligned · +44 DATA · +12 ORE · long routes 15% cheaper", "find");
    log.add(20, "Through the Ember Rim — hull held at 84%", "info");
    const find = VD.findForPlace("vesper-gate");
    scanner.state.result = find;
    scanner.state.progress = 1;
  }
};
