import { drawDouaeAvatar, drawNpc } from './avatarRenderer';
import {
  playQuestCoin,
  playQuestCrystal,
  playQuestHurt,
  playQuestJump,
  playQuestPortal,
  playQuestPower,
  playQuestSwitch,
  playQuestVictory,
  startQuestMusic,
  stopQuestMusic,
} from './gameAudio';
import {
  ActiveDialogue,
  BossProjectile,
  FloatingText,
  HudSnapshot,
  Particle,
  PlayerAnimState,
  PowerId,
  POWER_MAP,
  QuestSettings,
  WorldDef,
  WorldId,
} from './types';
import { drawWorldBackdrop, drawWorldEntities, LiveEnemy, LivePlatform } from './worldRenderer';
import { getWorldById } from './worlds';

export interface EngineCallbacks {
  onHudUpdate: (snapshot: HudSnapshot) => void;
  onCrystalUnlocked: (powerId: PowerId) => void;
  onRelicCollected: (relicId: string, projectId?: string) => void;
  onWorldClear: (info: {
    worldId: WorldId;
    score: number;
    xp: number;
    elapsedSec: number;
    crystalCollected: boolean;
    relicCollected: boolean;
    isGrandFinale: boolean;
  }) => void;
  onGameOver: (info: { worldId: WorldId; score: number }) => void;
}

const VIEW_W = 960;
const VIEW_H = 540;
const FIXED_DT = 1 / 60;
const GRAVITY = 1380;
const MOVE_ACCEL = 2300;
const MOVE_FRICTION = 2100;
const MAX_SPEED = 290;
const JUMP_VEL = -580;
const BOUNCE_VEL = -760;
const COYOTE_TIME = 0.11;
const JUMP_BUFFER = 0.12;
const DASH_SPEED = 670;

export class DouaeQuestEngine {
  private ctx: CanvasRenderingContext2D;
  private world: WorldDef;
  private settings: QuestSettings;
  private callbacks: EngineCallbacks;

  private rafId: number | null = null;
  private lastTs = 0;
  private accumulator = 0;
  private hudTimer = 0;

  // Player state
  private px = 70;
  private py = 390;
  private vx = 0;
  private vy = 0;
  private readonly pw = 28;
  private readonly ph = 50;
  private facing: 1 | -1 = 1;
  private onGround = false;
  private coyoteTimer = 0;
  private jumpBuffer = 0;
  private invulnTimer = 0;
  private hurtTimer = 0;
  private collectAnimTimer = 0;
  private powerAnimTimer = 0;
  private dashTimer = 0;
  private portalCooldown = 0;
  private animTime = 0;
  private dashTrail: { x: number; y: number; alpha: number }[] = [];

  // Progression & combat
  private lives = 4;
  private readonly maxLives = 4;
  private score = 0;
  private xp = 0;
  private elapsedSec = 0;
  private respawnX = 70;
  private respawnY = 390;
  private checkpointReached = false;

  // Powers
  private powersUnlocked: Set<PowerId> = new Set();
  private activePowers: Partial<Record<PowerId, number>> = {};
  private cooldowns: Partial<Record<PowerId, number>> = {};

  // World live entities
  private platforms: LivePlatform[] = [];
  private enemies: LiveEnemy[] = [];
  private collectedIds: Set<string> = new Set();
  private activatedSwitches: Set<string> = new Set();
  private bossX = 0;
  private bossY = 0;
  private bossFireTimer = 1.6;
  private bossDefeated = false;
  private projectiles: BossProjectile[] = [];
  private particles: Particle[] = [];
  private floatingTexts: FloatingText[] = [];

  // Camera & UI state
  private camX = 0;
  private time = 0;
  private status: HudSnapshot['status'] = 'playing';
  private dialogue: ActiveDialogue | null = null;
  private nearNpcId: string | null = null;

  // Inputs
  private keys = {
    left: false,
    right: false,
    jumpHeld: false,
  };

