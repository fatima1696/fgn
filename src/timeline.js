import * as THREE from 'three';
import {
  resetCharacterPose,
  applyBreathing,
  setExpression,
  poseWalk,
  clamp01,
  remap,
  lerp,
  easeInOutCubic,
  easeOutCubic,
  easeOutBack,
} from './character.js';

const camLook = new THREE.Vector3();

function detachHandProps(ctx) {
  const { handProps, propDock } = ctx;
  for (const key of ['yellowPlug', 'holaBook', 'guitar', 'dslrCamera', 'phone']) {
    const p = handProps[key];
    if (p.parent !== propDock) propDock.add(p);
    p.visible = false;
    p.position.set(0, 0, 0);
    p.rotation.set(0, 0, 0);
    p.scale.setScalar(1);
  }
  handProps.flashPuff.visible = false;
  handProps.lensGroup.scale.setScalar(1);
  handProps.shutterBtn.position.y = 0.082;
}

/**
 * Deterministic 87.2-second (2616-frame @ 30fps) timeline orchestrator.
 * Blends real un-toon-shaded microscope & MRI footage inside stylized 3D toon viewports
 * while keeping the 3D cel-shaded characters & rooms visible around/behind them.
 */
export function applyTimeline(ctx, rawT) {
  const t = Math.max(0, Math.min(87.2, Number(rawT) || 0));
  const { camera, lights, sets, chars, fx, handProps, viewports, scene } = ctx;
  const { hero, older, futureSelf, mouse } = chars;

  // Reset all sets, actors, FX & real-footage viewports
  for (const s of Object.values(sets)) s.group.visible = false;
  for (const v of Object.values(viewports)) {
    v.group.visible = false;
    v.group.scale.setScalar(1);
    v.group.rotation.set(0, 0, 0);
  }
  hero.root.visible = false;
  older.root.visible = false;
  futureSelf.root.visible = false;
  mouse.root.visible = false;

  fx.sparkBurst.group.visible = false;
  fx.sweatDrops.group.visible = false;
  fx.sleepZzz.group.visible = false;
  fx.padlock.group.visible = false;
  fx.brainMain.group.visible = false;
  fx.brainFuture.group.visible = false;
  for (const lbl of Object.values(fx.labels)) lbl.group.visible = false;

  detachHandProps(ctx);
  resetCharacterPose(hero);
  resetCharacterPose(older);
  resetCharacterPose(futureSelf);
  mouse.root.position.set(0, 0, 0);
  mouse.root.rotation.set(0, 0, 0);
  mouse.pawL.rotation.set(0, 0, 0);
  mouse.pawR.rotation.set(0, 0, 0);

  lights.setMood('day');
  scene.background.setHex(0x9bd7ff);

  // =========================================================================
  // BEAT 1 (0.0s – 4.5s): Living Room -> Zoom into Temple -> Real Head MRI Viewport
  // =========================================================================
  if (t < 4.5) {
    sets.living.group.visible = true;
    sets.living.calendar.visible = false;
    sets.living.replayTrack.visible = false;
    hero.root.visible = true;
    lights.focusOn(0, 1.2, -0.4, [4.5, 8.8, 5.5], 6.0);

    hero.root.position.set(-0.28, 0, -0.45);
    hero.root.rotation.y = 0.28;
    setExpression(hero, 'curious');
    applyBreathing(hero, t, 1.0);
    hero.head.rotation.y = -0.10;

    const zP = easeInOutCubic(remap(t, 0.0, 4.5));
    camera.fov = lerp(52, 42, zP);
    camera.updateProjectionMatrix();
    camera.position.set(lerp(0.18, 0.08, zP), lerp(1.52, 1.54, zP), lerp(2.65, 1.52, zP));
    camLook.set(lerp(0.0, 0.06, zP), lerp(1.38, 1.48, zP), -0.45);
    camera.lookAt(camLook);

    // Real Head MRI pops up inside stylized 3D X-Ray Monitor beside hero's temple!
    if (t >= 1.55) {
      const pop = easeOutBack(remap(t, 1.55, 2.25), 1.4);
      viewports.headMri.group.visible = true;
      viewports.headMri.group.position.set(0.32, 1.54, -0.12);
      viewports.headMri.group.scale.setScalar(Math.max(0.01, pop * 0.92));
      viewports.headMri.group.lookAt(camera.position);
      viewports.headMri.setProgress(remap(t, 1.55, 4.5));
    }
  }

  // =========================================================================
  // BEAT 2 (4.5s – 10.0s): Real Growth-Cone Microscope Time-Lapse in 3D Toon Magnifying Lens
  // (Toon 3D character & Cozy Living Room stay visible around & behind the circular lens!)
  // =========================================================================
  else if (t < 10.0) {
    sets.living.group.visible = true;
    sets.living.calendar.visible = false;
    sets.living.replayTrack.visible = false;
    hero.root.visible = true;
    lights.focusOn(0, 1.25, -0.45, [4.5, 8.8, 5.5], 6.0);

    // Character stands slightly left-back in the warm living room, visibly framed around the lens!
    hero.root.position.set(-0.56, 0, -0.82);
    hero.root.rotation.y = 0.42;
    setExpression(hero, 'curious');
    applyBreathing(hero, t, 1.0);

    const dolly = easeInOutCubic(remap(t, 4.5, 10.0));
    camera.fov = lerp(52, 44, dolly);
    camera.updateProjectionMatrix();
    camera.position.set(lerp(-0.12, 0.08, dolly), lerp(1.50, 1.46, dolly), lerp(2.35, 1.78, dolly));
    camLook.set(lerp(0.0, 0.04, dolly), 1.44, -0.20);
    camera.lookAt(camLook);

    // Prominent 3D Toon Magnifying Glass Lens displaying REAL microscope growth-cone footage!
    const lensPop = easeOutBack(remap(t, 4.5, 5.05), 1.35);
    viewports.growthCone.group.visible = true;
    viewports.growthCone.group.position.set(0.06, 1.40, 0.08);
    viewports.growthCone.group.scale.setScalar(Math.max(0.01, lensPop));
    viewports.growthCone.group.lookAt(camera.position);
    viewports.growthCone.setProgress(remap(t, 4.5, 10.0));

    // Comic spark burst when real growth cone reaches cell body (~7.8s)
    fx.sparkBurst.group.position.set(0.28, 1.42, 0.16);
    fx.sparkBurst.update(remap(t, 7.65, 9.75), 0.38, t);

    // Non-overlapping 3D labels: GROWTH CONE -> CELL BODY
    fx.labels.growthCone.setAnchor(0.04, 2.16, 0.08);
    fx.labels.growthCone.update(t, 4.85, 7.55, camera.position);

    fx.labels.cellBody.setAnchor(0.06, 2.16, 0.08);
    fx.labels.cellBody.update(t, 7.55, 9.9, camera.position);
  }

  // =========================================================================
  // BEAT 3 (10.0s – 17.5s): Study Desk — Brain Switchboard & Yellow Synapse Plug
  // =========================================================================
  else if (t < 17.5) {
    sets.study.group.visible = true;
    sets.study.table.visible = true;
    sets.study.switchboard.visible = true;
    sets.study.mouseLab.visible = false;
    sets.study.quiltEasel.visible = false;
    sets.study.compareBoard.visible = false;
    hero.root.visible = true;
    lights.focusOn(0, 1.2, -0.35, [4.5, 8.8, 5.5], 5.6);

    hero.root.position.set(-0.08, 0, -0.78);
    hero.root.rotation.y = 0;
    setExpression(hero, t < 13.0 ? 'curious' : 'happy');
    applyBreathing(hero, t, 0.9);

    const plugP = easeInOutCubic(remap(t, 11.4, 13.0));
    hero.armR.shoulder.rotation.set(lerp(-0.72, -1.06, plugP), -0.18, -0.12);
    hero.armR.elbow.rotation.set(lerp(-0.78, -0.45, plugP), 0, 0.12);
    hero.armL.shoulder.rotation.set(-0.62, 0.15, 0.18);
    hero.armL.elbow.rotation.set(-0.55, 0, 0);

    hero.armR.handSlot.add(handProps.yellowPlug);
    handProps.yellowPlug.visible = true;
    handProps.yellowPlug.position.set(0, -0.02, 0.04);
    handProps.yellowPlug.rotation.set(0.25, 0, 0);

    const lit = t >= 12.95;
    sets.study.ledRow.forEach((led, idx) => {
      led.scale.setScalar(lit ? 1.15 + Math.sin(t * 14 + idx) * 0.2 : 0.85);
    });
    if (lit) {
      fx.sparkBurst.group.position.set(0.05, 1.12, 0.08);
      fx.sparkBurst.update(((t - 12.95) * 0.65) % 1, 0.45, t);
    }

    const zP = easeInOutCubic(remap(t, 10.0, 17.5));
    camera.fov = lerp(52, 44, zP);
    camera.updateProjectionMatrix();
    camera.position.set(lerp(0.26, -0.10, zP), lerp(1.66, 1.56, zP), lerp(2.25, 1.72, zP));
    camLook.set(0.0, lerp(1.24, 1.32, zP), -0.35);
    camera.lookAt(camLook);

    fx.labels.neuroplasticity.setAnchor(0.0, 2.02, -0.58);
    fx.labels.neuroplasticity.update(t, 13.8, 17.35, camera.position);
  }

  // =========================================================================
  // BEAT 4 (17.5s – 21.0s): Wooden Lab Table — Toon Mouse + Real Dendritic Spine Viewport
  // =========================================================================
  else if (t < 21.0) {
    sets.study.group.visible = true;
    sets.study.table.visible = true;
    sets.study.switchboard.visible = false;
    sets.study.mouseLab.visible = true;
    sets.study.quiltEasel.visible = false;
    sets.study.compareBoard.visible = false;
    mouse.root.visible = true;
    lights.focusOn(0, 1.15, -0.15, [4.2, 8.5, 5.2], 5.0);

    mouse.root.position.set(-0.26, 0.82, -0.10);
    mouse.root.rotation.y = Math.PI / 2;

    const press = Math.sin(clamp01(remap(t, 17.9, 19.1)) * Math.PI);
    mouse.pawR.rotation.x = -press * 0.65;
    mouse.head.rotation.x = press * 0.18;
    sets.study.leverPivot.rotation.z = press * 0.42;

    const hourP = easeInOutCubic(remap(t, 18.0, 20.4));
    sets.study.minuteHand.rotation.z = -hourP * Math.PI * 2;
    sets.study.hourHand.rotation.z = -hourP * (Math.PI / 6);

    const pushP = easeInOutCubic(remap(t, 17.5, 21.0));
    camera.fov = lerp(50, 42, pushP);
    camera.updateProjectionMatrix();
    camera.position.set(lerp(0.16, -0.02, pushP), lerp(1.42, 1.36, pushP), lerp(1.88, 1.42, pushP));
    camLook.set(0.0, 1.32, -0.25);
    camera.lookAt(camLook);

    // Real dendritic spine growth time-lapse in stylized 3D Microscope Viewport above mouse!
    if (t >= 18.0) {
      const pop = easeOutBack(remap(t, 18.0, 18.65), 1.4);
      viewports.dendriteMouse.group.visible = true;
      viewports.dendriteMouse.group.position.set(-0.04, 1.54, -0.08);
      viewports.dendriteMouse.group.scale.setScalar(Math.max(0.01, pop * 0.86));
      viewports.dendriteMouse.group.lookAt(camera.position);
      viewports.dendriteMouse.setProgress(remap(t, 18.0, 20.95));
    }

    fx.labels.oneHour.setAnchor(0.0, 2.04, -0.18);
    fx.labels.oneHour.update(t, 18.3, 20.9, camera.position);
  }

  // =========================================================================
  // BEAT 5 (21.0s – 28.0s): Living Room — 40 YEARS Wall Calendar & Real MRI Glow
  // =========================================================================
  else if (t < 28.0) {
    sets.living.group.visible = true;
    sets.living.calendar.visible = true;
    sets.living.replayTrack.visible = false;
    hero.root.visible = true;
    lights.focusOn(0, 1.25, -0.8, [4.5, 8.8, 5.5], 6.0);

    hero.root.position.set(-0.46, 0, -0.62);
    hero.root.rotation.y = 0.28;
    const smileP = remap(t, 23.2, 24.0);
    setExpression(hero, smileP > 0.3 ? 'happy' : 'curious');
    applyBreathing(hero, t, 1.0);
    hero.head.rotation.y = lerp(-0.28, 0.10, easeInOutCubic(smileP));

    const orbP = easeInOutCubic(remap(t, 21.0, 28.0));
    camera.fov = lerp(52, 45, orbP);
    camera.updateProjectionMatrix();
    camera.position.set(lerp(-0.35, 0.32, orbP), lerp(1.56, 1.50, orbP), lerp(2.55, 1.95, orbP));
    camLook.set(lerp(-0.08, 0.02, orbP), 1.44, -1.15);
    camera.lookAt(camLook);

    if (t >= 23.4) {
      const pop = easeOutBack(remap(t, 23.4, 24.1), 1.4);
      viewports.dendriteSleep.group.visible = true;
      viewports.dendriteSleep.group.position.set(0.38, 1.54, -0.58);
      viewports.dendriteSleep.group.scale.setScalar(Math.max(0.01, pop * 0.72));
      viewports.dendriteSleep.group.lookAt(camera.position);
      viewports.dendriteSleep.setProgress(((t - 23.4) * 0.4) % 1);
    }
  }

  // =========================================================================
  // BEAT 6 (28.0s – 34.0s): Study Table — Juggling HOLA Book, Guitar & DSLR + Sweat
  // =========================================================================
  else if (t < 34.0) {
    sets.study.group.visible = true;
    sets.study.table.visible = true;
    sets.study.switchboard.visible = false;
    sets.study.mouseLab.visible = false;
    sets.study.quiltEasel.visible = false;
    sets.study.compareBoard.visible = false;
    hero.root.visible = true;
    lights.focusOn(0, 1.2, -0.45, [4.5, 8.8, 5.5], 5.6);

    hero.root.position.set(0, 0, -0.78);
    hero.root.rotation.y = 0;
    setExpression(hero, 'strain');

    const jug = Math.sin(t * 6.8) * 0.16;
    hero.spine.rotation.z = jug * 0.28;
    hero.head.rotation.z = -jug * 0.35;
    hero.armL.shoulder.rotation.set(-1.12 + jug, 0.15, 0.22);
    hero.armL.elbow.rotation.set(-0.82, 0, 0);
    hero.armR.shoulder.rotation.set(-1.12 - jug, -0.15, -0.22);
    hero.armR.elbow.rotation.set(-0.82, 0, 0);

    hero.armL.handSlot.add(handProps.holaBook);
    handProps.holaBook.visible = true;
    handProps.holaBook.position.set(-0.04, 0.08, 0.08);
    handProps.holaBook.rotation.set(1.38, 0.18, -0.12);

    hero.armR.handSlot.add(handProps.dslrCamera);
    handProps.dslrCamera.visible = true;
    handProps.dslrCamera.position.set(0.02, 0.02, 0.06);
    handProps.dslrCamera.rotation.set(0.12, -0.22, -0.1);

    hero.spine.add(handProps.guitar);
    handProps.guitar.visible = true;
    handProps.guitar.position.set(0.04, 0.24, 0.22);
    handProps.guitar.rotation.set(0.08, 0.12, -0.58 + jug * 0.35);

    fx.sweatDrops.group.position.set(0, 1.56, -0.72);
    fx.sweatDrops.update(t, true);

    const zP = easeInOutCubic(remap(t, 28.0, 34.0));
    camera.fov = lerp(52, 46, zP);
    camera.updateProjectionMatrix();
    camera.position.set(lerp(0.18, -0.06, zP), lerp(1.66, 1.58, zP), lerp(2.25, 1.85, zP));
    camLook.set(0, 1.38, -0.58);
    camera.lookAt(camLook);

    fx.labels.learnHard.setAnchor(0.0, 2.08, -0.62);
    fx.labels.learnHard.update(t, 28.4, 33.85, camera.position);
  }

  // =========================================================================
  // BEAT 7 (34.0s – 41.0s): Active Eye-Level DSLR Aim + Shutter Flash + Proud Smile
  // -> HARD > EASY Real Microscope Comparison!
  // =========================================================================
  else if (t < 41.0) {
    sets.study.group.visible = true;
    sets.study.table.visible = false;
    sets.study.switchboard.visible = false;
    sets.study.mouseLab.visible = false;
    sets.study.compareBoard.visible = false;
    lights.focusOn(0, 1.25, -0.5, [4.5, 8.8, 5.5], 5.8);

    if (t < 37.8) {
      // 34.0–35.4s: Raise & aim DSLR at eye level | 35.4–36.0s: Shutter press + flash + lens pop | 36.0–37.8s: Lower + proud smile!
      sets.study.quiltEasel.visible = true;
      older.root.visible = true;

      older.root.position.set(-0.24, 0, -0.55);
      older.root.rotation.y = 0.24;
      applyBreathing(older, t, 0.85);

      const raiseP = easeOutCubic(remap(t, 34.0, 34.85));
      const lowerP = easeInOutCubic(remap(t, 36.05, 37.15));
      const eyeLevel = raiseP * (1.0 - lowerP * 0.42); // Stays right at eye level during aim & click, then lowers smoothly to chest!

      // Shutter button press recoil & lens click pop at 35.42 -> 35.95s
      const clickP = remap(t, 35.42, 35.92);
      const clickWave = clickP > 0 && clickP < 1 ? Math.sin(clickP * Math.PI) : 0;

      // Right hand grips DSLR body up at eye level, left hand cradles lens barrel!
      older.armR.shoulder.rotation.set(
        lerp(-0.95, -1.62, eyeLevel) + clickWave * 0.05,
        lerp(-0.15, -0.32, eyeLevel),
        -0.12
      );
      older.armR.elbow.rotation.set(lerp(-0.85, -1.38, eyeLevel), 0, 0.34);

      older.armL.shoulder.rotation.set(
        lerp(-0.85, -1.55, eyeLevel),
        lerp(0.20, 0.48, eyeLevel),
        0.14
      );
      older.armL.elbow.rotation.set(lerp(-0.75, -1.28, eyeLevel), 0, -0.34);

      // Slight focused head tilt while aiming, then proud beaming smile when lowering!
      older.head.rotation.z = lerp(0.0, -0.09, raiseP * (1 - lowerP));
      older.head.rotation.x = lerp(0.0, 0.06, raiseP * (1 - lowerP));
      setExpression(older, lowerP > 0.25 ? 'happy' : 'calmSmile');

      // Attach DSLR directly to older adult's right handSlot, oriented straight out from eye level!
      older.armR.handSlot.add(handProps.dslrCamera);
      handProps.dslrCamera.visible = true;
      handProps.dslrCamera.position.set(-0.07, 0.04, 0.05);
      handProps.dslrCamera.rotation.set(
        lerp(0.65, 1.48, eyeLevel),
        0.16,
        -0.18
      );

      // Shutter button press down + lens click scale pop + comic flash starburst!
      handProps.shutterBtn.position.y = 0.082 - clickWave * 0.015;
      handProps.lensGroup.scale.set(
        1.0 + clickWave * 0.16,
        1.0 + clickWave * 0.16,
        1.0 + clickWave * 0.38
      );
      handProps.flashPuff.visible = clickWave > 0.05;
      if (clickWave > 0.05) {
        handProps.flashPuff.scale.setScalar(0.55 + clickWave * 1.45);
        fx.sparkBurst.group.position.set(-0.16, 1.56, -0.14);
        fx.sparkBurst.update(clickP, 0.44, t);
      }

      const whip = easeOutCubic(remap(t, 34.0, 34.42));
      const zoom = easeInOutCubic(remap(t, 34.42, 37.8));
      camera.fov = lerp(52, 44, zoom);
      camera.updateProjectionMatrix();
      camera.position.set(lerp(1.55, 0.08, whip), lerp(1.58, 1.52, zoom), lerp(2.38, 1.88, zoom));
      camLook.set(lerp(1.15, 0.08, whip), 1.42, -0.58);
      camera.lookAt(camLook);
    } else {
      // 37.8s – 41.0s: Side-by-side HARD > EASY Real Microscope Comparison (study room visible behind!)
      sets.study.quiltEasel.visible = true;
      older.root.visible = true;
      older.root.position.set(-0.62, 0, -1.15);
      older.root.rotation.y = 0.32;
      setExpression(older, 'happy');

      const cz = easeInOutCubic(remap(t, 37.8, 41.0));
      camera.fov = lerp(52, 47, cz);
      camera.updateProjectionMatrix();
      camera.position.set(0, 1.46, lerp(2.55, 2.22, cz));
      camLook.set(0, 1.42, -0.45);
      camera.lookAt(camLook);

      const pop = easeOutBack(remap(t, 37.8, 38.35), 1.35);
      viewports.compareHard.group.visible = true;
      viewports.compareHard.group.position.set(-0.34, 1.48, -0.28);
      viewports.compareHard.group.scale.setScalar(Math.max(0.01, pop * 0.72));
      viewports.compareHard.group.lookAt(camera.position);
      viewports.compareHard.setProgress(((t - 37.8) * 0.55) % 1);

      viewports.compareEasy.group.visible = true;
      viewports.compareEasy.group.position.set(0.34, 1.48, -0.28);
      viewports.compareEasy.group.scale.setScalar(Math.max(0.01, pop * 0.68));
      viewports.compareEasy.group.lookAt(camera.position);
      viewports.compareEasy.setProgress(0.05);

      fx.sparkBurst.group.position.set(-0.34, 1.48, -0.14);
      fx.sparkBurst.update(((t - 37.8) * 0.65) % 1, 0.30, t);
    }
  }

  // =========================================================================
  // BEAT 8 (41.0s – 47.5s): Evening Neighborhood — Walk + Translucent Future Self
  // =========================================================================
  else if (t < 47.5) {
    sets.neighborhood.group.visible = true;
    sets.neighborhood.weeksBadge.visible = false;
    lights.setMood('evening');
    scene.background.setHex(0x3b4d7a);
    hero.root.visible = true;
    futureSelf.root.visible = true;

    const walkP = remap(t, 41.0, 47.5);
    const heroX = lerp(-4.8, 1.8, walkP);
    const futureX = heroX + 0.96;

    lights.focusOn(heroX + 0.4, 1.1, 0, [4.5, 8.8, 5.5], 7.0);

    hero.root.position.set(heroX, 0.03, 0.05);
    hero.root.rotation.y = Math.PI / 2;
    poseWalk(hero, (t - 41.0) * 7.8, 0.56);
    setExpression(hero, 'happy');

    futureSelf.root.position.set(futureX, 0.03, -0.08);
    futureSelf.root.rotation.y = Math.PI / 2;
    poseWalk(futureSelf, (t - 41.0) * 7.8 + 0.4, 0.56);
    setExpression(futureSelf, 'happy');

    fx.brainMain.group.visible = true;
    fx.brainMain.group.position.set(heroX, 1.98, 0.05);
    fx.brainMain.group.scale.setScalar(0.52);
    fx.brainMain.update(t, 0.7);

    fx.brainFuture.group.visible = true;
    fx.brainFuture.group.position.set(futureX, 1.98, -0.08);
    fx.brainFuture.group.scale.setScalar(0.52);
    fx.brainFuture.update(t, 0.7);

    camera.fov = lerp(54, 48, easeInOutCubic(walkP));
    camera.updateProjectionMatrix();
    camera.position.set(heroX + 0.48, 1.54, lerp(3.45, 2.85, easeInOutCubic(walkP)));
    camLook.set(heroX + 0.48, 1.38, -0.25);
    camera.lookAt(camLook);

    fx.labels.walkImagine.setAnchor(heroX + 0.48, 2.48, 0.0);
    fx.labels.walkImagine.update(t, 41.4, 47.35, camera.position);
  }

  // =========================================================================
  // BEAT 9 (47.5s – 54.0s): US Trial — 60+ Adult Walking + 52 WEEKS + Real Hippocampus MRI (+2%)
  // =========================================================================
  else if (t < 54.0) {
    sets.neighborhood.group.visible = true;
    sets.neighborhood.weeksBadge.visible = true;
    lights.setMood('evening');
    scene.background.setHex(0x3b4d7a);
    older.root.visible = true;

    const walkP = remap(t, 47.5, 54.0);
    const ox = lerp(-2.5, 3.8, walkP);
    lights.focusOn(ox, 1.1, 0, [4.5, 8.8, 5.5], 6.8);

    older.root.position.set(ox, 0.03, 0.05);
    older.root.rotation.y = Math.PI / 2;
    poseWalk(older, (t - 47.5) * 6.8, 0.48);
    setExpression(older, 'happy');

    const weekNum = Math.min(52, Math.max(1, Math.round(lerp(1, 52, easeInOutCubic(remap(t, 47.7, 51.4))))));
    sets.neighborhood.setWeeksText(weekNum);
    sets.neighborhood.weeksBadge.position.set(ox - 0.14, 1.92, 0.12);
    sets.neighborhood.weeksBadge.scale.setScalar(0.76);

    const zP = easeInOutCubic(walkP);
    camera.fov = lerp(54, 48, zP);
    camera.updateProjectionMatrix();
    camera.position.set(ox + 0.22, 1.54, lerp(3.55, 3.02, zP));
    camLook.set(ox + 0.22, 1.42, -0.15);
    camera.lookAt(camLook);

    // Real Hippocampus MRI scan inside stylized 3D X-Ray Monitor beside walking 60+ adult!
    if (t >= 50.4) {
      const pop = easeOutBack(remap(t, 50.4, 51.1), 1.35);
      viewports.hippocampusMri.group.visible = true;
      viewports.hippocampusMri.group.position.set(ox + 0.52, 1.56, 0.18);
      viewports.hippocampusMri.group.scale.setScalar(Math.max(0.01, pop * 0.68));
      viewports.hippocampusMri.group.lookAt(camera.position);
      viewports.hippocampusMri.setProgress(remap(t, 51.5, 53.9));
    }

    fx.labels.plusMemory.setAnchor(ox + 0.20, 2.34, 0.12);
    fx.labels.plusMemory.update(t, 50.8, 53.85, camera.position);
  }

  // =========================================================================
  // BEAT 10 (54.0s – 61.5s): Moonlit Bedroom — Sleep + Real Dendrite Microscope + Golden Padlock
  // =========================================================================
  else if (t < 61.5) {
    sets.bedroom.group.visible = true;
    lights.setMood('moonlit');
    scene.background.setHex(0x162242);
    hero.root.visible = true;
    lights.focusOn(0.05, 1.0, -1.0, [4.2, 8.2, 5.2], 5.6);

    hero.root.position.set(0.05, 0.52, -0.95);
    hero.root.rotation.set(-Math.PI / 2 + 0.25, 0, 0);

    const lampOff = t >= 55.6;
    sets.bedroom.lampShadeMat.emissiveIntensity = lampOff ? 0.05 : 0.78;
    sets.bedroom.lampShadeMat.color.setHex(lampOff ? 0x8e8a7d : 0xffe794);

    const tapP = Math.sin(clamp01(remap(t, 54.4, 55.9)) * Math.PI);
    hero.armR.shoulder.rotation.set(-0.6 - tapP * 0.9, -tapP * 0.5, -0.2);
    hero.armL.shoulder.rotation.set(-0.4, 0.1, 0.2);
    setExpression(hero, lampOff ? 'sleep' : 'calmSmile');

    const pullBlanket = easeInOutCubic(remap(t, 55.8, 57.0));
    sets.bedroom.blanket.position.z = lerp(0.28, 0.06, pullBlanket);

    fx.sleepZzz.group.position.set(0.35, 1.02, -1.25);
    fx.sleepZzz.update(t, t >= 56.8);

    const zP = easeInOutCubic(remap(t, 54.0, 61.5));
    camera.fov = lerp(52, 44, zP);
    camera.updateProjectionMatrix();
    camera.position.set(lerp(0.24, 0.04, zP), lerp(1.75, 1.62, zP), lerp(1.65, 1.15, zP));
    camLook.set(0.05, lerp(1.18, 1.32, zP), -1.10);
    camera.lookAt(camLook);

    // Real dendritic spine growth time-lapse in stylized 3D Microscope Viewport + Golden Padlock!
    if (t >= 56.4) {
      const lockPop = easeOutBack(remap(t, 56.4, 57.1), 1.35);
      viewports.dendriteSleep.group.visible = true;
      viewports.dendriteSleep.group.position.set(-0.08, 1.56, -0.95);
      viewports.dendriteSleep.group.scale.setScalar(Math.max(0.01, lockPop * 0.88));
      viewports.dendriteSleep.group.lookAt(camera.position);
      viewports.dendriteSleep.setProgress(remap(t, 56.6, 59.5));

      fx.padlock.group.visible = true;
      fx.padlock.group.position.set(0.32, 1.56, -0.82);
      fx.padlock.group.scale.setScalar(lockPop * 1.05);
      const snap = easeOutBack(remap(t, 57.8, 58.4), 1.6);
      fx.padlock.shackle.position.y = lerp(0.18, 0.11, snap);
    }

    fx.labels.protectSleep.setAnchor(0.05, 2.18, -1.0);
    fx.labels.protectSleep.update(t, 54.6, 61.3, camera.position);
  }

  // =========================================================================
  // BEAT 11 (61.5s – 71.0s): Stylized London Street — Black Cab + 25,000 STREETS Map
  // =========================================================================
  else if (t < 71.0) {
    sets.london.group.visible = true;
    hero.root.visible = true;
    lights.focusOn(0, 1.2, -0.6, [4.8, 9.0, 5.8], 6.8);

    const stepP = easeInOutCubic(remap(t, 61.8, 64.8));
    const hx = lerp(-1.25, -0.58, stepP);
    hero.root.position.set(hx, 0.05, -0.52);
    hero.root.rotation.y = lerp(Math.PI / 2, 0.35, remap(t, 64.2, 65.4));
    if (stepP < 0.98) {
      poseWalk(hero, (t - 61.8) * 7.2, 0.48);
    } else {
      applyBreathing(hero, t, 1.0);
    }
    setExpression(hero, 'happy');

    const cabRoll = easeOutCubic(remap(t, 63.0, 66.5));
    sets.london.cab.position.x = lerp(2.05, 0.52, cabRoll);

    const whip = easeOutCubic(remap(t, 61.5, 62.0));
    const zoom = easeInOutCubic(remap(t, 62.0, 71.0));
    camera.fov = lerp(54, 46, zoom);
    camera.updateProjectionMatrix();
    camera.position.set(lerp(-1.95, 0.06, whip), lerp(1.62, 1.54, zoom), lerp(3.45, 2.75, zoom));
    camLook.set(lerp(-1.25, 0.04, whip), lerp(1.36, 1.42, zoom), -0.75);
    camera.lookAt(camLook);

    if (t >= 66.0) {
      const pop = easeOutBack(remap(t, 66.0, 66.7), 1.35);
      viewports.hippocampusMri.group.visible = true;
      viewports.hippocampusMri.group.position.set(0.56, 1.88, -0.35);
      viewports.hippocampusMri.group.scale.setScalar(Math.max(0.01, pop * 0.80));
      viewports.hippocampusMri.group.lookAt(camera.position);
      viewports.hippocampusMri.setProgress(remap(t, 66.0, 70.8));
    }

    fx.labels.breakRoutine.setAnchor(0.0, 2.38, -0.60);
    fx.labels.breakRoutine.update(t, 62.1, 70.8, camera.position);
  }

  // =========================================================================
  // BEAT 12 (71.0s – 81.5s): Armchair — Phone Down + Real Two-Photon Cortex Replay (20x FASTER)
  // =========================================================================
  else if (t < 81.5) {
    sets.living.group.visible = true;
    sets.living.calendar.visible = false;
    sets.living.replayTrack.visible = false;
    hero.root.visible = true;
    lights.focusOn(1.05, 1.2, -0.65, [4.5, 8.8, 5.5], 5.8);

    hero.root.position.set(0.88, -0.22, -0.72);
    hero.root.rotation.y = -0.30;
    hero.legL.hip.rotation.x = -1.32;
    hero.legL.knee.rotation.x = 1.32;
    hero.legR.hip.rotation.x = -1.32;
    hero.legR.knee.rotation.x = 1.32;

    const putDownP = easeInOutCubic(remap(t, 71.5, 73.2));
    const leanBackP = easeInOutCubic(remap(t, 73.2, 74.6));
    hero.spine.rotation.x = lerp(0.12, -0.20, leanBackP);
    hero.head.rotation.x = lerp(0.15, -0.14, leanBackP);
    setExpression(hero, leanBackP > 0.6 ? 'calmSmile' : 'curious');

    if (t < 73.15) {
      hero.armR.shoulder.rotation.set(lerp(-0.95, -0.58, putDownP), lerp(-0.22, 0.45, putDownP), -0.2);
      hero.armR.elbow.rotation.set(lerp(-0.85, -0.35, putDownP), 0, 0);
      hero.armR.handSlot.add(handProps.phone);
      handProps.phone.visible = true;
      handProps.phone.rotation.set(-0.5, 0, 0);
    } else {
      sets.living.group.add(handProps.phone);
      handProps.phone.visible = true;
      handProps.phone.position.set(1.72, 0.57, -0.45);
      handProps.phone.rotation.set(-Math.PI / 2, 0.25, 0);
      hero.armR.shoulder.rotation.set(-0.32, 0, -0.22);
      hero.armR.elbow.rotation.set(-0.55, 0, 0);
    }

    sets.living.cloudGroup.position.x = 1.05 + ((t - 71.0) * 0.08) % 0.85;

    const zP = easeInOutCubic(remap(t, 71.0, 81.5));
    camera.fov = lerp(54, 48, zP);
    camera.updateProjectionMatrix();
    camera.position.set(lerp(0.68, 0.92, zP), lerp(1.56, 1.52, zP), lerp(2.42, 1.98, zP));
    camLook.set(lerp(1.06, 1.06, zP), lerp(1.36, 1.46, zP), -0.72);
    camera.lookAt(camLook);

    // Real two-photon live mouse cortex replay inside stylized 3D Toon Magnifying Lens!
    if (t >= 74.0) {
      const pop = easeOutBack(remap(t, 74.0, 74.7), 1.35);
      viewports.twoPhotonReplay.group.visible = true;
      viewports.twoPhotonReplay.group.position.set(1.32, 1.62, -0.58);
      viewports.twoPhotonReplay.group.scale.setScalar(Math.max(0.01, pop * 0.66));
      viewports.twoPhotonReplay.group.lookAt(camera.position);
      viewports.twoPhotonReplay.setProgress(remap(t, 74.0, 81.2));
    }

    fx.labels.beBored.setAnchor(1.04, 2.26, -0.68);
    fx.labels.beBored.update(t, 71.5, 81.3, camera.position);
  }

  // =========================================================================
  // BEAT 13 (81.5s – 87.2s): Sunny Garden Finale + Real Microscope Neuron Connection Viewport
  // =========================================================================
  else {
    sets.garden.group.visible = true;
    sets.garden.skyNeuronL.group.visible = false;
    sets.garden.skyNeuronR.group.visible = false;
    hero.root.visible = true;

    const walkP = easeInOutCubic(remap(t, 84.0, 87.2));
    const hz = lerp(0.45, -5.2, walkP);
    hero.root.position.set(0, 0, hz);
    lights.focusOn(0, 1.1, hz - 1.2, [5.5, 9.5, 6.2], 7.5);

    if (t < 84.0) {
      hero.root.rotation.y = 0.22;
      setExpression(hero, 'happy');
      applyBreathing(hero, t, 1.0);

      if (t < 82.9) {
        const wave = Math.sin(t * 14.0) * 0.26;
        hero.armR.shoulder.rotation.set(-2.35, 0, -0.35 + wave);
        hero.armR.elbow.rotation.set(-0.45, 0, 0);
      } else {
        const tap = Math.sin(remap(t, 82.9, 83.9) * Math.PI);
        hero.armR.shoulder.rotation.set(-1.35, -0.35 * tap, -0.32);
        hero.armR.elbow.rotation.set(-0.55, 0, 0);
        sets.garden.shareIcons.scale.setScalar(1.0 + tap * 0.28);
      }
      sets.garden.shareIcons.visible = true;
      sets.garden.shareIcons.position.y = 1.44 + Math.sin(t * 3.5) * 0.04;
    } else {
      sets.garden.shareIcons.visible = false;
      const turnP = easeInOutCubic(remap(t, 84.0, 84.6));
      hero.root.rotation.y = lerp(0.22, Math.PI, turnP);
      poseWalk(hero, (t - 84.0) * 8.5, 0.62);
      setExpression(hero, 'happy');
    }

    const sweep = easeInOutCubic(remap(t, 81.5, 87.2));
    const camZ = t < 84.0 ? lerp(3.45, 3.05, remap(t, 81.5, 84.0)) : hz + 3.25;
    camera.fov = lerp(52, 47, sweep);
    camera.updateProjectionMatrix();
    camera.position.set(lerp(0.32, 0.14, sweep), lerp(1.12, 1.28, sweep), camZ);
    camLook.set(0.06, 1.42, hz - lerp(0.6, 2.2, sweep));
    camera.lookAt(camLook);

    // Real microscope neuron connection closing shot inside stylized 3D Microscope Viewport!
    const closePop = easeOutBack(remap(t, 82.0, 82.65), 1.35);
    if (t >= 82.0) {
      viewports.closingConnect.group.visible = true;
      viewports.closingConnect.group.position.set(0.08, 2.22, hz - 0.85);
      viewports.closingConnect.group.scale.setScalar(Math.max(0.01, closePop));
      viewports.closingConnect.group.lookAt(camera.position);
      viewports.closingConnect.setProgress(remap(t, 82.0, 87.0));
    }
  }
}
