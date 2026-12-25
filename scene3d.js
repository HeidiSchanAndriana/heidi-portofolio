import * as THREE from 'three';

/**
 * Interplanetary Space-Robotics 3D World for Heidi Schan Andriana
 * - Station 0 (Hero): Giant drone-built "HEIDI SCHAN" + controllable Pearl-White Quad-Drone + Robot Arm + Launch Rocket
 * - Hero -> Planet 1: 3D Rocket Liftoff -> Hyperspace Warp Tunnel -> Spiral Galaxy -> Atmospheric Entry into Planet 1 City!
 * - Planet i -> Planet i+1 (Stations 1..7):
 *   * Each portfolio lives inside its own unique 3D Planet with a futuristic robotic metropolis skyline & glowing atmosphere!
 *   * On scroll-out, the Aerospace Rocket IGNITES from that planet's city launchpad, blasts into deep space, flies to the
 *     next Planet (seen approaching with its glowing atmosphere & orbital ring), and descends right into the next Planet's City!
 *   * Inside each city plaza, Heidi's background-removed 3D cutouts float freely (interactive drag-to-rotate + click Lightbox!).
 */
export function createRoboticsWorld(canvas, { onPhotoClick, audio } = {}) {
  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    powerPreference: 'high-performance',
    alpha: false
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.24;

  const scene = new THREE.Scene();
  const baseBg = new THREE.Color(0x04060a);
  scene.background = baseBg.clone();
  scene.fog = new THREE.FogExp2(0x04060a, 0.011);

  const isPortrait = () => window.innerWidth / window.innerHeight < 0.85;
  const getBaseFov = () => (isPortrait() ? 58 : 44);
  const camera = new THREE.PerspectiveCamera(getBaseFov(), window.innerWidth / window.innerHeight, 0.1, 420);

  // --- High-Contrast Aerospace Materials ---
  const matPearlWhite = new THREE.MeshStandardMaterial({ color: 0xedf4fb, roughness: 0.2, metalness: 0.28 });
  const matSilver = new THREE.MeshStandardMaterial({ color: 0xc2d1e0, roughness: 0.18, metalness: 0.88 });
  const matSlate = new THREE.MeshStandardMaterial({ color: 0x162030, roughness: 0.36, metalness: 0.74 });
  const matCyanGlow = new THREE.MeshStandardMaterial({ color: 0x38e8ff, emissive: 0x22d3ee, emissiveIntensity: 1.9, roughness: 0.12 });
  const matBlueRim = new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0284c7, emissiveIntensity: 1.35, roughness: 0.2 });
  const matOrangeAccent = new THREE.MeshStandardMaterial({ color: 0xf97316, emissive: 0x9a3412, emissiveIntensity: 0.38, roughness: 0.28, metalness: 0.35 });
  const matRedTip = new THREE.MeshStandardMaterial({ color: 0xef4444, emissive: 0x7f1d1d, emissiveIntensity: 0.3, roughness: 0.3 });
  const matGold = new THREE.MeshStandardMaterial({ color: 0xfbbf24, emissive: 0x92400e, emissiveIntensity: 0.45, roughness: 0.2, metalness: 0.92 });
  const matAcrylic = new THREE.MeshPhysicalMaterial({ color: 0x7dd3fc, transparent: true, opacity: 0.36, roughness: 0.08, metalness: 0.12 });
  const matRotor = new THREE.MeshBasicMaterial({ color: 0x67e8f9, transparent: true, opacity: 0.55, side: THREE.DoubleSide });

  // --- Studio + Space Rim Lighting ---
  scene.add(new THREE.AmbientLight(0xb8d4f2, 0.92));
  const keyLight = new THREE.DirectionalLight(0xffffff, 2.3);
  keyLight.position.set(18, 28, 22);
  scene.add(keyLight);

  const cyanRim = new THREE.DirectionalLight(0x38e8ff, 1.7);
  cyanRim.position.set(-18, 10, -14);
  scene.add(cyanRim);

  const stationLight = new THREE.PointLight(0x38e8ff, 3.8, 42, 1.3);
  scene.add(stationLight);

  const rocketEngineLight = new THREE.PointLight(0xff8c2b, 0, 32, 1.4);
  scene.add(rocketEngineLight);

  // --- Procedural Soft Radial Glow Textures ---
  function createGlowTexture(innerRgba, midRgba) {
    const c = document.createElement('canvas');
    c.width = 128;
    c.height = 128;
    const g = c.getContext('2d');
    const grad = g.createRadialGradient(64, 64, 2, 64, 64, 64);
    grad.addColorStop(0, innerRgba);
    grad.addColorStop(0.38, midRgba);
    grad.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = grad;
    g.fillRect(0, 0, 128, 128);
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  const glowCyanTex = createGlowTexture('rgba(56, 232, 255, 0.42)', 'rgba(14, 165, 233, 0.14)');
  const glowIndigoTex = createGlowTexture('rgba(129, 140, 248, 0.38)', 'rgba(67, 56, 202, 0.12)');
  const glowGoldTex = createGlowTexture('rgba(251, 191, 36, 0.36)', 'rgba(217, 119, 6, 0.11)');

  // --- Deep-Space Starfield spanning the entire Interplanetary System ---
  const starCount = 3200;
  const starPos = new Float32Array(starCount * 3);
  const starColors = new Float32Array(starCount * 3);
  const colWhite = new THREE.Color(0xeef6ff);
  const colCyan = new THREE.Color(0x38e8ff);
  const colBlue = new THREE.Color(0x60a5fa);
  const colGold = new THREE.Color(0xfde68a);

  for (let i = 0; i < starCount; i++) {
    starPos[i * 3] = (Math.random() - 0.5) * 260;
    starPos[i * 3 + 1] = (Math.random() - 0.5) * 140 + 18;
    starPos[i * 3 + 2] = 60 - Math.random() * 580;
    const r = Math.random();
    const c = r > 0.78 ? colCyan : r > 0.52 ? colBlue : r > 0.4 ? colGold : colWhite;
    starColors[i * 3] = c.r;
    starColors[i * 3 + 1] = c.g;
    starColors[i * 3 + 2] = c.b;
  }
  const starGeo = new THREE.BufferGeometry();
  starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
  starGeo.setAttribute('color', new THREE.BufferAttribute(starColors, 3));
  const starField = new THREE.Points(
    starGeo,
    new THREE.PointsMaterial({
      size: 0.18,
      vertexColors: true,
      transparent: true,
      opacity: 0.88,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    })
  );
  scene.add(starField);

  // --- Helper: High-Contrast Pearl-White Aerospace Quad-Drone ---
  const allRotors = [];
  function createAerospaceDrone(scale = 1) {
    const drone = new THREE.Group();
    const core = new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.22, 1.18), matPearlWhite);
    const canopy = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.52, 0.2, 8), matSilver);
    canopy.position.y = 0.17;
    const orangeStripe = new THREE.Mesh(new THREE.BoxGeometry(0.98, 0.045, 0.24), matOrangeAccent);
    orangeStripe.position.set(0, 0.04, -0.2);
    const frontLed = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.055, 0.06), matCyanGlow);
    frontLed.position.set(0, 0.02, 0.6);
    const gimbal = new THREE.Mesh(new THREE.SphereGeometry(0.14, 16, 14), matSlate);
    gimbal.position.set(0, -0.16, 0.36);
    const lens = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.08, 16), matCyanGlow);
    lens.rotation.x = Math.PI / 2;
    lens.position.set(0, -0.16, 0.48);
    drone.add(core, canopy, orangeStripe, frontLed, gimbal, lens);

    const armAngles = [Math.PI / 4, (3 * Math.PI) / 4, (-3 * Math.PI) / 4, -Math.PI / 4];
    armAngles.forEach((ang) => {
      const arm = new THREE.Mesh(new THREE.BoxGeometry(0.095, 0.065, 1.38), matPearlWhite);
      arm.position.set(Math.cos(ang) * 0.66, 0, Math.sin(ang) * 0.66);
      arm.rotation.y = -ang + Math.PI / 2;
      drone.add(arm);

      const mx = Math.cos(ang) * 1.24;
      const mz = Math.sin(ang) * 1.24;
      const shroud = new THREE.Mesh(new THREE.TorusGeometry(0.48, 0.028, 12, 32), matSilver);
      shroud.rotation.x = Math.PI / 2;
      shroud.position.set(mx, 0.17, mz);
      drone.add(shroud);

      const motor = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.15, 0.18, 16), matSlate);
      motor.position.set(mx, 0.08, mz);
      drone.add(motor);

      const rotorGroup = new THREE.Group();
      rotorGroup.position.set(mx, 0.19, mz);
      const blade = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.015, 0.065), matCyanGlow);
      const disc = new THREE.Mesh(new THREE.RingGeometry(0.14, 0.45, 24), matRotor);
      disc.rotation.x = -Math.PI / 2;
      rotorGroup.add(blade, disc);
      drone.add(rotorGroup);
      allRotors.push(rotorGroup);
    });
    drone.scale.setScalar(scale);
    return drone;
  }

  // --- Helper: Background-Removed Floating 3D Cutout Sculpture ---
  const textureLoader = new THREE.TextureLoader();
  const clickableCutouts = [];
  const interactiveSculptures = [];

  function createCutoutSculpture({
    cutoutPath,
    fullPhotoPath,
    width,
    height,
    caption,
    accentHex = 0x38e8ff,
    withBaseRing = true
  }) {
    const group = new THREE.Group();
    const tex = textureLoader.load(cutoutPath);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = renderer.capabilities.getMaxAnisotropy();

    const mainMat = new THREE.MeshBasicMaterial({ map: tex, transparent: true, alphaTest: 0.06, side: THREE.DoubleSide });
    const mainPlane = new THREE.Mesh(new THREE.PlaneGeometry(width, height), mainMat);
    mainPlane.position.z = 0.04;
    mainPlane.userData = { src: fullPhotoPath, caption, parentGroup: group };
    group.add(mainPlane);
    clickableCutouts.push(mainPlane);

    const glowMat = new THREE.MeshBasicMaterial({
      map: tex,
      color: accentHex,
      transparent: true,
      opacity: 0.34,
      alphaTest: 0.08,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
      depthWrite: false
    });
    const backGlow = new THREE.Mesh(new THREE.PlaneGeometry(width * 1.03, height * 1.03), glowMat);
    backGlow.position.z = -0.14;
    group.add(backGlow);

    const auraSprite = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: accentHex === 0xfbbf24 ? glowGoldTex : glowCyanTex,
        transparent: true,
        opacity: 0.6,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      })
    );
    auraSprite.scale.set(Math.max(width, height) * 1.5, Math.max(width, height) * 1.5, 1);
    auraSprite.position.z = -0.35;
    group.add(auraSprite);

    if (withBaseRing) {
      const r = Math.min(2.1, width * 0.44);
      const ringMat = accentHex === 0xfbbf24 ? matGold : matCyanGlow;
      const baseRing = new THREE.Mesh(new THREE.TorusGeometry(r, 0.018, 12, 64), ringMat);
      baseRing.rotation.x = Math.PI / 2;
      baseRing.position.y = -height * 0.54;
      const innerRing = new THREE.Mesh(new THREE.TorusGeometry(r * 0.72, 0.012, 10, 48), matSilver);
      innerRing.rotation.x = Math.PI / 2;
      innerRing.position.y = -height * 0.58;
      group.add(baseRing, innerRing);
      group.userData.baseRing = baseRing;
    }
    return group;
  }

  // --- Helper: Procedural 3D Planet + Futuristic Robotic Metropolis City ---
  const planetWorlds = [];
  const cityBuildingGeo = new THREE.BoxGeometry(1, 1, 1);
  const cityCapGeo = new THREE.BoxGeometry(1.04, 0.08, 1.04);

  function createPlanetCity({
    center,
    surfaceColor,
    accentHex,
    glowTex,
    padOffsetX = -5.2,
    padOffsetZ = -2.4,
    ringTilt = 0.32
  }) {
    const planetGroup = new THREE.Group();
    planetGroup.position.copy(center);
    scene.add(planetGroup);

    const accentMat = new THREE.MeshStandardMaterial({
      color: accentHex,
      emissive: accentHex,
      emissiveIntensity: 1.6,
      roughness: 0.15
    });

    // 1. Massive Curved Planet Sphere beneath the city plaza (radius 22, top sits at y = -2.1)
    const planetRadius = 22;
    const planetMesh = new THREE.Mesh(
      new THREE.SphereGeometry(planetRadius, 48, 36),
      new THREE.MeshStandardMaterial({
        color: surfaceColor,
        roughness: 0.65,
        metalness: 0.35
      })
    );
    planetMesh.position.y = -planetRadius - 2.1;
    planetGroup.add(planetMesh);

    // 2. Glowing Atmospheric Shell around the Planet (clearly visible from space during Rocket Approach!)
    const atmoMesh = new THREE.Mesh(
      new THREE.SphereGeometry(planetRadius + 1.0, 40, 28),
      new THREE.MeshBasicMaterial({
        color: accentHex,
        transparent: true,
        opacity: 0.14,
        side: THREE.BackSide,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      })
    );
    atmoMesh.position.y = -planetRadius - 2.1;
    planetGroup.add(atmoMesh);

    // 3. Planetary Orbital Ring (tilted around planet equator, visible from interplanetary cruise!)
    const orbitRing = new THREE.Mesh(
      new THREE.TorusGeometry(planetRadius + 6.5, 0.12, 12, 96),
      new THREE.MeshBasicMaterial({
        color: accentHex,
        transparent: true,
        opacity: 0.34,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      })
    );
    orbitRing.position.y = -planetRadius - 2.1;
    orbitRing.rotation.x = Math.PI / 2 + ringTilt;
    orbitRing.rotation.y = ringTilt * 0.6;
    planetGroup.add(orbitRing);

    // 4. Atmospheric Entry Gate floating right above the City Skyline (Rocket flies straight through it!)
    const entryGate = new THREE.Group();
    entryGate.position.set(0, 7.6, 4.2);
    entryGate.rotation.x = Math.PI / 2.5;
    const egOuter = new THREE.Mesh(new THREE.TorusGeometry(5.6, 0.08, 12, 64), matSlate);
    const egGlow = new THREE.Mesh(new THREE.TorusGeometry(5.35, 0.032, 10, 64), accentMat);
    entryGate.add(egOuter, egGlow);
    planetGroup.add(entryGate);

    // 5. Futuristic Robotic City Skyline (54 Instanced Skyscrapers + Glowing Roof Caps arranged around the plaza!)
    const bCount = 54;
    const bMat = new THREE.MeshStandardMaterial({
      color: 0x0f1724,
      roughness: 0.32,
      metalness: 0.78
    });
    const buildings = new THREE.InstancedMesh(cityBuildingGeo, bMat, bCount);
    const roofCaps = new THREE.InstancedMesh(cityCapGeo, accentMat, bCount);
    const tmp = new THREE.Object3D();

    let placed = 0;
    for (let i = 0; i < 160 && placed < bCount; i++) {
      const angle = (i / 54) * Math.PI * 2 + (i % 3) * 0.25;
      const ringRadius = 6.2 + (i % 4) * 2.5 + Math.random() * 1.2;
      const bx = Math.cos(angle) * ringRadius;
      const bz = Math.sin(angle) * ringRadius - 2.2;

      // Keep clear sightline corridor in front of the camera (z > 4.2 and |x| < 5.5) and clear around the rocket pad
      if (bz > 3.8 && Math.abs(bx) < 6.5) continue;
      if (Math.hypot(bx - padOffsetX, bz - padOffsetZ) < 2.6) continue;

      const bw = 0.65 + (i % 4) * 0.32;
      const bd = 0.65 + ((i + 1) % 3) * 0.36;
      // Taller towers further out, sleek mid-rise closer in to frame the portfolio city plaza!
      const bh = 1.8 + ((i * 7) % 10) * 0.55 + (ringRadius > 10 ? 1.8 : 0);

      // Follow the planet's gentle spherical curvature
      const distSq = bx * bx + bz * bz;
      const surfaceY = Math.sqrt(Math.max(10, planetRadius * planetRadius - distSq)) - planetRadius - 2.1;

      tmp.position.set(bx, surfaceY + bh * 0.5, bz);
      tmp.scale.set(bw, bh, bd);
      tmp.rotation.set(0, (i % 4) * 0.4, 0);
      tmp.updateMatrix();
      buildings.setMatrixAt(placed, tmp.matrix);

      // Glowing neon roof strip crowning every tower
      tmp.position.set(bx, surfaceY + bh + 0.04, bz);
      tmp.scale.set(bw, 1, bd);
      tmp.updateMatrix();
      roofCaps.setMatrixAt(placed, tmp.matrix);
      placed++;
    }
    buildings.count = placed;
    roofCaps.count = placed;
    buildings.instanceMatrix.needsUpdate = true;
    roofCaps.instanceMatrix.needsUpdate = true;
    planetGroup.add(buildings, roofCaps);

    // 6. Glowing City Plaza Disc + Hovering Ring
    const plazaFloor = new THREE.Mesh(
      new THREE.CylinderGeometry(5.6, 6.2, 0.14, 48),
      matSlate
    );
    plazaFloor.position.set(0, -2.18, 0);
    const plazaRim = new THREE.Mesh(new THREE.TorusGeometry(5.75, 0.032, 10, 72), accentMat);
    plazaRim.rotation.x = Math.PI / 2;
    plazaRim.position.set(0, -2.08, 0);
    planetGroup.add(plazaFloor, plazaRim);

    // 7. City Rocket Launchpad (where our Aerospace Rocket lands & lifts off for the next planet!)
    const padLocal = new THREE.Vector3(padOffsetX, -2.0, padOffsetZ);
    const padBase = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 1.18, 0.2, 32), matSilver);
    padBase.position.copy(padLocal);
    const padGlow = new THREE.Mesh(new THREE.TorusGeometry(1.06, 0.03, 12, 48), matOrangeAccent);
    padGlow.rotation.x = Math.PI / 2;
    padGlow.position.set(padLocal.x, padLocal.y + 0.1, padLocal.z);
    planetGroup.add(padBase, padGlow);

    // 8. Soft Cosmic Horizon Glow behind the City Skyline
    const horizonGlow = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: glowTex,
        transparent: true,
        opacity: 0.72,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      })
    );
    horizonGlow.position.set(0, 3.2, -10.5);
    horizonGlow.scale.set(34, 22, 1);
    planetGroup.add(horizonGlow);

    const padWorld = center.clone().add(new THREE.Vector3(padLocal.x, padLocal.y + 0.12, padLocal.z));
    const entryWorld = center.clone().add(new THREE.Vector3(0, 9.2, 7.5));

    const worldObj = {
      group: planetGroup,
      orbitRing,
      entryGate,
      padWorld,
      entryWorld
    };
    planetWorlds.push(worldObj);
    return worldObj;
  }

  // =========================================================================
  // 8 STATIONS (Desktop side-by-side + Mobile Portrait top-3D / bottom-text!)
  // =========================================================================
  const stations = [
    // 0: Hero Robotics Base
    {
      pos: new THREE.Vector3(0, 0, 0),
      cam: new THREE.Vector3(0, 1.35, 11.4), look: new THREE.Vector3(0, 0.85, -3.5),
      mCam: new THREE.Vector3(0, 1.4, 21.2), mLook: new THREE.Vector3(0, -1.0, -3.5),
      tint: 0x04060a
    },
    // 1: Planet Aero-Prime (SAFMC 2025)
    {
      pos: new THREE.Vector3(-14, 0, -96),
      cam: new THREE.Vector3(-10.2, 1.55, -83.4), look: new THREE.Vector3(-12.2, 0.45, -96),
      mCam: new THREE.Vector3(-15.0, 2.1, -82.0), mLook: new THREE.Vector3(-15.1, -1.65, -96),
      tint: 0x040a15
    },
    // 2: Planet Stratos-IX (KRTI 2024)
    {
      pos: new THREE.Vector3(24, 4, -166),
      cam: new THREE.Vector3(20.6, 5.65, -153.4), look: new THREE.Vector3(23.2, 4.45, -166),
      mCam: new THREE.Vector3(25.1, 6.1, -151.6), mLook: new THREE.Vector3(25.1, 2.35, -166),
      tint: 0x09080f
    },
    // 3: Planet Oceanus-100 (Deep Under ROV)
    {
      pos: new THREE.Vector3(-22, -2, -236),
      cam: new THREE.Vector3(-18.2, -0.35, -223.4), look: new THREE.Vector3(-20.2, -1.55, -236),
      mCam: new THREE.Vector3(-23.0, 0.1, -222.2), mLook: new THREE.Vector3(-23.1, -3.7, -236),
      tint: 0x030c15
    },
    // 4: Planet Nexus-Core (Experience)
    {
      pos: new THREE.Vector3(22, 5, -306),
      cam: new THREE.Vector3(18.8, 6.7, -293.8), look: new THREE.Vector3(21.4, 5.5, -306),
      mCam: new THREE.Vector3(23.1, 7.2, -292.2), mLook: new THREE.Vector3(23.1, 3.2, -306),
      tint: 0x060814
    },
    // 5: Planet Aurelia (Awards)
    {
      pos: new THREE.Vector3(-20, 1, -376),
      cam: new THREE.Vector3(-16.0, 2.75, -363.0), look: new THREE.Vector3(-18.2, 1.55, -376),
      mCam: new THREE.Vector3(-21.1, 3.1, -361.4), mLook: new THREE.Vector3(-21.1, -0.8, -376),
      tint: 0x0a090d
    },
    // 6: Planet Synth-Lab (Skills)
    {
      pos: new THREE.Vector3(20, 4, -446),
      cam: new THREE.Vector3(16.8, 5.7, -433.8), look: new THREE.Vector3(19.4, 4.5, -446),
      mCam: new THREE.Vector3(21.1, 6.2, -432.2), mLook: new THREE.Vector3(21.1, 2.3, -446),
      tint: 0x040b12
    },
    // 7: Planet Omega (Contact)
    {
      pos: new THREE.Vector3(0, 2, -514),
      cam: new THREE.Vector3(0, 3.85, -501.4), look: new THREE.Vector3(0, 2.75, -514),
      mCam: new THREE.Vector3(0, 4.3, -499.0), mLook: new THREE.Vector3(0, 0.8, -514),
      tint: 0x04060d
    }
  ];

  const getStationCam = (st) => (isPortrait() ? st.mCam : st.cam);
  const getStationLook = (st) => (isPortrait() ? st.mLook : st.look);

  // =========================================================================
  // HERO STAGE (Station 0)
  // =========================================================================
  const heroGroup = new THREE.Group();
  scene.add(heroGroup);

  const textCanvas = document.createElement('canvas');
  textCanvas.width = 460;
  textCanvas.height = 96;
  const ctx = textCanvas.getContext('2d');
  ctx.fillStyle = '#000';
  ctx.fillRect(0, 0, textCanvas.width, textCanvas.height);
  ctx.fillStyle = '#fff';
  ctx.font = '700 66px "Space Grotesk", Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('HEIDI SCHAN', textCanvas.width / 2, textCanvas.height / 2 + 2);

  const imgData = ctx.getImageData(0, 0, textCanvas.width, textCanvas.height).data;
  const voxelTargets = [];
  for (let y = 0; y < textCanvas.height; y += 5) {
    for (let x = 0; x < textCanvas.width; x += 5) {
      if (imgData[(y * textCanvas.width + x) * 4] > 120) {
        voxelTargets.push(new THREE.Vector3((x - textCanvas.width / 2) * 0.027, (textCanvas.height / 2 - y) * 0.027 + 2.55, -4.2));
      }
    }
  }

  const nameMesh = new THREE.InstancedMesh(
    new THREE.BoxGeometry(0.145, 0.145, 0.22),
    new THREE.MeshStandardMaterial({ color: 0xdbeafe, emissive: 0x0ea5e9, emissiveIntensity: 0.55, roughness: 0.2, metalness: 0.8 }),
    voxelTargets.length
  );
  const voxelStarts = voxelTargets.map((t) => new THREE.Vector3(t.x + (Math.random() - 0.5) * 9, t.y + 5 + Math.random() * 6, t.z - 5 - Math.random() * 8));
  const voxelRevealTime = voxelTargets.map((t) => ((t.x + 7.0) / 14) * 2.3 + Math.random() * 0.4);
  const dummy = new THREE.Object3D();
  heroGroup.add(nameMesh);

  const builderDrones = [];
  const builderBeams = [];
  const beamMat = new THREE.MeshBasicMaterial({ color: 0x38e8ff, transparent: true, opacity: 0.55 });
  for (let i = 0; i < 6; i++) {
    const bd = createAerospaceDrone(0.36);
    heroGroup.add(bd);
    builderDrones.push({ mesh: bd, phase: (i / 6) * Math.PI * 2, laneX: -5.4 + i * 2.15 });
    const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.024, 1.5, 6), beamMat);
    beam.rotation.x = Math.PI / 2;
    heroGroup.add(beam);
    builderBeams.push(beam);
  }

  const heroDrone = createAerospaceDrone(1.18);
  heroDrone.position.set(0, 0.45, 2.2);
  heroGroup.add(heroDrone);

  const heroRing = new THREE.Mesh(new THREE.TorusGeometry(1.65, 0.018, 12, 72), matCyanGlow);
  heroRing.rotation.x = Math.PI / 2;
  heroRing.position.set(0, -1.1, 2.2);
  heroGroup.add(heroRing);

  const armBase = new THREE.Group();
  armBase.position.set(4.15, -1.5, 0.8);
  const pedestal = new THREE.Mesh(new THREE.CylinderGeometry(0.52, 0.68, 0.34, 24), matSilver);
  const joint1 = new THREE.Group();
  joint1.position.y = 0.25;
  const link1 = new THREE.Mesh(new THREE.BoxGeometry(0.21, 1.3, 0.21), matPearlWhite);
  link1.position.y = 0.65;
  const elbow = new THREE.Group();
  elbow.position.y = 1.3;
  const elbowHub = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.26, 16), matOrangeAccent);
  elbowHub.rotation.z = Math.PI / 2;
  const link2 = new THREE.Mesh(new THREE.BoxGeometry(0.17, 1.1, 0.17), matPearlWhite);
  link2.position.y = 0.55;
  const tipBeacon = new THREE.Mesh(new THREE.SphereGeometry(0.11, 16, 16), matCyanGlow);
  tipBeacon.position.y = 1.14;
  elbow.add(elbowHub, link2, tipBeacon);
  joint1.add(link1, elbow);
  armBase.add(pedestal, joint1);
  heroGroup.add(armBase);

  const heroPadPos = new THREE.Vector3(-4.15, -1.42, 0.8);
  const launchPad = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 1.05, 0.16, 32), matSlate);
  launchPad.position.set(-4.15, -1.52, 0.8);
  const launchPadGlow = new THREE.Mesh(new THREE.TorusGeometry(0.92, 0.024, 12, 48), matOrangeAccent);
  launchPadGlow.rotation.x = Math.PI / 2;
  launchPadGlow.position.set(-4.15, -1.43, 0.8);
  heroGroup.add(launchPad, launchPadGlow);

  // =========================================================================
  // BUILD ALL 7 UNIQUE PLANETS + ROBOTIC CITIES + FLOATING 3D CUTOUT MONUMENTS
  // =========================================================================

  // --- PLANET 1: AERO-PRIME (SAFMC 2025) ---
  const p1 = createPlanetCity({
    center: stations[1].pos,
    surfaceColor: 0x0d1b2a,
    accentHex: 0x38e8ff,
    glowTex: glowCyanTex,
    padOffsetX: -4.8,
    padOffsetZ: -1.8,
    ringTilt: 0.28
  });
  const safmcInteractive = new THREE.Group();
  safmcInteractive.position.set(-1.1, 0.35, 0);
  p1.group.add(safmcInteractive);

  const gloveCutout = createCutoutSculpture({
    cutoutPath: 'assets/cutouts/safmc-glove-cutout.png',
    fullPhotoPath: 'assets/images/safmc-glove-top.jpeg',
    width: 3.9, height: 1.72,
    caption: 'SAFMC 2025 Wearable Gesture-Control Glove — Top Module & Wireless Telemetry',
    accentHex: 0x38e8ff, withBaseRing: true
  });
  gloveCutout.position.set(-0.6, 0.65, 0.3);
  gloveCutout.rotation.y = 0.22;
  safmcInteractive.add(gloveCutout);

  const heidiSafmcCutout = createCutoutSculpture({
    cutoutPath: 'assets/cutouts/safmc-heidi-cutout.png',
    fullPhotoPath: 'assets/images/safmc-drone-glove.jpeg',
    width: 1.48, height: 2.95,
    caption: 'Heidi Schan Andriana with gesture-controlled drone & glove at SAFMC 2025 Singapore',
    accentHex: 0xfbbf24, withBaseRing: false
  });
  heidiSafmcCutout.position.set(1.55, 0.15, -1.0);
  heidiSafmcCutout.rotation.y = -0.18;
  safmcInteractive.add(heidiSafmcCutout);

  const safmcDroneA = createAerospaceDrone(0.52);
  const safmcDroneB = createAerospaceDrone(0.52);
  safmcInteractive.add(safmcDroneA, safmcDroneB);
  interactiveSculptures.push({ stationIdx: 1, group: safmcInteractive, rotY: 0, rotX: 0, targetRotY: 0, targetRotX: 0 });

  // --- PLANET 2: STRATOS-IX (KRTI 2024 VTOL) ---
  const p2 = createPlanetCity({
    center: stations[2].pos,
    surfaceColor: 0x1c1917,
    accentHex: 0xfbbf24,
    glowTex: glowGoldTex,
    padOffsetX: 5.0,
    padOffsetZ: -1.8,
    ringTilt: -0.34
  });
  const krtiInteractive = new THREE.Group();
  krtiInteractive.position.set(1.1, 0.35, 0);
  p2.group.add(krtiInteractive);

  const vtolCutout = createCutoutSculpture({
    cutoutPath: 'assets/cutouts/krti-vtol-cutout.png',
    fullPhotoPath: 'assets/images/krti-vtol.jpeg',
    width: 4.7, height: 2.1,
    caption: 'Heidi Schan Andriana & Autonomous 11 kg VTOL UAV — KRTI 2024',
    accentHex: 0xfbbf24, withBaseRing: true
  });
  vtolCutout.position.set(0.2, 0.85, -0.35);
  vtolCutout.rotation.y = -0.22;
  krtiInteractive.add(vtolCutout);

  const vtolPlane = new THREE.Group();
  vtolPlane.position.set(-0.4, -1.0, 1.4);
  const fuselage = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.2, 2.15, 20), matPearlWhite);
  fuselage.rotation.x = Math.PI / 2;
  const mainWing = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.06, 0.5), matSilver);
  mainWing.position.set(0, 0.08, -0.1);
  const tipL = new THREE.Mesh(new THREE.BoxGeometry(0.82, 0.068, 0.51), matRedTip);
  tipL.position.set(-1.5, 0.08, -0.1);
  const tipR = tipL.clone();
  tipR.position.x = 1.5;
  vtolPlane.add(fuselage, mainWing, tipL, tipR);
  [-0.96, 0.96].forEach((bx) => {
    const boom = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.05, 1.9), matPearlWhite);
    boom.position.set(bx, 0.04, -0.4);
    vtolPlane.add(boom);
    [0.48, -0.86].forEach((bz) => {
      const rGrp = new THREE.Group();
      rGrp.position.set(bx, 0.15, bz);
      const bl = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.014, 0.05), matCyanGlow);
      const dc = new THREE.Mesh(new THREE.RingGeometry(0.09, 0.33, 24), matRotor);
      dc.rotation.x = -Math.PI / 2;
      rGrp.add(bl, dc);
      vtolPlane.add(rGrp);
      allRotors.push(rGrp);
    });
  });
  const tailL = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.045, 0.25), matPearlWhite);
  tailL.position.set(-0.46, 0.34, -1.32);
  tailL.rotation.z = 0.52;
  const tailR = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.045, 0.25), matPearlWhite);
  tailR.position.set(0.46, 0.34, -1.32);
  tailR.rotation.z = -0.52;
  vtolPlane.add(tailL, tailR);
  krtiInteractive.add(vtolPlane);
  interactiveSculptures.push({ stationIdx: 2, group: krtiInteractive, rotY: 0, rotX: 0, targetRotY: 0, targetRotX: 0 });

  // --- PLANET 3: OCEANUS-100 (DEEP UNDER ROV SUBSEA CITY) ---
  const p3 = createPlanetCity({
    center: stations[3].pos,
    surfaceColor: 0x062030,
    accentHex: 0x22d3ee,
    glowTex: glowCyanTex,
    padOffsetX: -4.8,
    padOffsetZ: -1.8,
    ringTilt: 0.24
  });
  const rovInteractive = new THREE.Group();
  rovInteractive.position.set(-1.1, 0.3, 0);
  p3.group.add(rovInteractive);

  const rovCutout = createCutoutSculpture({
    cutoutPath: 'assets/cutouts/rov-cutout.png',
    fullPhotoPath: 'assets/images/rov-pool.jpeg',
    width: 3.3, height: 2.72,
    caption: 'Deep Under ROV — Transparent Acrylic Chassis, Orange Pressure Hull & Thrusters',
    accentHex: 0x38e8ff, withBaseRing: true
  });
  rovCutout.position.set(-0.5, 0.8, -0.7);
  rovCutout.rotation.y = 0.24;
  rovInteractive.add(rovCutout);

  const rovModel = new THREE.Group();
  rovModel.position.set(0.25, -0.85, 1.45);
  const hull = new THREE.Mesh(new THREE.CylinderGeometry(0.39, 0.39, 1.4, 32), matOrangeAccent);
  hull.rotation.x = Math.PI / 2;
  const dome = new THREE.Mesh(new THREE.SphereGeometry(0.32, 24, 18, 0, Math.PI * 2, 0, Math.PI / 2), matAcrylic);
  dome.rotation.x = Math.PI / 2;
  dome.position.z = 0.7;
  const frontRing = new THREE.Mesh(new THREE.TorusGeometry(0.37, 0.026, 12, 36), matCyanGlow);
  frontRing.position.z = 0.7;
  rovModel.add(hull, dome, frontRing);
  [-0.56, 0.56].forEach((sx) => {
    const plate = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.82, 1.62), matAcrylic);
    plate.position.set(sx, -0.09, 0);
    const duct = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.19, 0.22, 24, 1, true), matSilver);
    duct.position.set(sx * 1.12, -0.14, 0.14);
    const thr = new THREE.Group();
    thr.position.set(sx * 1.12, -0.14, 0.14);
    thr.add(new THREE.Mesh(new THREE.BoxGeometry(0.31, 0.02, 0.055), matCyanGlow));
    rovModel.add(plate, duct, thr);
    allRotors.push(thr);
  });
  const scanConeMat = new THREE.MeshBasicMaterial({ color: 0x38e8ff, transparent: true, opacity: 0.22, wireframe: true });
  const scanCone = new THREE.Mesh(new THREE.ConeGeometry(0.82, 1.95, 4, 1, true), scanConeMat);
  scanCone.rotation.x = -Math.PI / 2;
  scanCone.position.z = 1.8;
  rovModel.add(scanCone);
  rovInteractive.add(rovModel);

  const ibvsTarget = new THREE.Group();
  ibvsTarget.position.set(-0.8, -0.5, 3.4);
  const targetRing = new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.018, 10, 32), matCyanGlow);
  const targetCore = new THREE.Mesh(new THREE.OctahedronGeometry(0.1), matCyanGlow);
  ibvsTarget.add(targetRing, targetCore);
  p3.group.add(ibvsTarget);
  interactiveSculptures.push({ stationIdx: 3, group: rovInteractive, rotY: 0, rotX: 0, targetRotY: 0, targetRotX: 0 });

  // --- PLANET 4: NEXUS-CORE (EXPERIENCE CITADEL) ---
  const p4 = createPlanetCity({
    center: stations[4].pos,
    surfaceColor: 0x11152c,
    accentHex: 0x818cf8,
    glowTex: glowIndigoTex,
    padOffsetX: 4.8,
    padOffsetZ: -1.8,
    ringTilt: -0.26
  });
  const expGroup = new THREE.Group();
  expGroup.position.set(1.2, 0.5, 0);
  p4.group.add(expGroup);
  const expRingA = new THREE.Mesh(new THREE.TorusGeometry(2.35, 0.024, 14, 80), matCyanGlow);
  const expRingB = new THREE.Mesh(new THREE.TorusGeometry(1.7, 0.02, 12, 64), matSilver);
  expRingB.rotation.x = Math.PI / 3;
  const expCore = new THREE.Mesh(new THREE.OctahedronGeometry(0.56, 0), matPearlWhite);
  expGroup.add(expRingA, expRingB, expCore);

  // --- PLANET 5: AURELIA (AWARDS TRIUMPH CITY) ---
  const p5 = createPlanetCity({
    center: stations[5].pos,
    surfaceColor: 0x1b1610,
    accentHex: 0xfbbf24,
    glowTex: glowGoldTex,
    padOffsetX: -4.8,
    padOffsetZ: -1.8,
    ringTilt: 0.3
  });
  const awardsCarousel = new THREE.Group();
  awardsCarousel.position.set(-1.1, 0.35, 0);
  p5.group.add(awardsCarousel);

  const awardCutouts = [
    { cutoutPath: 'assets/cutouts/krti-trophy-cutout.png', fullPhotoPath: 'assets/images/krti-juara2.jpeg', w: 2.0, h: 2.86, cap: 'KRTI 2024 — 2nd Winner National Level & 1st Winner Regional Level' },
    { cutoutPath: 'assets/cutouts/makarapreneur-cutout.png', fullPhotoPath: 'assets/images/makarapreneur-winner.jpeg', w: 2.6, h: 2.54, cap: 'Makarapreneur 2026 — 1st Winner International Business Plan by HIPMI UI' },
    { cutoutPath: 'assets/cutouts/safmc-medal-cutout.png', fullPhotoPath: 'assets/images/safmc-medal.jpeg', w: 2.6, h: 1.68, cap: 'SAFMC 2025 Gold Trophy & Medal — 1st Winner & Best International Team' }
  ];
  awardCutouts.forEach((item, idx) => {
    const angle = (idx / awardCutouts.length) * Math.PI * 2;
    const sc = createCutoutSculpture({
      cutoutPath: item.cutoutPath, fullPhotoPath: item.fullPhotoPath,
      width: item.w, height: item.h, caption: item.cap, accentHex: 0xfbbf24, withBaseRing: false
    });
    sc.position.set(Math.sin(angle) * 2.45, 0.15, Math.cos(angle) * 2.45);
    sc.rotation.y = angle;
    awardsCarousel.add(sc);
  });
  interactiveSculptures.push({ stationIdx: 5, group: awardsCarousel, rotY: 0, rotX: 0, targetRotY: 0, targetRotX: 0, autoSpin: true });

  // --- PLANET 6: SYNTH-LAB (SKILLS FOUNDRY) ---
  const p6 = createPlanetCity({
    center: stations[6].pos,
    surfaceColor: 0x0a1c22,
    accentHex: 0x2dd4bf,
    glowTex: glowCyanTex,
    padOffsetX: 4.8,
    padOffsetZ: -1.8,
    ringTilt: -0.28
  });
  const skillsGroup = new THREE.Group();
  skillsGroup.position.set(1.1, 0.5, 0);
  p6.group.add(skillsGroup);
  const skillIco = new THREE.Mesh(
    new THREE.IcosahedronGeometry(1.55, 1),
    new THREE.MeshBasicMaterial({ color: 0x38e8ff, wireframe: true, transparent: true, opacity: 0.52 })
  );
  const skillInner = new THREE.Mesh(new THREE.IcosahedronGeometry(0.82, 0), matPearlWhite);
  skillsGroup.add(skillIco, skillInner);
  const skillNodes = new THREE.Group();
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const orb = new THREE.Mesh(new THREE.SphereGeometry(0.11, 16, 16), i % 2 === 0 ? matCyanGlow : matSilver);
    orb.position.set(Math.cos(a) * 2.45, Math.sin(a * 2) * 0.68, Math.sin(a) * 2.45);
    skillNodes.add(orb);
  }
  skillsGroup.add(skillNodes);

  // --- PLANET 7: STATION OMEGA (CONTACT BEACON CITY) ---
  const p7 = createPlanetCity({
    center: stations[7].pos,
    surfaceColor: 0x0c1322,
    accentHex: 0x38e8ff,
    glowTex: glowCyanTex,
    padOffsetX: -4.8,
    padOffsetZ: -2.2,
    ringTilt: 0.22
  });
  const halo1 = new THREE.Mesh(new THREE.TorusGeometry(4.0, 0.032, 16, 100), matCyanGlow);
  halo1.position.set(0, 0.8, -1.0);
  halo1.rotation.x = Math.PI / 2.6;
  const halo2 = new THREE.Mesh(new THREE.TorusGeometry(4.9, 0.018, 12, 100), matSilver);
  halo2.position.set(0, 0.8, -1.0);
  halo2.rotation.x = Math.PI / 2.2;
  halo2.rotation.y = 0.25;
  p7.group.add(halo1, halo2);

  // =========================================================================
  // PRE-COMPUTED INTERPLANETARY ROCKET FLIGHT CURVES (Hero -> P1 -> P2 -> ... -> P7)
  // =========================================================================
  const padPositions = [heroPadPos, ...planetWorlds.map((p) => p.padWorld)];
  const flightCurves = [];

  for (let i = 0; i < stations.length - 1; i++) {
    const startPad = padPositions[i];
    const endPad = padPositions[i + 1];
    const nextEntry = planetWorlds[i].entryWorld; // planetWorlds[0] is Station 1 (Planet 1)

    const liftTop = startPad.clone().add(new THREE.Vector3(0, 12.5, -2.5));
    const midSpace = startPad.clone().lerp(endPad, 0.5).add(new THREE.Vector3((i % 2 === 0 ? -1 : 1) * 5.0, 14.5, 0));

    flightCurves.push(
      new THREE.CatmullRomCurve3([
        startPad.clone(),
        startPad.clone().add(new THREE.Vector3(0, 4.5, -0.4)),
        liftTop,
        midSpace,
        nextEntry.clone(),
        endPad.clone().add(new THREE.Vector3(0, 4.2, 1.0)),
        endPad.clone()
      ])
    );
  }

  // =========================================================================
  // 3D AEROSPACE ROCKET + PLASMA EXHAUST + INTERPLANETARY WARP STREAKS + GALAXY
  // =========================================================================
  const rocket = new THREE.Group();
  scene.add(rocket);

  const rBody = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.31, 2.1, 24), matPearlWhite);
  rBody.position.y = 1.15;
  const rNose = new THREE.Mesh(new THREE.ConeGeometry(0.26, 0.85, 24), matPearlWhite);
  rNose.position.y = 2.62;
  const rNoseTip = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.26, 16), matCyanGlow);
  rNoseTip.position.y = 3.0;
  const rInterstage = new THREE.Mesh(new THREE.CylinderGeometry(0.275, 0.285, 0.34, 24), matSlate);
  rInterstage.position.y = 1.65;
  const rCyanBand = new THREE.Mesh(new THREE.CylinderGeometry(0.295, 0.298, 0.09, 24), matCyanGlow);
  rCyanBand.position.y = 1.15;
  const rOrangeBand = new THREE.Mesh(new THREE.CylinderGeometry(0.305, 0.31, 0.14, 24), matOrangeAccent);
  rOrangeBand.position.y = 0.55;
  const rNozzle = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.25, 0.32, 20, 1, true), matSilver);
  rocket.add(rBody, rNose, rNoseTip, rInterstage, rCyanBand, rOrangeBand, rNozzle);

  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
    const fin = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.72, 0.42), matSilver);
    fin.position.set(Math.cos(a) * 0.38, 0.34, Math.sin(a) * 0.38);
    fin.rotation.y = -a;
    fin.rotation.z = 0.18;
    rocket.add(fin);
  }

  const flameGroup = new THREE.Group();
  flameGroup.position.y = -0.12;
  const flameCore = new THREE.Mesh(new THREE.ConeGeometry(0.15, 1.35, 16), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.95 }));
  flameCore.rotation.x = Math.PI;
  flameCore.position.y = -0.65;
  const flameOuter = new THREE.Mesh(new THREE.ConeGeometry(0.32, 2.4, 18), new THREE.MeshBasicMaterial({ color: 0xff7a1a, transparent: true, opacity: 0.78, blending: THREE.AdditiveBlending, depthWrite: false }));
  flameOuter.rotation.x = Math.PI;
  flameOuter.position.y = -1.15;
  const flameIon = new THREE.Mesh(new THREE.ConeGeometry(0.46, 3.2, 18), new THREE.MeshBasicMaterial({ color: 0x38e8ff, transparent: true, opacity: 0.55, blending: THREE.AdditiveBlending, depthWrite: false }));
  flameIon.rotation.x = Math.PI;
  flameIon.position.y = -1.55;
  flameGroup.add(flameCore, flameOuter, flameIon);
  flameGroup.scale.set(0.01, 0.01, 0.01);
  rocket.add(flameGroup);

  // Exhaust Plume Spark Particles
  const plumeCount = 180;
  const plumePos = new Float32Array(plumeCount * 3);
  const plumeVel = Array.from({ length: plumeCount }, () => new THREE.Vector3((Math.random() - 0.5) * 1.4, -2.5 - Math.random() * 4.0, (Math.random() - 0.5) * 1.4));
  const plumeLife = new Float32Array(plumeCount).map(() => Math.random());
  const plumeGeo = new THREE.BufferGeometry();
  plumeGeo.setAttribute('position', new THREE.BufferAttribute(plumePos, 3));
  const plumeMat = new THREE.PointsMaterial({ color: 0xffb347, size: 0.26, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false });
  scene.add(new THREE.Points(plumeGeo, plumeMat));

  // Reusable Camera-Attached Hyperspace Warp Star-Streak Tunnel (works on EVERY interplanetary flight!)
  const warpTunnel = new THREE.Group();
  const streakCount = 460;
  const streakPos = new Float32Array(streakCount * 6);
  const streakCol = new Float32Array(streakCount * 6);
  const colMagenta = new THREE.Color(0x818cf8);
  for (let i = 0; i < streakCount; i++) {
    const a = Math.random() * Math.PI * 2;
    const rad = 2.6 + Math.random() * 14.0;
    const sx = Math.cos(a) * rad;
    const sy = Math.sin(a) * rad;
    const sz = -2 - Math.random() * 55;
    const len = 3.5 + Math.random() * 7.5;
    streakPos.set([sx, sy, sz, sx, sy, sz - len], i * 6);
    const pick = Math.random();
    const col = pick > 0.65 ? colCyan : pick > 0.35 ? colWhite : colMagenta;
    streakCol.set([col.r, col.g, col.b, col.r * 0.2, col.g * 0.3, col.b * 0.5], i * 6);
  }
  const streakGeo = new THREE.BufferGeometry();
  streakGeo.setAttribute('position', new THREE.BufferAttribute(streakPos, 3));
  streakGeo.setAttribute('color', new THREE.BufferAttribute(streakCol, 3));
  const streakMat = new THREE.LineBasicMaterial({ vertexColors: true, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false });
  warpTunnel.add(new THREE.LineSegments(streakGeo, streakMat));
  camera.add(warpTunnel);
  scene.add(camera);

  // Swirling 3D Spiral Galaxy greeting you on the initial launch from Hero -> Planet 1
  const galaxyGroup = new THREE.Group();
  galaxyGroup.position.set(-10, 6.0, -54.0);
  scene.add(galaxyGroup);
  const gCount = 1200;
  const gPos = new Float32Array(gCount * 3);
  const gCol = new Float32Array(gCount * 3);
  const colCore = new THREE.Color(0xfff7ed);
  const colArm1 = new THREE.Color(0x38e8ff);
  const colArm2 = new THREE.Color(0x6366f1);
  for (let i = 0; i < gCount; i++) {
    const radius = Math.pow(Math.random(), 0.72) * 17.0;
    const arm = i % 3;
    const angle = (arm / 3) * Math.PI * 2 + radius * 0.42 + (Math.random() - 0.5) * 0.55;
    gPos.set([Math.cos(angle) * radius, Math.sin(angle) * radius, (Math.random() - 0.5) * (0.4 + radius * 0.08)], i * 3);
    const c = colCore.clone().lerp(arm === 0 ? colArm1 : colArm2, Math.min(1, radius / 15));
    gCol.set([c.r, c.g, c.b], i * 3);
  }
  const galaxyGeo = new THREE.BufferGeometry();
  galaxyGeo.setAttribute('position', new THREE.BufferAttribute(gPos, 3));
  galaxyGeo.setAttribute('color', new THREE.BufferAttribute(gCol, 3));
  const galaxyMat = new THREE.PointsMaterial({ size: 0.24, vertexColors: true, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false });
  const spiralGalaxy = new THREE.Points(galaxyGeo, galaxyMat);
  galaxyGroup.add(spiralGalaxy);

  // =========================================================================
  // INTERACTIVE CONTROLS (Hero Drone Pilot + Portfolio 3D Cutout Drag-to-Rotate)
  // =========================================================================
  const raycaster = new THREE.Raycaster();
  const pointerNdc = new THREE.Vector2(-99, -99);
  let hoveredCutoutGroup = null;
  let isDragging = false;
  let dragMoved = false;
  let lastPointerX = 0;
  let lastPointerY = 0;
  let buildStartTime = -1;

  const pilot = { x: 0, y: 0.45, z: 2.2, targetX: 0, targetY: 0.45, keys: {} };
  const state = {
    scrollProgress: 0,
    pointerX: 0,
    pointerY: 0,
    ibvsLocked: true
  };

  window.addEventListener('pointermove', (e) => {
    const dx = e.clientX - lastPointerX;
    const dy = e.clientY - lastPointerY;
    lastPointerX = e.clientX;
    lastPointerY = e.clientY;
    state.pointerX = (e.clientX / window.innerWidth) * 2 - 1;
    state.pointerY = (e.clientY / window.innerHeight) * 2 - 1;
    pointerNdc.set(state.pointerX, -state.pointerY);

    if (isDragging) {
      if (Math.abs(dx) + Math.abs(dy) > 2) dragMoved = true;
      if (state.scrollProgress < 0.22) {
        pilot.targetX = THREE.MathUtils.clamp(state.pointerX * 3.8, -3.5, 3.8);
        pilot.targetY = THREE.MathUtils.clamp(-state.pointerY * 2.1 + 0.5, -0.75, 2.5);
      } else if (state.scrollProgress >= 0.92) {
        const nearestIdx = Math.round(state.scrollProgress);
        const activeSculp = interactiveSculptures.find((s) => s.stationIdx === nearestIdx);
        if (activeSculp) {
          activeSculp.targetRotY += dx * 0.011;
          activeSculp.targetRotX = THREE.MathUtils.clamp(activeSculp.targetRotX + dy * 0.006, -0.45, 0.45);
        }
      }
    }
  }, { passive: true });

  canvas.addEventListener('pointerdown', (e) => {
    // On touch devices, let vertical thumb swipes scroll naturally without fighting drag-rotate
    if (e.pointerType === 'touch') return;
    isDragging = true;
    dragMoved = false;
    lastPointerX = e.clientX;
    lastPointerY = e.clientY;
    document.body.style.cursor = 'grabbing';
  });

  window.addEventListener('pointerup', () => {
    if (isDragging) {
      isDragging = false;
      document.body.style.cursor = '';
    }
  });

  window.addEventListener('keydown', (e) => { pilot.keys[e.code] = true; });
  window.addEventListener('keyup', (e) => { pilot.keys[e.code] = false; });

  canvas.addEventListener('click', () => {
    if (dragMoved || !onPhotoClick || state.scrollProgress < 0.92) return;
    raycaster.setFromCamera(pointerNdc, camera);
    const hits = raycaster.intersectObjects(clickableCutouts, false);
    if (hits.length > 0 && hits[0].distance < 28) {
      const { src, caption } = hits[0].object.userData;
      if (src) onPhotoClick(src, caption);
    }
  });

  window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  });

  // =========================================================================
  // ANIMATION LOOP (Rocket City Liftoff -> Interplanetary Cruise -> City Entry!)
  // =========================================================================
  const clock = new THREE.Clock();
  const currentCam = getStationCam(stations[0]).clone();
  const currentLook = getStationLook(stations[0]).clone();
  const targetCam = new THREE.Vector3();
  const targetLook = new THREE.Vector3();
  const tmpColor = new THREE.Color();
  const cA = new THREE.Color();
  const cB = new THREE.Color();
  const upAxis = new THREE.Vector3(0, 1, 0);
  const rocketPos = new THREE.Vector3();
  const rocketTan = new THREE.Vector3();
  const rocketQuat = new THREE.Quaternion();
  const identityQuat = new THREE.Quaternion();
  let currentFov = getBaseFov();
  let currentRoll = 0;
  let lastArrivalIdx = 0;

  function animate() {
    requestAnimationFrame(animate);
    const dt = Math.min(clock.getDelta(), 0.05);
    const elapsed = clock.elapsedTime;
    const sp = Math.max(0, Math.min(stations.length - 1, state.scrollProgress));

    const idxA = Math.min(stations.length - 2, Math.floor(sp));
    const idxB = idxA + 1;
    const frac = sp - idxA; // 0..1 within leg idxA -> idxB

    const dwellEnd = idxA === 0 ? 0.14 : 0.38;
    const isLastSettled = sp >= stations.length - 1 - 0.001;
    const baseFov = getBaseFov();

    let targetFov = baseFov;
    let targetRoll = 0;
    let audioFlamePower = 0;
    let audioWarpIntensity = 0;
    let audioDroneSpeed = 0;

    // Visibility optimization: only show Hero + the 2 active Planets on this leg!
    heroGroup.visible = sp < 0.65;
    planetWorlds.forEach((pw, pIdx) => {
      const stationId = pIdx + 1;
      pw.group.visible = Math.abs(sp - stationId) < 1.35;
      if (pw.group.visible) {
        pw.orbitRing.rotation.z = elapsed * 0.08 * (pIdx % 2 === 0 ? 1 : -1);
        pw.entryGate.rotation.z = elapsed * 0.25 * (pIdx % 2 === 0 ? -1 : 1);
      }
    });

    if (isLastSettled) {
      // --- SETTLED ON FINAL PLANET OMEGA (CONTACT CITY) ---
      const last = stations.length - 1;
      targetCam.copy(getStationCam(stations[last]));
      targetLook.copy(getStationLook(stations[last]));
      if (!isPortrait()) {
        targetCam.x += state.pointerX * 0.55;
        targetCam.y -= state.pointerY * 0.32;
      }

      rocket.position.copy(padPositions[last]);
      rocket.quaternion.identity();
      flameGroup.scale.set(0.01, 0.01, 0.01);
      rocketEngineLight.intensity = 0;
      plumeMat.opacity = 0;
      streakMat.opacity = 0;
      galaxyMat.opacity = 0;
      scene.background.setHex(stations[last].tint);
      scene.fog.color.setHex(stations[last].tint);
    } else if (frac <= dwellEnd) {
      // --- EXPLORING CURRENT CITY / HERO STAGE (Rocket Parked Ready on Launchpad!) ---
      targetCam.copy(getStationCam(stations[idxA]));
      targetLook.copy(getStationLook(stations[idxA]));
      if (!isPortrait()) {
        targetCam.x += state.pointerX * 0.55;
        targetCam.y -= state.pointerY * 0.32;
      }

      rocket.position.copy(padPositions[idxA]);
      rocket.quaternion.identity();
      flameGroup.scale.set(0.01, 0.01, 0.01);
      rocketEngineLight.intensity = 0;
      plumeMat.opacity = 0;
      streakMat.opacity = 0;
      galaxyMat.opacity = 0;

      scene.background.setHex(stations[idxA].tint);
      scene.fog.color.setHex(stations[idxA].tint);

      if (idxA !== lastArrivalIdx && idxA >= 1) {
        lastArrivalIdx = idxA;
        if (audio) audio.playGateWhoosh();
      }
    } else {
      // --- INTERPLANETARY ROCKET FLIGHT: LIFTOFF -> SPACE CRUISE -> DESCEND INTO NEXT PLANET'S CITY! ---
      const flyT = (frac - dwellEnd) / (1 - dwellEnd); // 0..1
      const curve = flightCurves[idxA];

      curve.getPoint(flyT, rocketPos);
      curve.getTangent(flyT, rocketTan).normalize();
      rocket.position.copy(rocketPos);

      // Upright on liftoff/touchdown, aligned with velocity vector during space cruise!
      rocketQuat.setFromUnitVectors(upAxis, rocketTan);
      if (flyT < 0.08) {
        rocket.quaternion.slerpQuaternions(identityQuat, rocketQuat, flyT / 0.08);
      } else if (flyT > 0.88) {
        const landT = (flyT - 0.88) / 0.12;
        rocket.quaternion.slerpQuaternions(rocketQuat, identityQuat, landT);
      } else {
        rocket.quaternion.copy(rocketQuat);
      }

      // Blazing Plasma Exhaust Plume + Retro-Landing Burn
      const flamePower = flyT < 0.88 ? Math.sin(Math.min(1, flyT / 0.12) * (Math.PI / 2)) : (1 - flyT) / 0.12;
      const flicker = 0.88 + Math.sin(elapsed * 48) * 0.14;
      flameGroup.scale.set(
        flamePower * (0.9 + Math.sin(elapsed * 32) * 0.1),
        flamePower * (1.0 + Math.sin(flyT * Math.PI) * 0.85) * flicker,
        flamePower * (0.9 + Math.cos(elapsed * 36) * 0.1)
      );
      rocketEngineLight.position.copy(rocketPos).addScaledVector(rocketTan, -1.2);
      rocketEngineLight.intensity = flamePower * 8.5;
      audioFlamePower = flamePower;

      // Exhaust Spark Trail Particles
      plumeMat.opacity = flamePower * 0.85;
      const pAttr = plumeGeo.attributes.position;
      for (let i = 0; i < plumeCount; i++) {
        plumeLife[i] += dt * 3.0;
        if (plumeLife[i] > 1) {
          plumeLife[i] -= 1;
          pAttr.setXYZ(i, rocketPos.x - rocketTan.x * 0.35 + (Math.random() - 0.5) * 0.35, rocketPos.y - rocketTan.y * 0.35 + (Math.random() - 0.5) * 0.35, rocketPos.z - rocketTan.z * 0.35 + (Math.random() - 0.5) * 0.35);
        } else {
          pAttr.setXYZ(i, pAttr.getX(i) + (plumeVel[i].x - rocketTan.x * 6) * dt, pAttr.getY(i) + (plumeVel[i].y * 0.4 - rocketTan.y * 6) * dt, pAttr.getZ(i) + (plumeVel[i].z - rocketTan.z * 6) * dt);
        }
      }
      pAttr.needsUpdate = true;

      // Hyperspace Warp Star-Streaks & FOV Surge during Interplanetary Cruise!
      const warpBell = Math.sin(Math.min(1, Math.max(0, (flyT - 0.14) / 0.72)) * Math.PI);
      streakMat.opacity = warpBell * (idxA === 0 ? 0.85 : 0.62);
      targetFov = baseFov + warpBell * (idxA === 0 ? 28 : 20);
      audioWarpIntensity = warpBell;

      // Show Spiral Galaxy on the opening launch from Hero -> Planet 1!
      if (idxA === 0) {
        galaxyMat.opacity = warpBell * 0.9;
        spiralGalaxy.rotation.z = elapsed * 0.45 + flyT * 2.5;
        galaxyGroup.scale.setScalar(0.55 + flyT * 0.85);
      } else {
        galaxyMat.opacity = 0;
      }

      // 3-Stage Interplanetary Camera Choreography:
      // Stage 1 (0.00..0.24): Pan from Planet A City to lock behind lifting Rocket (+ ignition rumble!)
      // Stage 2 (0.24..0.72): Chase Rocket across Space as Planet B grows huge ahead (+ gimbal banking!)
      // Stage 3 (0.72..1.00): Atmospheric Entry & Descent right into Planet B's Futuristic City Skyline!
      const chaseCam = rocketPos.clone()
        .addScaledVector(rocketTan, -8.5)
        .add(new THREE.Vector3(0.5, 2.2, 1.8));
      const chaseLook = rocketPos.clone().addScaledVector(rocketTan, 11.0);

      if (flyT < 0.22) {
        const rumble = (1 - flyT / 0.22) * 0.14;
        chaseCam.x += (Math.random() - 0.5) * rumble;
        chaseCam.y += (Math.random() - 0.5) * rumble;
      }

      const cityEntryCam = planetWorlds[idxB - 1].entryWorld.clone().add(new THREE.Vector3(0, 1.5, isPortrait() ? 9.0 : 6.0));
      const cityEntryLook = getStationLook(stations[idxB]).clone();

      if (flyT < 0.24) {
        const t = flyT / 0.24;
        const ease = t * t * (3 - 2 * t);
        targetCam.lerpVectors(getStationCam(stations[idxA]), chaseCam, ease);
        targetLook.lerpVectors(getStationLook(stations[idxA]), chaseLook, ease);
      } else if (flyT < 0.68) {
        targetCam.copy(chaseCam);
        targetLook.copy(chaseLook);
        const dirX = Math.sign(stations[idxB].pos.x - stations[idxA].pos.x);
        targetRoll = -dirX * warpBell * 0.1;
      } else if (flyT < 0.86) {
        const t = (flyT - 0.68) / 0.18;
        const ease = t * t * (3 - 2 * t);
        targetCam.lerpVectors(chaseCam, cityEntryCam, ease);
        targetLook.lerpVectors(chaseLook, cityEntryLook, ease);
      } else {
        const t = (flyT - 0.86) / 0.14;
        const ease = t * t * (3 - 2 * t);
        targetCam.lerpVectors(cityEntryCam, getStationCam(stations[idxB]), ease);
        targetLook.lerpVectors(cityEntryLook, getStationLook(stations[idxB]), ease);
      }

      cA.setHex(stations[idxA].tint);
      cB.setHex(stations[idxB].tint);
      tmpColor.lerpColors(cA, cB, flyT);
      scene.background.copy(tmpColor);
      scene.fog.color.copy(tmpColor);
    }

    // Smooth Camera, FOV & Roll Damping
    const damp = 1 - Math.exp(-6.2 * dt);
    currentCam.lerp(targetCam, damp);
    currentLook.lerp(targetLook, damp);
    camera.position.copy(currentCam);
    camera.lookAt(currentLook);

    currentRoll += (targetRoll - currentRoll) * damp;
    if (Math.abs(currentRoll) > 0.0005) camera.rotation.z += currentRoll;

    if (Math.abs(currentFov - targetFov) > 0.05) {
      currentFov += (targetFov - currentFov) * damp;
      camera.fov = currentFov;
      camera.updateProjectionMatrix();
    }

    stationLight.position.set(currentLook.x, currentLook.y + 3.5, currentLook.z + 4.5);

    // --- Hero Stage Animations ---
    if (heroGroup.visible) {
      const buildAge = buildStartTime >= 0 ? elapsed - buildStartTime : 0;
      for (let i = 0; i < voxelTargets.length; i++) {
        const raw = (buildAge - voxelRevealTime[i]) / 0.75;
        const t = Math.max(0, Math.min(1, raw));
        const ease = 1 - Math.pow(1 - t, 3);
        dummy.position.lerpVectors(voxelStarts[i], voxelTargets[i], ease);
        dummy.scale.setScalar(ease);
        dummy.rotation.set(0, (1 - ease) * 1.5, 0);
        dummy.updateMatrix();
        nameMesh.setMatrixAt(i, dummy.matrix);
      }
      nameMesh.instanceMatrix.needsUpdate = true;

      const constructing = buildAge < 3.4;
      builderDrones.forEach((b, i) => {
        const sweepX = b.laneX + Math.sin(elapsed * 1.4 + b.phase) * 1.1;
        const sweepY = 2.55 + Math.cos(elapsed * 1.9 + b.phase) * 0.75;
        const sweepZ = -2.5 + Math.sin(elapsed * 1.1 + b.phase) * 0.5;
        b.mesh.position.set(sweepX, sweepY, sweepZ);
        b.mesh.rotation.y = Math.sin(elapsed + b.phase) * 0.35;
        b.mesh.rotation.z = -Math.cos(elapsed * 1.4 + b.phase) * 0.18;
        const beam = builderBeams[i];
        beam.visible = constructing || Math.sin(elapsed * 3 + i) > 0.45;
        beam.position.set(sweepX, sweepY, sweepZ - 0.9);
      });

      const speed = 4.6 * dt;
      if (pilot.keys.KeyA || pilot.keys.ArrowLeft) pilot.targetX -= speed;
      if (pilot.keys.KeyD || pilot.keys.ArrowRight) pilot.targetX += speed;
      if (pilot.keys.KeyW || pilot.keys.ArrowUp) pilot.targetY += speed;
      if (pilot.keys.KeyS || pilot.keys.ArrowDown) pilot.targetY -= speed;
      pilot.targetX = THREE.MathUtils.clamp(pilot.targetX, -3.5, 3.8);
      pilot.targetY = THREE.MathUtils.clamp(pilot.targetY, -0.75, 2.5);

      const prevX = pilot.x;
      const prevY = pilot.y;
      pilot.x += (pilot.targetX - pilot.x) * (1 - Math.exp(-6.5 * dt));
      pilot.y += (pilot.targetY - pilot.y) * (1 - Math.exp(-6.5 * dt));
      const vx = (pilot.x - prevX) / Math.max(dt, 0.001);
      const vy = (pilot.y - prevY) / Math.max(dt, 0.001);
      audioDroneSpeed = Math.min(1, Math.hypot(vx, vy) / 4.2);

      heroDrone.position.set(pilot.x, pilot.y + Math.sin(elapsed * 2.2) * 0.12, pilot.z);
      heroDrone.rotation.z = THREE.MathUtils.clamp(-vx * 0.12 - state.pointerX * 0.12, -0.45, 0.45);
      heroDrone.rotation.x = THREE.MathUtils.clamp(vy * 0.08 + state.pointerY * 0.1, -0.35, 0.35);
      heroDrone.rotation.y = state.pointerX * 0.38;
      heroRing.position.x = pilot.x;
      heroRing.rotation.z = elapsed * 0.5;

      joint1.rotation.y = Math.atan2(pilot.x - armBase.position.x, pilot.z - armBase.position.z);
      joint1.rotation.z = 0.25 + Math.sin(elapsed * 1.1) * 0.18;
      elbow.rotation.z = -0.65 + Math.cos(elapsed * 1.3) * 0.28;
    }

    for (let i = 0; i < allRotors.length; i++) {
      allRotors[i].rotation.y += dt * 28;
    }

    // --- Planet City Plaza Animations ---
    interactiveSculptures.forEach((s) => {
      if (s.autoSpin && !isDragging) s.targetRotY += dt * 0.24;
      s.rotY += (s.targetRotY - s.rotY) * (1 - Math.exp(-6.5 * dt));
      s.rotX += (s.targetRotX - s.rotX) * (1 - Math.exp(-6.5 * dt));
      const floatY = Math.sin(elapsed * 1.5 + s.stationIdx) * 0.12;
      const idleYaw = s.autoSpin ? 0 : Math.sin(elapsed * 0.65 + s.stationIdx) * 0.11 + state.pointerX * 0.15;
      const idlePitch = -state.pointerY * 0.07;
      s.group.position.y = 0.35 + floatY;
      s.group.rotation.y = s.rotY + idleYaw;
      s.group.rotation.x = s.rotX + idlePitch;
    });

    [gloveCutout, vtolCutout, rovCutout].forEach((c, idx) => {
      if (c.userData.baseRing) c.userData.baseRing.rotation.z = elapsed * (0.45 + idx * 0.1);
    });

    if (p1.group.visible) {
      safmcDroneA.position.set(-1.3 + Math.cos(elapsed * 1.4) * 0.65, -0.5 + Math.sin(elapsed * 2.8) * 0.2, 1.3 + Math.sin(elapsed * 1.4) * 0.45);
      safmcDroneB.position.set(0.85 + Math.cos(elapsed * 1.4 + Math.PI) * 0.65, -0.35 + Math.sin(elapsed * 2.8 + 1) * 0.2, 1.3 + Math.sin(elapsed * 1.4 + Math.PI) * 0.45);
      safmcDroneA.rotation.y = elapsed * 0.7;
      safmcDroneB.rotation.y = -elapsed * 0.7;
    }
    if (p2.group.visible) {
      vtolPlane.position.y = -1.0 + Math.sin(elapsed * 1.8) * 0.14;
      vtolPlane.rotation.y = -0.35 + Math.sin(elapsed * 0.7) * 0.24;
      vtolPlane.rotation.z = Math.sin(elapsed * 1.1) * 0.08;
    }
    if (p3.group.visible) {
      ibvsTarget.position.x = -0.8 + Math.sin(elapsed * 1.2) * 0.8;
      ibvsTarget.position.y = -0.5 + Math.cos(elapsed * 1.5) * 0.38;
      targetRing.rotation.z = elapsed * 0.9;
      if (state.ibvsLocked) {
        rovModel.position.x += (ibvsTarget.position.x * 0.45 - rovModel.position.x) * damp;
        rovModel.position.y += (ibvsTarget.position.y * 0.45 - rovModel.position.y) * damp;
        rovModel.lookAt(p3.group.position.x + ibvsTarget.position.x, p3.group.position.y + ibvsTarget.position.y, p3.group.position.z + ibvsTarget.position.z);
        scanConeMat.color.setHex(0x38e8ff);
        scanConeMat.opacity = 0.22;
      } else {
        rovModel.position.y = -0.85 + Math.sin(elapsed * 1.4) * 0.22;
        rovModel.rotation.set(Math.sin(elapsed) * 0.08, Math.sin(elapsed * 0.5) * 0.25, 0);
        scanConeMat.color.setHex(0xf97316);
        scanConeMat.opacity = 0.1;
      }
    }
    if (p4.group.visible) {
      expRingA.rotation.x = elapsed * 0.3;
      expRingA.rotation.y = elapsed * 0.45;
      expRingB.rotation.y = -elapsed * 0.55;
      expCore.rotation.y = elapsed * 0.4;
    }
    if (p6.group.visible) {
      skillIco.rotation.y = elapsed * 0.24;
      skillIco.rotation.x = elapsed * 0.14;
      skillNodes.rotation.y = -elapsed * 0.36;
    }
    if (p7.group.visible) {
      halo1.rotation.z = elapsed * 0.25;
      halo2.rotation.z = -elapsed * 0.18;
    }

    // Hover highlight on 3D cutouts inside planet cities
    if (sp >= 0.92 && !isDragging) {
      raycaster.setFromCamera(pointerNdc, camera);
      const hits = raycaster.intersectObjects(clickableCutouts, false);
      const nextHover = hits.length > 0 && hits[0].distance < 28 ? hits[0].object.userData.parentGroup : null;
      if (nextHover !== hoveredCutoutGroup) {
        hoveredCutoutGroup = nextHover;
        document.body.style.cursor = hoveredCutoutGroup ? 'grab' : '';
        if (hoveredCutoutGroup && audio) audio.playHover();
      }
      clickableCutouts.forEach((mesh) => {
        const grp = mesh.userData.parentGroup;
        const goal = grp === hoveredCutoutGroup ? 1.06 : 1.0;
        grp.scale.x += (goal - grp.scale.x) * 0.12;
        grp.scale.y += (goal - grp.scale.y) * 0.12;
        grp.scale.z += (goal - grp.scale.z) * 0.12;
      });
    }

    if (audio) {
      audio.updateDroneSpeed(audioDroneSpeed, sp < 0.16);
      audio.updateRocketWarp(audioFlamePower, audioWarpIntensity);
    }

    starField.rotation.z = elapsed * 0.005;
    renderer.render(scene, camera);
  }

  animate();

  return {
    stations,
    startNameBuild() {
      buildStartTime = clock.elapsedTime;
    },
    setScrollProgress(val) {
      state.scrollProgress = val;
    },
    setIbvsLocked(locked) {
      state.ibvsLocked = locked;
    }
  };
}