  constructor(
    canvas: HTMLCanvasElement,
    worldId: WorldId,
    initialPowers: PowerId[],
    settings: QuestSettings,
    callbacks: EngineCallbacks
  ) {
    const context = canvas.getContext('2d');
    if (!context) throw new Error('2D canvas context unavailable');
    this.ctx = context;
    this.world = getWorldById(worldId);
    this.settings = { ...settings };
    this.callbacks = callbacks;

    // Unlock powers from previous worlds + already collected crystals
    initialPowers.forEach((p) => this.powersUnlocked.add(p));
    // Also grant previous worlds' powers so jumping into World 2-6 directly (e.g. Mode Jury) is always playable!
    const orderedPowers: PowerId[] = ['finance', 'data', 'risk', 'audit', 'quant', 'strategy'];
    for (let i = 0; i < worldId - 1; i++) {
      this.powersUnlocked.add(orderedPowers[i]);
    }

    this.resetWorldState();
  }

  private resetWorldState() {
    this.px = this.world.spawn.x;
    this.py = this.world.spawn.y;
    this.respawnX = this.world.spawn.x;
    this.respawnY = this.world.spawn.y;
    this.vx = 0;
    this.vy = 0;
    this.facing = 1;
    this.onGround = false;
    this.coyoteTimer = 0;
    this.jumpBuffer = 0;
    this.invulnTimer = 0;
    this.hurtTimer = 0;
    this.dashTimer = 0;
    this.portalCooldown = 0;
    this.lives = this.maxLives;
    this.score = 0;
    this.xp = 0;
    this.elapsedSec = 0;
    this.checkpointReached = false;
    this.activePowers = {};
    this.cooldowns = {};
    this.collectedIds.clear();
    this.activatedSwitches.clear();
    this.bossX = this.world.boss.x;
    this.bossY = this.world.boss.y;
    this.bossFireTimer = 1.6;
    this.bossDefeated = false;
    this.projectiles = [];
    this.particles = [];
    this.floatingTexts = [];
    this.dashTrail = [];
    this.camX = 0;
    this.time = 0;
    this.status = 'playing';
    this.dialogue = null;

    this.platforms = this.world.platforms.map((def) => ({
      def,
      x: def.x,
      y: def.y,
      prevX: def.x,
      prevY: def.y,
    }));

    this.enemies = this.world.enemies.map((e) => ({
      id: e.id,
      x: e.x,
      y: e.y,
      w: e.w,
      h: e.h,
      kind: e.kind,
      dir: 1,
    }));
  }

  public start() {
    if (this.rafId !== null) return;
    this.lastTs = performance.now();
    startQuestMusic(this.world.id, this.settings.musicEnabled);
    this.emitHud();
    const loop = (ts: number) => {
      const dt = Math.min(0.05, Math.max(0, (ts - this.lastTs) / 1000));
      this.lastTs = ts;

      if (this.status === 'playing' && !this.dialogue) {
        this.accumulator += dt;
        while (this.accumulator >= FIXED_DT) {
          this.step(FIXED_DT);
          this.accumulator -= FIXED_DT;
        }
      } else {
        this.animTime += dt;
      }

      this.render();

      this.hudTimer += dt;
      if (this.hudTimer >= 0.08) {
        this.hudTimer = 0;
        this.emitHud();
      }

      this.rafId = requestAnimationFrame(loop);
    };
    this.rafId = requestAnimationFrame(loop);
  }

  public stop() {
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
    stopQuestMusic();
  }

  public updateSettings(next: QuestSettings) {
    const musicChanged = next.musicEnabled !== this.settings.musicEnabled;
    this.settings = { ...next };
    if (musicChanged) {
      if (next.musicEnabled) startQuestMusic(this.world.id, true);
      else stopQuestMusic();
    }
  }

  public setPaused(paused: boolean) {
    if (this.status !== 'playing' && this.status !== 'paused') return;
    this.status = paused ? 'paused' : 'playing';
    this.emitHud();
  }

  public retryWorld() {
    this.resetWorldState();
    this.emitHud();
  }

  public setInput(control: 'left' | 'right' | 'jump', pressed: boolean) {
    if (control === 'left') this.keys.left = pressed;
    if (control === 'right') this.keys.right = pressed;
    if (control === 'jump') {
      if (pressed && !this.keys.jumpHeld) {
        this.jumpBuffer = JUMP_BUFFER;
      }
      if (!pressed && this.vy < -220) {
        // Variable jump height (Celeste-style crisp short hop)
        this.vy *= 0.56;
      }
      this.keys.jumpHeld = pressed;
    }
  }

