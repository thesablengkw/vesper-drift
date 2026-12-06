// world.js — the Kestrel Reach itself: starfield, nebula dome, dressed
// planets, the instanced asteroid belt, Tesselline Anchorage and the
// Selene Verde surface. One job: build places that read in one frame.
window.VD = window.VD || {};

VD.planetTexture = function planetTexture(hue, seed, banded) {
  const rng = VD.makeRandom(seed);
  const canvas = document.createElement("canvas");
  canvas.width = 256; canvas.height = 128;
  const ctx = canvas.getContext("2d");
  const base = "hsl(" + Math.round(hue * 360) + ",62%,46%)";
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, 256, 128);
  for (let i = 0; i < 46; i++) {
    const y = rng.nextRange(0, 128);
    const h = banded ? rng.nextRange(3, 9) : rng.nextRange(6, 22);
    const light = rng.nextRange(30, 68);
    ctx.fillStyle = "hsla(" + Math.round(hue * 360 + rng.nextRange(-24, 24)) + ",66%," + light + "%,0.5)";
    if (banded) ctx.fillRect(0, y, 256, h);
    else { ctx.beginPath(); ctx.ellipse(rng.nextRange(0, 256), y, rng.nextRange(14, 46), h, 0, 0, Math.PI * 2); ctx.fill(); }
  }
  for (let i = 0; i < 260; i++) { // city-glow / ice speckle on the lit side
    ctx.fillStyle = "rgba(255,240,200,0.5)";
    ctx.fillRect(rng.nextRange(0, 256), rng.nextRange(0, 128), 1.4, 1.4);
  }
  return new THREE.CanvasTexture(canvas);
};

VD.buildPlanet = function buildPlanet(place, seed) {
  const group = new THREE.Group();
  const banded = place.kind === "gas giant" || place.kind === "ocean planet";
  const texture = VD.planetTexture(place.hue, seed, banded);
  const material = new THREE.MeshStandardMaterial({ map: texture, roughness: 0.85, metalness: 0.05, emissive: new THREE.Color().setHSL(place.hue, 0.7, 0.5), emissiveMap: texture, emissiveIntensity: 0.38 });
  const sphere = new THREE.Mesh(new THREE.SphereGeometry(place.size, 40, 28), material);
  group.add(sphere);
  const atmosphere = VD.glowSprite(new THREE.Color().setHSL(place.hue, 0.85, 0.62).getHex(), place.size * 3.4, 0.55);
  group.add(atmosphere);
  if (place.id === "vharun") { // the Ringed Giant earns its name
    const ringGeo = new THREE.RingGeometry(place.size * 1.45, place.size * 2.3, 64);
    const ringMat = new THREE.MeshBasicMaterial({ color: 0xd9b8ff, transparent: true, opacity: 0.5, side: THREE.DoubleSide });
    const ring = new THREE.Mesh(ringGeo, ringMat);
    ring.rotation.x = Math.PI / 2.4;
    group.add(ring);
    const moon = new THREE.Mesh(new THREE.SphereGeometry(2.6, 24, 18), new THREE.MeshStandardMaterial({ color: 0x9fd8e8, roughness: 0.6 }));
    moon.position.set(place.size * 1.9, -place.size * 0.7, 4);
    group.add(moon);
  }
  if (place.id === "vesper-gate") { // the Gate: a torus that should not exist
    const torus = new THREE.Mesh(new THREE.TorusGeometry(place.size * 0.9, 0.85, 14, 48),
      new THREE.MeshStandardMaterial({ color: 0xc86bff, emissive: 0x7a2bd0, emissiveIntensity: 1.6, roughness: 0.3 }));
    group.add(torus);
    group.add(VD.glowSprite(0xc86bff, place.size * 4.2, 0.8));
  }
  group.position.set(place.position.x, place.position.y, place.position.z);
  return group;
};

