import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { stepBallPhysics } from './physicsEngine';
import { BALL_SKINS, TOWER_THEMES } from './themes';
import { SoundFX } from './sound';

const FLOOR_SPACING = 0.68;
const TWO_PI = Math.PI * 2;

function createRingArcGeometry(innerR, outerR, height, startAngle, angleLength) {
  const shape = new THREE.Shape();
  const segments = Math.max(8, Math.floor((angleLength / TWO_PI) * 40));
  shape.absarc(0, 0, outerR, startAngle, startAngle + angleLength, false);
  shape.lineTo(
    Math.cos(startAngle + angleLength) * innerR,
    Math.sin(startAngle + angleLength) * innerR
  );
  shape.absarc(0, 0, innerR, startAngle + angleLength, startAngle, true);
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: height,
    bevelEnabled: true,
    bevelThickness: 0.04,
    bevelSize: 0.03,
    bevelSegments: 2,
    curveSegments: segments,
  });
  geo.rotateX(-Math.PI / 2);
  return geo;
}

export function SpiralBounceCanvas({
  level,
  paused,
  status,
  skinCode = 'CLASSIC_BLUE',
  themeCode = 'SKY_WORLD',
  soundEnabled = true,
  onHudUpdate,
  onComplete,
  onGameOver,
}) {
  const mountRef = useRef(null);
  const isDivingRef = useRef(false);
  const pressStartRef = useRef(0);
  const smashesThisPressRef = useRef(0);

  const propsRef = useRef({ paused, status, soundEnabled, onHudUpdate, onComplete, onGameOver });
  propsRef.current = { paused, status, soundEnabled, onHudUpdate, onComplete, onGameOver };

  const stackLevel = useMemo(() => {
    if (!level?.platformConfigurations) return null;
    const count = level.platformConfigurations.length;
    const platforms = level.platformConfigurations.map((p, idx) => ({
      ...p,
      gapAngleSize: 0,
      yPosition: (count - idx) * FLOOR_SPACING + 0.6,
    }));
    return { ...level, platformConfigurations: platforms };
  }, [level]);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.code === 'Space') {
        e.preventDefault();
        if (!isDivingRef.current) {
          isDivingRef.current = true;
          pressStartRef.current = performance.now();
          smashesThisPressRef.current = 0;
        }
      }
    };
    const onKeyUp = (e) => {
      if (e.code === 'Space') isDivingRef.current = false;
    };
    const onBlur = () => {
      isDivingRef.current = false;
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', onBlur);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', onBlur);
    };
  }, []);

  useEffect(() => {
    const container = mountRef.current;
    if (!container || !stackLevel) return;

    const theme = TOWER_THEMES[themeCode] || TOWER_THEMES.SKY_WORLD;
    const skin = BALL_SKINS[skinCode] || BALL_SKINS.CLASSIC_BLUE;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(theme.bgHex);

    const width = container.clientWidth || 380;
    const height = container.clientHeight || 540;
    const camera = new THREE.PerspectiveCamera(50, width / height, 0.1, 200);

    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const ambient = new THREE.AmbientLight(0xffffff, 0.8);
    scene.add(ambient);
    const dirLight = new THREE.DirectionalLight(0xffffff, 1.3);
    dirLight.position.set(6, 25, 10);
    scene.add(dirLight);
    const pointLight = new THREE.PointLight(0xffffff, 0.9);
    scene.add(pointLight);

    // Central tower group
    const towerGroup = new THREE.Group();
    scene.add(towerGroup);

    const totalH = (stackLevel.platformCount || 15) * FLOOR_SPACING + 4;
    const pillarGeo = new THREE.CylinderGeometry(0.84, 0.84, totalH, 24);
    const pillarMat = new THREE.MeshStandardMaterial({ color: theme.pillar, roughness: 0.35, metalness: 0.15 });
    const pillarMesh = new THREE.Mesh(pillarGeo, pillarMat);
    pillarMesh.position.y = totalH / 2 - 0.5;
    towerGroup.add(pillarMesh);

    // Finish base
    const baseGeo = new THREE.CylinderGeometry(3.0, 3.0, 0.6, 32);
    const baseMat = new THREE.MeshStandardMaterial({ color: '#10B981', roughness: 0.25 });
    const baseMesh = new THREE.Mesh(baseGeo, baseMat);
    baseMesh.position.y = -0.1;
    towerGroup.add(baseMesh);

    // Platform rings mapped by floorIndex
    const floorGroups = new Map();
    const dangerMat = new THREE.MeshStandardMaterial({ color: '#171717', roughness: 0.35, metalness: 0.25 });
    const safeMats = theme.safeColors.map((c) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.25, metalness: 0.2 }));

    for (const plat of stackLevel.platformConfigurations) {
      const grp = new THREE.Group();
      grp.position.y = plat.yPosition;

      const dangers = (plat.dangerZones || []).map((d) => ({ start: d.startAngle, size: d.angleSize }));
      const sortedDangers = dangers
        .map((d) => {
          let rel = d.start % TWO_PI;
          if (rel < 0) rel += TWO_PI;
          return { rel, size: d.size };
        })
        .sort((a, b) => a.rel - b.rel);

      const safeList = [];
      let consumed = 0;
      for (const d of sortedDangers) {
        if (d.rel > consumed + 0.02) {
          safeList.push({ start: consumed, size: d.rel - consumed });
        }
        consumed = Math.max(consumed, Math.min(TWO_PI, d.rel + d.size));
      }
      if (consumed < TWO_PI - 0.02) {
        safeList.push({ start: consumed, size: TWO_PI - consumed });
      }

      const splitSafe = [];
      for (const seg of safeList) {
        const maxArc = Math.PI * 0.65;
        if (seg.size <= maxArc) {
          splitSafe.push(seg);
        } else {
          const parts = Math.ceil(seg.size / maxArc);
          const partSize = seg.size / parts;
          for (let k = 0; k < parts; k++) {
            splitSafe.push({ start: seg.start + k * partSize, size: partSize });
          }
        }
      }

      splitSafe.forEach((seg, idx) => {
        const geo = createRingArcGeometry(0.85, 2.75, 0.42, seg.start, seg.size);
        const mesh = new THREE.Mesh(geo, safeMats[idx % safeMats.length]);
        grp.add(mesh);
      });

      dangers.forEach((d) => {
        const geo = createRingArcGeometry(0.85, 2.75, 0.44, d.start, d.size);
        const mesh = new THREE.Mesh(geo, dangerMat);
        grp.add(mesh);
      });

      towerGroup.add(grp);
      floorGroups.set(plat.floorIndex, grp);
    }

    // Ball
    const ballGeo = new THREE.SphereGeometry(0.38, 28, 28);
    const ballMat = new THREE.MeshStandardMaterial({
      color: skin.color,
      emissive: skin.emissive,
      emissiveIntensity: 0.3,
      metalness: 0.35,
      roughness: 0.12,
    });
    const ballMesh = new THREE.Mesh(ballGeo, ballMat);
    const startY = (stackLevel.platformConfigurations[0]?.yPosition ?? 24) + 1.6;
    ballMesh.position.set(0, startY, 1.8);
    scene.add(ballMesh);

    // Smash beam
    const beamGeo = new THREE.CylinderGeometry(0.36, 0.2, 5.2, 14, 1, true);
    const beamMat = new THREE.MeshBasicMaterial({ color: '#FFFFFF', transparent: true, opacity: 0.42, depthWrite: false });
    const beamMesh = new THREE.Mesh(beamGeo, beamMat);
    beamMesh.position.set(0, startY + 2.6, 1.8);
    beamMesh.visible = false;
    scene.add(beamMesh);

    camera.position.set(0, startY + 4.8, 7.6);
    camera.lookAt(0, startY - 2.0, 0);

    let phys = {
      y: startY,
      vy: 0,
      combo: 0,
      highestCombo: 0,
      score: 0,
      floorsPassed: 0,
      passedSet: new Set(),
    };
    let shake = 0;
    let ended = false;
    let lastTime = performance.now();
    let rafId;

    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth || 380;
      const h = container.clientHeight || 540;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', handleResize);

    const animate = (now) => {
      const dt = Math.min((now - lastTime) / 1000, 0.04);
      lastTime = now;

      const { paused: p, status: st, soundEnabled: snd, onHudUpdate: hudCb, onComplete: compCb, onGameOver: overCb } = propsRef.current;

      if (!p && st === 'IN_PROGRESS' && !ended) {
        const holdElapsed = now - pressStartRef.current;
        const diving = Boolean(isDivingRef.current) && (smashesThisPressRef.current === 0 || holdElapsed >= 160);
        beamMesh.visible = diving;

        const rotSpeed = Math.max(1.25, stackLevel.rotationSpeed || 1.25);
        towerGroup.rotation.y += rotSpeed * dt;

        const next = stepBallPhysics(phys, dt, stackLevel.platformConfigurations, towerGroup.rotation.y, {
          speedMultiplier: stackLevel.ballSpeed || 1.0,
          ballWorldAngle: (3 * Math.PI) / 2,
          isDiving: diving,
        });
        phys = next;

        ballMesh.position.y = next.y;
        beamMesh.position.y = next.y + 2.6;
        pointLight.position.set(-5, next.y + 5, 6);

        const isFireball = next.combo >= 5;
        ballMat.color.set(isFireball ? '#FF8A00' : skin.color);
        ballMat.emissive.set(isFireball ? '#FFCA05' : skin.emissive);
        ballMat.emissiveIntensity = isFireball ? 0.85 : diving ? 0.5 : 0.25;
        ballMesh.scale.set(diving ? 0.9 : 1, diving ? 1.18 : 1, diving ? 0.9 : 1);

        const targetCamY = next.y + 4.8;
        camera.position.y += (targetCamY - camera.position.y) * Math.min(1, dt * 8);
        if (shake > 0.005) {
          camera.position.x = (Math.random() - 0.5) * shake;
          camera.position.z = 7.6 + (Math.random() - 0.5) * shake;
          shake *= 0.82;
        } else {
          camera.position.x = 0;
          camera.position.z = 7.6;
          shake = 0;
        }
        camera.lookAt(0, next.y - 2.0, 0);

        if (next.event) {
          if (next.event.type === 'BOUNCE') {
            SoundFX.bounce(snd);
          } else if (next.event.type === 'SMASH' || next.event.type === 'PASS_GAP') {
            const grp = floorGroups.get(next.event.floorIndex);
            if (grp) grp.visible = false;
            if (next.event.type === 'SMASH') {
              smashesThisPressRef.current += 1;
              if (holdElapsed < 160) phys.vy = 2.5;
              SoundFX.smash(snd);
              shake = 0.2;
            } else {
              SoundFX.passFloor(snd, next.combo);
            }
            hudCb?.({ score: next.score, combo: next.combo, floorsPassed: next.floorsPassed });
          } else if (next.event.type === 'GAME_OVER') {
            ended = true;
            SoundFX.gameOver(snd);
            isDivingRef.current = false;
            beamMesh.visible = false;
            ballMesh.visible = false;
            overCb?.({ score: next.score, floorsCompleted: next.floorsPassed, highestCombo: next.highestCombo });
          } else if (next.event.type === 'LEVEL_COMPLETE') {
            ended = true;
            SoundFX.win(snd);
            isDivingRef.current = false;
            beamMesh.visible = false;
            compCb?.({ score: next.score + 200, floorsCompleted: stackLevel.platformCount, highestCombo: next.highestCombo });
          }
        }
      }

      renderer.render(scene, camera);
      rafId = requestAnimationFrame(animate);
    };

    rafId = requestAnimationFrame(animate);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', handleResize);
      renderer.dispose();
      container.innerHTML = '';
    };
  }, [stackLevel, skinCode, themeCode]);

  const startSmash = (e) => {
    if (e.button !== undefined && e.button !== 0) return;
    isDivingRef.current = true;
    pressStartRef.current = performance.now();
    smashesThisPressRef.current = 0;
  };
  const stopSmash = () => {
    isDivingRef.current = false;
  };

  return (
    <div
      ref={mountRef}
      data-testid="spiral-bounce-canvas"
      className="w-full h-full touch-none select-none cursor-pointer"
      onPointerDown={startSmash}
      onPointerUp={stopSmash}
      onPointerLeave={stopSmash}
      onPointerCancel={stopSmash}
      onContextMenu={(e) => e.preventDefault()}
    />
  );
}