  public triggerInteract() {
    if (this.status !== 'playing') return;
    if (this.dialogue) {
      if (this.dialogue.index + 1 < this.dialogue.lines.length) {
        this.dialogue = { ...this.dialogue, index: this.dialogue.index + 1 };
      } else {
        this.dialogue = null;
      }
      this.emitHud();
      return;
    }
    if (this.nearNpcId) {
      const npc = this.world.npcs.find((n) => n.id === this.nearNpcId);
      if (npc) {
        this.dialogue = {
          speaker: npc.name,
          role: npc.role,
          lines: npc.lines,
          index: 0,
        };
        this.emitHud();
      }
    }
  }

  public triggerPower(powerId: PowerId) {
    if (this.status !== 'playing' || this.dialogue) return;
    if (!this.powersUnlocked.has(powerId)) return;
    if ((this.cooldowns[powerId] || 0) > 0) return;

    const def = POWER_MAP[powerId];
    this.activePowers[powerId] = def.duration;
    this.cooldowns[powerId] = def.cooldown;
    this.powerAnimTimer = 0.35;
    playQuestPower(this.settings.soundEnabled);

    if (powerId === 'quant') {
      this.dashTimer = def.duration;
      this.vx = this.facing * DASH_SPEED;
      this.vy = 0;
    }

    this.spawnParticles(this.px + this.pw / 2, this.py + this.ph / 2, def.color, 14);
    this.addFloatingText(this.px + this.pw / 2, this.py - 12, def.name.en.toUpperCase(), def.color);
    this.emitHud();
  }

  public getSnapshot(): HudSnapshot {
    const coins = this.world.collectibles.filter((c) => c.kind === 'coin');
    const coinsCollected = coins.filter((c) => this.collectedIds.has(c.id)).length;
    const crystal = this.world.collectibles.find((c) => c.kind === 'crystal');
    const relic = this.world.collectibles.find((c) => c.kind === 'relic');
    const nearNpc = this.nearNpcId ? this.world.npcs.find((n) => n.id === this.nearNpcId) : null;

    return {
      worldId: this.world.id,
      lives: this.lives,
      maxLives: this.maxLives,
      score: this.score,
      xp: this.xp,
      elapsedSec: this.elapsedSec,
      coinsCollected,
      coinsTotal: coins.length,
      crystalCollected: crystal ? this.collectedIds.has(crystal.id) : false,
      relicCollected: relic ? this.collectedIds.has(relic.id) : false,
      bossNodesActivated: this.activatedSwitches.size,
      bossNodesRequired: this.world.boss.nodesRequired,
      bossDefeated: this.bossDefeated,
      goalOpen: this.bossDefeated,
      playerX: Math.round(this.px),
      playerY: Math.round(this.py),
      powersUnlocked: Array.from(this.powersUnlocked),
      activePowers: { ...this.activePowers },
      cooldowns: { ...this.cooldowns },
      nearNpcName: nearNpc ? nearNpc.name : null,
      dialogue: this.dialogue,
      status: this.status,
      checkpointReached: this.checkpointReached,
      hintText: this.elapsedSec < 9 ? this.world.introLine : null,
    };
  }

  private emitHud() {
    this.callbacks.onHudUpdate(this.getSnapshot());
  }