VD.buildStarfield = function buildStarfield(seed, count) {
  const rng = VD.makeRandom(seed);
  const positions = new Float32Array(count * 3);
  const colors = new Float32Array(count * 3);
  const color = new THREE.Color();
  for (let i = 0; i < count; i++) {
    const r = rng.nextRange(300, 900);
    const theta = rng.nextRange(0, Math.PI * 2);
    const phi = Math.acos(rng.nextRange(-1, 1));
    positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
    positions[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
    positions[i * 3 + 2] = r * Math.cos(phi) - 260;
    color.setHSL(rng.pick([0.62, 0.08, 0.55, 0.13]), rng.nextRange(0.1, 0.7), rng.nextRange(0.62, 0.95));
    colors[i * 3] = color.r; colors[i * 3 + 1] = color.g; colors[i * 3 + 2] = color.b;
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  geo.setAttribute("color", new THREE.BufferAttribute(colors, 3));
  const mat = new THREE.PointsMaterial({ size: 2.1, vertexColors: true, sizeAttenuation: true, depthWrite: false });
  return new THREE.Points(geo, mat);
};

VD.buildNebulaDome = function buildNebulaDome(seed) {
  const rng = VD.makeRandom(seed);
  const group = new THREE.Group();
  const hues = [0.72, 0.83, 0.58, 0.05];
  for (let i = 0; i < 9; i++) {
    const sprite = VD.glowSprite(new THREE.Color().setHSL(hues[i % hues.length], 0.75, 0.5).getHex(), rng.nextRange(260, 520), 0.16);
    sprite.position.set(rng.nextRange(-420, 420), rng.nextRange(-160, 220), rng.nextRange(-720, -420));
    group.add(sprite);
  }
  const sun = VD.glowSprite(0xffc46b, 300, 0.95);
  sun.position.set(-330, 120, -560);
  group.add(sun);
  return group;
};

VD.buildAsteroidField = function buildAsteroidField(seed, count) {
  const rng = VD.makeRandom(seed);
  const geo = new THREE.IcosahedronGeometry(1, 0);
  const mat = new THREE.MeshStandardMaterial({ roughness: 0.95, metalness: 0.1 });
  const mesh = new THREE.InstancedMesh(geo, mat, count);
  const dummy = new THREE.Object3D();
  const color = new THREE.Color();
  for (let i = 0; i < count; i++) {
    dummy.position.set(rng.nextRange(-90, 90), rng.nextRange(-46, 60), rng.nextRange(-260, -140));
    dummy.rotation.set(rng.nextRange(0, 3), rng.nextRange(0, 3), rng.nextRange(0, 3));
    const s = rng.nextRange(0.7, 3.6);
    dummy.scale.set(s, s * rng.nextRange(0.6, 1), s);
    dummy.updateMatrix();
    mesh.setMatrixAt(i, dummy.matrix);
    color.setHSL(0.08, rng.nextRange(0.15, 0.4), rng.nextRange(0.3, 0.55));
    mesh.setColorAt(i, color);
  }
  return mesh;
};

VD.buildAnchorage = function buildAnchorage() {
  // Tesselline Anchorage: a dressed station — ring, spokes, lit docks, beacons.
  const group = new THREE.Group();
  const metal = new THREE.MeshStandardMaterial({ color: 0x9fb4c8, roughness: 0.45, metalness: 0.7 });
  const dark = new THREE.MeshStandardMaterial({ color: 0x2c3e50, roughness: 0.6, metalness: 0.5 });
  const ring = new THREE.Mesh(new THREE.TorusGeometry(9, 1.1, 12, 40), metal);
  group.add(ring);
  for (let i = 0; i < 6; i++) {
    const spoke = new THREE.Mesh(new THREE.BoxGeometry(1.1, 8.6, 1.1), dark);
    const a = (i / 6) * Math.PI * 2;
    spoke.position.set(Math.cos(a) * 4.4, Math.sin(a) * 4.4, 0);
    spoke.rotation.z = a + Math.PI / 2;
    group.add(spoke);
    const dockGlow = VD.glowSprite(0xffc46b, 4.5, 0.8);
    dockGlow.position.set(Math.cos(a) * 9, Math.sin(a) * 9, 0);
    group.add(dockGlow);
  }
  const hub = new THREE.Mesh(new THREE.SphereGeometry(2.6, 20, 14), metal);
  group.add(hub);
  const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 12, 8), dark);
  mast.rotation.x = Math.PI / 2;
  mast.position.z = 4;
  group.add(mast);
  const beacon = VD.glowSprite(0xff7a6b, 6, 0.9);
  beacon.position.z = 10;
  group.add(beacon);
  group.position.set(38, 17, -135);
  group.rotation.set(0.4, 0.3, 0.2);
  return group;
};

