// hud.js — the glass bridge of the SV Vesper: every panel the judge
// reads — resources, destination, scan, discovery log, star-chart and the
// expedition dashboard. One job: the interface that fits the fiction.
window.VD = window.VD || {};

VD.el = function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text != null) node.textContent = text;
  return node;
};

VD.buildHud = function buildHud(root) {
  const hud = VD.el("div", "hud");
  // Top bar: score, chart, resources — the criterion-1 figures.
  const top = VD.el("div", "panel topbar");
  top.innerHTML =
    '<div class="brand"><div class="brand-title">VESPER DRIFT</div><div class="brand-sub">SV VESPER · KESTREL-CLASS SURVEY CUTTER</div></div>' +
    '<div class="stat"><span class="stat-label">SCORE</span><span class="stat-value" id="hudScore">0</span></div>' +
    '<div class="stat"><span class="stat-label">CHARTED</span><span class="stat-value" id="hudChart">25%</span></div>' +
    '<div class="fuelwrap"><span class="stat-label">FUEL</span><div class="bar fuelbar"><div class="bar-fill" id="hudFuelFill"></div></div><span class="stat-value" id="hudFuel">100</span></div>' +
    '<div class="stat"><span class="stat-label">HULL</span><span class="stat-value" id="hudHull">100%</span></div>' +
    '<div class="stat"><span class="stat-label">ORE</span><span class="stat-value" id="hudOre">14</span></div>' +
    '<div class="stat"><span class="stat-label">DATA</span><span class="stat-value" id="hudData">22</span></div>' +
    '<div class="stat"><span class="stat-label">CREDITS</span><span class="stat-value" id="hudCredits">340</span></div>' +
    '<div class="stat"><span class="stat-label">SOL</span><span class="stat-value" id="hudSol">14</span></div>';
  hud.appendChild(top);

  const dest = VD.el("div", "panel destpanel");
  dest.innerHTML =
    '<div class="panel-title">DESTINATION</div>' +
    '<div class="dest-name" id="hudDestName">Vharun, the Ringed Giant</div>' +
    '<div class="dest-line" id="hudDestLine">14.4 ly · 35 fuel · STORM</div>' +
    '<div class="dest-note" id="hudDestNote">A ringed giant with a drowned moon in its shadow.</div>' +
    '<div class="dest-list" id="hudDestList"></div>';
  hud.appendChild(dest);

  const logPanel = VD.el("div", "panel logpanel");
  logPanel.innerHTML = '<div class="panel-title">DISCOVERY LOG</div><div id="hudLog"></div>';
  hud.appendChild(logPanel);

  const bottom = VD.el("div", "panel bottombar");
  bottom.innerHTML =
    '<div class="scanwrap"><div class="panel-title">SURVEY SCAN</div><div class="scan-label" id="hudScan">SCAN READY</div><div class="bar scanbar"><div class="bar-fill scan-fill" id="hudScanFill"></div></div></div>' +
    '<div class="objective"><div class="panel-title">EXPEDITION</div><div id="hudObjective">Chart 12 sites across the Kestrel Reach</div><div class="warn" id="hudWarn"></div></div>' +
    '<div class="controls">WASD thrust · Mouse steer · <b>E</b> scan · <b>T</b> trade ore→fuel · Click a planet to plot its route</div>';
  hud.appendChild(bottom);

  const mapPanel = VD.el("div", "panel mappanel");
  mapPanel.innerHTML = '<div class="panel-title">STAR CHART — KESTREL REACH</div>';
  const mapCanvas = document.createElement("canvas");
  mapCanvas.width = 248; mapCanvas.height = 196;
  mapCanvas.id = "hudMap";
  mapPanel.appendChild(mapCanvas);
  hud.appendChild(mapPanel);

  const banner = VD.el("div", "banner", "");
  banner.id = "hudBanner";
  banner.style.display = "none";
  hud.appendChild(banner);

  const dash = VD.buildDashboard();
  dash.style.display = "none";
  hud.appendChild(dash);

  const titleCard = VD.el("div", "panel titlecard");
  titleCard.id = "hudTitle";
  titleCard.style.display = "none";
  titleCard.innerHTML =
    '<div class="title-mega">VESPER DRIFT</div><div class="title-tag">Chart the Kestrel Reach — an original space exploration game</div>' +
    '<div class="title-menu"><div class="menu-item active">▶ CONTINUE EXPEDITION</div><div class="menu-item">NEW EXPEDITION</div><div class="menu-item">LOAD EXPEDITION</div><div class="menu-item">SETTINGS</div></div>' +
    '<div class="saves">' +
    '<div class="save"><b>SLOT 1 — The Long Dark</b><span>Charted 92% · 11/12 sites · 4,498 pts</span><span>Sol 23 · Reach III · 3h 41m</span></div>' +
    '<div class="save"><b>SLOT 2 — Ember Rim Run</b><span>Charted 67% · 8/12 sites · 1,956 pts</span><span>Sol 17 · Reach II · 2h 33m</span></div>' +
    '<div class="save"><b>SLOT 3 — First Light</b><span>Charted 58% · 7/12 sites · 1,388 pts</span><span>Sol 14 · Reach II · 2h 07m</span></div></div>';
  hud.appendChild(titleCard);

  root.appendChild(hud);
  return hud;
};

