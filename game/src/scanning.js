// scanning.js — the survey scan: a pulse you can see, a progress that
// fills, and a result that lands as a discovery. One job: scanning.
window.VD = window.VD || {};

VD.buildScanPulse = function buildScanPulse(colorHex) {
  const group = new THREE.Group();
  const ringMat = new THREE.MeshBasicMaterial({ color: colorHex, transparent: true, opacity: 0.75, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false });
  const ring = new THREE.Mesh(new THREE.RingGeometry(0.96, 1.0, 48), ringMat);
  ring.name = "scanRing";
  group.add(ring);
  const innerMat = new THREE.MeshBasicMaterial({ color: colorHex, transparent: true, opacity: 0.4, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false });
  const inner = new THREE.Mesh(new THREE.RingGeometry(0.6, 0.64, 40), innerMat);
  inner.name = "scanRingInner";
  group.add(inner);
  return group;
};

VD.makeScanner = function makeScanner() {
  const state = { active: false, progress: 0, targetId: null, result: null };
  function begin(placeId) {
    state.active = true;
    state.progress = 0;
    state.targetId = placeId;
    state.result = null;
  }
  function update(dt) {
    if (!state.active || state.frozen) return null;
    state.progress += dt / VD.CONFIG.scanSeconds;
    if (state.progress >= 1) {
      state.progress = 1;
      state.active = false;
      state.result = VD.findForPlace(state.targetId);
      return state.result;
    }
    return null;
  }
  function label() {
    if (state.active) return "SCANNING " + VD.placeById(state.targetId).name.toUpperCase() + " — " + Math.round(state.progress * 100) + "%";
    if (state.result) return "SCAN COMPLETE — " + state.result.name;
    return "SCAN READY — pick a destination, press E";
  }
  return { state, begin, update, label };
};
