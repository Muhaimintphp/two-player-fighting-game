// Ember Clash — the match itself: title screen, rounds, the timer,
// hit resolution, sparks, floating damage numbers and screen shake.
// The game owns two Fighters and moves through four states:
// title -> fight -> roundEnd -> fight ... -> matchEnd.

import { CFG } from './config.js';
import { Fighter } from './fighter.js';
import { Sfx } from './audio.js';

export class Game {
  constructor() {
    this.sfx = new Sfx();
    this.p1 = new Fighter('p1', CFG.p1);
    this.p2 = new Fighter('p2', CFG.p2);
    this.state = 'title';
    this.stateT = 0;
    this.round = 1;
    this.timer = CFG.roundTime;
    this.roundWinner = null;
    this.matchWinner = null;
    this.particles = [];
    this.floaters = [];
    this.shake = 0;
    this.announce = '';
    this.announceT = 0;
    this.time = 0;
    // Set by shots.js: a staged screenshot moment holds still instead
    // of playing on, so the captured frame shows the chosen instant.
    this.frozen = false;
  }

  startMatch() {
    this.p1.rounds = 0;
    this.p2.rounds = 0;
    this.matchWinner = null;
    this.startRound(1);
  }

  startRound(n) {
    this.round = n;
    this.p1.reset(330);
    this.p2.reset(950);
    this.timer = CFG.roundTime;
    this.roundWinner = null;
    this.particles = [];
    this.floaters = [];
    this.shake = 0;
    this.state = 'fight';
    this.stateT = 0;
    this.announce = n === 1 ? 'ROUND 1 — FIGHT!' : `ROUND ${n} — FIGHT!`;
    this.announceT = 1.6;
    this.sfx.bell();
  }

  endRound(winner) {
    this.roundWinner = winner;
    winner.rounds += 1;
    this.state = 'roundEnd';
    this.stateT = 0;
    if (winner.rounds >= CFG.roundsToWin) {
      this.matchWinner = winner;
      this.announce = `${winner.name} WINS THE MATCH!`;
      this.sfx.ko();
    } else {
      this.announce = `${winner.name} TAKES ROUND ${this.round}`;
      this.sfx.ko();
    }
    this.announceT = 2.4;
    this.shake = 14;
  }

  endRoundByTime() {
    if (this.p1.hp === this.p2.hp) {
      // A drawn round replays itself; nobody takes the point.
      this.announce = 'DRAW — ROUND REPLAYED';
      this.announceT = 1.6;
      this.state = 'roundEnd';
      this.stateT = 0;
      this.roundWinner = null;
      return;
    }
    this.endRound(this.p1.hp > this.p2.hp ? this.p1 : this.p2);
  }

  spawnSparks(x, y, color, n, speed) {
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2;
      const v = speed * (0.4 + Math.random() * 0.8);
      this.particles.push({
        x, y,
        vx: Math.cos(a) * v,
        vy: Math.sin(a) * v - 120,
        life: 0.35 + Math.random() * 0.25,
        max: 0.6,
        size: 2 + Math.random() * 4,
        color,
      });
    }
  }

  spawnFloater(x, y, text, color) {
    this.floaters.push({ x, y, text, color, life: 0.9, max: 0.9 });
  }

  resolveHit(attacker, defender) {
    const box = attacker.attackBox();
    if (!box || attacker.attackHasHit) return;
    const overlap =
      box.x < defender.x + defender.halfW &&
      box.x + box.w > defender.x - defender.halfW &&
      box.y < defender.y &&
      box.y + box.h > defender.hurtTop;
    if (!overlap) return;
    attacker.attackHasHit = true;
    const wasBlocking = defender.blocking;
    const dealt = defender.takeHit(box, attacker.x);
    const midX = (defender.x + attacker.x) / 2;
    const midY = defender.y - 92;
    if (wasBlocking) {
      this.spawnSparks(midX, midY, '#9be7ff', 8, 260);
      this.spawnFloater(defender.x, defender.hurtTop - 12, 'BLOCK', '#9be7ff');
      this.sfx.block();
      this.shake = Math.max(this.shake, 3);
    } else {
      this.spawnSparks(midX, midY, box.heavy ? '#ffb199' : '#ffd166', box.heavy ? 18 : 12, box.heavy ? 520 : 380);
      this.spawnFloater(defender.x, defender.hurtTop - 12, `-${dealt}`, '#ffffff');
      if (box.heavy) this.sfx.kick(); else this.sfx.punch();
      this.shake = Math.max(this.shake, box.heavy ? 10 : 6);
    }
  }

  update(dt, intent1, intent2) {
    // A staged screenshot moment holds still; the frame keeps drawing
    // but nothing in the match advances.
    if (this.frozen) return;
    this.time += dt;
    if (this.announceT > 0) this.announceT -= dt;
    if (this.shake > 0) this.shake = Math.max(0, this.shake - 40 * dt);

    for (const p of this.particles) {
      p.life -= dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += 900 * dt;
    }
    this.particles = this.particles.filter((p) => p.life > 0);
    for (const f of this.floaters) {
      f.life -= dt;
      f.y -= 46 * dt;
    }
    this.floaters = this.floaters.filter((f) => f.life > 0);

    if (this.state !== 'fight') {
      this.stateT += dt;
      if (this.state === 'roundEnd' && this.stateT > 2.4) {
        if (this.matchWinner) {
          this.state = 'matchEnd';
          this.stateT = 0;
        } else if (this.roundWinner) {
          this.startRound(this.round + 1);
        } else {
          this.startRound(this.round);
        }
      }
      return;
    }

    this.stateT += dt;
    this.timer -= dt;
    this.p1.update(dt, intent1, this.p2);
    this.p2.update(dt, intent2, this.p1);
    this.resolveHit(this.p1, this.p2);
    this.resolveHit(this.p2, this.p1);

    if (!this.p1.alive || !this.p2.alive) {
      this.endRound(this.p1.alive ? this.p1 : this.p2);
    } else if (this.timer <= 0) {
      this.timer = 0;
      this.endRoundByTime();
    }
  }
}
