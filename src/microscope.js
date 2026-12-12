import * as THREE from 'three';
import { toonMat, addOutline } from './toon.js';
import { makeSignTexture } from './textures.js';
import { clamp01 } from './character.js';

export const MICROSCOPE_CLIPS = {
  growthCone: {
    url: './assets/microscope/growth_cone_sheet.jpg',
    cols: 6,
    rows: 5,
    frames: 30,
  },
  dendriteMouse: {
    url: './assets/microscope/dendrite_mouse_sheet.jpg',
    cols: 5,
    rows: 4,
    frames: 20,
  },
  dendriteSleep: {
    url: './assets/microscope/dendrite_sleep_sheet.jpg',
    cols: 4,
    rows: 4,
    frames: 16,
  },
  hippocampusMri: {
    url: './assets/microscope/hippocampus_mri_sheet.jpg',
    cols: 4,
    rows: 3,
    frames: 12,
  },
  twoPhotonReplay: {
    url: './assets/microscope/twophoton_replay_sheet.jpg',
    cols: 6,
    rows: 5,
    frames: 30,
  },
  closingConnect: {
    url: './assets/microscope/closing_connect_sheet.jpg',
    cols: 5,
    rows: 4,
    frames: 20,
  },
};

const loadedImages = new Map();

/**
 * Preloads all 6 real microscope & MRI sprite sheets before window.__READY__ = true.
 */
export async function loadMicroscopeAssets() {
  const entries = Object.entries(MICROSCOPE_CLIPS);
  await Promise.all(
    entries.map(
      ([key, spec]) =>
        new Promise((resolve, reject) => {
          const img = new Image();
          img.onload = () => {
            loadedImages.set(key, img);
            resolve();
          };
          img.onerror = (err) => reject(new Error(`Failed to load ${spec.url}: ${err}`));
          img.src = spec.url;
        })
    )
  );
}

/**
 * Creates a stylized 3D toon magnifying lens / microscope viewport / X-ray monitor
 * displaying REAL, un-toon-shaded microscope or MRI footage inside a circular/framed aperture.
 */
