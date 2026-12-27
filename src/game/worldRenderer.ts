import {
  BossProjectile,
  CollectibleDef,
  FloatingText,
  Particle,
  PlatformDef,
  PowerId,
  WorldDef,
} from './types';

export interface LivePlatform {
  def: PlatformDef;
  x: number;
  y: number;
  prevX: number;
  prevY: number;
}

export interface LiveEnemy {
  id: string;
  x: number;
  y: number;
  w: number;
  h: number;
  kind: WorldDef['enemies'][number]['kind'];
  dir: 1 | -1;
}

export interface WorldRenderState {
  world: WorldDef;
  camX: number;
  viewW: number;
  viewH: number;
  time: number;
  platforms: LivePlatform[];
  enemies: LiveEnemy[];
  collectedIds: Set<string>;
  activatedSwitches: Set<string>;
  checkpointReached: boolean;
  bossDefeated: boolean;
  bossX: number;
  bossY: number;
  projectiles: BossProjectile[];
  particles: Particle[];
  floatingTexts: FloatingText[];
  activePowers: Partial<Record<PowerId, number>>;
  reducedMotion: boolean;
}

export function drawWorldBackdrop(ctx: CanvasRenderingContext2D, s: WorldRenderState) {
  const { world, camX, viewW, viewH, time } = s;
  const { theme } = world;

  // Sky gradient
  const sky = ctx.createLinearGradient(0, 0, 0, viewH);
  sky.addColorStop(0, theme.skyTop);
  sky.addColorStop(1, theme.skyBottom);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, viewW, viewH);

  // Subtle FinTech grid
  ctx.strokeStyle = theme.gridColor;
  ctx.lineWidth = 1;
  const gridOffset = -(camX * 0.15) % 48;
  for (let gx = gridOffset; gx < viewW; gx += 48) {
    ctx.beginPath();
    ctx.moveTo(gx, 0);
    ctx.lineTo(gx, viewH);
    ctx.stroke();
  }
  for (let gy = 0; gy < viewH; gy += 48) {
    ctx.beginPath();
    ctx.moveTo(0, gy);
    ctx.lineTo(viewW, gy);
    ctx.stroke();
  }

  // Strategic Mind time-slow atmospheric tint
  if ((s.activePowers.strategy || 0) > 0) {
    ctx.fillStyle = 'rgba(168, 85, 247, 0.11)';
    ctx.fillRect(0, 0, viewW, viewH);
  }

  // Parallax stars / data particles
  ctx.fillStyle = 'rgba(226, 232, 240, 0.35)';
  for (let i = 0; i < 36; i++) {
    const sx = ((i * 197 + 80 - camX * 0.08) % (viewW + 120) + (viewW + 120)) % (viewW + 120) - 60;
    const sy = 28 + ((i * 73) % 210);
    const r = i % 3 === 0 ? 1.8 : 1.1;
    ctx.beginPath();
    ctx.arc(sx, sy, r, 0, Math.PI * 2);
    ctx.fill();
  }

  // Parallax architecture layer (specific to each world)
  const pScroll = -(camX * 0.25);
  ctx.save();
  if (theme.backdropKind === 'campus') {
    // Stylized EMSI Tangier arches, domes & library towers
    ctx.fillStyle = 'rgba(30, 41, 59, 0.72)';
    for (let i = -1; i < 9; i++) {
      const bx = ((i * 210 + pScroll) % 1890 + 1890) % 1890 - 210;
      const bh = 135 + ((i * 47) % 80);
      ctx.fillRect(bx, viewH - 80 - bh, 145, bh);
      // Warm campus windows
      ctx.fillStyle = 'rgba(251, 191, 36, 0.25)';
      for (let wy = viewH - 65 - bh; wy < viewH - 95; wy += 24) {
        for (let wx = bx + 16; wx < bx + 125; wx += 28) {
          ctx.fillRect(wx, wy, 14, 14);
        }
      }
      ctx.fillStyle = 'rgba(30, 41, 59, 0.72)';
    }
  } else if (theme.backdropKind === 'city') {
    // Futuristic FinTech skyscrapers + animated live candlestick line
    for (let i = -1; i < 12; i++) {
      const bx = ((i * 140 + pScroll) % 1680 + 1680) % 1680 - 140;
      const bh = 150 + ((i * 63) % 170);
      ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
      ctx.fillRect(bx, viewH - 80 - bh, 96, bh);
      ctx.strokeStyle = 'rgba(6, 182, 212, 0.22)';
      ctx.lineWidth = 1;
      ctx.strokeRect(bx, viewH - 80 - bh, 96, bh);
      // Neon crown
      ctx.fillStyle = i % 2 === 0 ? 'rgba(6, 182, 212, 0.5)' : 'rgba(56, 189, 248, 0.4)';
      ctx.fillRect(bx + 10, viewH - 80 - bh + 6, 76, 3);
    }
    // Live market curve silhouette
    ctx.strokeStyle = 'rgba(34, 211, 238, 0.35)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let x = 0; x <= viewW; x += 24) {
      const y = 175 + Math.sin(x * 0.015 + time * 1.3) * 28 + Math.cos(x * 0.03 - time * 0.8) * 14;
      if (x === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
  } else if (theme.backdropKind === 'data') {
    // Neural network nodes & glowing connections
    ctx.strokeStyle = 'rgba(168, 85, 247, 0.22)';
    ctx.lineWidth = 1.2;
    const nodes: { x: number; y: number }[] = [];
    for (let i = 0; i < 14; i++) {
      const nx = ((i * 150 + pScroll * 0.7) % (viewW + 240) + (viewW + 240)) % (viewW + 240) - 120;
      const ny = 85 + ((i * 89) % 230) + Math.sin(time * 1.5 + i) * 8;
      nodes.push({ x: nx, y: ny });
    }
    for (let i = 0; i < nodes.length - 1; i++) {
      ctx.beginPath();
      ctx.moveTo(nodes[i].x, nodes[i].y);
      ctx.lineTo(nodes[i + 1].x, nodes[i + 1].y);
      ctx.stroke();
    }
    for (const n of nodes) {
      ctx.fillStyle = 'rgba(16, 185, 129, 0.65)';
      ctx.beginPath();
      ctx.arc(n.x, n.y, 4, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (theme.backdropKind === 'vault') {
    // Geometric security vault pillars & shield emblems
    for (let i = -1; i < 8; i++) {
      const bx = ((i * 220 + pScroll) % 1760 + 1760) % 1760 - 220;
      ctx.fillStyle = 'rgba(6, 78, 59, 0.25)';
      ctx.fillRect(bx, 60, 86, viewH - 140);
      ctx.strokeStyle = 'rgba(234, 179, 8, 0.22)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(bx + 43, 180, 26, 0, Math.PI * 2);
      ctx.stroke();
    }
  } else if (theme.backdropKind === 'quantum') {
    // Harmonic yield curves
    for (let c = 0; c < 3; c++) {
      ctx.strokeStyle = c === 0 ? 'rgba(99, 102, 241, 0.35)' : 'rgba(34, 211, 238, 0.22)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      for (let x = 0; x <= viewW; x += 20) {
        const y = 160 + c * 42 + Math.sin(x * 0.012 + time * (1.2 + c * 0.35) + c) * 32;
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
  } else {
    // World 6 Tower Summit — golden/aurora crystal spires
    for (let i = -1; i < 10; i++) {
      const bx = ((i * 170 + pScroll) % 1700 + 1700) % 1700 - 170;
      const bh = 180 + ((i * 53) % 150);
      const grad = ctx.createLinearGradient(bx, viewH - 80 - bh, bx, viewH - 80);
      grad.addColorStop(0, 'rgba(168, 85, 247, 0.35)');
      grad.addColorStop(1, 'rgba(15, 23, 42, 0.85)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(bx, viewH - 80);
      ctx.lineTo(bx + 38, viewH - 80 - bh);
      ctx.lineTo(bx + 76, viewH - 80);
      ctx.closePath();
      ctx.fill();
    }
  }
  ctx.restore();
}

export function drawWorldEntities(ctx: CanvasRenderingContext2D, s: WorldRenderState) {
  const { world, time, activePowers } = s;
  const financeActive = (activePowers.finance || 0) > 0;
  const dataActive = (activePowers.data || 0) > 0;
  const auditActive = (activePowers.audit || 0) > 0;

  // 1. Platforms
  for (const p of s.platforms) {
    const { def } = p;
    ctx.save();
    if (def.kind === 'finance') {
      if (financeActive) {
        ctx.fillStyle = 'rgba(245, 158, 11, 0.92)';
        ctx.strokeStyle = '#fef3c7';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.roundRect(p.x, p.y, def.w, def.h, 5);
        ctx.fill();
        ctx.stroke();
      } else {
        ctx.fillStyle = 'rgba(245, 158, 11, 0.12)';
        ctx.strokeStyle = 'rgba(245, 158, 11, 0.65)';
        ctx.lineWidth = 1.6;
        ctx.setLineDash([6, 5]);
        ctx.beginPath();
        ctx.roundRect(p.x, p.y, def.w, def.h, 5);
        ctx.fill();
        ctx.stroke();
        ctx.setLineDash([]);
      }
    } else if (def.kind === 'hidden') {
      if (dataActive) {
        ctx.fillStyle = 'rgba(6, 182, 212, 0.88)';
        ctx.strokeStyle = '#cffafe';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.roundRect(p.x, p.y, def.w, def.h, 5);
        ctx.fill();
        ctx.stroke();
      } else {
        ctx.fillStyle = 'rgba(6, 182, 212, 0.08)';
        ctx.strokeStyle = 'rgba(34, 211, 238, 0.35)';
        ctx.lineWidth = 1.2;
        ctx.setLineDash([4, 6]);
        ctx.beginPath();
        ctx.roundRect(p.x, p.y, def.w, def.h, 5);
        ctx.fill();
        ctx.stroke();
        ctx.setLineDash([]);
      }
    } else if (def.kind === 'bounce') {
      ctx.fillStyle = '#0ea5e9';
      ctx.beginPath();
      ctx.roundRect(p.x, p.y, def.w, def.h, 6);
      ctx.fill();
      ctx.fillStyle = '#e0f2fe';
      ctx.fillRect(p.x + 8, p.y + 3, def.w - 16, 4);
    } else if (def.kind === 'oneway') {
      ctx.fillStyle = 'rgba(30, 41, 59, 0.92)';
      ctx.beginPath();
      ctx.roundRect(p.x, p.y, def.w, def.h, 4);
      ctx.fill();
      ctx.fillStyle = world.theme.secondary;
      ctx.fillRect(p.x + 2, p.y, def.w - 4, 3);
    } else if (def.kind === 'moving' || def.kind === 'wave') {
      ctx.fillStyle = '#1e293b';
      ctx.strokeStyle = world.theme.accent;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(p.x, p.y, def.w, def.h, 5);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = world.theme.accent;
      ctx.fillRect(p.x + 6, p.y + 4, def.w - 12, 3);
    } else {
      // Solid ground / blocks
      ctx.fillStyle = world.theme.groundFill;
      ctx.fillRect(p.x, p.y, def.w, def.h);
      ctx.fillStyle = world.theme.groundTop;
      ctx.fillRect(p.x, p.y, def.w, 4);
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.16)';
      ctx.lineWidth = 1;
      ctx.strokeRect(p.x, p.y, def.w, def.h);
    }

    if (def.label) {
      ctx.fillStyle =
        (def.kind === 'finance' && financeActive) || (def.kind === 'hidden' && dataActive)
          ? '#0f172a'
          : 'rgba(226, 232, 240, 0.85)';
      ctx.font = 'bold 9px ui-monospace, SFMono-Regular, monospace';
      ctx.textAlign = 'center';
      ctx.fillText(def.label, p.x + def.w / 2, p.y + 12);
    }
    ctx.restore();
  }

  // 2. Portals
  for (const port of world.portals) {
    ctx.save();
    const pulse = 1 + Math.sin(time * 5) * 0.08;
    const grad = ctx.createRadialGradient(port.x, port.y, 4, port.x, port.y, 28 * pulse);
    grad.addColorStop(0, '#ffffff');
    grad.addColorStop(0.45, port.color);
    grad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.ellipse(port.x, port.y, 22 * pulse, 30 * pulse, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.ellipse(port.x, port.y, 14, 22, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  // 3. Checkpoints
  for (const cp of world.checkpoints) {
    ctx.save();
    ctx.strokeStyle = '#94a3b8';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(cp.x, cp.y);
    ctx.lineTo(cp.x, cp.y - 54);
    ctx.stroke();
    ctx.fillStyle = s.checkpointReached ? '#10b981' : '#f59e0b';
    ctx.beginPath();
    ctx.moveTo(cp.x, cp.y - 54);
    ctx.lineTo(cp.x + 28, cp.y - 44);
    ctx.lineTo(cp.x, cp.y - 34);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  // 4. Hazards
  for (const h of world.hazards) {
    ctx.save();
    if (h.kind === 'spike') {
      ctx.fillStyle = '#ef4444';
      const count = Math.max(2, Math.floor(h.w / 14));
      const step = h.w / count;
      for (let i = 0; i < count; i++) {
        ctx.beginPath();
        ctx.moveTo(h.x + i * step, h.y + h.h);
        ctx.lineTo(h.x + (i + 0.5) * step, h.y);
        ctx.lineTo(h.x + (i + 1) * step, h.y + h.h);
        ctx.closePath();
        ctx.fill();
      }
    } else if (h.kind === 'laser') {
      const disabled = auditActive;
      ctx.fillStyle = disabled ? 'rgba(148, 163, 184, 0.25)' : 'rgba(239, 68, 68, 0.85)';
      ctx.fillRect(h.x, h.y, h.w, h.h);
      if (!disabled) {
        ctx.fillStyle = '#fecaca';
        ctx.fillRect(h.x + h.w / 2 - 2, h.y, 4, h.h);
      }
    } else if (h.kind === 'hidden_trap') {
      if (auditActive) {
        // Revealed and neutralized!
        ctx.strokeStyle = '#facc15';
        ctx.fillStyle = 'rgba(250, 204, 21, 0.22)';
        ctx.lineWidth = 1.5;
        ctx.fillRect(h.x, h.y, h.w, h.h);
        ctx.strokeRect(h.x, h.y, h.w, h.h);
        ctx.fillStyle = '#fef08a';
        ctx.font = 'bold 9px ui-monospace, monospace';
        ctx.textAlign = 'center';
        ctx.fillText('NEUTRALIZED', h.x + h.w / 2, h.y + 12);
      } else {
        // Subtle shimmer hint
        ctx.fillStyle = 'rgba(239, 68, 68, 0.22)';
        ctx.fillRect(h.x, h.y + h.h - 4, h.w, 4);
      }
    } else if (h.kind === 'barrier') {
      if (auditActive) {
        ctx.strokeStyle = 'rgba(250, 204, 21, 0.45)';
        ctx.setLineDash([4, 4]);
        ctx.strokeRect(h.x, h.y, h.w, h.h);
        ctx.setLineDash([]);
      } else {
        ctx.fillStyle = 'rgba(239, 68, 68, 0.72)';
        ctx.fillRect(h.x, h.y, h.w, h.h);
        ctx.strokeStyle = '#fca5a5';
        ctx.lineWidth = 2;
        ctx.strokeRect(h.x, h.y, h.w, h.h);
      }
    }
    ctx.restore();
  }

  // 5. Boss / Logic Switch Nodes
  for (const sw of world.switches) {
    const active = s.activatedSwitches.has(sw.id);
    ctx.save();
    ctx.translate(sw.x, sw.y);
    ctx.fillStyle = active ? '#10b981' : '#f59e0b';
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(-14, -14, 28, 28, 7);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#0f172a';
    ctx.font = 'bold 9px ui-monospace, monospace';
    ctx.textAlign = 'center';
    ctx.fillText(active ? 'OK' : 'ON', 0, 3);

    ctx.fillStyle = active ? '#6ee7b7' : '#fde68a';
    ctx.font = 'bold 9px ui-monospace, monospace';
    ctx.fillText(sw.label, 0, -20);
    ctx.restore();
  }

  // 6. Collectibles (Coins, Crystals, Relics)
  for (const col of world.collectibles) {
    if (s.collectedIds.has(col.id)) continue;
    if (col.hiddenUntilDataVision && !dataActive) {
      // Subtle sparkle hint
      ctx.save();
      ctx.fillStyle = 'rgba(34, 211, 238, 0.25)';
      ctx.beginPath();
      ctx.arc(col.x, col.y, 4 + Math.sin(time * 5) * 1.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      continue;
    }
    drawCollectible(ctx, col, time, world.theme.accent);
  }

  // 7. Enemies
  for (const e of s.enemies) {
    ctx.save();
    const cx = e.x + e.w / 2;
    const cy = e.y + e.h / 2 + Math.sin(time * 5 + e.x * 0.02) * 3;
    ctx.translate(cx, cy);

    const color =
      e.kind === 'drone'
        ? '#f97316'
        : e.kind === 'crash_orb'
        ? '#ef4444'
        : e.kind === 'glitch'
        ? '#c084fc'
        : e.kind === 'risk_pulse'
        ? '#facc15'
        : '#f43f5e';

    ctx.fillStyle = '#0f172a';
    ctx.strokeStyle = color;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.arc(0, 0, e.w / 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Glowing core eye
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(e.dir * 4, -1, 4.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // 8. World Boss Entity
  if (!s.bossDefeated) {
    const b = world.boss;
    ctx.save();
    ctx.translate(s.bossX, s.bossY);
    const pulse = 1 + Math.sin(time * 4) * 0.07;

    // Outer boss halo
    const grad = ctx.createRadialGradient(0, 0, 10, 0, 0, b.w * 0.85 * pulse);
    grad.addColorStop(0, b.color);
    grad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(0, 0, b.w * 0.85 * pulse, 0, Math.PI * 2);
    ctx.fill();

    // Boss core polygon
    ctx.fillStyle = '#0f172a';
    ctx.strokeStyle = b.color;
    ctx.lineWidth = 3;
    ctx.beginPath();
    for (let i = 0; i < 6; i++) {
      const ang = (Math.PI / 3) * i + time * 0.8;
      const rx = Math.cos(ang) * (b.w * 0.46);
      const ry = Math.sin(ang) * (b.h * 0.46);
      if (i === 0) ctx.moveTo(rx, ry);
      else ctx.lineTo(rx, ry);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Core eye
    ctx.fillStyle = b.color;
    ctx.beginPath();
    ctx.arc(0, 0, 9, 0, Math.PI * 2);
    ctx.fill();

    // Boss label
    ctx.fillStyle = '#f8fafc';
    ctx.font = 'bold 10px ui-monospace, monospace';
    ctx.textAlign = 'center';
    ctx.fillText(b.name.en, 0, -b.h * 0.62);
    ctx.restore();
  }

  // 9. Boss Projectiles
  for (const proj of s.projectiles) {
    ctx.save();
    ctx.fillStyle = proj.color;
    ctx.beginPath();
    ctx.arc(proj.x, proj.y, proj.r, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 1.4;
    ctx.stroke();
    ctx.restore();
  }

  // 10. Goal Portal (Locked until Boss defeated!)
  const g = world.goal;
  ctx.save();
  const gx = g.x + g.w / 2;
  const gy = g.y + g.h / 2;
  if (s.bossDefeated) {
    const grad = ctx.createRadialGradient(gx, gy, 6, gx, gy, 46);
    grad.addColorStop(0, '#ffffff');
    grad.addColorStop(0.45, world.theme.accent);
    grad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.ellipse(gx, gy, 30, 46, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.ellipse(gx, gy, 20, 36, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 10px ui-monospace, monospace';
    ctx.textAlign = 'center';
    ctx.fillText('NEXT WORLD', gx, g.y - 10);
  } else {
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.45)';
    ctx.lineWidth = 2;
    ctx.setLineDash([5, 5]);
    ctx.beginPath();
    ctx.ellipse(gx, gy, 20, 36, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = 'rgba(148, 163, 184, 0.8)';
    ctx.font = 'bold 9px ui-monospace, monospace';
    ctx.textAlign = 'center';
    ctx.fillText('LOCKED · 3 NODES', gx, g.y - 10);
  }
  ctx.restore();

  // 11. Particles
  for (const pt of s.particles) {
    ctx.save();
    ctx.globalAlpha = Math.max(0, pt.life / pt.maxLife);
    ctx.fillStyle = pt.color;
    ctx.beginPath();
    ctx.arc(pt.x, pt.y, pt.size, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // 12. Floating Texts
  for (const ft of s.floatingTexts) {
    ctx.save();
    ctx.globalAlpha = Math.max(0, ft.life / ft.maxLife);
    ctx.fillStyle = ft.color;
    ctx.font = 'bold 12px ui-monospace, SFMono-Regular, monospace';
    ctx.textAlign = 'center';
    ctx.fillText(ft.text, ft.x, ft.y);
    ctx.restore();
  }
}

function drawCollectible(
  ctx: CanvasRenderingContext2D,
  col: CollectibleDef,
  time: number,
  accent: string
) {
  const bob = Math.sin(time * 4 + col.x * 0.03) * 4;
  ctx.save();
  ctx.translate(col.x, col.y + bob);

  if (col.kind === 'crystal') {
    // Glowing diamond Skill Crystal
    const grad = ctx.createRadialGradient(0, 0, 2, 0, 0, 26);
    grad.addColorStop(0, '#ffffff');
    grad.addColorStop(0.5, accent);
    grad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(0, 0, 26, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = accent;
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, -16);
    ctx.lineTo(12, 0);
    ctx.lineTo(0, 16);
    ctx.lineTo(-12, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (col.kind === 'relic') {
    // Golden CV Bonus Relic Star Emblem
    ctx.fillStyle = 'rgba(250, 204, 21, 0.25)';
    ctx.beginPath();
    ctx.arc(0, 0, 18, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#facc15';
    ctx.strokeStyle = '#fef9c3';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.roundRect(-10, -12, 20, 24, 4);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#0f172a';
    ctx.font = 'bold 9px ui-monospace, monospace';
    ctx.textAlign = 'center';
    ctx.fillText('CV', 0, 3);
  } else {
    // Financial data shard / coin
    ctx.fillStyle = '#38bdf8';
    ctx.strokeStyle = '#e0f2fe';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.arc(0, 0, 7.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  ctx.restore();
}
