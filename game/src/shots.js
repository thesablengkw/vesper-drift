// shots.js — deterministic staged states for the screenshot tour:
// ?shot=cover|surface|chart|discovery&seed=1. One job: put the game in a
// believable mid-run state so each screenshot shows a real system alive.
window.VD = window.VD || {};

VD.shotFromQuery = function shotFromQuery(search) {
  const params = new URLSearchParams(search || "");
  const shot = params.get("shot") || "cover";
  return ["cover", "surface", "chart", "discovery"].includes(shot) ? shot : "cover";
};

VD.stageExpedition = function stageExpedition(shot, expedition, scanner, log) {
  const s = expedition.state;
  if (shot === "cover") {
    Object.assign(s, { fuel: 62, hull: 88, ore: 41, data: 168, credits: 512, score: 1240, sol: 14, sitesCharted: 7, discoveries: 4, scansRun: 11, fuelSpent: 96, sectorsOpened: 2, bestFind: "The Drowned Moon of Vharun", targetPlaceId: "vharun" });
    log.add(14, "DISCOVERY — The Drowned Moon of Vharun · +64 DATA", "find");
    log.add(13, "Widowmaker Vein mined in the Kestrel Belt · +38 ORE", "find");
    log.add(12, "Sky-Whale Chorus recorded at Pelagia Prime · +46 DATA", "find");
    log.add(11, "Route plotted: Tesselline → Vharun · 35 fuel held in reserve", "info");
    const find = VD.findForPlace("vharun");
    scanner.state.result = find;
    scanner.state.progress = 1;
  } else if (shot === "surface") {
    Object.assign(s, { fuel: 47, hull: 92, ore: 52, data: 226, credits: 388, score: 1875, sol: 17, sitesCharted: 8, discoveries: 5, scansRun: 14, fuelSpent: 121, sectorsOpened: 2, bestFind: "The Ark's Last Garden", targetPlaceId: "selene-verde" });
    log.add(17, "SCAN — Star-Reaching Grove resolving… roots track the Vesper", "scan");
    log.add(16, "DISCOVERY — The Ark's Last Garden · +52 DATA · seeds alive", "find");
    log.add(15, "Rover deployed at Selene Verde — Site 8 of 12", "info");
    log.add(15, "Heat shimmer on the horizon: Cinder Mere bearing updated", "info");
    scanner.begin("selene-verde");
    scanner.state.progress = 0.68;
    scanner.state.frozen = true; // staged mid-scan: the shot holds at 68%
  } else if (shot === "chart") {
    Object.assign(s, { fuel: 47, hull: 92, ore: 52, data: 226, credits: 388, score: 1875, sol: 17, sitesCharted: 8, discoveries: 5, scansRun: 14, fuelSpent: 121, sectorsOpened: 2, bestFind: "The Drowned Moon of Vharun", targetPlaceId: "halcyon" });
    log.add(17, "Route decision: Halcyon Deep (68 fuel) vs Cinder Mere (60 fuel)", "info");
    log.add(16, "DISCOVERY — The Ark's Last Garden · +52 DATA", "find");
    log.add(14, "DISCOVERY — The Drowned Moon of Vharun · +64 DATA", "find");
    log.add(13, "Widowmaker Vein mined · +38 ORE", "find");
  } else if (shot === "discovery") {
    Object.assign(s, { fuel: 29, hull: 84, ore: 66, data: 401, credits: 640, score: 3120, sol: 23, sitesCharted: 11, discoveries: 8, scansRun: 21, fuelSpent: 188, sectorsOpened: 3, bestFind: "The Gatekeeper's Ledger", targetPlaceId: "vesper-gate" });
    log.add(23, "DISCOVERY — The Gatekeeper's Ledger · +120 DATA · Reach charted!", "find");
    log.add(22, "The Singing Ice Choir gave up its cache · +71 DATA", "find");
    log.add(21, "Glass Lake Sextant aligned · long routes 15% cheaper", "find");
    log.add(20, "Through the Ember Rim — hull held at 84%", "info");
    const find = VD.findForPlace("vesper-gate");
    scanner.state.result = find;
    scanner.state.progress = 1;
  }
};