  private step(dt: number) {
    this.time += dt;
    this.animTime += dt;
    this.elapsedSec += dt;

    const timeScale = (this.activePowers.strategy || 0) > 0 ? 0.35 : 1;

    // Tick timers
    if (this.invulnTimer > 0) this.invulnTimer = Math.max(0, this.invulnTimer - dt);
    if (this.hurtTimer > 0) this.hurtTimer = Math.max(0, this.hurtTimer - dt);
    if (this.collectAnimTimer > 0) this.collectAnimTimer = Math.max(0, this.collectAnimTimer - dt);
    if (this.powerAnimTimer > 0) this.powerAnimTimer = Math.max(0, this.powerAnimTimer - dt);
    if (this.portalCooldown > 0) this.portalCooldown = Math.max(0, this.portalCooldown - dt);
    if (this.coyoteTimer > 0) this.coyoteTimer = Math.max(0, this.coyoteTimer - dt);
    if (this.jumpBuffer > 0) this.jumpBuffer = Math.max(0, this.jumpBuffer - dt);

    // Tick active powers & cooldowns
    (Object.keys(this.activePowers) as PowerId[]).forEach((k) => {
      const rem = (this.activePowers[k] || 0) - dt;
      if (rem <= 0) delete this.activePowers[k];
      else this.activePowers[k] = rem;
    });
    (Object.keys(this.cooldowns) as PowerId[]).forEach((k) => {
      const rem = (this.cooldowns[k] || 0) - dt;
      if (rem <= 0) delete this.cooldowns[k];
      else this.cooldowns[k] = rem;
    });

    // 1. Update moving / wave platforms
    for (const p of this.platforms) {
      p.prevX = p.x;
      p.prevY = p.y;
      if ((p.def.kind === 'moving' || p.def.kind === 'wave') && p.def.moveRange && p.def.moveSpeed) {
        const phase = (p.def.phase || 0) + this.time * p.def.moveSpeed * timeScale;
        const offset = Math.sin(phase) * p.def.moveRange;
        if (p.def.moveAxis === 'x') p.x = p.def.x + offset;
        else p.y = p.def.y + offset;
      }
    }

    // 2. Player horizontal movement & Quantitative Dash
    if (this.dashTimer > 0) {
      this.dashTimer = Math.max(0, this.dashTimer - dt);
      this.vx = this.facing * DASH_SPEED;
      this.vy = 0;
      this.dashTrail.push({ x: this.px, y: this.py, alpha: 1 });
    } else {
      const moveDir = (this.keys.right ? 1 : 0) - (this.keys.left ? 1 : 0);
      if (moveDir !== 0) {
        this.facing = moveDir as 1 | -1;
        this.vx += moveDir * MOVE_ACCEL * dt;
        if (Math.abs(this.vx) > MAX_SPEED) {
          this.vx = Math.sign(this.vx) * MAX_SPEED;
        }
      } else {
        const decel = MOVE_FRICTION * dt;
        if (Math.abs(this.vx) <= decel) this.vx = 0;
        else this.vx -= Math.sign(this.vx) * decel;
      }

      // Gravity
      this.vy = Math.min(820, this.vy + GRAVITY * dt);
    }

    // Fade dash trail
    for (let i = this.dashTrail.length - 1; i >= 0; i--) {
      this.dashTrail[i].alpha -= dt * 4.5;
      if (this.dashTrail[i].alpha <= 0) this.dashTrail.splice(i, 1);
    }

    // Execute buffered jump with coyote time
    if (this.jumpBuffer > 0 && (this.onGround || this.coyoteTimer > 0)) {
      this.vy = JUMP_VEL;
      this.onGround = false;
      this.coyoteTimer = 0;
      this.jumpBuffer = 0;
      playQuestJump(this.settings.soundEnabled);
      this.spawnParticles(this.px + this.pw / 2, this.py + this.ph, '#38bdf8', 5);
    }

    const financeActive = (this.activePowers.finance || 0) > 0;
    const dataActive = (this.activePowers.data || 0) > 0;

    // 3. Horizontal movement & solid collision
    this.px += this.vx * dt;
    if (this.px < 0) {
      this.px = 0;
      this.vx = 0;
    }
    if (this.px + this.pw > this.world.width) {
      this.px = this.world.width - this.pw;
      this.vx = 0;
    }

    for (const p of this.platforms) {
      if (!this.isPlatformSolid(p.def.kind, financeActive, dataActive)) continue;
      if (p.def.kind === 'oneway') continue;
      if (this.overlaps(this.px, this.py, this.pw, this.ph, p.x, p.y, p.def.w, p.def.h)) {
        if (this.vx > 0) this.px = p.x - this.pw;
        else if (this.vx < 0) this.px = p.x + p.def.w;
        this.vx = 0;
      }
    }

    // 4. Vertical movement & platform landing
    const prevBottom = this.py + this.ph;
    this.py += this.vy * dt;
    const wasOnGround = this.onGround;
    this.onGround = false;

    for (const p of this.platforms) {
      if (!this.isPlatformSolid(p.def.kind, financeActive, dataActive)) continue;
      if (!this.overlaps(this.px, this.py, this.pw, this.ph, p.x, p.y, p.def.w, p.def.h)) continue;

      if (p.def.kind === 'oneway') {
        if (this.vy >= 0 && prevBottom <= p.prevY + 10) {
          this.py = p.y - this.ph;
          this.vy = 0;
          this.onGround = true;
          this.px += p.x - p.prevX;
        }
      } else if (this.vy >= 0 && prevBottom <= p.prevY + 16) {
        this.py = p.y - this.ph;
        if (p.def.kind === 'bounce') {
          this.vy = BOUNCE_VEL;
          this.onGround = false;
          playQuestJump(this.settings.soundEnabled);
          this.spawnParticles(this.px + this.pw / 2, p.y, '#38bdf8', 10);
        } else {
          this.vy = 0;
          this.onGround = true;
          this.px += p.x - p.prevX;
        }
      } else if (this.vy < 0) {
        this.py = p.y + p.def.h;
        this.vy = 0;
      }
    }

    if (wasOnGround && !this.onGround && this.vy >= 0) {
      this.coyoteTimer = COYOTE_TIME;
    }

    // Pitfall check
    if (this.py > this.world.height + 60) {
      this.damagePlayer(true);
    }

    // 5. Portals
    if (this.portalCooldown <= 0) {
      for (const port of this.world.portals) {
        const dx = this.px + this.pw / 2 - port.x;
        const dy = this.py + this.ph / 2 - port.y;
        if (Math.hypot(dx, dy) < 28) {
          this.px = port.targetX;
          this.py = port.targetY;
          this.vy = 0;
          this.portalCooldown = 0.9;
          playQuestPortal(this.settings.soundEnabled);
          this.spawnParticles(this.px + this.pw / 2, this.py + this.ph / 2, port.color, 16);
          this.addFloatingText(this.px + this.pw / 2, this.py - 12, 'PORTAL', port.color);
          break;
        }
      }
    }

    // 6. Checkpoints
    for (const cp of this.world.checkpoints) {
      if (!this.checkpointReached && Math.abs(this.px + this.pw / 2 - cp.x) < 26 && Math.abs(this.py + this.ph - cp.y) < 40) {
        this.checkpointReached = true;
        this.respawnX = cp.x - 10;
        this.respawnY = cp.y - this.ph - 6;
        playQuestSwitch(this.settings.soundEnabled);
        this.spawnParticles(cp.x, cp.y - 35, '#10b981', 14);
        this.addFloatingText(cp.x, cp.y - 62, 'CHECKPOINT', '#10b981');
      }
    }

    // 7. Collectibles (Coins, Crystals, Relics)
    for (const col of this.world.collectibles) {
      if (this.collectedIds.has(col.id)) continue;
      if (col.hiddenUntilDataVision && !dataActive) continue;
      const dx = this.px + this.pw / 2 - col.x;
      const dy = this.py + this.ph / 2 - col.y;
      if (Math.hypot(dx, dy) < 28) {
        this.collectedIds.add(col.id);
        this.collectAnimTimer = 0.35;
        if (col.kind === 'coin') {
          this.score += 100;
          this.xp += 15;
          playQuestCoin(this.settings.soundEnabled);
          this.spawnParticles(col.x, col.y, '#38bdf8', 8);
          this.addFloatingText(col.x, col.y - 12, '+100', '#38bdf8');
        } else if (col.kind === 'crystal' && col.powerId) {
          this.score += 500;
          this.xp += 80;
          this.powersUnlocked.add(col.powerId);
          playQuestCrystal(this.settings.soundEnabled);
          this.spawnParticles(col.x, col.y, POWER_MAP[col.powerId].color, 24);
          this.addFloatingText(col.x, col.y - 18, 'CRYSTAL UNLOCKED!', POWER_MAP[col.powerId].color);
          this.callbacks.onCrystalUnlocked(col.powerId);
          this.emitHud();
        } else if (col.kind === 'relic') {
          this.score += 350;
          this.xp += 50;
          playQuestCrystal(this.settings.soundEnabled);
          this.spawnParticles(col.x, col.y, '#facc15', 18);
          this.addFloatingText(col.x, col.y - 18, 'CV RELIC +350', '#facc15');
          this.callbacks.onRelicCollected(col.id, col.projectId);
          this.emitHud();
        }
      }
    }

    // 8. Boss / Logic Switch Nodes
    for (const sw of this.world.switches) {
      if (this.activatedSwitches.has(sw.id)) continue;
      const dx = this.px + this.pw / 2 - sw.x;
      const dy = this.py + this.ph / 2 - sw.y;
      if (Math.hypot(dx, dy) < 28) {
        this.activatedSwitches.add(sw.id);
        this.score += 250;
        this.xp += 35;
        playQuestSwitch(this.settings.soundEnabled);
        this.spawnParticles(sw.x, sw.y, '#10b981', 16);
        this.addFloatingText(sw.x, sw.y - 20, sw.label + ' OK', '#10b981');
        if (this.activatedSwitches.size >= this.world.boss.nodesRequired && !this.bossDefeated) {
          this.bossDefeated = true;
          this.projectiles = [];
          this.score += 1000;
          this.xp += 120;
          playQuestVictory(this.settings.soundEnabled);
          this.spawnParticles(this.bossX, this.bossY, this.world.boss.color, 36);
          this.addFloatingText(this.bossX, this.bossY, 'BOSS CLEARED!', '#facc15');
        }
        this.emitHud();
      }
    }

    // 9. Hazards
    const auditActive = (this.activePowers.audit || 0) > 0;
    for (const h of this.world.hazards) {
      if (auditActive && (h.kind === 'hidden_trap' || h.kind === 'barrier' || h.kind === 'laser')) {
        continue;
      }
      if (this.overlaps(this.px + 3, this.py + 4, this.pw - 6, this.ph - 6, h.x, h.y, h.w, h.h)) {
        if (h.kind === 'barrier') {
          // Solid anomaly barrier pushes player back unless Audit Scanner is active
          this.px = h.x - this.pw - 2;
          this.vx = -120;
          this.addFloatingText(h.x, h.y - 10, 'AUDIT [4]!', '#facc15');
        } else {
          this.damagePlayer(false);
        }
      }
    }

    // 10. Enemies
    for (let i = 0; i < this.enemies.length; i++) {
      const e = this.enemies[i];
      const def = this.world.enemies[i];
      e.x += e.dir * def.speed * timeScale * dt;
      if (e.x <= def.minX) {
        e.x = def.minX;
        e.dir = 1;
      } else if (e.x + e.w >= def.maxX) {
        e.x = def.maxX - e.w;
        e.dir = -1;
      }
      if (this.overlaps(this.px + 3, this.py + 4, this.pw - 6, this.ph - 6, e.x, e.y, e.w, e.h)) {
        this.damagePlayer(false);
      }
    }

    // 11. World Boss AI & Projectiles (active when player enters Boss Arena)
    const b = this.world.boss;
    if (!this.bossDefeated) {
      const centerArena = (b.arenaMinX + b.arenaMaxX) / 2;
      const span = (b.arenaMaxX - b.arenaMinX) * 0.28;
      this.bossX = centerArena + Math.sin(this.time * 1.15 * timeScale) * span;
      this.bossY = b.y + Math.cos(this.time * 1.8 * timeScale) * 16;

      if (this.px > b.arenaMinX - 100) {
        this.bossFireTimer -= dt * timeScale;
        if (this.bossFireTimer <= 0) {
          this.bossFireTimer = b.kind === 'uncertainty' ? 1.45 : b.kind === 'maze' ? 2.4 : 1.85;
          const dx = this.px + this.pw / 2 - this.bossX;
          const dy = this.py + this.ph / 2 - this.bossY;
          const dist = Math.max(1, Math.hypot(dx, dy));
          const speed = b.kind === 'uncertainty' ? 215 : 180;
          this.projectiles.push({
            x: this.bossX,
            y: this.bossY + 18,
            vx: (dx / dist) * speed,
            vy: (dy / dist) * speed,
            r: 8,
            color: b.color,
            life: 4.2,
          });
        }
      }
    }

    for (let i = this.projectiles.length - 1; i >= 0; i--) {
      const pr = this.projectiles[i];
      pr.x += pr.vx * timeScale * dt;
      pr.y += pr.vy * timeScale * dt;
      pr.life -= dt;
      if (pr.life <= 0 || pr.y > this.world.height + 20) {
        this.projectiles.splice(i, 1);
        continue;
      }
      const dx = this.px + this.pw / 2 - pr.x;
      const dy = this.py + this.ph / 2 - pr.y;
      if (Math.hypot(dx, dy) < pr.r + 14) {
        this.projectiles.splice(i, 1);
        this.damagePlayer(false);
      }
    }

    // 12. NPC proximity
    this.nearNpcId = null;
    for (const npc of this.world.npcs) {
      if (Math.abs(this.px + this.pw / 2 - npc.x) < 58 && Math.abs(this.py + this.ph - npc.y) < 50) {
        this.nearNpcId = npc.id;
        break;
      }
    }

    // 13. Goal Portal Check
    if (this.bossDefeated) {
      const g = this.world.goal;
      if (this.overlaps(this.px, this.py, this.pw, this.ph, g.x, g.y, g.w, g.h)) {
        const isGrandFinale = this.world.id === 6;
        this.status = isGrandFinale ? 'grand_victory' : 'world_clear';
        this.score += 500 + this.lives * 150;
        this.xp += 150;
        playQuestVictory(this.settings.soundEnabled);
        this.emitHud();
        const crystal = this.world.collectibles.find((c) => c.kind === 'crystal');
        const relic = this.world.collectibles.find((c) => c.kind === 'relic');
        this.callbacks.onWorldClear({
          worldId: this.world.id,
          score: this.score,
          xp: this.xp,
          elapsedSec: Math.round(this.elapsedSec),
          crystalCollected: crystal ? this.collectedIds.has(crystal.id) : false,
          relicCollected: relic ? this.collectedIds.has(relic.id) : false,
          isGrandFinale,
        });
      }
    }

    // 14. Particles & Floating Texts
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const pt = this.particles[i];
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
      pt.vy += 320 * dt;
      pt.life -= dt;
      if (pt.life <= 0) this.particles.splice(i, 1);
    }
    for (let i = this.floatingTexts.length - 1; i >= 0; i--) {
      const ft = this.floatingTexts[i];
      ft.y += ft.vy * dt;
      ft.life -= dt;
      if (ft.life <= 0) this.floatingTexts.splice(i, 1);
    }

