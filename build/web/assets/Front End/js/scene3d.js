/* =========================================================
   Vendora — interactive 3D scenes (three.js, bundled locally)
   Adds a WebGL scene to: .hero-visual, .auth-shapes, .about-visual
   Pure decoration: no data or business logic.
   ========================================================= */
import * as THREE from './vendor/three.module.min.js';

const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

function supportsWebGL() {
  try { const c = document.createElement('canvas'); return !!(window.WebGLRenderingContext && (c.getContext('webgl2') || c.getContext('webgl'))); }
  catch (e) { return false; }
}

function createScene(host, opts) {
  const canvas = document.createElement('canvas');
  canvas.className = 'scene3d';
  canvas.setAttribute('aria-hidden', 'true');
  host.prepend(canvas);
  host.classList.add('has-scene');

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.15;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(38, 1, .1, 100);
  camera.position.set(0, 0, opts.distance || 9);

  /* Lights: violet key, cyan rim, pink fill */
  scene.add(new THREE.AmbientLight(0x8a7cff, .35));
  const key = new THREE.PointLight(0x7c5cff, 60, 30); key.position.set(4, 3, 5); scene.add(key);
  const rim = new THREE.PointLight(0x22d3ee, 50, 30); rim.position.set(-5, -2, 3); scene.add(rim);
  const fill = new THREE.PointLight(0xff5c8a, 28, 30); fill.position.set(0, -4, -3); scene.add(fill);
  const dir = new THREE.DirectionalLight(0xffffff, 1.2); dir.position.set(2, 5, 4); scene.add(dir);

  const group = new THREE.Group();
  scene.add(group);

  /* Hero object: iridescent knot */
  const core = new THREE.Mesh(
    opts.shape === 'ico' ? new THREE.IcosahedronGeometry(1.7, 0) : new THREE.TorusKnotGeometry(1.25, .42, 220, 32, 2, 3),
    new THREE.MeshPhysicalMaterial({
      color: 0x9d8bff, metalness: .35, roughness: .12, clearcoat: 1, clearcoatRoughness: .08,
      iridescence: 1, iridescenceIOR: 1.6, iridescenceThicknessRange: [200, 900], sheen: 1, sheenColor: new THREE.Color(0x22d3ee),
      flatShading: opts.shape === 'ico'
    })
  );
  group.add(core);

  /* Wire shell */
  const shell = new THREE.Mesh(
    new THREE.IcosahedronGeometry(opts.shape === 'ico' ? 2.6 : 2.7, 1),
    new THREE.MeshBasicMaterial({ color: 0xa78bfa, wireframe: true, transparent: true, opacity: .14 })
  );
  group.add(shell);

  /* Orbiting glass cubes & spheres (products in orbit) */
  const orbiters = [];
  const glass = c => new THREE.MeshPhysicalMaterial({ color: c, metalness: .1, roughness: .05, transmission: .6, thickness: .6, clearcoat: 1, transparent: true, opacity: .95 });
  const shapes = [
    [new THREE.BoxGeometry(.55, .55, .55, 2, 2, 2), 0x7c5cff],
    [new THREE.SphereGeometry(.32, 48, 48), 0x22d3ee],
    [new THREE.OctahedronGeometry(.38), 0xff5c8a],
    [new THREE.BoxGeometry(.42, .42, .42), 0x60a5fa],
    [new THREE.TorusGeometry(.28, .1, 24, 64), 0xc4b5fd],
    [new THREE.SphereGeometry(.22, 48, 48), 0xa78bfa]
  ];
  shapes.forEach(([geo, col], i) => {
    const m = new THREE.Mesh(geo, glass(col));
    m.userData = { r: 2.9 + (i % 3) * .45, speed: .18 + i * .035, phase: i * (Math.PI * 2 / shapes.length), tilt: (i % 2 ? .5 : -.4), spin: .4 + i * .1 };
    group.add(m); orbiters.push(m);
  });

  /* Particle field */
  const count = opts.particles || 700;
  const pos = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    const r = 4 + Math.random() * 6, t = Math.random() * Math.PI * 2, p = Math.acos(2 * Math.random() - 1);
    pos[i * 3] = r * Math.sin(p) * Math.cos(t); pos[i * 3 + 1] = r * Math.sin(p) * Math.sin(t) * .6; pos[i * 3 + 2] = r * Math.cos(p) - 2;
  }
  const pGeo = new THREE.BufferGeometry(); pGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const particles = new THREE.Points(pGeo, new THREE.PointsMaterial({ color: 0xc4b5fd, size: .035, transparent: true, opacity: .75, depthWrite: false }));
  scene.add(particles);

  /* Sizing */
  const resize = () => {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.position.z = (opts.distance || 9) * (w < 520 ? 1.25 : 1);
    camera.updateProjectionMatrix();
  };
  new ResizeObserver(resize).observe(canvas);
  resize();

  /* Pointer + scroll interaction */
  const target = { x: 0, y: 0 }, cur = { x: 0, y: 0 };
  addEventListener('pointermove', e => { target.x = e.clientX / innerWidth - .5; target.y = e.clientY / innerHeight - .5; }, { passive: true });
  let scrollY0 = 0;
  addEventListener('scroll', () => { scrollY0 = scrollY; }, { passive: true });

  /* Only render while visible */
  let visible = true;
  new IntersectionObserver(es => { visible = es[0].isIntersecting; }).observe(canvas);

  const clock = new THREE.Clock();
  const tick = () => {
    requestAnimationFrame(tick);
    if (!visible) return;
    const t = clock.getElapsedTime();
    cur.x += (target.x - cur.x) * .05; cur.y += (target.y - cur.y) * .05;
    group.rotation.y = t * .18 + cur.x * .9 + scrollY0 * .0012;
    group.rotation.x = cur.y * .6 + Math.sin(t * .4) * .12;
    core.rotation.z = t * .25;
    shell.rotation.y = -t * .08; shell.rotation.x = t * .05;
    orbiters.forEach(m => {
      const d = m.userData, a = t * d.speed + d.phase;
      m.position.set(Math.cos(a) * d.r, Math.sin(a * 1.3) * .9 + Math.sin(a) * d.tilt, Math.sin(a) * d.r * .6);
      m.rotation.x = t * d.spin; m.rotation.y = t * d.spin * .8;
    });
    particles.rotation.y = t * .02 - cur.x * .2;
    particles.rotation.x = cur.y * .1;
    renderer.render(scene, camera);
  };
  if (reduce) { renderer.render(scene, camera); } else { tick(); }
}

function init() {
  if (!supportsWebGL()) return;
  const isSmall = innerWidth < 640;
  document.querySelectorAll('.hero-visual').forEach(h => createScene(h, { distance: 9.5, particles: isSmall ? 300 : 800 }));
  document.querySelectorAll('.auth-shapes').forEach(h => createScene(h, { distance: 10, shape: 'ico', particles: 400 }));
  document.querySelectorAll('.about-visual').forEach(h => createScene(h, { distance: 9, particles: 500 }));
}

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
else init();
