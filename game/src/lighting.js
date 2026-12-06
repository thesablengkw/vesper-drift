// lighting.js — one lighting rig per mood, never one flat rig for all of
// VESPER DRIFT. One job: light the Reach — nebula dawn, ember rim, ice glare.
window.VD = window.VD || {};

VD.buildNebulaDawnRig = function buildNebulaDawnRig(scene) {
  // The cover mood: deep indigo space warmed by a low amber star.
  scene.fog = new THREE.FogExp2(0x141033, 0.0016);
  const hemi = new THREE.HemisphereLight(0x8f7bff, 0x1a0f2e, 0.85);
  const star = new THREE.DirectionalLight(0xffc46b, 1.9);
  star.position.set(-60, 24, -80);
  const rim = new THREE.DirectionalLight(0x6be7ff, 0.7);
  rim.position.set(70, -10, 40);
  scene.add(hemi, star, rim);
  return { hemi, star, rim };
};

VD.buildEmberRimRig = function buildEmberRimRig(scene) {
  // Discovery mood: hotter, closer, the Gate's violet glare joins in.
  scene.fog = new THREE.FogExp2(0x1d0b26, 0.0019);
  const hemi = new THREE.HemisphereLight(0xb98cff, 0x240a18, 0.8);
  const star = new THREE.DirectionalLight(0xff9a5c, 1.7);
  star.position.set(40, 30, -60);
  const gateGlow = new THREE.PointLight(0xc86bff, 2.4, 320);
  gateGlow.position.set(0, 4, -440);
  scene.add(hemi, star, gateGlow);
  return { hemi, star, gateGlow };
};

VD.buildSurfaceDuskRig = function buildSurfaceDuskRig(scene) {
  // Planetfall mood: alien dusk on Selene Verde, long green-gold light.
  scene.fog = new THREE.FogExp2(0x0e2418, 0.0028);
  const hemi = new THREE.HemisphereLight(0xa8ffc9, 0x0c1f14, 0.9);
  const sun = new THREE.DirectionalLight(0xffe08a, 1.8);
  sun.position.set(-50, 36, -40);
  const lamp = new THREE.PointLight(0x6be7ff, 1.6, 90);
  lamp.position.set(6, 6, -14);
  scene.add(hemi, sun, lamp);
  return { hemi, sun, lamp };
};

VD.buildChartRoomRig = function buildChartRoomRig(scene) {
  // Dashboard mood: dim room, cool light, the map does the glowing.
  scene.fog = new THREE.FogExp2(0x0a0f22, 0.0014);
  const hemi = new THREE.HemisphereLight(0x6be7ff, 0x0a0f22, 0.65);
  const star = new THREE.DirectionalLight(0xffc46b, 1.1);
  star.position.set(-40, 20, -60);
  scene.add(hemi, star);
  return { hemi, star };
};

VD.glowSprite = function glowSprite(colorHex, scale, opacity) {
  const canvas = document.createElement("canvas");
  canvas.width = 128; canvas.height = 128;
  const ctx = canvas.getContext("2d");
  const grad = ctx.createRadialGradient(64, 64, 2, 64, 64, 64);
  const color = new THREE.Color(colorHex);
  const rgba = (a) => "rgba(" + Math.round(color.r * 255) + "," + Math.round(color.g * 255) + "," + Math.round(color.b * 255) + "," + a + ")";
  grad.addColorStop(0, rgba(0.95));
  grad.addColorStop(0.35, rgba(0.45));
  grad.addColorStop(1, rgba(0));
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 128);
  const texture = new THREE.CanvasTexture(canvas);
  const material = new THREE.SpriteMaterial({ map: texture, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: opacity == null ? 1 : opacity });
  const sprite = new THREE.Sprite(material);
  sprite.scale.set(scale, scale, 1);
  return sprite;
};
