// A quiet, flowing network inspired by the connected forms in
// The Illusion of Separateness. Built with Three.js for static hosting.

(() => {
  const canvas = document.getElementById("bgCanvas");
  if (!canvas || typeof THREE === "undefined") return;

  const isMobile = window.matchMedia("(max-width: 768px)").matches;
  const isReducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)",
  ).matches;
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
  camera.position.z = 9;

  const nodeCount = isMobile ? 72 : 128;
  const nodePositions = [];
  const nodeMotion = [];
  const randomCenter = () =>
    (Math.random() + Math.random() + Math.random()) / 3;

  for (let i = 0; i < nodeCount; i++) {
    nodePositions.push(
      new THREE.Vector3(
        (randomCenter() - 0.5) * 18,
        (randomCenter() - 0.5) * 12,
        (Math.random() - 0.5) * 7,
      ),
    );
    nodeMotion.push({
      phase: Math.random() * Math.PI * 2,
      speed: 0.12 + Math.random() * 0.1,
      range: 0.12 + Math.random() * 0.22,
    });
  }

  const links = [];
  const maxNeighbors = isMobile ? 2 : 3;
  const maxDistance = 3.8;
  const linkKeys = new Set();
  for (let i = 0; i < nodeCount; i++) {
    const nearest = [];
    for (let j = 0; j < nodeCount; j++) {
      if (i === j) continue;
      const distance = nodePositions[i].distanceToSquared(nodePositions[j]);
      if (distance < maxDistance * maxDistance) {
        nearest.push({ index: j, distance });
      }
    }
    nearest.sort((a, b) => a.distance - b.distance);
    for (const neighbor of nearest.slice(0, maxNeighbors)) {
      const a = Math.min(i, neighbor.index);
      const b = Math.max(i, neighbor.index);
      const key = `${a}:${b}`;
      if (!linkKeys.has(key)) {
        linkKeys.add(key);
        links.push({ a, b, phase: Math.random() * Math.PI * 2 });
      }
    }
  }

  const subdivisions = 12;
  const vertexCount = links.length * subdivisions * 2;
  const positions = new Float32Array(vertexCount * 3);
  const colors = new Float32Array(vertexCount * 3);
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute("color", new THREE.BufferAttribute(colors, 3));

  const baseColor = new THREE.Color("#18333f");
  const teal = new THREE.Color("#70d8ce");
  const lilac = new THREE.Color("#aaa0ed");
  const material = new THREE.LineBasicMaterial({
    vertexColors: true,
    transparent: true,
    opacity: 0.54,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const web = new THREE.LineSegments(geometry, material);
  web.frustumCulled = false;
  scene.add(web);

  const pointer = { x: 0, y: 0 };
  const smoothPointer = { x: 0, y: 0 };
  let scrollTarget = window.scrollY;
  let scrollPosition = scrollTarget;

  window.addEventListener(
    "pointermove",
    (event) => {
      pointer.x = (event.clientX / window.innerWidth) * 2 - 1;
      pointer.y = (event.clientY / window.innerHeight) * 2 - 1;
    },
    { passive: true },
  );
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
    renderer.setPixelRatio(
      Math.min(window.devicePixelRatio, isMobile ? 1.5 : 2),
    );
    renderer.setSize(window.innerWidth, window.innerHeight);
  });

  function updateNetwork(time) {
    const animatedPositions = nodePositions.map((position, index) => {
      const motion = nodeMotion[index];
      const phase = time * motion.speed + motion.phase;
      return {
        x: position.x + Math.sin(phase) * motion.range,
        y: position.y + Math.cos(phase * 0.83) * motion.range,
        z: position.z + Math.sin(phase * 0.61) * motion.range,
      };
    });

    let vertex = 0;
    for (const link of links) {
      const start = animatedPositions[link.a];
      const end = animatedPositions[link.b];
      const bend = 0.2 + Math.sin(time * 0.18 + link.phase) * 0.1;

      for (let step = 0; step < subdivisions; step++) {
        const u0 = step / subdivisions;
        const u1 = (step + 1) / subdivisions;
        for (const u of [u0, u1]) {
          const curve = Math.sin(Math.PI * u);
          const index = vertex * 3;
          positions[index] =
            start.x + (end.x - start.x) * u +
            Math.sin(time * 0.16 + link.phase) * bend * curve;
          positions[index + 1] =
            start.y + (end.y - start.y) * u +
            Math.cos(time * 0.13 + link.phase) * bend * curve;
          positions[index + 2] =
            start.z + (end.z - start.z) * u +
            Math.sin(time * 0.2 + link.phase + u * Math.PI) * bend;

          const flow = Math.pow(
            Math.max(0, Math.cos(u * Math.PI * 2 - time * 0.42 + link.phase)),
            7,
          );
          const accent = link.phase % (Math.PI * 2) > Math.PI ? lilac : teal;
          const strength = 0.14 + flow * 0.72;
          colors[index] = baseColor.r + (accent.r - baseColor.r) * strength;
          colors[index + 1] =
            baseColor.g + (accent.g - baseColor.g) * strength;
          colors[index + 2] =
            baseColor.b + (accent.b - baseColor.b) * strength;
          vertex++;
        }
      }
    }

    geometry.attributes.position.needsUpdate = true;
    geometry.attributes.color.needsUpdate = true;
  }

  function render(time) {
    updateNetwork(time);
    smoothPointer.x += (pointer.x - smoothPointer.x) * 0.035;
    smoothPointer.y += (pointer.y - smoothPointer.y) * 0.035;
    scrollPosition += (scrollTarget - scrollPosition) * 0.025;
    camera.position.x = -smoothPointer.x * 0.45;
    camera.position.y =
      -smoothPointer.y * 0.3 + Math.sin(scrollPosition * 0.0007) * 0.2;
    camera.lookAt(0, 0, 0);
    material.opacity = 0.46 + Math.sin(time * 0.22) * 0.07;
    renderer.render(scene, camera);
  }

  if (isReducedMotion) {
    updateNetwork(0);
    renderer.render(scene, camera);
    return;
  }

  const clock = new THREE.Clock();
  let animationFrame = null;
  let running = true;

  function animate() {
    if (!running) return;
    animationFrame = requestAnimationFrame(animate);
    render(clock.getElapsedTime());
  }

  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      running = false;
      cancelAnimationFrame(animationFrame);
    } else if (!running) {
      running = true;
      clock.getDelta();
      animate();
    }
  });

  animate();
})();
