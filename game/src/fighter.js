// Ember Clash — one fighter: position, velocity, health and the small
// state machine that drives a duel (idle, walk, jump, attack, block,
// hit, down). A fighter never reads the keyboard itself; the game
// hands it a plain intent object each frame, which keeps the logic
// testable and lets the screenshot staging drive a fighter too.

import { CFG } from './config.js';

export class Fighter {
  constructor(side, def) {
    this.side = side; // 'p1' or 'p2'
    this.def = def; // colours, name, weapon from CFG
    this.name = def.name;
    this.x = side === 'p1' ? 320 : 960;
    this.y = CFG.floorY;
    this.vx = 0;
    this.vy = 0;
    this.facing = side === 'p1' ? 1 : -1;
    this.hp = 100;
    this.rounds = 0;
    this.state = 'idle';
    this.stateT = 0;
    this.attackKind = null;
    this.attackHasHit = false;
    this.cooldown = 0;
    this.onGround = true;
    this.walkCycle = 0;
  }

  reset(x) {
    this.x = x;
    this.y = CFG.floorY;
    this.vx = 0;
    this.vy = 0;
    this.hp = 100;
    this.state = 'idle';
    this.stateT = 0;
    this.attackKind = null;
    this.attackHasHit = false;
    this.cooldown = 0;
    this.onGround = true;
  }

  get halfW() {
    return CFG.fighterHalf;
  }

  get hurtTop() {
    return this.y - CFG.fighterHeight;
  }

  get alive() {
    return this.hp > 0;
  }

  get blocking() {
    return this.state === 'block';
  }

  get attacking() {
    return this.state === 'attack';
  }

  // The blow's reach this frame, only while the swing is in its
  // active window; outside it the fighter cannot hit anyone.
  attackBox() {
    if (!this.attacking || !this.attackKind) return null;
    const spec = CFG[this.attackKind];
    const t = this.stateT;
    if (t < spec.hitAt || t > spec.hitAt + 0.12) return null;
    const front = this.x + this.facing * this.halfW;
    const x0 = this.facing === 1 ? front : front - spec.reach;
    return {
      x: x0,
      y: this.y - 118,
      w: spec.reach,
      h: 76,
      damage: spec.damage,
      knockback: spec.knockback,
      hitstun: spec.hitstun,
      heavy: this.attackKind === 'kick',
    };
  }

  startAttack(kind) {
    if (this.cooldown > 0 || this.state === 'hit' || this.state === 'down') return;
    this.state = 'attack';
    this.stateT = 0;
    this.attackKind = kind;
    this.attackHasHit = false;
    this.cooldown = CFG[kind].cooldown;
    this.vx = 0;
  }

  takeHit(box, fromX) {
    if (this.state === 'down') return 0;
    const dir = this.x >= fromX ? 1 : -1;
    if (this.blocking && this.onGround) {
      this.hp = Math.max(0, this.hp - CFG.blockDamage);
      this.vx = dir * CFG.blockKnockback;
      return CFG.blockDamage;
    }
    this.hp = Math.max(0, this.hp - box.damage);
    this.state = this.hp <= 0 ? 'down' : 'hit';
    this.stateT = 0;
    this.attackKind = null;
    this.vx = dir * box.knockback;
    if (!this.onGround) this.vy = -260;
    return box.damage;
  }

  update(dt, intent, other) {
    this.stateT += dt;
    if (this.cooldown > 0) this.cooldown -= dt;

    // Face the opponent, always.
    this.facing = other.x >= this.x ? 1 : -1;

    if (this.state === 'down') {
      this.vx *= Math.max(0, 1 - 6 * dt);
    } else if (this.state === 'hit') {
      // Frozen in place by the blow until the stun runs out.
      if (this.stateT >= 0.28) {
        this.state = 'idle';
        this.stateT = 0;
      }
    } else if (this.state === 'attack') {
      const spec = CFG[this.attackKind];
      if (this.stateT >= spec.duration) {
        this.state = 'idle';
        this.stateT = 0;
        this.attackKind = null;
      }
    } else {
      // Idle, walk, jump or block: the intent drives the fighter.
      if (intent.block && this.onGround) {
        this.state = 'block';
        this.stateT = 0;
        this.vx = 0;
      } else if (this.state === 'block' && !intent.block) {
        this.state = 'idle';
        this.stateT = 0;
      } else if (this.state !== 'block') {
        const dir = (intent.right ? 1 : 0) - (intent.left ? 1 : 0);
        this.vx = dir * CFG.walkSpeed;
        if (dir !== 0) {
          this.state = 'walk';
          this.walkCycle += dt * 11;
        } else if (this.state === 'walk') {
          this.state = 'idle';
        }
        if (intent.jump && this.onGround) {
          this.vy = -CFG.jumpSpeed;
          this.onGround = false;
          this.state = 'jump';
        }
      }
      if (intent.punch) this.startAttack('punch');
      else if (intent.kick) this.startAttack('kick');
    }

    // Gravity and the floor.
    this.vy += CFG.gravity * dt;
    this.x += this.vx * dt;
    this.y += this.vy * dt;
    if (this.y >= CFG.floorY) {
      this.y = CFG.floorY;
      this.vy = 0;
      this.onGround = true;
      if (this.state === 'jump') this.state = 'idle';
    } else {
      this.onGround = false;
    }

    // The arena walls and the opponent's body keep fighters apart.
    const minX = 60 + this.halfW;
    const maxX = CFG.width - 60 - this.halfW;
    this.x = Math.max(minX, Math.min(maxX, this.x));
    const gap = this.halfW + other.halfW + 6;
    if (Math.abs(this.x - other.x) < gap && Math.abs(this.y - other.y) < 120) {
      const push = (gap - Math.abs(this.x - other.x)) / 2;
      this.x += this.x < other.x ? -push : push;
    }
  }
}
