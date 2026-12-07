// navigation.js — the Kestrel Reach star map: every named place worth
// reaching, its distance, fuel cost, risk and what a scan can find there.
// One job: be the chart the player plots routes on.
window.VD = window.VD || {};

VD.PLACES = [
  { id: "tesselline", name: "Tesselline Anchorage", kind: "station", sector: "Reach I — The Near Shelf",
    distanceLy: 0.0, risk: "SAFE", note: "Home port. Trade ore and data for fuel.",
    position: { x: 38, y: 17, z: -135 }, hue: 0.58, size: 5.2 },
  { id: "pelagia", name: "Pelagia Prime", kind: "ocean planet", sector: "Reach I — The Near Shelf",
    distanceLy: 6.2, risk: "CALM", note: "Warm shallow seas. Sky-whale songs on the hydrophone.",
    position: { x: 26, y: 10, z: -170 }, hue: 0.52, size: 11.5 },
  { id: "kestrel-belt", name: "The Kestrel Belt", kind: "asteroid field", sector: "Reach I — The Near Shelf",
    distanceLy: 9.8, risk: "ROCKY", note: "Ore-rich rubble. Watch your hull on the way through.",
    position: { x: -8, y: 22, z: -210 }, hue: 0.09, size: 7.5 },
  { id: "vharun", name: "Vharun, the Ringed Giant", kind: "gas giant", sector: "Reach II — The Long Dark",
    distanceLy: 14.4, risk: "STORM", note: "A ringed giant with a drowned moon in its shadow.",
    position: { x: 44, y: -14, z: -260 }, hue: 0.75, size: 16.5 },
  { id: "ossuary", name: "The Ossuary Wreck", kind: "derelict site", sector: "Reach II — The Long Dark",
    distanceLy: 17.1, risk: "HAUNTED?", note: "A colony ark, silent for ninety years. Its beacon still blinks.",
    position: { x: -52, y: 6, z: -300 }, hue: 0.02, size: 6.0 },
  { id: "selene-verde", name: "Selene Verde", kind: "jungle moon", sector: "Reach II — The Long Dark",
    distanceLy: 19.6, risk: "WILD", note: "A green moon where the trees grow toward the stars.",
    position: { x: 12, y: 30, z: -330 }, hue: 0.36, size: 9.0 },
  { id: "cinder-mere", name: "Cinder Mere", kind: "lava world", sector: "Reach III — The Ember Rim",
    distanceLy: 24.8, risk: "SEARING", note: "Lakes of glass and fire. Heat shielding earns its keep.",
    position: { x: -26, y: -26, z: -380 }, hue: 0.05, size: 10.5 },
  { id: "halcyon", name: "Halcyon Deep", kind: "ice planet", sector: "Reach III — The Ember Rim",
    distanceLy: 28.3, risk: "DEEP COLD", note: "An ocean under two miles of singing ice.",
    position: { x: 58, y: 18, z: -410 }, hue: 0.55, size: 10.0 },
  { id: "vesper-gate", name: "The Vesper Gate", kind: "anomaly", sector: "Reach III — The Ember Rim",
    distanceLy: 33.9, risk: "UNCHARTED", note: "A doorway that was not in any chart. Nobody has come back bored.",
    position: { x: 0, y: 4, z: -470 }, hue: 0.83, size: 8.5 },
];

VD.placeById = function placeById(id) {
  return VD.PLACES.find((place) => place.id === id) || VD.PLACES[0];
};

VD.fuelCostTo = function fuelCostTo(place, currentFuel, fromPlaceId) {
  const from = VD.placeById(fromPlaceId || "tesselline");
  const legLy = Math.abs(place.distanceLy - from.distanceLy);
  const cost = Math.round(legLy * VD.CONFIG.fuelPerLightYear);
  return { cost, legLy, affordable: currentFuel >= cost };
};

VD.routeLine = function routeLine(place, fuel, fromPlaceId) {
  const quote = VD.fuelCostTo(place, fuel, fromPlaceId);
  if (quote.legLy === 0) return "ARRIVED — survey in progress here";
  return quote.legLy.toFixed(1) + " ly · " + quote.cost + " fuel · " + place.risk;
};