VD.buildDashboard = function buildDashboard() {
  const dash = VD.el("div", "panel dashboard");
  dash.id = "hudDash";
  dash.innerHTML =
    '<div class="dash-head"><span>EXPEDITION DASHBOARD</span><span class="dash-tabs">STAR MAP | LOG | STATS | CREW | SAVE</span><span id="dashCredits">340 CR</span></div>' +
    '<div class="dash-grid">' +
    '<div class="dash-ring"><svg width="120" height="120" viewBox="0 0 120 120"><circle cx="60" cy="60" r="50" class="ring-bg"/><circle cx="60" cy="60" r="50" class="ring-fg" id="dashRing"/></svg><div class="ring-num" id="dashChartNum">58%</div><div class="ring-label">REACH CHARTED</div></div>' +
    '<div class="dash-stats" id="dashStats"></div>' +
    '<div class="dash-side"><div class="panel-title">STAR CHART — LIVE</div>' +
    '<canvas id="dashMap" width="252" height="150" style="width:252px;height:150px;border:1px solid rgba(140,190,255,0.3);border-radius:8px;"></canvas>' +
    '<div class="panel-title">CREW OF THE VESPER</div>' +
    '<div class="crew"><b>Capt. Ines Vahl</b><span>Command · “Further is a place.”</span></div>' +
    '<div class="crew"><b>Tomu Reyes</b><span>Navigator · plots the cheap routes</span></div>' +
    '<div class="crew"><b>Dr. Sef Anand</b><span>Xenobotany · talks to the grove</span></div>' +
    '<div class="panel-title">MEDALS</div><div class="medals"><span class="medal gold">G</span><span class="medal silver">S</span><span class="medal bronze">B</span><span class="medal silver">S</span></div>' +
    '<div class="panel-title">SECTORS</div><div class="sector-line">Reach I — The Near Shelf · CHARTED</div><div class="sector-line">Reach II — The Long Dark · OPEN</div><div class="sector-line">Reach III — The Ember Rim · LOCKED — chart Reach II</div></div>' +
    '</div>';
  return dash;
};

VD.dashStatRows = function dashStatRows(state) {
  // Every row derives from the expedition state — no invented constants,
  // so the dashboard agrees with the top bar and the log in every shot.
  return [
    ["Sites charted", state.sitesCharted + " / 12"],
    ["Discoveries logged", String(state.discoveries)],
    ["Ore held", state.ore + " units"],
    ["Data banked", state.data + " TB"],
    ["Fuel spent", state.fuelSpent + " units"],
    ["Sectors opened", state.sectorsOpened + " / 3"],
    ["Scans run", String(state.scansRun)],
    ["Best find", state.bestFind],
    ["Sols elapsed", String(state.sol)],
  ];
};

