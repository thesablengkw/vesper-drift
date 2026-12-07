// main.js — boot, the fixed-step flight loop, keyboard/mouse input and
// shot staging for VESPER DRIFT. One job: run the game.
window.VD = window.VD || {};

(function bootVesperDrift() {
  const seed = VD.seedFromQuery(window.location.search);
  const shot = VD.shotFromQuery(window.location.search);
  const stage = document.getElementById("stage");
  const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(1);
  renderer.setSize(VD.CONFIG.canvasWidth, VD.CONFIG.canvasHeight);
  stage.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x0d0a24);
  const camera = new THREE.PerspectiveCamera(55, VD.CONFIG.canvasWidth / VD.CONFIG.canvasHeight, 0.1, 2000);

  const expedition = VD.makeExpedition();
  const scanner = VD.makeScanner();
  const log = VD.makeLog();
  const audio = VD.makeAudio();
  VD.stageExpedition(shot, expedition, scanner, log);
  VD.buildHud(document.getElementById("hud-root"));

  const ship = VD.buildSurveyShip();
  let scanPulse = null;
  let rover = null;

  if (shot === "surface") {
    VD.buildSurfaceDuskRig(scene);
    scene.add(VD.buildStarfield(seed + 5, 900));
    const surface = VD.buildSurfaceScene(seed + 9);
    scene.add(surface);
    rover = VD.buildRover();
    rover.position.set(-4, -6.4, -26);
    rover.rotation.y = 0.5;
    rover.scale.setScalar(1.6);
    scene.add(rover);
    ship.position.set(-32, -1.5, -94);
    ship.rotation.set(0.1, 0.55, 0.05);
    ship.scale.setScalar(1.35);
    scene.add(ship);
    scene.add(VD.buildSiteMarker(0x8dff9a, -16, -6.2, -38));
    scene.add(VD.buildSiteMarker(0x6be7ff, 10, -6.0, -46));
    scene.add(VD.buildSiteMarker(0xffc46b, 24, -5.6, -30));
    scanPulse = VD.buildScanPulse(0x8dff9a);
    scanPulse.position.set(-16, 1.5, -38);
    scanPulse.rotation.x = Math.PI / 3;
    scanPulse.scale.setScalar(6);
    scene.add(scanPulse);
    camera.position.set(0, 4.5, 6);
    camera.lookAt(0, 0, -40);
  } else {
    if (shot === "discovery") VD.buildEmberRimRig(scene);
    else if (shot === "chart") VD.buildChartRoomRig(scene);
    else VD.buildNebulaDawnRig(scene);
    scene.add(VD.buildStarfield(seed + 5, 1600));
    scene.add(VD.buildNebulaDome(seed + 3));
    VD.PLACES.forEach((place, i) => {
      if (place.kind !== "station") scene.add(VD.buildPlanet(place, seed + 20 + i * 7));
    });
    scene.add(VD.buildAnchorage());
    scene.add(VD.buildAsteroidField(seed + 11, 240));
    if (shot === "discovery") {
      const outerField = VD.buildAsteroidField(seed + 31, 200);
      outerField.position.set(26, 6, -235);
      scene.add(outerField);
    }
    scene.add(ship);
    if (shot === "cover") {
      // The hero, at last: 2.2× scale, centre-third, rim-lit, thrust on.
      ship.position.set(-2, -3.5, -58);
      ship.rotation.set(0.05, -0.38, 0.1);
      ship.scale.setScalar(2.2);
      const rimLight = new THREE.PointLight(0xffc46b, 3.2, 60);
      rimLight.position.set(-12, 6, -52);
      scene.add(rimLight);
      camera.position.set(0, 2.5, 0);
      camera.lookAt(6, 0, -120);
      scanPulse = VD.buildScanPulse(0x6be7ff);
      scanPulse.position.set(44, -14, -252);
      scanPulse.scale.setScalar(15);
      scene.add(scanPulse);
    } else if (shot === "discovery") {
      scene.add(VD.buildGateStructure());
      ship.position.set(-15, -5, -368);
      ship.rotation.set(0.05, -0.42, 0.1);
      ship.scale.setScalar(1.45);
      camera.position.set(0, 3, -300);
      camera.lookAt(0, 3, -470);
    } else { // chart
      ship.position.set(-20, -8, -120);
      ship.rotation.set(0.08, -0.7, 0.12);
      camera.position.set(0, 4, -40);
      camera.lookAt(10, 0, -200);
    }
  }

  if (shot === "chart") {
    const dash = document.getElementById("hudDash");
    if (dash) dash.style.display = "block";
    document.querySelectorAll(".destpanel,.logpanel,.mappanel").forEach((n) => { n.style.display = "none"; });
    const pct = VD.chartPercent(expedition.state.sitesCharted);
    const ring = document.getElementById("dashRing");
    if (ring) {
      const circumference = 2 * Math.PI * 50;
      ring.style.strokeDasharray = String(circumference);
      ring.style.strokeDashoffset = String(circumference * (1 - pct / 100));
    }
    const ringNum = document.getElementById("dashChartNum");
    if (ringNum) ringNum.textContent = pct + "%";
  }
  if (shot === "discovery") {
    VD.showBanner("DISCOVERY — THE GATEKEEPER'S LEDGER", "+120 DATA · Every route in the Reach, written before you flew it · Expedition 11/12 sites");
  }
  if (shot === "surface") {
    VD.showBanner("SITE 8 — STAR-REACHING GROVE", "Scan 68% · The roots turn to follow the Vesper · Selene Verde, Reach II");
  }

  // Input: WASD/arrows thrust with drift, mouse steers, E scans, T trades.
  const keys = {};
  const velocity = new THREE.Vector3();
  window.addEventListener("keydown", (event) => {
    keys[event.key.toLowerCase()] = true;
    audio.ensure();
    if (event.key.toLowerCase() === "e") {
      scanner.begin(expedition.state.targetPlaceId);
      expedition.spendFuel(VD.CONFIG.scanFuelCost);
    }
    if (event.key.toLowerCase() === "t") {
      const result = expedition.tradeOreForFuel();
      log.add(expedition.state.sol, result.why, result.ok ? "find" : "info");
      if (result.ok) audio.tradeClink();
    }
  });
  window.addEventListener("keyup", (event) => { keys[event.key.toLowerCase()] = false; });
  renderer.domElement.addEventListener("pointermove", (event) => {
    const nx = (event.offsetX / VD.CONFIG.canvasWidth - 0.5);
    const ny = (event.offsetY / VD.CONFIG.canvasHeight - 0.5);
    ship.rotation.y = -0.62 + nx * 0.5;
    ship.rotation.x = 0.06 + ny * 0.3;
  });
  renderer.domElement.addEventListener("pointerdown", (event) => {
    audio.ensure();
    const nx = event.offsetX / VD.CONFIG.canvasWidth;
    const pick = VD.PLACES[1 + Math.floor(nx * (VD.PLACES.length - 1)) % (VD.PLACES.length - 1)];
    if (pick) {
      expedition.state.targetPlaceId = pick.id;
      log.add(expedition.state.sol, "Route plotted → " + pick.name + " · " + VD.routeLine(pick, expedition.state.fuel), "info");
    }
  });

  let lastScanSecond = -1;
  const clock = new THREE.Clock();
  function animate() {
    requestAnimationFrame(animate);
    const dt = Math.min(clock.getDelta(), 0.05);
    const t = clock.elapsedTime;
    const thrusting = keys["w"] || keys["arrowup"];
    if (thrusting) {
      velocity.z -= VD.CONFIG.thrustAccel * dt;
      audio.thrustHush();
    }
    if (keys["s"] || keys["arrowdown"]) velocity.z += VD.CONFIG.thrustAccel * 0.6 * dt;
    if (keys["a"] || keys["arrowleft"]) velocity.x -= VD.CONFIG.thrustAccel * 0.7 * dt;
    if (keys["d"] || keys["arrowright"]) velocity.x += VD.CONFIG.thrustAccel * 0.7 * dt;
    velocity.multiplyScalar(Math.max(0, 1 - VD.CONFIG.driftDamping * dt));
    velocity.clampLength(0, VD.CONFIG.maxSpeed);
    if (shot !== "surface") {
      ship.position.addScaledVector(velocity, dt);
      const trail = ship.getObjectByName("thrustTrail");
      const core = ship.getObjectByName("thrustCore");
      const burn = thrusting || shot === "cover" || shot === "discovery" ? 1 : 0.35;
      if (trail) { trail.material.opacity = 0.34 + burn * 0.3 + Math.sin(t * 31) * 0.06; trail.scale.z = burn; }
      if (core) { core.material.opacity = 0.5 + burn * 0.3; }
      ship.rotation.z = Math.sin(t * 0.7) * 0.03 + (keys["a"] ? 0.18 : 0) + (keys["d"] ? -0.18 : 0);
      ship.position.y += Math.sin(t * 0.9) * 0.0035;
    }
    scene.traverse((obj) => {
      if (obj.geometry && obj.geometry.type === "SphereGeometry" && obj.parent && obj.parent.type === "Group") {
        obj.rotation.y += dt * 0.02;
      }
    });
    if (scanPulse) {
      const ring = scanPulse.getObjectByName("scanRing");
      if (ring) {
        const pulseScale = 1 + (t % 1.6) / 1.6 * 0.8;
        ring.scale.setScalar(pulseScale);
        ring.material.opacity = 0.8 - (t % 1.6) / 1.6 * 0.5;
      }
      scanPulse.lookAt(camera.position);
    }
    const found = scanner.update(dt);
    if (scanner.state.active) {
      const whole = Math.floor(scanner.state.progress * 10);
      if (whole !== lastScanSecond) { lastScanSecond = whole; audio.scanChirp(scanner.state.progress); }
    }
    if (found) {
      expedition.bankDiscovery(found);
      log.add(expedition.state.sol, "DISCOVERY — " + found.name + " · " + found.yieldLabel, "find");
      log.add(expedition.state.sol, found.changes, "info");
      VD.showBanner("DISCOVERY — " + found.name.toUpperCase(), found.yieldLabel + " · " + found.changes);
      audio.discoveryChime();
    }
    VD.updateHud(expedition, scanner, log);
    renderer.render(scene, camera);
  }
  animate();
})();