export function createRealFootageViewport({
  clipKey = 'growthCone',
  radius = 0.46,
  style = 'magnifier', // 'magnifier' | 'microscope' | 'mri'
  rimColor = 0x2c384a,
  accentColor = 0xffd43b,
  tagText = null,
  dimmed = false,
} = {}) {
  const spec = MICROSCOPE_CLIPS[clipKey];
  const img = loadedImages.get(clipKey);

  // Create an independent Texture instance per viewport so each viewport has its own UV offset
  const tex = new THREE.Texture(img);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.ClampToEdgeWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.repeat.set(1 / spec.cols, 1 / spec.rows);
  tex.offset.set(0, 1 - 1 / spec.rows);
  tex.minFilter = THREE.LinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.generateMipmaps = false;
  tex.needsUpdate = true;

  const group = new THREE.Group();

  // Un-toon-shaded MeshBasicMaterial preserving true scientific microscope/MRI footage!
  const screenMat = new THREE.MeshBasicMaterial({
    map: tex,
    color: dimmed ? 0x6c7585 : 0xffffff,
  });

  // Circular lens aperture (or rounded X-ray monitor screen for 'mri')
  const screenMesh =
    style === 'mri'
      ? new THREE.Mesh(new THREE.PlaneGeometry(radius * 1.95, radius * 1.75), screenMat)
      : new THREE.Mesh(new THREE.CircleGeometry(radius, 42), screenMat);
  screenMesh.userData.noOutline = true;
  screenMesh.position.z = 0.015;
  group.add(screenMesh);

  // Subtle curved specular glass sheen across upper-left of lens
  const glintCanvas = document.createElement('canvas');
  glintCanvas.width = 256;
  glintCanvas.height = 256;
  const gctx = glintCanvas.getContext('2d');
  gctx.strokeStyle = 'rgba(255, 255, 255, 0.28)';
  gctx.lineWidth = 14;
  gctx.lineCap = 'round';
  gctx.beginPath();
  gctx.arc(128, 128, 102, Math.PI * 1.12, Math.PI * 1.44);
  gctx.stroke();
  const glintTex = new THREE.CanvasTexture(glintCanvas);
  const glintMesh = new THREE.Mesh(
    new THREE.CircleGeometry(radius * 0.98, 32),
    new THREE.MeshBasicMaterial({ map: glintTex, transparent: true, depthWrite: false })
  );
  glintMesh.userData.noOutline = true;
  glintMesh.position.z = 0.025;
  if (style !== 'mri') group.add(glintMesh);

  // Stylized 3D Toon Frame Housing around the real footage
  const frameGroup = new THREE.Group();
  const rimMat = toonMat(rimColor);
  const accentMat = toonMat(accentColor, { emissive: accentColor, emissiveIntensity: 0.3 });

  if (style === 'mri') {
    // Stylized 3D X-Ray / MRI Monitor Frame
    const w = radius * 2.15;
    const h = radius * 1.96;
    const housing = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.09), rimMat);
    housing.position.z = -0.038;
    const led = new THREE.Mesh(new THREE.SphereGeometry(0.032, 10, 8), accentMat);
    led.position.set(w * 0.40, -h * 0.44, 0.02);
    const barTop = new THREE.Mesh(new THREE.BoxGeometry(w * 0.55, 0.045, 0.06), accentMat);
    barTop.position.set(0, h * 0.51, 0);
    frameGroup.add(housing, led, barTop);
  } else {
    // Circular Toon Magnifying Lens / Microscope Viewport Bezel
    const backDisc = new THREE.Mesh(
      new THREE.CylinderGeometry(radius + 0.04, radius + 0.04, 0.05, 36),
      rimMat
    );
    backDisc.rotation.x = Math.PI / 2;
    backDisc.position.z = -0.022;
    frameGroup.add(backDisc);

    const outerRing = new THREE.Mesh(
      new THREE.TorusGeometry(radius + 0.022, 0.042, 12, 42),
      rimMat
    );
    outerRing.position.z = 0.015;
    frameGroup.add(outerRing);

    const innerGlowRing = new THREE.Mesh(
      new THREE.TorusGeometry(radius - 0.008, 0.014, 8, 42),
      accentMat
    );
    innerGlowRing.position.z = 0.030;
    innerGlowRing.userData.noOutline = true;
    frameGroup.add(innerGlowRing);

    if (style === 'magnifier') {
      // Classic stylized magnifying glass handle angled cleanly at bottom-right
      const handlePivot = new THREE.Group();
      handlePivot.rotation.z = -Math.PI * 0.25;
      const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.042, 0.08, 10), accentMat);
      collar.position.y = -(radius + 0.08);
      const grip = new THREE.Mesh(new THREE.CapsuleGeometry(0.048, 0.28, 6, 12), toonMat(0x7c4e2b));
      grip.position.y = -(radius + 0.26);
      handlePivot.add(collar, grip);
      frameGroup.add(handlePivot);
    } else if (style === 'microscope') {
      // Stylized brass focus knobs on left & right of microscope viewport
      for (const s of [-1, 1]) {
        const knob = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.07, 12), accentMat);
        knob.rotation.z = Math.PI / 2;
        knob.position.set(s * (radius + 0.075), 0, 0);
        frameGroup.add(knob);
      }
    }
  }

  // Optional crisp callout pill mounted cleanly at bottom/top of the lens rim
  if (tagText) {
    const tagTex = makeSignTexture({
      text: tagText,
      bg: '#181e29',
      border: '#ffd43b',
      fg: '#ffd43b',
      width: 512,
      height: 144,
    });
    const tagMesh = new THREE.Mesh(
      new THREE.BoxGeometry(radius * 1.48, radius * 0.42, 0.045),
      [
        toonMat(0x181e29),
        toonMat(0x181e29),
        toonMat(0x181e29),
        toonMat(0x181e29),
        new THREE.MeshBasicMaterial({ map: tagTex }),
        toonMat(0x181e29),
      ]
    );
    tagMesh.position.set(0, -(radius + 0.14), 0.04);
    frameGroup.add(tagMesh);
  }

  addOutline(frameGroup, 0.012);
  group.add(frameGroup);

  return {
    group,
    tex,
    setProgress(u01) {
      const idx = Math.min(spec.frames - 1, Math.floor(clamp01(u01) * spec.frames));
      const col = idx % spec.cols;
      const row = Math.floor(idx / spec.cols);
      tex.offset.set(col / spec.cols, 1 - (row + 1) / spec.rows);
    },
  };
}
