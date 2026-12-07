// economy.js — fuel, hull, ore, data and credits: the resource figures
// that make a route a decision. One job: the expedition's wallet and tanks.
window.VD = window.VD || {};

VD.makeExpedition = function makeExpedition() {
  const cfg = VD.CONFIG;
  const state = {
    fuel: cfg.startFuel,
    hull: cfg.startHull,
    ore: cfg.startOre,
    data: cfg.startData,
    credits: cfg.startCredits,
    score: cfg.startScore,
    sol: 14,
    sitesCharted: 3,
    discoveries: 0,
    scansRun: 5,
    fuelSpent: 61,
    sectorsOpened: 2,
    bestFind: "—",
    currentPlaceId: "tesselline",
    targetPlaceId: "vharun",
  };

  function spendFuel(amount) {
    state.fuel = Math.max(0, state.fuel - amount);
    state.fuelSpent += amount;
    return state.fuel > 0;
  }
  function gainFuel(amount) {
    state.fuel = Math.min(120, state.fuel + amount);
  }
  function tradeOreForFuel() {
    if (state.ore < 10) return { ok: false, why: "Need 10 ORE to trade." };
    state.ore -= 10;
    gainFuel(18);
    return { ok: true, why: "Traded 10 ORE → +18 FUEL at Tesselline Anchorage." };
  }
  function bankDiscovery(find) {
    state.data += find.data;
    state.ore += find.ore;
    state.discoveries += 1;
    state.sitesCharted += 1;
    state.score += find.data * 10 + find.ore * 6;
    if (state.bestFind === "—" || find.data > 64) state.bestFind = find.name;
  }
  function fuelWarning() {
    const target = VD.placeById(state.targetPlaceId);
    const quote = VD.fuelCostTo(target, state.fuel, state.currentPlaceId);
    if (quote.legLy === 0) return "";
    if (!quote.affordable) return "LOW FUEL — " + target.name + " needs " + quote.cost + " fuel. Trade at Tesselline.";
    if (state.fuel < 30) return "FUEL THIN — one long leg left in the tank.";
    return "";
  }
  return { state, spendFuel, gainFuel, tradeOreForFuel, bankDiscovery, fuelWarning };
};
