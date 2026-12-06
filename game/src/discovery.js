// discovery.js — what the Reach hides: the find table, the expedition log
// and the rules by which a discovery changes the next move. One job:
// discoveries, and the written record of them.
window.VD = window.VD || {};

VD.FINDS = [
  { placeId: "pelagia", name: "Sky-Whale Chorus", yieldLabel: "+46 DATA", data: 46, ore: 0,
    changes: "The chorus maps a safe current — Pelagia routes now cost 20% less fuel." },
  { placeId: "kestrel-belt", name: "Widowmaker Vein", yieldLabel: "+38 ORE", data: 6, ore: 38,
    changes: "Rich ore flagged in the Belt — mining stops here pay double." },
  { placeId: "vharun", name: "The Drowned Moon of Vharun", yieldLabel: "+64 DATA", data: 64, ore: 0,
    changes: "A whole moon nobody charted. The Vesper Gate bearing sharpens." },
  { placeId: "ossuary", name: "The Ark's Last Garden", yieldLabel: "+52 DATA", data: 52, ore: 8,
    changes: "Ninety-year-old seeds, still alive. Selene Verde is suddenly very interesting." },
  { placeId: "selene-verde", name: "Star-Reaching Grove", yieldLabel: "+58 DATA", data: 58, ore: 0,
    changes: "The grove photosynthesises starlight — a free fuel trickle near Selene Verde." },
  { placeId: "cinder-mere", name: "Glass Lake Sextant", yieldLabel: "+44 DATA", data: 44, ore: 12,
    changes: "A natural sextant in the glass. Long routes plot 15% cheaper." },
  { placeId: "halcyon", name: "The Singing Ice Choir", yieldLabel: "+71 DATA", data: 71, ore: 0,
    changes: "The ice sings in coordinates. One hidden cache is no longer hidden." },
  { placeId: "vesper-gate", name: "The Gatekeeper's Ledger", yieldLabel: "+120 DATA", data: 120, ore: 20,
    changes: "Every route in the Reach, written before you flew it. Expedition complete." },
];

VD.findForPlace = function findForPlace(placeId) {
  return VD.FINDS.find((find) => find.placeId === placeId) || null;
};

VD.makeLog = function makeLog() {
  const entries = [];
  function add(sol, text, kind) {
    entries.unshift({ sol, text, kind: kind || "info" });
    if (entries.length > 9) entries.length = 9;
  }
  function lines() {
    return entries.slice();
  }
  return { add, lines, entries };
};

VD.chartPercent = function chartPercent(discoveredCount) {
  return Math.round((discoveredCount / VD.CONFIG.totalSites) * 100);
};
