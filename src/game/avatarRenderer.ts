import { NpcDef, PlayerAnimState, PowerId, POWER_MAP } from './types';

export interface AvatarRenderParams {
  x: number;
  y: number;
  w: number;
  h: number;
  facing: 1 | -1;
  animState: PlayerAnimState;
  animTime: number;
  invulnTimer: number;
  activePowers: Partial<Record<PowerId, number>>;
  dashTrail: { x: number; y: number; alpha: number }[];
}

/**
 * Draws the stylized 2D playable Douae Rahmani avatar:
 * Long dark flowing hair, tailored ivory blazer with gold button, dark trousers,
 * expressive eyes, and active FinTech power auras.
 */
export function drawDouaeAvatar(ctx: CanvasRenderingContext2D, p: AvatarRenderParams) {
  // Quantitative Dash afterimages
  for (const ghost of p.dashTrail) {
    ctx.save();
    ctx.globalAlpha = ghost.alpha * 0.42;
    ctx.fillStyle = '#818cf8';
    ctx.beginPath();
    ctx.roundRect(ghost.x + 4, ghost.y + 4, p.w - 8, p.h - 6, 10);
    ctx.fill();
    ctx.restore();
  }

  // Blink during brief invulnerability
  if (p.invulnTimer > 0 && Math.floor(p.invulnTimer * 16) % 2 === 0) {
    return;
  }

  const cx = p.x + p.w / 2;
  const cy = p.y + p.h / 2;
  const t = p.animTime;

  // Active Power Auras (behind/around character)
  if ((p.activePowers.risk || 0) > 0) {
    ctx.save();
    const pulse = 1 + Math.sin(t * 9) * 0.06;
    const grad = ctx.createRadialGradient(cx, cy, 8, cx, cy, 34 * pulse);
    grad.addColorStop(0, 'rgba(16, 185, 129, 0.08)');
    grad.addColorStop(0.75, 'rgba(16, 185, 129, 0.25)');
    grad.addColorStop(1, 'rgba(52, 211, 153, 0.65)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(cx, cy, 34 * pulse, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(110, 231, 183, 0.85)';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.restore();
  }

  if ((p.activePowers.data || 0) > 0) {
    ctx.save();
    const radius = 26 + ((t * 55) % 42);
    ctx.strokeStyle = `rgba(34, 211, 238, ${Math.max(0, 0.65 - (radius - 26) / 64)})`;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  if ((p.activePowers.audit || 0) > 0) {
    ctx.save();
    ctx.translate(cx, cy - 4);
    const angle = Math.sin(t * 5) * 0.35;
    ctx.rotate(p.facing === 1 ? angle : Math.PI - angle);
    const beam = ctx.createLinearGradient(0, 0, 125, 0);
    beam.addColorStop(0, 'rgba(250, 204, 21, 0.45)');
    beam.addColorStop(1, 'rgba(250, 204, 21, 0)');
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(125, -26);
    ctx.lineTo(125, 26);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  if ((p.activePowers.strategy || 0) > 0) {
    ctx.save();
    ctx.strokeStyle = 'rgba(168, 85, 247, 0.6)';
    ctx.lineWidth = 1.6;
    ctx.setLineDash([5, 4]);
    ctx.beginPath();
    ctx.arc(cx, cy, 30, t * 2, t * 2 + Math.PI * 1.6);
    ctx.stroke();
    ctx.restore();
  }

  if ((p.activePowers.finance || 0) > 0) {
    ctx.save();
    ctx.fillStyle = 'rgba(245, 158, 11, 0.16)';
    ctx.beginPath();
    ctx.arc(cx, cy, 28 + Math.sin(t * 8) * 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  ctx.save();
  ctx.translate(cx, p.y + p.h);
  ctx.scale(p.facing, 1);

  // Subtle animation offsets
  const breathe = p.animState === 'idle' ? Math.sin(t * 3.5) * 1.3 : 0;
  const runCycle = p.animState === 'run' ? Math.sin(t * 14) : 0;
  const jumpStretch = p.animState === 'jump' ? 1.05 : p.animState === 'fall' ? 0.97 : 1;
  const victoryHop = p.animState === 'victory' ? Math.abs(Math.sin(t * 6)) * -6 : 0;
  const hurtTilt = p.animState === 'hurt' ? -0.18 : 0;

  ctx.translate(0, victoryHop);
  ctx.rotate(hurtTilt);
  ctx.scale(1 / Math.sqrt(jumpStretch), jumpStretch);

  // Ground shadow
  ctx.fillStyle = 'rgba(2, 6, 23, 0.35)';
  ctx.beginPath();
  ctx.ellipse(0, 0, 12, 3.2, 0, 0, Math.PI * 2);
  ctx.fill();

  // Legs (dark tailored trousers + sleek dark loafers)
  const legSwingL = p.animState === 'run' ? runCycle * 6.5 : p.animState === 'jump' ? -4 : 0;
  const legSwingR = p.animState === 'run' ? -runCycle * 6.5 : p.animState === 'jump' ? 4 : 0;

  ctx.strokeStyle = '#1e293b';
  ctx.lineWidth = 4.8;
  ctx.lineCap = 'round';

  // Back leg
  ctx.beginPath();
  ctx.moveTo(-2.5, -18);
  ctx.lineTo(-3 + legSwingL, -4);
  ctx.stroke();
  // Front leg
  ctx.beginPath();
  ctx.moveTo(2.5, -18);
  ctx.lineTo(3 + legSwingR, -4);
  ctx.stroke();

  // Shoes
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(-5.5 + legSwingL, -4.5, 6.5, 3.5);
  ctx.fillRect(0.5 + legSwingR, -4.5, 6.5, 3.5);

  // Back flowing dark hair (behind torso)
  const hairWave =
    p.animState === 'run'
      ? -5 - Math.sin(t * 14) * 2.5
      : p.animState === 'jump' || p.animState === 'fall'
      ? -6
      : Math.sin(t * 3) * 1.5;

  ctx.fillStyle = '#1b141a';
  ctx.beginPath();
  ctx.moveTo(-5, -42 + breathe);
  ctx.quadraticCurveTo(-13 + hairWave * 0.4, -32 + breathe, -10 + hairWave, -20 + breathe);
  ctx.quadraticCurveTo(-4 + hairWave * 0.4, -18 + breathe, 1, -24 + breathe);
  ctx.closePath();
  ctx.fill();

  // Tailored Ivory Blazer Torso
  ctx.fillStyle = '#f8fafc';
  ctx.beginPath();
  ctx.roundRect(-8.5, -33 + breathe, 17, 17, 4);
  ctx.fill();

  // Inner dark silk top (V-neck)
  ctx.fillStyle = '#0f172a';
  ctx.beginPath();
  ctx.moveTo(-2.5, -33 + breathe);
  ctx.lineTo(3.5, -33 + breathe);
  ctx.lineTo(1, -24 + breathe);
  ctx.closePath();
  ctx.fill();

  // Gold blazer lapel accents & signature gold button
  ctx.strokeStyle = '#cbd5e1';
  ctx.lineWidth = 1;
  ctx.strokeRect(-8.5, -33 + breathe, 17, 17);
  ctx.fillStyle = '#f59e0b';
  ctx.beginPath();
  ctx.arc(2.2, -23.5 + breathe, 1.4, 0, Math.PI * 2);
  ctx.fill();

  // Cyan FinTech collar pin
  ctx.fillStyle = '#22d3ee';
  ctx.beginPath();
  ctx.arc(-4.2, -28 + breathe, 1.3, 0, Math.PI * 2);
  ctx.fill();

  // Arms
  const armSwing = p.animState === 'run' ? -runCycle * 6 : p.animState === 'victory' ? -10 : 0;
  const raiseArm = p.animState === 'victory' || p.animState === 'collect' || p.animState === 'power';
  ctx.strokeStyle = '#e2e8f0';
  ctx.lineWidth = 3.8;
  ctx.beginPath();
  ctx.moveTo(4, -30 + breathe);
  if (raiseArm) {
    ctx.lineTo(11, -39 + breathe);
  } else {
    ctx.lineTo(6 + armSwing * 0.6, -20 + breathe);
  }
  ctx.stroke();

  // Hand
  ctx.fillStyle = '#f1c7a6';
  ctx.beginPath();
  if (raiseArm) {
    ctx.arc(11.5, -39.5 + breathe, 2.3, 0, Math.PI * 2);
  } else {
    ctx.arc(6.5 + armSwing * 0.6, -19.5 + breathe, 2.2, 0, Math.PI * 2);
  }
  ctx.fill();

  // Neck
  ctx.fillStyle = '#e8b996';
  ctx.fillRect(-2, -36.5 + breathe, 4.5, 4.5);

  // Head
  ctx.fillStyle = '#f3cba9';
  ctx.beginPath();
  ctx.arc(0.5, -42 + breathe, 8.2, 0, Math.PI * 2);
  ctx.fill();

  // Hair crown & side framing
  ctx.fillStyle = '#1b141a';
  ctx.beginPath();
  ctx.arc(-0.5, -43.5 + breathe, 8.6, Math.PI * 0.9, Math.PI * 2.08);
  ctx.lineTo(7, -43 + breathe);
  ctx.quadraticCurveTo(2, -46 + breathe, -5, -42 + breathe);
  ctx.quadraticCurveTo(-8.5, -37 + breathe, -7, -33 + breathe);
  ctx.lineTo(-9.5, -38 + breathe);
  ctx.closePath();
  ctx.fill();

  // Subtle hair highlight
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.25)';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.arc(-1, -44 + breathe, 6.2, Math.PI * 1.15, Math.PI * 1.75);
  ctx.stroke();

  // Expressive Eye & Determined Brow
  ctx.fillStyle = '#0f172a';
  ctx.beginPath();
  ctx.arc(4.2, -42 + breathe, 1.35, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(4.6, -42.4 + breathe, 0.45, 0, Math.PI * 2);
  ctx.fill();

  // Confident subtle smile
  ctx.strokeStyle = '#9a5a44';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.arc(4.2, -39.2 + breathe, 1.8, 0.15 * Math.PI, 0.78 * Math.PI);
  ctx.stroke();

  // Sparkle ring when collecting / using power
  if (p.animState === 'collect' || p.animState === 'power') {
    const activeId = (Object.keys(p.activePowers)[0] as PowerId | undefined);
    const sparkleColor = activeId ? POWER_MAP[activeId].color : '#38bdf8';
    ctx.strokeStyle = sparkleColor;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.arc(11.5, -39.5 + breathe, 5 + Math.sin(t * 20) * 2, 0, Math.PI * 2);
    ctx.stroke();
  }

  ctx.restore();
}

export function drawNpc(
  ctx: CanvasRenderingContext2D,
  npc: NpcDef,
  time: number,
  isNear: boolean
) {
  const bob = Math.sin(time * 2.5) * 1.5;
  ctx.save();
  ctx.translate(npc.x, npc.y);

  // Shadow
  ctx.fillStyle = 'rgba(2, 6, 23, 0.35)';
  ctx.beginPath();
  ctx.ellipse(0, 0, 11, 3, 0, 0, Math.PI * 2);
  ctx.fill();

  // Coat / Suit
  ctx.fillStyle = '#1e293b';
  ctx.beginPath();
  ctx.roundRect(-8, -32 + bob, 16, 28, 4);
  ctx.fill();
  ctx.strokeStyle = npc.accent;
  ctx.lineWidth = 1.5;
  ctx.stroke();

  // Head
  ctx.fillStyle = '#e5bfa0';
  ctx.beginPath();
  ctx.arc(0, -40 + bob, 7.5, 0, Math.PI * 2);
  ctx.fill();

  // Hair / Visor
  ctx.fillStyle = '#334155';
  ctx.beginPath();
  ctx.arc(0, -42 + bob, 7.8, Math.PI, Math.PI * 2);
  ctx.fill();

  // Eyes
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(-3.5, -40 + bob, 1.8, 1.8);
  ctx.fillRect(1.5, -40 + bob, 1.8, 1.8);

  // Floating [E] Interaction prompt when near
  if (isNear) {
    const promptY = -58 + Math.sin(time * 6) * 2.5;
    ctx.fillStyle = 'rgba(15, 23, 42, 0.9)';
    ctx.strokeStyle = npc.accent;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.roundRect(-34, promptY - 11, 68, 19, 6);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#f8fafc';
    ctx.font = 'bold 10px ui-monospace, SFMono-Regular, monospace';
    ctx.textAlign = 'center';
    ctx.fillText('[E] ' + npc.name.split(' ')[0], 0, promptY + 2);
  }

  ctx.restore();
}