    // 15. Smooth Camera Follow with lookahead
    const targetCamX = Math.max(
      0,
      Math.min(this.world.width - VIEW_W, this.px - VIEW_W * 0.36 + this.facing * 55)
    );
    this.camX += (targetCamX - this.camX) * Math.min(1, dt * 6.5);
  }

  private damagePlayer(isPitfall: boolean) {
    if (!isPitfall && ((this.activePowers.risk || 0) > 0 || this.invulnTimer > 0)) {
      if ((this.activePowers.risk || 0) > 0) {
        this.addFloatingText(this.px + this.pw / 2, this.py - 12, 'SHIELDED', '#10b981');
      }
      return;
    }

    this.lives -= 1;
    this.invulnTimer = 1.6;
    this.hurtTimer = 0.32;
    playQuestHurt(this.settings.soundEnabled);
    this.spawnParticles(this.px + this.pw / 2, this.py + this.ph / 2, '#ef4444', 14);

    if (this.lives <= 0) {
      this.status = 'game_over';
      this.emitHud();
      this.callbacks.onGameOver({ worldId: this.world.id, score: this.score });
      return;
    }

    if (isPitfall) {
      this.px = this.respawnX;
      this.py = this.respawnY;
      this.vx = 0;
      this.vy = 0;
    } else {
      this.vy = -310;
      this.vx = -this.facing * 180;
    }
    this.emitHud();
  }

  private isPlatformSolid(kind: LivePlatform['def']['kind'], financeActive: boolean, dataActive: boolean) {
    if (kind === 'finance') return financeActive;
    if (kind === 'hidden') return dataActive;
    return true;
  }

  private overlaps(
    ax: number,
    ay: number,
    aw: number,
    ah: number,
    bx: number,
    by: number,
    bw: number,
    bh: number
  ) {
    return ax < bx + bw && ax + aw > bx && ay < by + bh && ay + ah > by;
  }

  private spawnParticles(x: number, y: number, color: string, count: number) {
    const n = this.settings.reducedMotion ? Math.min(4, count) : count;
    for (let i = 0; i < n; i++) {
      const ang = (Math.PI * 2 * i) / n + Math.random() * 0.4;
      const spd = 65 + Math.random() * 145;
      this.particles.push({
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 40,
        life: 0.45 + Math.random() * 0.3,
        maxLife: 0.75,
        size: 2.2 + Math.random() * 2.5,
        color,
      });
    }
  }

  private addFloatingText(x: number, y: number, text: string, color: string) {
    this.floatingTexts.push({
      x,
      y,
      vy: -38,
      life: 1.05,
      maxLife: 1.05,
      text,
      color,
    });
  }

  private getPlayerAnimState(): PlayerAnimState {
    if (this.status === 'world_clear' || this.status === 'grand_victory') return 'victory';
    if (this.hurtTimer > 0) return 'hurt';
    if (this.dialogue) return 'dialogue';
    if (this.powerAnimTimer > 0) return 'power';
    if (this.collectAnimTimer > 0) return 'collect';
    if (!this.onGround) return this.vy < 0 ? 'jump' : 'fall';
    if (Math.abs(this.vx) > 25) return 'run';
    return 'idle';
  }

  private render() {
    const ctx = this.ctx;
    ctx.clearRect(0, 0, VIEW_W, VIEW_H);

    const renderState = {
      world: this.world,
      camX: this.camX,
      viewW: VIEW_W,
      viewH: VIEW_H,
      time: this.time,
      platforms: this.platforms,
      enemies: this.enemies,
      collectedIds: this.collectedIds,
      activatedSwitches: this.activatedSwitches,
      checkpointReached: this.checkpointReached,
      bossDefeated: this.bossDefeated,
      bossX: this.bossX,
      bossY: this.bossY,
      projectiles: this.projectiles,
      particles: this.particles,
      floatingTexts: this.floatingTexts,
      activePowers: this.activePowers,
      reducedMotion: this.settings.reducedMotion,
    };

    // Screen-space parallax backdrop
    drawWorldBackdrop(ctx, renderState);

    // World-space entities
    ctx.save();
    ctx.translate(-Math.round(this.camX), 0);

    drawWorldEntities(ctx, renderState);

    // NPCs
    for (const npc of this.world.npcs) {
      drawNpc(ctx, npc, this.time, this.nearNpcId === npc.id);
    }

    // Playable Douae Avatar
    drawDouaeAvatar(ctx, {
      x: this.px,
      y: this.py,
      w: this.pw,
      h: this.ph,
      facing: this.facing,
      animState: this.getPlayerAnimState(),
      animTime: this.animTime,
      invulnTimer: this.invulnTimer,
      activePowers: this.activePowers,
      dashTrail: this.dashTrail,
    });

    ctx.restore();

    // Subtle Boss Stabilization Bar when inside boss arena
    if (!this.bossDefeated && this.px > this.world.boss.arenaMinX - 180) {
      const bw = 260;
      const bx = (VIEW_W - bw) / 2;
      const by = 14;
      ctx.save();
      ctx.fillStyle = 'rgba(2, 6, 23, 0.82)';
      ctx.strokeStyle = this.world.boss.color;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.roundRect(bx, by, bw, 32, 8);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#f8fafc';
      ctx.font = 'bold 10px ui-monospace, monospace';
      ctx.textAlign = 'center';
      ctx.fillText(
        `${this.world.boss.name.en} · NODES ${this.activatedSwitches.size}/${this.world.boss.nodesRequired}`,
        VIEW_W / 2,
        by + 14
      );
      const prog = Math.min(1, this.activatedSwitches.size / this.world.boss.nodesRequired);
      ctx.fillStyle = 'rgba(148, 163, 184, 0.25)';
      ctx.fillRect(bx + 14, by + 20, bw - 28, 6);
      ctx.fillStyle = '#10b981';
      ctx.fillRect(bx + 14, by + 20, (bw - 28) * prog, 6);
      ctx.restore();
    }
  }
}
