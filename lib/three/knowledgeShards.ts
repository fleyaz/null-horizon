import * as THREE from 'three';
import { SceneConfig } from '@/lib/config/sceneConfig';
import { ExhibitId } from '@/lib/state/abyssStore';

export interface KnowledgeShardsHandle {
  group: THREE.Group;
  pickables: THREE.Object3D[];
  getShardWorldPosition: (id: ExhibitId, target: THREE.Vector3) => boolean;
  update: (
    time: number,
    dt: number,
    hoveredId: ExhibitId | null,
    activeId: ExhibitId | null,
    config: SceneConfig,
    reducedMotion: boolean
  ) => void;
  dispose: () => void;
}

const SHARD_IDS: ExhibitId[] = [
  'euler',
  'logistic-mandelbrot',
  'bsm',
  'apt',
  'transformer',
];

function createShardEtchingTexture(index: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 384;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#090d14';
    ctx.fillRect(0, 0, 256, 384);

    ctx.strokeStyle = 'rgba(125, 211, 252, 0.32)';
    ctx.lineWidth = 1.2;
    ctx.strokeRect(14, 14, 228, 356);

    // Concentric geometric diagram unique to each shard
    ctx.strokeStyle = 'rgba(230, 238, 248, 0.35)';
    const cx = 128;
    const cy = 168;
    for (let r = 20; r <= 76; r += 18) {
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Bifurcation / radial ticks
    const spokes = 4 + index * 2;
    for (let s = 0; s < spokes; s++) {
      const a = (s / spokes) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a) * 18, cy + Math.sin(a) * 18);
      ctx.lineTo(cx + Math.cos(a) * 86, cy + Math.sin(a) * 86);
      ctx.stroke();
    }

    ctx.fillStyle = 'rgba(125, 211, 252, 0.72)';
    ctx.font = '12px monospace';
    ctx.fillText(`EX_0${index + 1}`, 24, 38);
    ctx.fillText('INVARIANT', 24, 352);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

export function createKnowledgeShards(config: SceneConfig): KnowledgeShardsHandle {
  const group = new THREE.Group();
  group.name = 'KnowledgeShardsGroup';

  const pickables: THREE.Object3D[] = [];
  const disposables: { dispose: () => void }[] = [];

  interface ShardNode {
    id: ExhibitId;
    pivot: THREE.Group;
    basePos: THREE.Vector3;
    baseRotY: number;
    tiltAngle: number;
    tiltVel: number;
    lift: number;
    liftVel: number;
    frameMat: THREE.MeshBasicMaterial;
  }

  const nodes: ShardNode[] = [];
  const slabGeo = new THREE.BoxGeometry(0.92, 1.42, 0.045);
  const frameGeo = new THREE.EdgesGeometry(slabGeo);
  disposables.push(slabGeo, frameGeo);

  SHARD_IDS.forEach((id, i) => {
    // Logarithmic spiral placement above the abyss rim
    const angle = i * ((Math.PI * 2) / SHARD_IDS.length) + 0.35;
    const radius = config.shards.orbitRadius * (0.88 + i * 0.06);
    const y = config.shards.baseHeight + i * config.shards.heightStep;

    const pivot = new THREE.Group();
    pivot.name = `shard_0${i + 1}`;
    pivot.userData.exhibitId = id;
    pivot.position.set(Math.cos(angle) * radius, y, Math.sin(angle) * radius);

    const rotY = -angle + Math.PI * 0.5;
    pivot.rotation.y = rotY;

    const tex = createShardEtchingTexture(i);
    disposables.push(tex);

    const mat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#0c121b'),
      map: tex,
      roughness: 0.24,
      metalness: 0.55,
      transmission: 0.25,
      thickness: 0.2,
      transparent: true,
      opacity: 0.92,
    });
    disposables.push(mat);

    const mesh = new THREE.Mesh(slabGeo, mat);
    mesh.name = `shard_mesh_${id}`;
    mesh.userData.exhibitId = id;
    pivot.add(mesh);
    pickables.push(mesh);

    const frameMat = new THREE.MeshBasicMaterial({
      color: new THREE.Color(config.palette.signal),
      transparent: true,
      opacity: 0.35,
    });
    disposables.push(frameMat);
    const wire = new THREE.LineSegments(frameGeo, frameMat);
    pivot.add(wire);

    group.add(pivot);
    nodes.push({
      id,
      pivot,
      basePos: pivot.position.clone(),
      baseRotY: rotY,
      tiltAngle: 0,
      tiltVel: 0,
      lift: 0,
      liftVel: 0,
      frameMat,
    });
  });

  let accumulator = 0;
  const FIXED_DT = 1 / 120;

  return {
    group,
    pickables,
    getShardWorldPosition: (id: ExhibitId, target: THREE.Vector3) => {
      const found = nodes.find((n) => n.id === id);
      if (!found) return false;
      found.pivot.getWorldPosition(target);
      return true;
    },
    update: (time, dt, hoveredId, activeId, cfg, reducedMotion) => {
      const clampedDt = Math.min(dt, 0.05);
      accumulator += clampedDt;

      const k = cfg.shards.springStiffness;
      const c = cfg.shards.springDamping;

      while (accumulator >= FIXED_DT) {
        for (const node of nodes) {
          const isHovered = hoveredId === node.id;
          const isActive = activeId === node.id;
          const targetTilt = reducedMotion
            ? 0
            : isActive
              ? -cfg.shards.hoverTilt * 0.6
              : isHovered
                ? cfg.shards.hoverTilt
                : 0;
          const targetLift = reducedMotion ? 0 : isActive ? 0.32 : isHovered ? 0.16 : 0;

          const accTilt = -k * (node.tiltAngle - targetTilt) - c * node.tiltVel;
          node.tiltVel += accTilt * FIXED_DT;
          node.tiltAngle += node.tiltVel * FIXED_DT;

          const accLift = -k * (node.lift - targetLift) - c * node.liftVel;
          node.liftVel += accLift * FIXED_DT;
          node.lift += node.liftVel * FIXED_DT;
        }
        accumulator -= FIXED_DT;
      }

      nodes.forEach((node, i) => {
        const floatY = reducedMotion ? 0 : Math.sin(time * 0.65 + i * 1.3) * 0.06;
        node.pivot.position.y = node.basePos.y + floatY + node.lift;
        node.pivot.rotation.x = node.tiltAngle;
        node.pivot.rotation.y =
          node.baseRotY + (reducedMotion ? 0 : Math.sin(time * 0.25 + i) * 0.05);

        const highlight = hoveredId === node.id || activeId === node.id;
        node.frameMat.opacity = highlight ? 0.92 : 0.28;
      });
    },
    dispose: () => {
      for (const item of disposables) {
        item.dispose();
      }
    },
  };
}