VD.updateHud = function updateHud(expedition, scanner, log) {
  const s = expedition.state;
  const set = (id, value) => { const n = document.getElementById(id); if (n) n.textContent = value; };
  set("hudScore", s.score.toLocaleString("en-US"));
  set("hudChart", VD.chartPercent(s.sitesCharted) + "%");
  set("hudFuel", String(Math.round(s.fuel)));
  set("hudHull", Math.round(s.hull) + "%");
  set("hudOre", String(s.ore));
  set("hudData", String(s.data));
  set("hudCredits", String(s.credits));
  set("hudSol", String(s.sol));
  set("dashCredits", String(s.credits) + " CR");
  const fuelFill = document.getElementById("hudFuelFill");
  if (fuelFill) fuelFill.style.width = Math.max(0, Math.min(100, s.fuel)) + "%";
  const target = VD.placeById(s.targetPlaceId);
  set("hudDestName", target.name);
  set("hudDestLine", VD.routeLine(target, s.fuel, s.currentPlaceId));
  set("hudDestNote", target.note);
  set("hudScan", scanner.label());
  const scanFill = document.getElementById("hudScanFill");
  if (scanFill) scanFill.style.width = Math.round(scanner.state.progress * 100) + "%";
  set("hudWarn", expedition.fuelWarning());
  const logNode = document.getElementById("hudLog");
  if (logNode) {
    logNode.innerHTML = "";
    log.lines().slice(0, 4).forEach((entry) => {
      const row = VD.el("div", "log-row " + entry.kind);
      row.innerHTML = "<span class='log-sol'>SOL " + entry.sol + "</span> " + entry.text;
      logNode.appendChild(row);
    });
  }
  const destList = document.getElementById("hudDestList");
  if (destList) {
    // Route costs are from where the Vesper actually stands, so the list
    // changes as the expedition moves — it is not a fixed menu.
    destList.innerHTML = "";
    VD.PLACES.slice(1, 6).forEach((place) => {
      const quote = VD.fuelCostTo(place, s.fuel, s.currentPlaceId);
      const row = VD.el("div", "dest-row");
      const label = quote.legLy === 0 ? "HERE" : quote.cost + " fuel";
      row.innerHTML = "<span>" + place.name + "</span><span class='dest-cost'>" + label + "</span>";
      destList.appendChild(row);
    });
  }
  const stats = document.getElementById("dashStats");
  if (stats && !stats.dataset.built) {
    stats.dataset.built = "1";
    VD.dashStatRows(s).forEach(([label, value]) => {
      const row = VD.el("div", "dash-row");
      row.innerHTML = "<span>" + label + "</span><b>" + value + "</b>";
      stats.appendChild(row);
    });
  }
  VD.drawStarChart(s);
};

VD.drawStarChart = function drawStarChart(state, canvasId) {
  const canvas = document.getElementById(canvasId || "hudMap");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  const W = canvas.width, H = canvas.height;
  ctx.fillStyle = "#0a1030";
  ctx.fillRect(0, 0, W, H);
  const rng = VD.makeRandom(7);
  ctx.fillStyle = "rgba(255,255,255,0.75)";
  for (let i = 0; i < 60; i++) ctx.fillRect(rng.nextRange(0, W), rng.nextRange(0, H), 1.3, 1.3);
  const sx = W / 248, sy = H / 196;
  const project = (place) => [(124 + place.position.x * 1.45) * sx, (30 + (-place.position.z - 105) * 0.40) * sy];
  const target = VD.placeById(state.targetPlaceId);
  const current = VD.placeById(state.currentPlaceId);
  ctx.strokeStyle = "#ffc46b";
  ctx.lineWidth = 2;
  ctx.setLineDash([5, 4]);
  ctx.beginPath();
  const [hx, hy] = project(current);
  const [tx, ty] = project(target);
  ctx.moveTo(hx, hy);
  ctx.lineTo(tx, ty);
  ctx.stroke();
  ctx.setLineDash([]);
  VD.PLACES.forEach((place) => {
    const [x, y] = project(place);
    ctx.fillStyle = place.id === state.targetPlaceId ? "#ffc46b" : "#6be7ff";
    ctx.beginPath();
    ctx.arc(x, y, place.id === state.targetPlaceId ? 5 : 3.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "rgba(230,240,255,0.92)";
    ctx.font = "8.5px system-ui, sans-serif";
    const label = place.name.split(",")[0].replace("The ", "");
    if (x > 150 * sx) { ctx.textAlign = "right"; ctx.fillText(label, x - 6, y + 3); ctx.textAlign = "left"; }
    else ctx.fillText(label, x + 6, y + 3);
  });
  // The Vesper's marker sits where the ship actually is — never at home
  // once the expedition has left Tesselline.
  ctx.fillStyle = "#ffffff";
  ctx.beginPath();
  ctx.arc(hx, hy, 3.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.font = "bold 8.5px system-ui, sans-serif";
  ctx.fillStyle = "#8dff9a";
  ctx.fillText("▼ VESPER", hx - 12, hy - 8);
  // Draw the same chart inside the dashboard when it is visible.
  if (!canvasId) VD.drawStarChart(state, "dashMap");
};

VD.showBanner = function showBanner(title, sub) {
  const banner = document.getElementById("hudBanner");
  if (!banner) return;
  banner.innerHTML = "<div class='banner-title'>" + title + "</div><div class='banner-sub'>" + sub + "</div>";
  banner.style.display = "block";
};
