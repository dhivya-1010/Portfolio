// animation.js — Cosmic 3D animated background (Three.js r128 global build)
// Fully static + CDN based, so it works on GitHub Pages out of the box.
// Matches the SpaceKart-inspired cyan (#12E2FF) theme.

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

  // ---- Theme colors (cyan SpaceKart palette) ----
  const css = getComputedStyle(document.documentElement);
  const accent = new THREE.Color(
    css.getPropertyValue("--cyan").trim() || "#12e2ff",
  );
  const accent2 = new THREE.Color("#12e2ff");
  const textColor = new THREE.Color(
    css.getPropertyValue("--text").trim() || "#eef4ff",
  );

  // ---- Starfield ----
  const starCount = isMobile ? 220 : 520;
  const starGeo = new THREE.BufferGeometry();
  const starPos = new Float32Array(starCount * 3);
  const starClr = new Float32Array(starCount * 3);
  for (let i = 0; i < starCount; i++) {
    starPos[i * 3] = (Math.random() - 0.5) * 46;
    starPos[i * 3 + 1] = (Math.random() - 0.5) * 28;
    starPos[i * 3 + 2] = -3 - Math.random() * 20;
    const pick = Math.random();
    const c = pick < 0.55 ? accent : pick < 0.8 ? accent2 : textColor;
    starClr[i * 3] = c.r;
    starClr[i * 3 + 1] = c.g;
    starClr[i * 3 + 2] = c.b;
  }
  starGeo.setAttribute("position", new THREE.BufferAttribute(starPos, 3));
  starGeo.setAttribute("color", new THREE.BufferAttribute(starClr, 3));
  const starMat = new THREE.PointsMaterial({
    size: 0.12,
    vertexColors: true,
    transparent: true,
    opacity: 0.85,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const stars = new THREE.Points(starGeo, starMat);
  scene.add(stars);

  // ---- Floating wireframe geometry field ----
  const shapes = [];
  const defs = [
    new THREE.IcosahedronGeometry(0.55, 0),
    new THREE.OctahedronGeometry(0.5, 0),
    new THREE.TorusGeometry(0.42, 0.15, 8, 24),
    new THREE.DodecahedronGeometry(0.48, 0),
    new THREE.TorusKnotGeometry(0.4, 0.13, 60, 8),
  ];
  const shapeCount = isMobile ? 4 : 8;
  for (let i = 0; i < shapeCount; i++) {
    const mat = new THREE.MeshBasicMaterial({
      color: i % 2 === 0 ? accent : accent2,
      wireframe: true,
      transparent: true,
      opacity: 0.1 + Math.random() * 0.16,
    });
    const mesh = new THREE.Mesh(defs[i % defs.length], mat);
    mesh.position.set(
      (Math.random() - 0.5) * 26,
      (Math.random() - 0.5) * 16,
      -2 - Math.random() * 13,
    );
    mesh.rotation.set(Math.random() * Math.PI, Math.random() * Math.PI, 0);
    scene.add(mesh);
    shapes.push({
      mesh,
      speed: 0.2 + Math.random() * 0.5,
      phase: Math.random() * Math.PI * 2,
    });
  }

  // ---- Hero 3D core (glossy torus knot with glowing wireframe shell) ----
  const coreMat = new THREE.MeshPhysicalMaterial({
    color: accent,
    emissive: accent2,
    emissiveIntensity: 0.35,
    metalness: 0.6,
    roughness: 0.25,
    clearcoat: 1,
    clearcoatRoughness: 0.15,
    transparent: true,
    opacity: 0.92,
  });
  const core = new THREE.Mesh(
    new THREE.TorusKnotGeometry(1.15, 0.32, 128, 20),
    coreMat,
  );
  core.position.set(isMobile ? 0 : 2.7, isMobile ? 0 : 1.5, -3.2);
  scene.add(core);

  const shellMat = new THREE.MeshBasicMaterial({
    color: accent2,
    wireframe: true,
    transparent: true,
    opacity: 0.22,
  });
  const shell = new THREE.Mesh(
    new THREE.TorusKnotGeometry(1.42, 0.44, 110, 14),
    shellMat,
  );
  shell.position.copy(core.position);
  scene.add(shell);

  // ---- Lights ----
  scene.add(new THREE.AmbientLight(0xffffff, 0.5));
  const light1 = new THREE.DirectionalLight(0xffffff, 1.1);
  light1.position.set(4, 5, 6);
  scene.add(light1);
  const light2 = new THREE.PointLight(accent2, 1.8, 25);
  light2.position.set(-3, -2, 3);
  scene.add(light2);
  const light3 = new THREE.PointLight(accent, 1.5, 25);
  light3.position.set(0, 3, 1);
  scene.add(light3);

  // ---- Interaction ----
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

  // ---- Render loop ----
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

    // Smooth mouse parallax
    smooth.x += (mouse.x - smooth.x) * 0.045;
    smooth.y += (mouse.y - smooth.y) * 0.045;
    scrollVal += (scrollTarget - scrollVal) * 0.06;

    camera.position.x = smooth.x * 0.6;
    camera.position.y = -smooth.y * 0.4;
    camera.lookAt(0, 0, -1);

    // Stars drift + shimmer
    stars.rotation.y = t * 0.012;
    starMat.opacity = 0.75 + Math.sin(t * 0.7) * 0.12;

    // Floating shapes rotate + gently bob
    for (const s of shapes) {
      s.mesh.rotation.x += dt * s.speed * 0.6;
      s.mesh.rotation.y += dt * s.speed;
      s.mesh.position.y += Math.sin(t * 0.4 + s.phase) * 0.0008;
    }

    // Hero core rotates (shell spins opposite)
    core.rotation.x += dt * 0.3;
    core.rotation.y += dt * 0.45;
    shell.rotation.x = -core.rotation.x * 0.75;
    shell.rotation.y = -core.rotation.y * 0.75;

    // Fade hero core away once scrolled past hero
    const fade = Math.min(1, Math.max(0, 1 - scrollVal / heroMax));
    coreMat.opacity = 0.92 * fade;
    shellMat.opacity = 0.22 * fade;

    renderer.render(scene, camera);
  }

  // Pause when tab hidden (battery + perf friendly)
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
