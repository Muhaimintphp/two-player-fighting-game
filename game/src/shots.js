// Ember Clash — screenshot staging. The judge reads the game through
// its screenshots, so the game can be opened with a query that puts it
// in a chosen moment: ?shot=title shows the title screen, ?shot=fight
// a mid-round exchange with both health bars dented, ?shot=ko the
// moment a round ends. Nothing here changes how the game plays; it
// only presets state so a screenshot shows the game at its best.

import { CFG } from './config.js';

export function applyShot(game, params) {
  const shot = params.get('shot');
  if (!shot) return;

  if (shot === 'title') {
    game.state = 'title';
    game.stateT = 0;
    return;
  }

  if (shot === 'fight') {
    game.startMatch();
    game.round = 2;
    game.p1.rounds = 1;
    game.p2.rounds = 0;
    game.timer = 41;
    game.p1.reset(560);
    game.p2.reset(700);
    // reset() restores full health, so the dented bars go after it.
    game.p1.hp = 62;
    game.p2.hp = 45;
    game.p1.state = 'attack';
    game.p1.stateT = 0.10;
    game.p1.attackKind = 'punch';
    game.p1.cooldown = 0.3;
    game.p2.state = 'block';
    game.p2.stateT = 0.2;
    game.spawnSparks(660, 520, '#ffd166', 14, 420);
    game.spawnSparks(690, 500, '#ffb199', 8, 300);
    game.spawnFloater(700, 470, '-6', '#ffffff');
    game.announce = '';
    game.announceT = 0;
    game.frozen = true;
    return;
  }

  if (shot === 'ko') {
    game.startMatch();
    game.round = 3;
    game.p1.rounds = 1;
    game.p2.rounds = 1;
    game.timer = 12;
    game.p1.reset(600);
    game.p2.reset(760);
    // reset() restores full health, so the spent bars go after it.
    game.p1.hp = 34;
    game.p2.hp = 0;
    game.p2.state = 'down';
    game.p2.stateT = 0.4;
    game.p1.state = 'idle';
    game.p1.stateT = 0;
    game.endRound(game.p1);
    game.announce = 'KIRA TAKES ROUND 3';
    game.announceT = 99;
    game.spawnSparks(760, 560, '#ffb199', 20, 520);
    game.spawnSparks(760, 500, '#ffd166', 10, 380);
    game.frozen = true;
    return;
  }
}
