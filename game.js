'use strict';
/* Aquela Galera - The Fighting Game (PC) — protótipo jogável em Canvas.
   Projeto separado da versão Mobile: não é um port das 59 mil linhas do
   Android, é uma primeira versão de PC para testar a gameplay no teclado. */

const W = 960, H = 540, GROUND_Y = 492;
const STAGE_MIN = 70, STAGE_MAX = W - 70, MIN_DIST = 78;
const GRAVITY = 2100, JUMP_V = 820, WALK_SPEED = 265;

const ATTACKS = {
  punch:   { dur: 0.30, activeStart: 0.09, activeEnd: 0.19, range: 118, dmg: 6,  knock: 150, stun: 0.26 },
  kick:    { dur: 0.46, activeStart: 0.18, activeEnd: 0.33, range: 142, dmg: 10, knock: 260, stun: 0.36 },
  special: { dur: 0.68, activeStart: 0.30, activeEnd: 0.52, range: 178, dmg: 15, knock: 430, stun: 0.50 },
};
const SPECIAL_COOLDOWN = 1.4;

class Fighter {
  constructor(name, x, facing) {
    this.name = name;
    this.reset(x, facing);
    this.wins = 0;
  }
  reset(x, facing) {
    this.x = x; this.facing = facing;
    this.hp = 100; this.h = 0; this.vy = 0; this.kb = 0;
    this.state = 'idle'; this.stateT = 0; this.animT = 0;
    this.attack = null; this.hasHit = false; this.cooldown = 0;
    this.blocking = false;
  }
  get grounded() { return this.h <= 0; }
  get busy() { return ['punch', 'kick', 'special', 'hit', 'block', 'ko'].includes(this.state); }

  startAttack(kind) {
    if (this.busy || !this.grounded) return false;
    if (kind === 'special' && this.cooldown > 0) return false;
    this.state = kind; this.stateT = 0; this.attack = ATTACKS[kind]; this.hasHit = false;
    if (kind === 'special') this.cooldown = SPECIAL_COOLDOWN;
    return true;
  }

  receiveHit(kind, attacker) {
    if (this.state === 'ko') return null;
    const atk = ATTACKS[kind];
    const blocked = this.grounded && (this.state === 'crouch' || this.state === 'block');
    const dmg = blocked ? 1 : atk.dmg;
    this.hp = Math.max(0, this.hp - dmg);
    this.attack = null; // apanhar cancela o golpe em andamento
    this.kb = attacker.facing * atk.knock * (blocked ? 0.6 : 1);
    if (this.hp <= 0) { this.state = 'ko'; this.stateT = 0; }
    else if (blocked) { this.state = 'block'; this.stateT = atk.stun * 0.7; }
    else { this.state = 'hit'; this.stateT = atk.stun; }
    return { dmg, blocked, ko: this.hp <= 0 };
  }

  update(dt, input, opponent) {
    this.animT += dt;
    this.cooldown = Math.max(0, this.cooldown - dt);
    if (!this.busy) this.facing = opponent.x >= this.x ? 1 : -1;

    // Knockback
    if (this.kb !== 0) {
      this.x += this.kb * dt;
      const dec = 1400 * dt;
      this.kb = Math.abs(this.kb) <= dec ? 0 : this.kb - Math.sign(this.kb) * dec;
    }

    if (this.state === 'ko') { /* fica caído */ }
    else if (['punch', 'kick', 'special'].includes(this.state)) {
      // Para ataques, stateT é o tempo decorrido do golpe.
      this.stateT += dt;
      if (this.stateT >= this.attack.dur) { this.state = 'idle'; this.attack = null; this.stateT = 0; }
    } else if (this.state === 'hit' || this.state === 'block') {
      // Para reação, stateT é o tempo que falta de atordoamento.
      this.stateT -= dt;
      if (this.stateT <= 0 && this.grounded) { this.state = 'idle'; this.stateT = 0; }
    } else if (input.punch) this.startAttack('punch');
    else if (input.kick) this.startAttack('kick');
    else if (input.special) this.startAttack('special');
    else if (input.crouch && this.grounded) this.state = 'crouch';
    else {
      this.state = 'idle';
      if (input.left)  { this.x -= WALK_SPEED * dt; this.state = 'walk'; }
      if (input.right) { this.x += WALK_SPEED * dt; this.state = 'walk'; }
      if (input.jump && this.grounded) { this.vy = JUMP_V; }
    }

    // Pulo / gravidade (h = altura acima do chão)
    if (!this.grounded || this.vy > 0) {
      this.h += this.vy * dt;
      this.vy -= GRAVITY * dt;
      if (this.h <= 0) { this.h = 0; this.vy = 0; }
    }
    this.x = Math.max(STAGE_MIN, Math.min(STAGE_MAX, this.x));
  }

