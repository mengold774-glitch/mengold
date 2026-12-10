import * as THREE from 'three';

// One WebGL context for the entire solar system. Views lease it, never create it.
let renderer, mount, activeKey, lastScene, lastCamera, started = 0, flight;
const reduce = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const DURATION = 980;

export function travelTo(key) {
  if (!renderer || key === activeKey) return;
  flight?.remove();
  flight = null;
  started = reduce() ? 0 : performance.now();
  if (!started || !mount?.isConnected || !lastScene) return;
  const r = mount.getBoundingClientRect();
  if (!r.width || !r.height) return;
  // A finite 2D departure plate, not a second WebGL canvas/context.
  renderer.render(lastScene, lastCamera);
  const layer = document.createElement('div');
  layer.className = 'planet-flight';
  layer.setAttribute('aria-hidden', 'true');
  const plate = document.createElement('canvas');
  plate.width = renderer.domElement.width; plate.height = renderer.domElement.height;
  plate.getContext('2d').drawImage(renderer.domElement, 0, 0);
  plate.className = 'planet-departure';
  plate.style.cssText = `left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px`;
  layer.append(plate);
  for (let i = 0; i < 24; i++) {
    const star = document.createElement('i');
    star.style.setProperty('--a', `${i * 137.5}deg`);
    star.style.setProperty('--r', `${12 + (i % 6) * 6}vmin`);
    star.style.setProperty('--d', `${(i % 4) * 30}ms`);
    layer.append(star);
  }
  flight = layer;
  document.body.append(layer);
  setTimeout(() => { layer.remove(); if (flight === layer) flight = null; }, DURATION);
}

export function leasePlanet(canvas, key) {
  if (!renderer) {
    renderer = new THREE.WebGLRenderer({ antialias: false, alpha: true, powerPreference: 'low-power' });
    renderer.setPixelRatio(1);
    renderer.setClearColor(0x000000, 0);
    renderer.domElement.className = 'planet-canvas';
    renderer.domElement.setAttribute('aria-hidden', 'true');
  }
  function activate() {
    canvas.hidden = true; // placeholder keeps the view's public selector/layout contract
    canvas.parentElement.append(renderer.domElement);
    mount = canvas.parentElement;
    activeKey = key;
    renderer.domElement.dataset.planet = key;
  }
  activate();
  return {
    activate,
    setSize(w, h) {
      // The hidden home still has a ResizeObserver; it must not resize another view.
      if (activeKey === key && canvas.parentElement?.contains(renderer.domElement)) renderer.setSize(w, h, false);
    },
    render(scene, camera) {
      if (activeKey !== key || !canvas.parentElement?.contains(renderer.domElement)) return;
      lastScene = scene; lastCamera = camera;
      const p = started ? Math.min(1, (performance.now() - started) / DURATION) : 1;
      const remaining = reduce() ? 0 : Math.pow(1 - p, 3);
      // Real perspective-camera flight: a distant, off-axis planet rushes into place.
      const x = camera.position.x, z = camera.position.z, roll = camera.rotation.z;
      camera.position.z = z + remaining * 65;
      camera.position.x = x + remaining * 12;
      camera.rotation.z = roll - remaining * .28;
      renderer.render(scene, camera);
      camera.position.set(x, camera.position.y, z); camera.rotation.z = roll;
      if (p === 1) started = 0;
    },
    // Release GPU resources in the model, not the shared renderer.
    release() { if (activeKey === key) { lastScene = null; lastCamera = null; } },
  };
}
