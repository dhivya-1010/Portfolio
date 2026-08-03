// animation.js — Tech / Coding / Robotics-themed 3D animated background
// Features: holographic robot head core, Matrix code-rain, floating code words,
// scanning monitors, circuit nodes, pulse shockwaves, data stream & parallax.
// Fully static + CDN based — works on GitHub Pages out of the box.

(() => {
  const canvas = document.getElementById("bgCanvas");
  if (!canvas || typeof THREE === "undefined") return;

  const isMobile = window.matchMedia("(max-width: 768px)").matches;
  const isReducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)",
  ).matches;

  // ---- Renderer ----
  const renderer = new THREE.WebGLRenderer({
    canvas,
    alpha: true,
    antialias: !isMobile,
    powerPreference: "high-performance",
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, isMobile ? 1.5 : 2));
  renderer.setSize(window.innerWidth, window.innerHeight);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(
    60,
    window.innerWidth / window.innerHeight,
    0.1,
    100,
  );
  camera.position.set(0, 0, 7);

  // ---- Theme colors ----
  const cyan = new THREE.Color("#12e2ff");
  const darkCyan = new THREE.Color("#0a8a9e");
  const white = new THREE.Color("#eef4ff");

  // ---- Helpers ----
  function box(w, h, d, color, opacity) {
    return new THREE.Mesh(
      new THREE.BoxGeometry(w, h, d),
      new THREE.MeshBasicMaterial({
        color,
        transparent: true,
        opacity,
        depthWrite: false,
      }),
    );
  }

  // =======================
  // 1. MATRIX-RAIN COLUMNS
  // =======================
  const rainCols = isMobile ? 18 : 36;
  const rainRows = isMobile ? 14 : 24;
  const rain = {
    cols: [],
    total: 0,
  };
  const rainGeoArr = [];
  const rainMatArr = [];
  const rainPointsArr = [];
  for (let c = 0; c < rainCols; c++) {
    const n = rainRows;
    const pos = new Float32Array(n * 3);
    const speed = new Float32Array(n);
    const headY = Math.random() * 12 - 6;
    for (let r = 0; r < n; r++) {
      const y = headY - r * 0.42;
      pos[r * 3] = (c / rainCols - 0.5) * 18;
      pos[r * 3 + 1] = y;
      pos[r * 3 + 2] = -6 - Math.random() * 3;
      speed[r] = 0.8 + Math.random() * 1.6;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    const mat = new THREE.PointsMaterial({
      color: c % 2 === 0 ? cyan : darkCyan,
      size: 0.09,
      transparent: true,
      opacity: 0.5,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const pts = new THREE.Points(geo, mat);
    scene.add(pts);
    rainGeoArr.push(geo);
    rainMatArr.push(mat);
    rainPointsArr.push(pts);
    rain.total += n;
    rain.cols.push({ speedArr: speed, headY, offset: Math.random() * 100 });
  }

  // ============================
  // 2. FALLING CODE WORD SPRITES
  // ============================
  const words = [
    "CODE",
    "ROBOT",
    "ROS2",
    "AI_ML",
    "DSA",
    "MERN",
    "FUNCTION",
    "RETURN",
    ">_",
    "{}",
    "</>",
    "0x1F",
  ];

  function makeTextSprite(text) {
    const c = document.createElement("canvas");
    c.width = 256;
    c.height = 96;
    const g = c.getContext("2d");
    g.font = "700 52px 'JetBrains Mono', monospace";
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.shadowColor = "#12e2ff";
    g.shadowBlur = 22;
    g.fillStyle = "rgba(18,226,255,.9)";
    g.fillText(text, 128, 48);
    const tex = new THREE.CanvasTexture(c);
    tex.anisotropy = 4;
    const sprite = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: tex,
        transparent: true,
        opacity: 0.0,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    );
    sprite.scale.set(1.6, 0.6, 1);
    return sprite;
  }

  const codeWords = [];
  const wordDefs = isMobile ? 6 : 10;
  for (let i = 0; i < wordDefs; i++) {
    const s = makeTextSprite(words[i % words.length]);
    s.position.set(
      (Math.random() - 0.5) * 16,
      (Math.random() - 0.5) * 10,
      -2 - Math.random() * 8,
    );
    scene.add(s);
    codeWords.push({
      sprite: s,
      speed: 0.25 + Math.random() * 0.45,
      phase: Math.random() * Math.PI * 2,
      baseY: s.position.y,
      fadePhase: Math.random() * Math.PI * 2,
      mat: s.material,
    });
  }

  // ======================
  // 3. FLOATING TECH OBJECTS
  // ======================
  const techObjects = [];

  // 3a. Monitor with animated scanline
  function makeMonitor() {
    const group = new THREE.Group();
    const screenGeo = new THREE.BoxGeometry(1.2, 0.9, 0.06);
    const screenMat = new THREE.MeshBasicMaterial({
      color: cyan,
      transparent: true,
      opacity: 0.08,
      depthWrite: false,
    });
    const screen = new THREE.Mesh(screenGeo, screenMat);
    group.add(screen);

    const border = new THREE.Mesh(
      screenGeo.clone(),
      new THREE.MeshBasicMaterial({
        color: cyan,
        transparent: true,
        opacity: 0.35,
        wireframe: true,
        depthWrite: false,
      }),
    );
    group.add(border);

    // Stand + base
    const standMat = new THREE.MeshBasicMaterial({
      color: cyan,
      transparent: true,
      opacity: 0.22,
      depthWrite: false,
    });
    const stand = new THREE.Mesh(
      new THREE.CylinderGeometry(0.07, 0.1, 0.3, 6),
      standMat,
    );
    stand.position.y = -0.62;
    group.add(stand);
    const base = box(0.3, 0.04, 0.16, cyan, 0.22);
    base.position.y = -0.78;
    group.add(base);

    // Scanline (moves up & down in the animate loop)
    const scanline = box(0.9, 0.03, 0.02, cyan, 0.5);
    scanline.position.z = 0.05;
    group.add(scanline);

    // Tiny "code lines" on screen
    const lineMat = new THREE.MeshBasicMaterial({
      color: cyan,
      transparent: true,
      opacity: 0.1,
      depthWrite: false,
    });
    for (let i = -3; i <= 3; i++) {
      const l = new THREE.Mesh(
        new THREE.BoxGeometry(0.7 - Math.abs(i) * 0.08, 0.015, 0.01),
        lineMat,
      );
      l.position.set(0, i * 0.09, 0.035);
      group.add(l);
    }

    // Screen content group wrapped for animation
    group.userData = { scanline, scanAmp: 0.34 };
    return group;
  }

  // 3b. Keyboard
  function makeKeyboard() {
    const group = new THREE.Group();
    const mat = new THREE.MeshBasicMaterial({
      color: cyan,
      transparent: true,
      opacity: 0.2,
      wireframe: true,
      depthWrite: false,
    });
    const base = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.04, 0.4), mat);
    group.add(base);
    const keyMat = new THREE.MeshBasicMaterial({
      color: cyan,
      transparent: true,
      opacity: 0.14,
      depthWrite: false,
    });
    const keys = [4, 10, 4];
    for (let r = 0; r < keys.length; r++) {
      for (let k = 0; k < keys[r]; k++) {
        const kw = r === 1 ? 0.06 : 0.07;
        const key = new THREE.Mesh(
          new THREE.BoxGeometry(kw, 0.03, 0.05),
          keyMat,
        );
        key.position.set(
          -0.4 + (k + 0.5) * (0.8 / keys[r]),
          0.03,
          -0.13 + r * 0.1,
        );
        group.add(key);
      }
    }
    group.userData = { pulseKeys: keyMat };
    return group;
  }

  // 3c. Circuit node with pulsing core + traces
  function makeCircuitNode() {
    const group = new THREE.Group();
    const coreDot = new THREE.Mesh(
      new THREE.SphereGeometry(0.05, 6, 6),
      new THREE.MeshBasicMaterial({
        color: cyan,
        transparent: true,
        opacity: 0.4,
        depthWrite: false,
      }),
    );
    group.add(coreDot);
    const lineMat = new THREE.MeshBasicMaterial({
      color: cyan,
      transparent: true,
      opacity: 0.14,
      depthWrite: false,
    });
    const traces = [];
    for (let i = 0; i < 4; i++) {
      const angle = (i / 4) * Math.PI * 2 + Math.PI / 8;
      const len = 0.18 + Math.random() * 0.22;
      const line = new THREE.Mesh(
        new THREE.BoxGeometry(len, 0.01, 0.01),
        lineMat,
      );
      line.position.set(
        (Math.cos(angle) * len) / 2,
        (Math.sin(angle) * len) / 2,
        0,
      );
      line.rotation.z = angle;
      group.add(line);
      traces.push(line);
    }
    group.userData = { coreDot, traces, phase: Math.random() * Math.PI * 2 };
    return group;
  }

  // 3d. Small floating robot (mini bot with animated antenna light)
  function makeMiniRobot() {
    const group = new THREE.Group();
    const wire = new THREE.MeshBasicMaterial({
      color: cyan,
      transparent: true,
      opacity: 0.25,
      wireframe: true,
      depthWrite: false,
    });
    const body = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.5, 0.4), wire);
    group.add(body);
    const eyeMat = new THREE.MeshBasicMaterial({
      color: cyan,
      transparent: true,
      opacity: 0.7,
      depthWrite: false,
    });
    for (const s of [-1, 1]) {
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.06, 6, 6), eyeMat);
      eye.position.set(s * 0.13, 0.1, 0.21);
      group.add(eye);
    }
    // Antenna with blinking tip
    const ant = new THREE.Mesh(
      new THREE.CylinderGeometry(0.015, 0.015, 0.16, 4),
      wire,
    );
    ant.position.y = 0.32;
    group.add(ant);
    const tip = new THREE.Mesh(new THREE.SphereGeometry(0.03, 4, 4), eyeMat);
    tip.position.y = 0.41;
    group.add(tip);
    group.userData = { tipMat: eyeMat };
    return group;
  }

  // 3e. Code bracket pairs
  function makeBracket(type) {
    const group = new THREE.Group();
    const mat = new THREE.MeshBasicMaterial({
      color: cyan,
      transparent: true,
      opacity: 0.14,
      depthWrite: false,
    });
    if (type === "curly") {
      const g = new THREE.BoxGeometry(0.04, 0.2, 0.04);
      const l = new THREE.Mesh(g, mat);
      l.position.x = -0.12;
      group.add(l);
      const r = new THREE.Mesh(g, mat);
      r.position.x = 0.12;
      group.add(r);
    } else {
      const g = new THREE.BoxGeometry(0.04, 0.18, 0.04);
      const l = new THREE.Mesh(g, mat);
      l.position.x = -0.1;
      group.add(l);
      const r3 = new THREE.Mesh(g, mat);
      r3.position.x = 0.1;
      group.add(r3);
      const m = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.04, 0.04), mat);
      m.position.x = 0;
      group.add(m);
    }
    return group;
  }

  const objectDefs = [
    { fn: makeMonitor, yOff: 1.2, count: isMobile ? 1 : 2 },
    { fn: makeKeyboard, yOff: -1.8, count: 1 },
    { fn: makeMiniRobot, yOff: 1.8, count: isMobile ? 2 : 4 },
    { fn: makeCircuitNode, yOff: 0.5, count: isMobile ? 3 : 6 },
    { fn: makeBracket.bind(null, "curly"), yOff: 0, count: isMobile ? 2 : 4 },
    { fn: makeBracket.bind(null, "square"), yOff: 0, count: isMobile ? 2 : 4 },
  ];

  for (const obj of objectDefs) {
    for (let i = 0; i < obj.count; i++) {
      const g = obj.fn();
      g.position.set(
        (Math.random() - 0.5) * 18,
        obj.yOff + (Math.random() - 0.5) * 9,
        -3 - Math.random() * 12,
      );
      g.rotation.set(
        Math.random() * 0.3,
        Math.random() * Math.PI * 2,
        Math.random() * 0.3,
      );
      const scale = 0.5 + Math.random() * 0.8;
      g.scale.set(scale, scale, scale);
      scene.add(g);
      techObjects.push({
        group: g,
        speed: 0.3 + Math.random() * 0.5,
        phase: Math.random() * Math.PI * 2,
        rotSpeed: (Math.random() - 0.5) * 0.008,
      });
    }
  }

  // ===========================
  // 4. HOLOGRAPHIC ROBOT HEAD (hero core — replaces torus knot)
  // ===========================
  const robotCore = new THREE.Group();
  robotCore.position.set(isMobile ? 0 : 3.7, isMobile ? 0 : 1.1, -3.5);
  scene.add(robotCore);

  const robotFadeMats = [];

  // Outer wireframe head
  const headWireMat = new THREE.MeshBasicMaterial({
    color: cyan,
    transparent: true,
    opacity: 0.35,
    wireframe: true,
    depthWrite: false,
  });
  const headWire = new THREE.Mesh(
    new THREE.BoxGeometry(1.5, 1.25, 1.1),
    headWireMat,
  );
  robotCore.add(headWire);
  robotFadeMats.push(headWireMat);

  // Inner translucent head glow
  const headGlowMat = new THREE.MeshBasicMaterial({
    color: cyan,
    transparent: true,
    opacity: 0.06,
    depthWrite: false,
  });
  const headGlow = new THREE.Mesh(
    new THREE.BoxGeometry(1.42, 1.18, 1.0),
    headGlowMat,
  );
  robotCore.add(headGlow);

  // Neck
  const neckMat = new THREE.MeshBasicMaterial({
    color: darkCyan,
    transparent: true,
    opacity: 0.4,
    wireframe: true,
    depthWrite: false,
  });
  const neck = new THREE.Mesh(
    new THREE.CylinderGeometry(0.28, 0.34, 0.35, 6),
    neckMat,
  );
  neck.position.y = -0.75;
  robotCore.add(neck);

  // Eyes (glowing) — animated in loop
  const eyeMat = new THREE.MeshBasicMaterial({
    color: "#ffffff",
    transparent: true,
    opacity: 0.95,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const eyeGeo = new THREE.BoxGeometry(0.26, 0.1, 0.06);
  const leftEye = new THREE.Mesh(eyeGeo, eyeMat);
  leftEye.position.set(-0.32, 0.2, 0.56);
  robotCore.add(leftEye);
  const rightEye = new THREE.Mesh(eyeGeo, eyeMat);
  rightEye.position.set(0.32, 0.2, 0.56);
  robotCore.add(rightEye);
  robotFadeMats.push(eyeMat);

  // Mouth bar
  const mouthMat = new THREE.MeshBasicMaterial({
    color: darkCyan,
    transparent: true,
    opacity: 0.85,
    depthWrite: false,
  });
  const mouth = box(0.6, 0.07, 0.05, darkCyan, 0.85);
  mouth.position.set(0, -0.25, 0.56);
  robotCore.add(mouth);
  robotFadeMats.push(mouthMat);

  // Ear panels
  const earMat = new THREE.MeshBasicMaterial({
    color: cyan,
    transparent: true,
    opacity: 0.2,
    wireframe: true,
    depthWrite: false,
  });
  const earGeo = new THREE.BoxGeometry(0.12, 0.4, 0.4);
  for (const s of [-1, 1]) {
    const ear = new THREE.Mesh(earGeo, earMat);
    ear.position.set(s * 0.81, 0, 0);
    robotCore.add(ear);
  }

  // Antenna + blinking tip
  const antMat = new THREE.MeshBasicMaterial({
    color: cyan,
    transparent: true,
    opacity: 0.4,
    depthWrite: false,
  });
  const antenna = new THREE.Mesh(
    new THREE.CylinderGeometry(0.02, 0.02, 0.32, 4),
    antMat,
  );
  antenna.position.y = 0.78;
  robotCore.add(antenna);
  const antennaTipMat = new THREE.MeshBasicMaterial({
    color: cyan,
    transparent: true,
    opacity: 0.9,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const antennaTip = new THREE.Mesh(
    new THREE.SphereGeometry(0.055, 8, 8),
    antennaTipMat,
  );
  antennaTip.position.y = 0.95;
  robotCore.add(antennaTip);
  robotFadeMats.push(antennaTipMat);

  // Orbiting rings (flat, clean circles)
  const ringMat = new THREE.MeshBasicMaterial({
    color: cyan,
    transparent: true,
    opacity: 0.18,
    wireframe: true,
    depthWrite: false,
  });
  const ringA = new THREE.Mesh(
    new THREE.TorusGeometry(1.55, 0.025, 12, 72),
    ringMat,
  );
  ringA.rotation.x = Math.PI / 2.4;
  ringA.rotation.y = 0.3;
  robotCore.add(ringA);
  const ringB = new THREE.Mesh(
    new THREE.TorusGeometry(1.7, 0.02, 10, 72),
    ringMat,
  );
  ringB.rotation.x = Math.PI / 1.6;
  ringB.rotation.y = -0.4;
  robotCore.add(ringB);
  robotFadeMats.push(ringMat);

  // Orbiting code dots
  const dotMat = new THREE.PointsMaterial({
    color: cyan,
    size: 0.08,
    transparent: true,
    opacity: 0.7,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const oCount = 18;
  const oPos = new Float32Array(oCount * 3);
  for (let i = 0; i < oCount; i++) {
    const a = (i / oCount) * Math.PI * 2;
    oPos[i * 3] = Math.cos(a) * 1.35;
    oPos[i * 3 + 1] = Math.sin(a) * 1.35;
    oPos[i * 3 + 2] = 0;
  }
  const oGeo = new THREE.BufferGeometry();
  oGeo.setAttribute("position", new THREE.BufferAttribute(oPos, 3));
  const orbitDots = new THREE.Points(oGeo, dotMat);
  robotCore.add(orbitDots);
  robotFadeMats.push(dotMat);

  // ============================
  // 5. PULSE SHOCKWAVE RINGS
  // ============================
  const shockwaves = [];
  function spawnShockwave() {
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(0.5, 0.015, 8, 48),
      new THREE.MeshBasicMaterial({
        color: cyan,
        transparent: true,
        opacity: 0.4,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    );
    ring.position.copy(robotCore.position);
    ring.rotation.x = Math.PI / 2;
    scene.add(ring);
    shockwaves.push({ mesh: ring, life: 0 });
  }
  let shockTimer = 0;

  // ============================
  // 5b. GALAXY SPIRAL (spherical waves style)
  // ============================
  const galaxyGroup = new THREE.Group();
  galaxyGroup.position.set(isMobile ? 0 : -4, 0, -6);
  scene.add(galaxyGroup);

  const galaxyCount = isMobile ? 2500 : 6000;
  const galaxyPos = new Float32Array(galaxyCount * 3);
  const galaxyColors = new Float32Array(galaxyCount * 3);
  const galaxySizes = new Float32Array(galaxyCount);

  const arms = 4;
  const radius = 4.5;
  const spiralTightness = 6;
  const branch = 0.55;

  for (let i = 0; i < galaxyCount; i++) {
    // Spiral arm radius (denser near center)
    const r = Math.pow(Math.random(), 0.45) * radius;
    const armIndex = i % arms;
    const armAngle = (armIndex / arms) * Math.PI * 2;
    const spinAngle = r * spiralTightness;

    // Random offset within the arm (branching)
    const angleOffset = (Math.random() - 0.5) * branch * (1 - r / radius);
    const yOffset = (Math.random() - 0.5) * 0.35 * (1 - r / radius);

    const x = Math.cos(armAngle + spinAngle + angleOffset) * r;
    const z = Math.sin(armAngle + spinAngle + angleOffset) * r;
    const y = yOffset;

    galaxyPos[i * 3] = x;
    galaxyPos[i * 3 + 1] = y;
    galaxyPos[i * 3 + 2] = z;

    // Color: cyan -> white based on radius (core brighter)
    const t = r / radius;
    const near = 1 - t;
    const c = new THREE.Color();
    c.lerpColors(white, cyan, t); // white core, cyan edge
    galaxyColors[i * 3] = c.r;
    galaxyColors[i * 3 + 1] = c.g;
    galaxyColors[i * 3 + 2] = c.b;

    galaxySizes[i] = 0.06 + (1 - t) * 0.1;
  }
  const galaxyGeometry = new THREE.BufferGeometry();
  galaxyGeometry.setAttribute(
    "position",
    new THREE.BufferAttribute(galaxyPos, 3),
  );
  galaxyGeometry.setAttribute(
    "color",
    new THREE.BufferAttribute(galaxyColors, 3),
  );
  galaxyGeometry.setAttribute(
    "size",
    new THREE.BufferAttribute(galaxySizes, 1),
  );

  const galaxyMat = new THREE.PointsMaterial({
    size: 0.1,
    vertexColors: true,
    transparent: true,
    opacity: 0.8,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    sizeAttenuation: true,
  });
  const galaxyPts = new THREE.Points(galaxyGeometry, galaxyMat);
  galaxyGroup.add(galaxyPts);

  // ==================
  // 6. LIGHTS
  // ==================
  scene.add(new THREE.AmbientLight(0xffffff, 0.4));
  const light1 = new THREE.DirectionalLight(0xffffff, 1.0);
  light1.position.set(4, 5, 6);
  scene.add(light1);
  const light2 = new THREE.PointLight(cyan, 1.6, 25);
  light2.position.set(-3, -2, 3);
  scene.add(light2);
  const light3 = new THREE.PointLight(cyan, 1.4, 25);
  light3.position.set(0, 3, 1);
  scene.add(light3);

  // ====================
  // 7. INTERACTION
  // ====================
  const mouse = { x: 0, y: 0 };
  const smooth = { x: 0, y: 0 };
  window.addEventListener(
    "pointermove",
    (e) => {
      mouse.x = (e.clientX / window.innerWidth) * 2 - 1;
      mouse.y = (e.clientY / window.innerHeight) * 2 - 1;
    },
    { passive: true },
  );

  let scrollVal = 0;
  let scrollTarget = 0;
  const heroMax = window.innerHeight * 0.9;
  window.addEventListener(
    "scroll",
    () => {
      scrollTarget = window.scrollY;
    },
    { passive: true },
  );

  window.addEventListener("resize", () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  });

  // ========================
  // 7b. SCROLL-TRIGGERED BURSTS
  // ========================
  const bursts = [];

  function spawnBurst(x, y, z, count, spd) {
    const n = count || 40;
    const pos = new Float32Array(n * 3);
    const dir = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) {
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      const push = 0.5 + Math.random() * 0.5;
      dir[i * 3] = Math.sin(phi) * Math.cos(theta) * push;
      dir[i * 3 + 1] = Math.sin(phi) * Math.sin(theta) * push;
      dir[i * 3 + 2] = Math.cos(phi) * push;
      pos[i * 3] = x;
      pos[i * 3 + 1] = y;
      pos[i * 3 + 2] = z;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    const mat = new THREE.PointsMaterial({
      color: cyan,
      size: 0.09,
      transparent: true,
      opacity: 0.9,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const pts = new THREE.Points(geo, mat);
    scene.add(pts);
    bursts.push({
      pts,
      origin: [x, y, z],
      dir,
      count: n,
      spd: spd || 6,
      dur: 1.1,
      life: 0,
    });
  }

  // Trigger bursts when sections scroll into view
  const sectionEls = [
    document.getElementById("about"),
    document.getElementById("projects"),
    document.getElementById("experience"),
    document.getElementById("resume"),
    document.getElementById("contact"),
  ].filter(Boolean);

  const sectionIO = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          const r = entry.target.getBoundingClientRect();
          const x = (Math.random() - 0.5) * 8;
          const y = (r.top + r.height / 2 - window.innerHeight / 2) / 200;
          const z = -4;
          spawnBurst(x, y, z, isMobile ? 25 : 45, 6);
        }
      }
    },
    { threshold: 0.3 },
  );
  sectionEls.forEach((el) => sectionIO.observe(el));

  // ========================
  // 8. RENDER LOOP
  // ========================
  const clock = new THREE.Clock();
  let elapsed = 0;
  let rafId = null;
  let running = true;

  function animate() {
    if (!running) return;
    rafId = requestAnimationFrame(animate);

    const dt = Math.min(clock.getDelta(), 0.05);
    elapsed += dt;
    const t = elapsed;

    // Mouse parallax
    smooth.x += (mouse.x - smooth.x) * 0.045;
    smooth.y += (mouse.y - smooth.y) * 0.045;
    scrollVal += (scrollTarget - scrollVal) * 0.06;

    camera.position.x = smooth.x * 0.6;
    camera.position.y = -smooth.y * 0.4;
    camera.lookAt(0, 0, -1);

    // --- Matrix rain: fall + wrap ---
    for (let c = 0; c < rainCols; c++) {
      const col = rain.cols[c];
      const arr = col.speedArr;
      const posAttr = rainGeoArr[c].attributes.position;
      const pos = posAttr.array;
      for (let r = 0; r < rainRows; r++) {
        let y = pos[r * 3 + 1] - arr[r] * dt;
        if (y < -7) y = 7;
        pos[r * 3 + 1] = y;
      }
      posAttr.needsUpdate = true;
      // shimmer opacity per column
      rainMatArr[c].opacity = 0.35 + Math.sin(t * 1.5 + col.offset) * 0.15;
    }

    // --- Code word sprites rise & fade in/out ---
    for (const w of codeWords) {
      w.sprite.position.y += Math.sin(t * w.speed * 0.3 + w.phase) * 0.003;
      w.mat.opacity = 0.35 + Math.sin(t * 0.8 + w.fadePhase) * 0.3;
    }

    // --- Floating tech objects ---
    for (const obj of techObjects) {
      const g = obj.group;
      g.position.y += Math.sin(t * obj.speed + obj.phase) * 0.0016;
      g.rotation.y += obj.rotSpeed;
      g.rotation.x += Math.sin(t * obj.speed * 0.5 + obj.phase) * 0.0008;

      const ud = g.userData;
      // monitor scanline sweep
      if (ud && ud.scanline) {
        ud.scanline.position.y = Math.sin(t * 1.2 + obj.phase) * ud.scanAmp;
      }
      // robot antenna blink
      if (ud && ud.tipMat) {
        ud.tipMat.opacity = 0.4 + Math.sin(t * 3 + obj.phase) * 0.5;
      }
      // circuit node pulse
      if (ud && ud.coreDot) {
        ud.coreDot.scale.setScalar(1 + Math.sin(t * 2 + ud.phase) * 0.4);
        ud.coreDot.material.opacity = 0.3 + Math.sin(t * 2 + ud.phase) * 0.25;
      }
    }

    // --- Robot head core ---
    robotCore.position.y = (isMobile ? 0 : 1.1) + Math.sin(t * 0.6) * 0.25;
    robotCore.rotation.y = Math.sin(t * 0.3) * 0.4;
    robotCore.rotation.z = Math.sin(t * 0.4) * 0.06;

    // Eye glow pulse
    const eyePulse = 0.65 + Math.sin(t * 2.2) * 0.35;
    eyeMat.opacity = eyePulse;
    // Antenna tip blink
    antennaTipMat.opacity = 0.5 + Math.sin(t * 4) * 0.5;
    // Rings rotate
    ringA.rotation.z += dt * 0.5;
    ringB.rotation.z -= dt * 0.4;
    // Orbit dots
    orbitDots.rotation.y += dt * 0.9;
    orbitDots.rotation.x = Math.sin(t * 0.3) * 0.2;
    // Head slight bob of whole core handled above

    // --- Shockwave rings ---
    shockTimer += dt;
    if (shockTimer > 1.6) {
      shockTimer = 0;
      spawnShockwave();
    }
    for (let i = shockwaves.length - 1; i >= 0; i--) {
      const sw = shockwaves[i];
      sw.life += dt;
      const p = sw.life / 2.4; // 2.4s life
      if (p >= 1) {
        scene.remove(sw.mesh);
        shockwaves.splice(i, 1);
        continue;
      }
      sw.mesh.scale.setScalar(1 + p * 5);
      sw.mesh.position.y = robotCore.position.y;
      sw.mesh.material.opacity = 0.4 * (1 - p);
    }

    // --- Galaxy spiral: rotate + gentle float ---
    galaxyGroup.rotation.y += dt * 0.12;
    galaxyGroup.rotation.x = 0.3 + Math.sin(t * 0.3) * 0.08;
    galaxyGroup.position.y = Math.sin(t * 0.4) * 0.3;
    galaxyMat.opacity = 0.6 + Math.sin(t * 0.7) * 0.15;

    // --- Scroll-triggered burst particles ---
    for (let i = bursts.length - 1; i >= 0; i--) {
      const b = bursts[i];
      b.life += dt;
      const p = b.life / b.dur;
      if (p >= 1) {
        scene.remove(b.pts);
        bursts.splice(i, 1);
        continue;
      }
      const pts = b.pts.geometry.attributes.position.array;
      for (let v = 0; v < b.count; v++) {
        const vi = v * 3;
        pts[vi] = b.origin[0] + b.dir[vi] * b.spd * p;
        pts[vi + 1] = b.origin[1] + b.dir[vi + 1] * b.spd * p;
        pts[vi + 2] = b.origin[2] + b.dir[vi + 2] * b.spd * p;
      }
      b.pts.geometry.attributes.position.needsUpdate = true;
      b.pts.material.opacity = 0.9 * (1 - p);
    }

    // --- Scroll fade for hero core & shockwaves ---
    const fade = Math.min(1, Math.max(0, 1 - scrollVal / heroMax));
    for (const m of robotFadeMats) {
      // keep dynamic opacities for eye/tip by scaling base
      m.opacity =
        (m.userDataBaseOpacity !== undefined
          ? m.userDataBaseOpacity
          : m.opacity) * fade;
      m.userDataBaseOpacity = undefined;
    }
    // Recompute dynamic ones
    eyeMat.opacity = eyePulse * fade;
    antennaTipMat.opacity = (0.5 + Math.sin(t * 4) * 0.5) * fade;
    for (const m of robotFadeMats) {
      m.userDataBaseOpacity = m.opacity / Math.max(fade, 0.01);
    }

    renderer.render(scene, camera);
  }

  // Pause when tab hidden
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      running = false;
      cancelAnimationFrame(rafId);
    } else if (!isReducedMotion) {
      running = true;
      clock.getDelta();
      animate();
    }
  });

  if (isReducedMotion) {
    renderer.render(scene, camera);
  } else {
    animate();
  }
})();