  attackActive() {
    if (!this.attack || this.hasHit) return false;
    return this.stateT >= this.attack.activeStart && this.stateT <= this.attack.activeEnd;
  }
}

/* Empurrão: lutadores não atravessam um ao outro. */
function separate(a, b) {
  const dx = b.x - a.x, dist = Math.abs(dx);
  if (dist < MIN_DIST && Math.abs(a.h - b.h) < 120) {
    const push = (MIN_DIST - dist) / 2, dir = dx >= 0 ? 1 : -1;
    a.x -= dir * push; b.x += dir * push;
    a.x = Math.max(STAGE_MIN, Math.min(STAGE_MAX, a.x));
    b.x = Math.max(STAGE_MIN, Math.min(STAGE_MAX, b.x));
  }
}

/* CPU simples: aproxima, ataca no alcance, defende às vezes, pula de vez em quando. */
function makeCpu() {
  return {
    decideT: 0, input: {}, lastPlayerState: 'idle',
    update(dt, cpu, player, rng) {
      rng = rng || Math.random;
      this.decideT -= dt;
      const dist = Math.abs(player.x - cpu.x);
      const toward = player.x > cpu.x ? 'right' : 'left';
      const away = toward === 'right' ? 'left' : 'right';
      // Reação: uma chance de defender por golpe novo do jogador (não a cada frame).
      const playerAttacking = ['punch', 'kick', 'special'].includes(player.state);
      const wasAttacking = ['punch', 'kick', 'special'].includes(this.lastPlayerState);
      this.lastPlayerState = player.state;
      if (playerAttacking && !wasAttacking) {
        if (dist < 200 && cpu.grounded && !cpu.busy && rng() < 0.5) {
          this.input = { crouch: true }; this.decideT = 0.32; return this.input;
        }
      }
      if (this.decideT > 0) return this.input;
      this.decideT = 0.22 + rng() * 0.25;
      const r = rng();
      // Contra-ataque: acabou de defender/apanhar de perto, revida.
      if (dist <= 170 && (cpu.state === 'block' || cpu.state === 'hit') && r < 0.7) {
        this.input = r < 0.35 ? { punch: true } : { kick: true };
        return this.input;
      }
      if (dist > 300)      this.input = r < 0.12 ? { [toward]: true, jump: true } : { [toward]: true };
      else if (dist > 150) this.input = r < 0.75 ? { [toward]: true } : (r < 0.88 ? { crouch: true } : { [away]: true });
      else if (r < 0.38)   this.input = { punch: true };
      else if (r < 0.62)   this.input = { kick: true };
      else if (r < 0.74)   this.input = { special: true };
      else if (r < 0.86)   this.input = { crouch: true };
      else if (r < 0.94)   this.input = { [away]: true };
      else                 this.input = { jump: true, [toward]: true };
      return this.input;
    },
  };
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = { Fighter, ATTACKS, separate, makeCpu, W, H, GROUND_Y };
}

