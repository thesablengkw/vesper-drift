// ship.js — the SV Vesper, a sculpted multi-part survey cutter, and its
// little rover for surface work. One job: the hero you recognise by
// silhouette — hull, canopy, fins, engine pods, thrust you can see.
window.VD = window.VD || {};

VD.buildSurveyShip = function buildSurveyShip() {
  const ship = new THREE.Group();
  const hullMat = new THREE.MeshStandardMaterial({ color: 0xe8eef4, roughness: 0.35, metalness: 0.55 });
  const accentMat = new THREE.MeshStandardMaterial({ color: 0xff8c42, roughness: 0.45, metalness: 0.3 });
  const darkMat = new THREE.MeshStandardMaterial({ color: 0x22303e, roughness: 0.5, metalness: 0.6 });
  const glassMat = new THREE.MeshStandardMaterial({ color: 0x6be7ff, roughness: 0.1, metalness: 0.2, emissive: 0x1c5d73, emissiveIntensity: 0.9 });

  const hull = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.7, 7.5, 12), hullMat);
  hull.rotation.x = Math.PI / 2;
  ship.add(hull);
  const nose = new THREE.Mesh(new THREE.ConeGeometry(1.15, 3.4, 12), accentMat);
  nose.rotation.x = Math.PI / 2;
  nose.position.z = -5.4;
  ship.add(nose);
  const canopy = new THREE.Mesh(new THREE.SphereGeometry(1.05, 16, 12), glassMat);
  canopy.scale.set(1, 0.62, 1.5);
  canopy.position.set(0, 0.95, -2.4);
  ship.add(canopy);
  const keel = new THREE.Mesh(new THREE.BoxGeometry(0.7, 1.1, 5.2), darkMat);
  keel.position.set(0, -1.15, 0.6);
  ship.add(keel);

  const finGeo = new THREE.BoxGeometry(4.6, 0.22, 1.9);
  const finL = new THREE.Mesh(finGeo, accentMat);
  finL.position.set(-2.9, 0.25, 2.9);
  finL.rotation.z = 0.22;
  ship.add(finL);
  const finR = new THREE.Mesh(finGeo, accentMat);
  finR.position.set(2.9, 0.25, 2.9);
  finR.rotation.z = -0.22;
  ship.add(finR);
  const tailFin = new THREE.Mesh(new THREE.BoxGeometry(0.22, 2.6, 1.7), accentMat);
  tailFin.position.set(0, 1.35, 3.1);
  ship.add(tailFin);

  const podGeo = new THREE.CylinderGeometry(0.62, 0.72, 3.4, 10);
  const glowGeo = new THREE.CircleGeometry(0.55, 16);
  const glowMat = new THREE.MeshBasicMaterial({ color: 0x6be7ff });
  [-1.55, 1.55].forEach((x) => {
    const pod = new THREE.Mesh(podGeo, darkMat);
    pod.rotation.x = Math.PI / 2;
    pod.position.set(x, -0.25, 2.6);
    ship.add(pod);
    const glow = new THREE.Mesh(glowGeo, glowMat);
    glow.position.set(x, -0.25, 4.35);
    ship.add(glow);
    const halo = VD.glowSprite(0x6be7ff, 4.2, 0.85);
    halo.position.set(x, -0.25, 4.6);
    ship.add(halo);
  });

  const dish = new THREE.Mesh(new THREE.SphereGeometry(0.85, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), hullMat);
  dish.rotation.x = -Math.PI / 3;
  dish.position.set(0.9, 1.25, 1.4);
  ship.add(dish);
  const antenna = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 2.6, 6), darkMat);
  antenna.position.set(-0.8, 1.7, 2.8);
  ship.add(antenna);
  const beaconL = VD.glowSprite(0xff4d4d, 1.9, 0.95);
  beaconL.position.set(-5.1, 0.6, 2.9);
  ship.add(beaconL);
  const beaconR = VD.glowSprite(0x51ff7a, 1.9, 0.95);
  beaconR.position.set(5.1, 0.6, 2.9);
  ship.add(beaconR);

  // Thrust trail: additive cone + streak planes, visible burn (criterion 3).
  const trailMat = new THREE.MeshBasicMaterial({ color: 0x6be7ff, transparent: true, opacity: 0.5, blending: THREE.AdditiveBlending, depthWrite: false });
  const trail = new THREE.Mesh(new THREE.ConeGeometry(0.95, 9, 12, 1, true), trailMat);
  trail.rotation.x = -Math.PI / 2;
  trail.position.z = 8.6;
  trail.name = "thrustTrail";
  ship.add(trail);
  const coreMat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.75, blending: THREE.AdditiveBlending, depthWrite: false });
  const trailCore = new THREE.Mesh(new THREE.ConeGeometry(0.45, 6, 10, 1, true), coreMat);
  trailCore.rotation.x = -Math.PI / 2;
  trailCore.position.z = 7.2;
  trailCore.name = "thrustCore";
  ship.add(trailCore);
  return ship;
};

VD.buildRover = function buildRover() {
  const rover = new THREE.Group();
  const bodyMat = new THREE.MeshStandardMaterial({ color: 0xf2f5f7, roughness: 0.4, metalness: 0.4 });
  const accentMat = new THREE.MeshStandardMaterial({ color: 0xff8c42, roughness: 0.5 });
  const darkMat = new THREE.MeshStandardMaterial({ color: 0x1d2733, roughness: 0.7 });
  const body = new THREE.Mesh(new THREE.BoxGeometry(3.6, 1.2, 2.2), bodyMat);
  body.position.y = 1.5;
  rover.add(body);
  const cab = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.9, 1.8),
    new THREE.MeshStandardMaterial({ color: 0x6be7ff, roughness: 0.15, emissive: 0x1c5d73, emissiveIntensity: 0.8 }));
  cab.position.set(-0.6, 2.5, 0);
  rover.add(cab);
  const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 2.6, 6), darkMat);
  mast.position.set(1.3, 3.2, 0);
  rover.add(mast);
  const cam = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.4, 0.9), accentMat);
  cam.position.set(1.3, 4.6, 0);
  rover.add(cam);
  const lampGlow = VD.glowSprite(0xfff2b0, 4.5, 0.9);
  lampGlow.position.set(1.8, 4.6, 0);
  rover.add(lampGlow);
  const wheelGeo = new THREE.CylinderGeometry(0.72, 0.72, 0.5, 12);
  [[-1.3, -1.25], [0, -1.25], [1.3, -1.25], [-1.3, 1.25], [0, 1.25], [1.3, 1.25]].forEach(([x, z]) => {
    const wheel = new THREE.Mesh(wheelGeo, darkMat);
    wheel.rotation.x = Math.PI / 2;
    wheel.position.set(x, 0.72, z);
    rover.add(wheel);
  });
  const arm = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.28, 0.28), accentMat);
  arm.position.set(-2.4, 1.9, 0.8);
  arm.rotation.z = -0.5;
  rover.add(arm);
  return rover;
};