VD.buildSurfaceScene = function buildSurfaceScene(seed) {
  // Selene Verde planetfall: rolling ground, star-reaching trees, site markers.
  const rng = VD.makeRandom(seed);
  const group = new THREE.Group();
  const groundGeo = new THREE.PlaneGeometry(420, 420, 48, 48);
  const pos = groundGeo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), y = pos.getY(i);
    const d = Math.sqrt(x * x + y * y);
    pos.setZ(i, Math.sin(x * 0.05) * 2.2 + Math.cos(y * 0.07) * 1.8 + Math.max(0, (d - 60) * 0.06));
  }
  groundGeo.computeVertexNormals();
  const ground = new THREE.Mesh(groundGeo, new THREE.MeshStandardMaterial({ color: 0x2e7d4f, roughness: 0.95 }));
  ground.rotation.x = -Math.PI / 2;
  ground.position.y = -7;
  group.add(ground);
  const trunkMat = new THREE.MeshStandardMaterial({ color: 0x6b4a2b, roughness: 0.9 });
  const frondMat = new THREE.MeshStandardMaterial({ color: 0x53d769, roughness: 0.7, emissive: 0x1d5c2a, emissiveIntensity: 0.5 });
  const treeGeoTrunk = new THREE.CylinderGeometry(0.5, 0.9, 12, 7);
  const treeGeoFrond = new THREE.ConeGeometry(4.6, 7, 8);
  const trees = new THREE.InstancedMesh(treeGeoTrunk, trunkMat, 60);
  const crowns = new THREE.InstancedMesh(treeGeoFrond, frondMat, 60);
  const dummy = new THREE.Object3D();
  for (let i = 0; i < 60; i++) {
    const x = rng.nextRange(-180, 180), z = rng.nextRange(-190, 30);
    if (Math.abs(x) < 16 && z > -60) { dummy.position.set(x + 40, -100, z); }
    else dummy.position.set(x, -1.5, z);
    dummy.rotation.set(rng.nextRange(-0.08, 0.08), rng.nextRange(0, 3), rng.nextRange(-0.08, 0.08));
    const s = rng.nextRange(0.7, 1.7);
    dummy.scale.set(s, s, s);
    dummy.updateMatrix();
    trees.setMatrixAt(i, dummy.matrix);
    dummy.position.y = -1.5 + 8.4 * s;
    dummy.updateMatrix();
    crowns.setMatrixAt(i, dummy.matrix);
  }
  group.add(trees, crowns);
  return group;
};

VD.buildSiteMarker = function buildSiteMarker(colorHex, x, y, z) {
  const group = new THREE.Group();
  const post = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 7, 8),
    new THREE.MeshStandardMaterial({ color: 0xd8e4ee, roughness: 0.4, metalness: 0.6 }));
  post.position.y = 3.5;
  group.add(post);
  const orb = VD.glowSprite(colorHex, 7, 0.95);
  orb.position.y = 8;
  group.add(orb);
  const crystal = new THREE.Mesh(new THREE.OctahedronGeometry(1.1),
    new THREE.MeshStandardMaterial({ color: colorHex, emissive: colorHex, emissiveIntensity: 0.9, roughness: 0.2 }));
  crystal.position.y = 8;
  group.add(crystal);
  group.position.set(x, y, z);
  return group;
};