/* ============================ Navegador ============================ */
if (typeof document !== 'undefined') {
  const canvas = document.getElementById('game');
  const ctx = canvas.getContext('2d');

  const FRAMES = ['idle','idle2','idle3','andar','andar2','andar3','andar4','andar5','andar6',
    'pular','pular2','pular3','pular4','pular5','agachar','agachar2','agachar3','soco','soco2',
    'chute','chute2','especial','especial2','hit','hit3','bloquear','bloquear2','cair4','cair6',
    'levantar','vitoria','vitoria2'];
  const images = { bar: new Image() };
  images.bar.src = (window.ASSETS && window.ASSETS['assets/bar.jpg']) || 'assets/bar.jpg';
  for (const who of ['darkness', 'batuta']) {
    images[who] = {};
    for (const f of FRAMES) { const im = new Image(); const path = `assets/${who}/${f}.png`; im.src = (window.ASSETS && window.ASSETS[path]) || path; images[who][f] = im; }
  }

  const player = new Fighter('DARKNESS', 260, 1);
  const cpuFighter = new Fighter('BATUTA', 700, -1);
  const cpu = makeCpu();
  let screen = 'title'; // title | intro | fight | roundEnd | matchEnd
  let screenT = 0, round = 1, timer = 60, shake = 0;
  let effects = [];
  const keys = {};
  let pressed = {};

  addEventListener('keydown', (e) => {
    if (['ArrowUp','ArrowDown','ArrowLeft','ArrowRight',' '].includes(e.key)) e.preventDefault();
    const k = e.key.toLowerCase();
    if (!keys[k]) pressed[k] = true;
    keys[k] = true;
    if (e.key === 'Enter') {
      if (screen === 'title' || screen === 'matchEnd') startMatch();
    }
  });
  addEventListener('keyup', (e) => { keys[e.key.toLowerCase()] = false; });

  function startMatch() {
    player.wins = 0; cpuFighter.wins = 0; round = 1;
    startRound();
  }
  function startRound() {
    player.reset(260, 1); cpuFighter.reset(700, -1);
    timer = 60; effects = []; screen = 'intro'; screenT = 0;
  }
  function endRound(winner) {
    if (winner) winner.wins++;
    screen = 'roundEnd'; screenT = 0;
  }

  function playerInput() {
    return {
      left: !!keys['a'], right: !!keys['d'], crouch: !!keys['s'],
      jump: !!pressed['w'], punch: !!pressed['j'],
      kick: !!pressed['k'], special: !!pressed['l'],
    };
  }

  function resolveHit(attacker, defender) {
    if (!attacker.attackActive()) return;
    const dist = Math.abs(defender.x - attacker.x);
    const inFront = Math.sign(defender.x - attacker.x) === attacker.facing || dist < 40;
    if (inFront && dist <= attacker.attack.range && Math.abs(defender.h - attacker.h) < 130) {
      attacker.hasHit = true;
      const kind = attacker.state;
      const res = defender.receiveHit(kind, attacker);
      if (res) {
        effects.push({ x: (attacker.x + defender.x) / 2, y: GROUND_Y - 190 - defender.h, t: 0,
                       text: res.blocked ? 'DEFESA' : (kind === 'special' ? 'POW!' : 'PAF!') });
        if (kind === 'special' && !res.blocked) shake = 0.25;
        if (res.ko) endRound(attacker);
      }
    }
  }

  function update(dt) {
    screenT += dt;
    shake = Math.max(0, shake - dt);
    effects = effects.filter((e) => (e.t += dt) < 0.45);
    if (screen === 'intro' && screenT > 1.4) { screen = 'fight'; screenT = 0; }
    else if (screen === 'roundEnd' && screenT > 2.4) {
      if (player.wins >= 2 || cpuFighter.wins >= 2) { screen = 'matchEnd'; screenT = 0; }
      else { round++; startRound(); }
    } else if (screen === 'fight') {
      timer -= dt;
      player.update(dt, playerInput(), cpuFighter);
      cpuFighter.update(dt, cpu.update(dt, cpuFighter, player), player);
      separate(player, cpuFighter);
      resolveHit(player, cpuFighter);
      if (screen === 'fight') resolveHit(cpuFighter, player);
      if (screen === 'fight' && timer <= 0) {
        timer = 0;
        endRound(player.hp === cpuFighter.hp ? null : (player.hp > cpuFighter.hp ? player : cpuFighter));
      }
    } else if (screen === 'roundEnd' || screen === 'matchEnd') {
      // Vencedor comemora, perdedor fica caído.
      const winner = player.wins > cpuFighter.wins || cpuFighter.state === 'ko' ? player : cpuFighter;
      if (screen === 'matchEnd' && winner.state !== 'ko') winner.state = 'win';
      player.animT += dt; cpuFighter.animT += dt;
    }
    pressed = {};
  }

  function frameFor(f) {
    const cyc = (arr, fps) => arr[Math.floor(f.animT * fps) % arr.length];
    switch (f.state) {
      case 'walk': return cyc(['andar','andar2','andar3','andar4','andar5','andar6'], 10);
      case 'crouch': return 'agachar2';
      case 'punch': return f.stateT < ATTACKS.punch.activeStart ? 'soco' : 'soco2';
      case 'kick': return f.stateT < ATTACKS.kick.activeStart ? 'chute' : 'chute2';
      case 'special': return f.stateT < ATTACKS.special.activeStart ? 'especial' : 'especial2';
      case 'hit': return cyc(['hit','hit3'], 12);
      case 'block': return 'bloquear2';
      case 'ko': return 'cair6';
      case 'win': return cyc(['vitoria','vitoria2'], 3);
      default:
        if (!f.grounded) return f.vy > 260 ? 'pular2' : (f.vy < -260 ? 'pular4' : 'pular3');
        return cyc(['idle','idle2','idle3','idle2'], 5);
    }
  }

  function drawFighter(f, who) {
    const img = images[who][frameFor(f)];
    // Sombra
    ctx.fillStyle = 'rgba(0,0,0,0.45)';
    ctx.beginPath();
    ctx.ellipse(f.x, GROUND_Y + 8, 62 - Math.min(30, f.h / 8), 13, 0, 0, Math.PI * 2);
    ctx.fill();
    if (!img.complete || !img.naturalWidth) return;
    ctx.save();
    ctx.translate(f.x, GROUND_Y - f.h);
    ctx.scale(f.facing, 1);
    ctx.drawImage(img, -img.naturalWidth / 2, -img.naturalHeight);
    ctx.restore();
  }

  function drawBar(x, y, w, hp, flip, name, wins) {
    ctx.fillStyle = 'rgba(0,0,0,0.65)'; ctx.fillRect(x - 3, y - 3, w + 6, 26);
    ctx.fillStyle = '#7a1616'; ctx.fillRect(x, y, w, 20);
    const fw = w * hp / 100;
    const grad = ctx.createLinearGradient(x, y, x, y + 20);
    grad.addColorStop(0, '#ffe259'); grad.addColorStop(1, '#ffa751');
    ctx.fillStyle = grad;
    ctx.fillRect(flip ? x + w - fw : x, y, fw, 20);
    ctx.fillStyle = '#fff'; ctx.font = 'bold 17px Georgia'; ctx.textAlign = flip ? 'right' : 'left';
    ctx.fillText(name, flip ? x + w : x, y + 42);
    for (let i = 0; i < 2; i++) {
      ctx.beginPath();
      ctx.arc(flip ? x + w - 12 - i * 26 : x + 12 + i * 26, y + 56, 8, 0, Math.PI * 2);
      ctx.fillStyle = i < wins ? '#ffb43a' : 'rgba(255,255,255,0.25)';
      ctx.fill();
    }
  }

  function bigText(text, y, size, color) {
    ctx.font = `bold ${size}px Georgia`; ctx.textAlign = 'center';
    ctx.lineWidth = 8; ctx.strokeStyle = 'rgba(0,0,0,0.8)';
    ctx.strokeText(text, W / 2, y);
    ctx.fillStyle = color || '#ffb43a'; ctx.fillText(text, W / 2, y);
  }

  function draw() {
    ctx.save();
    if (shake > 0) ctx.translate((Math.random() - 0.5) * 10, (Math.random() - 0.5) * 8);
    if (images.bar.complete && images.bar.naturalWidth) ctx.drawImage(images.bar, 0, 0, W, H);
    else { ctx.fillStyle = '#241a12'; ctx.fillRect(0, 0, W, H); }

    drawFighter(player, 'darkness');
    drawFighter(cpuFighter, 'batuta');

    for (const e of effects) {
      ctx.font = 'bold 30px Georgia'; ctx.textAlign = 'center';
      ctx.lineWidth = 6; ctx.strokeStyle = 'rgba(0,0,0,0.8)';
      const yy = e.y - e.t * 60;
      ctx.strokeText(e.text, e.x, yy); ctx.fillStyle = '#fff36b'; ctx.fillText(e.text, e.x, yy);
    }

    drawBar(36, 28, 380, player.hp, false, 'DARKNESS (você)', player.wins);
    drawBar(W - 416, 28, 380, cpuFighter.hp, true, 'BATUTA (CPU)', cpuFighter.wins);
    ctx.fillStyle = 'rgba(0,0,0,0.65)'; ctx.fillRect(W / 2 - 34, 20, 68, 44);
    ctx.fillStyle = '#fff'; ctx.font = 'bold 32px Georgia'; ctx.textAlign = 'center';
    ctx.fillText(String(Math.max(0, Math.ceil(timer))), W / 2, 54);
    if (player.cooldown > 0) {
      ctx.font = '14px Georgia'; ctx.textAlign = 'left'; ctx.fillStyle = 'rgba(255,255,255,0.75)';
      ctx.fillText('especial recarregando…', 36, 112);
    }

    if (screen === 'title') {
      ctx.fillStyle = 'rgba(10,6,3,0.72)'; ctx.fillRect(0, 0, W, H);
      bigText('AQUELA GALERA', 190, 64);
      bigText('THE FIGHTING GAME — PC', 238, 30, '#f3e9d2');
      ctx.font = '20px Georgia'; ctx.fillStyle = '#f3e9d2'; ctx.textAlign = 'center';
      ctx.fillText('Darkness (você)  ×  Batuta (CPU) — melhor de 3 rounds', W / 2, 300);
      ctx.fillText('A/D mover · W pular · S agachar/defender · J soco · K chute · L especial', W / 2, 336);
      if (Math.floor(performance.now() / 500) % 2 === 0) bigText('PRESSIONE ENTER', 420, 34, '#fff36b');
    } else if (screen === 'intro') {
      bigText(screenT < 0.9 ? `ROUND ${round}` : 'LUTEM!', 260, 72, screenT < 0.9 ? '#f3e9d2' : '#ff5252');
    } else if (screen === 'roundEnd') {
      const ko = player.state === 'ko' || cpuFighter.state === 'ko';
      bigText(ko ? 'K.O.!' : 'TEMPO!', 250, 84, '#ff5252');
    } else if (screen === 'matchEnd') {
      ctx.fillStyle = 'rgba(10,6,3,0.55)'; ctx.fillRect(0, 0, W, H);
      const youWon = player.wins >= 2;
      bigText(youWon ? 'VOCÊ VENCEU!' : 'BATUTA VENCEU', 240, 60, youWon ? '#fff36b' : '#f3e9d2');
      ctx.font = '22px Georgia'; ctx.fillStyle = '#f3e9d2'; ctx.textAlign = 'center';
      ctx.fillText(`Placar: Darkness ${player.wins} × ${cpuFighter.wins} Batuta`, W / 2, 292);
      if (Math.floor(performance.now() / 500) % 2 === 0) bigText('ENTER PARA REVANCHE', 370, 30, '#ffb43a');
    }
    ctx.restore();
  }

  let last = performance.now();
  function loop(now) {
    const dt = Math.min(0.033, (now - last) / 1000);
    last = now;
    update(dt);
    draw();
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);
}
