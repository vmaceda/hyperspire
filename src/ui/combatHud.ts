/**
 * Combat HUD: health and armour, power-up timers, ammo and weapon bar (tap a slot on
 * touch to switch), per-weapon crosshair with charge ring, hit markers (normal, headshot,
 * frag), damage direction, kill feed with bot taunts, frag count and rank, announcer
 * banner and Foreman subtitles, death screen and the scoreboard (Tab / View).
 *
 * Phase 4 adds the match strip (clock, frag limit, team scores, Hype meter and active
 * spectacle), the warm-up countdown and the results screen.
 *
 * DOM writes happen only when a value changes.
 */
import type { CombatSystem } from '../game/combat/combat';
import { OVERCLOCK_NAMES, POWERUP_NAMES, WEAPON_IDS, WEAPON_INFO, WeaponId } from '../game/combat/config';
import { inDome, onBeat } from '../game/combat/weapons2';
import { AreaKind, CombatEventType as E, EventFlag, type CombatEvent, type Fighter } from '../game/combat/types';
import type { Callout } from '../audio/announcer';
import { fighterColor } from '../render/combatView';
import { MatchPhase, SPECTACLE_NAMES, type Match } from '../game/match';
import type { CrosshairSettings } from '../core/settings';
import { crosshairKey, drawCrosshair } from './crosshair';

/** What the HUD may show about a contestant beyond the combat state (bots only). */
export interface SeatInfo {
  role: string;
  tier: number;
  taunts: readonly string[];
}

export { TEAM_NAMES } from '../game/combat/types';
import { TEAM_NAMES } from '../game/combat/types';

const esc = (s: string): string => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!);

const clock = (s: number): string => {
  const t = Math.max(0, Math.ceil(s));
  return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`;
};

const SLOT_KEYS = ['0', '−', '='];

const hex = (c: number): string => `#${c.toString(16).padStart(6, '0')}`;
const ordinal = (n: number): string => {
  const s = ['th', 'st', 'nd', 'rd'];
  const v = n % 100;
  return n + (s[(v - 20) % 10] ?? s[v] ?? s[0]!);
};

/** Core status labels by CoreState (home, carried, dropped). */
const CORE_STATE = ['CORE HOME', 'CORE TAKEN', 'CORE DROPPED'];

export class CombatHud {
  readonly root: HTMLDivElement;
  private readonly el: Record<string, HTMLElement> = {};
  private readonly last: Record<string, string> = {};
  private hitT = 0;
  private hitKind = '';
  private bannerT = 0;
  private subT = 0;
  private feed: { html: string; t: number }[] = [];
  private killer = '';
  private killerWeapon = '';
  /** Bot seat info by fighter id (null for the player). */
  seat: (id: number) => SeatInfo | null = () => null;
  private fightT = 0;
  private lastPhase = -1;
  /** Crosshair editor settings; style 'weapon' keeps the per-weapon reticles. */
  crosshair: CrosshairSettings | null = null;

  constructor(
    parent: HTMLElement,
    /** Touch / click on a weapon slot. */
    private readonly onSlot: (slot: number) => void,
  ) {
    const root = document.createElement('div');
    root.className = 'chud';
    root.innerHTML = `
      <div class="ch-cross"><div class="ch-reticle"></div><div class="ch-charge"></div><div class="ch-beat"></div><div class="ch-locks"></div><div class="ch-hit"><i></i><i></i><i></i><i></i></div></div>
      <div class="ch-hurt"></div>
      <div class="ch-vitals">
        <div class="ch-hp"><b></b><div class="bar"><div></div></div></div>
        <div class="ch-ar"><b></b><div class="bar"><div></div></div></div>
        <div class="ch-pu"></div>
      </div>
      <div class="ch-weapon"><div class="ch-ammo"></div><div class="ch-wname"></div><div class="ch-slots"></div></div>
      <div class="ch-score"></div>
      <div class="ch-feed"></div>
      <div class="ch-banner"></div>
      <div class="ch-sub"></div>
      <div class="ch-status"></div>
      <div class="ch-dead"><div class="ch-dead-by"></div><div class="ch-dead-hint">Press fire to respawn</div></div>
      <div class="ch-board"></div>
      <div class="ch-match"><div class="ch-clock"></div><div class="ch-teams"></div><div class="ch-hype"><div class="bar"><div></div></div><span></span></div></div>
      <div class="ch-count"></div>
      <div class="ch-results"></div>
      <div class="ch-mod"></div>
      <div class="ch-muts"></div>
      <div class="ch-remix"></div>
      <div class="ch-white"></div>`;
    parent.appendChild(root);
    this.root = root;
    for (const k of ['cross', 'reticle', 'charge', 'hit', 'hurt', 'hp', 'ar', 'pu', 'ammo', 'wname', 'slots', 'score', 'feed', 'banner', 'sub', 'status', 'dead', 'dead-by', 'board', 'match', 'clock', 'teams', 'hype', 'count', 'results', 'beat', 'locks', 'mod', 'white', 'muts', 'remix']) {
      this.el[k] = root.querySelector(`.ch-${k}`) as HTMLElement;
    }
    this.el.slots!.addEventListener('pointerdown', (e) => {
      const t = (e.target as HTMLElement).closest('[data-slot]') as HTMLElement | null;
      if (!t) return;
      e.preventDefault();
      e.stopPropagation();
      this.onSlot(Number(t.dataset.slot));
    });
  }

  /** Active mutators, listed under the match strip. */
  setMutators(names: string[]): void {
    this.el.muts!.textContent = names.join(' · ');
  }

  /** Live Remix countdown: seconds left, or a negative number to hide it. */
  setRemix(sec: number): void {
    const v = sec < 0 ? '' : sec < 0.05 ? 'REMIX' : `REMIX IN ${Math.ceil(sec)}`;
    this.set('remix', v, () => {
      this.el.remix!.textContent = v;
      this.el.remix!.classList.toggle('on', v !== '');
    });
  }

  /** Last Light white-out: opacity 0..1 (driven by main from the blast distance). */
  whiteOut(k: number): void {
    const v = k.toFixed(2);
    this.set('white', v, () => (this.el.white!.style.opacity = v));
  }

  setVisible(on: boolean): void {
    this.root.style.display = on ? '' : 'none';
  }

  private set(key: string, value: string, apply: () => void): void {
    if (this.last[key] === value) return;
    this.last[key] = value;
    apply();
  }

  banner(c: Callout): void {
    const el = c.voice === 'callout' ? this.el.banner! : this.el.sub!;
    el.textContent = c.text;
    el.classList.remove('show');
    void el.offsetWidth; // restart the CSS animation
    el.classList.add('show');
    if (c.voice === 'callout') this.bannerT = 1.6;
    else this.subT = 3.2;
  }

  /** Feed combat events (after each sim step). */
  onEvent(e: CombatEvent, sys: CombatSystem, me: number): void {
    if (e.type === E.Taunt) {
      const f = sys.fighters[e.a];
      const line = f ? this.seat(f.id)?.taunts[e.value] : undefined;
      if (f && line) {
        this.feed.unshift({ html: `<div class="taunt"><span style="color:${hex(fighterColor(f))}">${esc(f.name)}</span> “${esc(line)}”</div>`, t: 4 });
        if (this.feed.length > 5) this.feed.length = 5;
        this.last.feed = '';
      }
    } else if (e.type === E.Hit && e.a === me && e.b !== me) {
      this.hitT = 0.18;
      if (this.hitKind !== 'frag') this.hitKind = e.flags & EventFlag.Head ? 'head' : 'hit';
    } else if (e.type === E.Frag) {
      const k = e.a >= 0 ? sys.fighters[e.a]! : null;
      const v = sys.fighters[e.b]!;
      const name = (f: Fighter): string => `<span style="color:${hex(fighterColor(f))}">${f.id === me ? 'YOU' : esc(f.name)}</span>`;
      let how = WEAPON_INFO[e.weapon]?.icon ?? '';
      if (e.flags & EventFlag.Telefrag) how = 'TELEFRAG';
      else if (e.flags & EventFlag.Env) how = k && k !== v ? 'KNOCK-OFF' : 'FELL';
      if (e.flags & EventFlag.Head) how += ' ◎';
      if (e.flags & EventFlag.Air) how += ' ✈';
      const html = k && k !== v ? `${name(k)} <i>${how}</i> ${name(v)}` : `${name(v)} <i>${how}</i>`;
      this.feed.unshift({ html: `<div class="${e.a === me || e.b === me ? 'me' : ''}">${html}</div>`, t: 5 });
      if (this.feed.length > 5) this.feed.length = 5;
      this.last.feed = '';
      if (e.a === me && e.b !== me) {
        this.hitT = 0.4;
        this.hitKind = 'frag';
      }
      if (e.b === me) {
        this.killer = k && k !== v ? k.name : '';
        this.killerWeapon = e.flags & EventFlag.Telefrag ? 'a telefrag' : e.flags & EventFlag.Env ? (k && k !== v ? 'a knock-off' : 'gravity') : (WEAPON_INFO[e.weapon]?.name ?? '');
      }
    }
  }

  /** King of the Spire points (scoreboard column), null in other modes. */
  private points: Float64Array | null = null;

  update(sys: CombatSystem, me: Fighter, dt: number, showBoard: boolean): void {
    const t = sys.t;
    // ---- Vitals ----
    const hp = Math.max(0, Math.ceil(me.s.health));
    this.set('hp', String(hp), () => {
      this.el.hp!.querySelector('b')!.textContent = String(hp);
      (this.el.hp!.querySelector('.bar div') as HTMLElement).style.width = `${Math.min(100, (hp / t.overchargeMax) * 100)}%`;
      this.el.hp!.classList.toggle('low', hp <= 30);
      this.el.hp!.classList.toggle('over', hp > t.maxHealth);
    });
    const ar = Math.ceil(me.armor);
    this.set('ar', String(ar), () => {
      this.el.ar!.querySelector('b')!.textContent = String(ar);
      (this.el.ar!.querySelector('.bar div') as HTMLElement).style.width = `${(ar / t.maxArmor) * 100}%`;
    });
    const pus: string[] = [];
    if (me.fury > 0) pus.push(`<span class="fury">${POWERUP_NAMES[0]} ${Math.ceil(me.fury)}</span>`);
    if (me.cloak > 0) pus.push(`<span class="cloak">${POWERUP_NAMES[1]} ${Math.ceil(me.cloak)}</span>`);
    if (me.jet > 0) pus.push(`<span class="jet">${POWERUP_NAMES[2]} ${Math.ceil(me.jet)} · ${me.s.airJumps}</span>`);
    const puHtml = pus.join('');
    this.set('pu', puHtml, () => (this.el.pu!.innerHTML = puHtml));

    // ---- Weapon ----
    const w = me.switchTo;
    const info = WEAPON_INFO[w];
    const ammo = info && info.maxAmmo ? String(Math.floor(me.ammo[w]!)) : '∞';
    this.set('ammo', ammo, () => (this.el.ammo!.textContent = ammo));
    const wname = info ? `${info.name}${w === 2 && me.twin ? ' ×2' : ''}` : '';
    this.set('wname', wname, () => {
      this.el.wname!.textContent = wname;
      this.el.wname!.style.color = info ? hex(info.color) : '';
    });
    // Keys 1-9, 0, -, = select slots 1-12; the Last Light slot appears only while held.
    const ids = me.owned & (1 << WeaponId.LastLight) ? [...WEAPON_IDS, WeaponId.LastLight] : WEAPON_IDS;
    const slots = ids.map((id) => {
      const own = (me.owned & (1 << id)) !== 0;
      const wi = WEAPON_INFO[id]!;
      const a = wi.maxAmmo && id !== WeaponId.LastLight ? Math.floor(me.ammo[id]!) : '';
      const key = id <= 9 ? String(id) : (SLOT_KEYS[id - 10] ?? '★');
      return `<div data-slot="${id}" class="${own ? 'own' : ''} ${id === w ? 'cur' : ''}" style="--c:${hex(wi.color)}"><b>${key}</b><small>${own ? a : ''}</small></div>`;
    }).join('');
    this.set('slots', slots, () => (this.el.slots!.innerHTML = slots));

    // ---- Crosshair, charge, hit marker ----
    const xh = this.crosshair;
    const custom = xh && xh.style !== 'weapon';
    const style = custom ? 'custom' : (info?.crosshair ?? 'dot');
    this.set('cross', custom ? crosshairKey(xh) : style, () => {
      this.el.reticle!.dataset.style = style;
      if (custom) drawCrosshair(this.el.reticle!, xh);
      else this.el.reticle!.innerHTML = '';
    });
    const chargeT = w === WeaponId.PrismRail ? t.rail.chargeTime : w === WeaponId.DropCannon ? t.drop.chargeBeats * sys.beatLen : w === WeaponId.SwarmHive ? 1e9 : t.gauntlet.chargeTime;
    const charge = me.charge >= 0 ? Math.min(1, me.charge / chargeT) : 0;
    const cs = charge.toFixed(2);
    this.set('charge', cs, () => {
      this.el.charge!.style.setProperty('--p', `${charge * 360}deg`);
      this.el.charge!.classList.toggle('on', charge > 0);
      this.el.charge!.classList.toggle('full', charge >= 1);
    });
    // Drop Cannon: the beat ring lands on each beat (inside the bonus window).
    const beat = w === WeaponId.DropCannon && me.alive && onBeat(sys) ? '1' : '';
    this.set('beat', beat, () => this.el.beat!.classList.toggle('on', beat === '1'));
    // Swarm Hive: one pip per lock.
    const locks = w === WeaponId.SwarmHive && me.charge >= 0 ? '◆'.repeat(me.lockCount) + '◇'.repeat(Math.max(0, t.swarm.maxLocks - me.lockCount)) : '';
    this.set('locks', locks, () => (this.el.locks!.textContent = locks));
    // Overclock: the crate mod and its timer, Gauntlet Run stacks.
    let mod = '';
    if (me.modT > 0) mod = `OVERCLOCK ${OVERCLOCK_NAMES[Math.log2(me.modMask) | 0] ?? ''} · ${WEAPON_INFO[me.modWeapon]?.icon ?? ''} ${Math.ceil(me.modT)}`;
    const perm: string[] = [];
    for (let i = 0; i < me.perm.length; i++) if (me.perm[i]! > 0) perm.push(`${OVERCLOCK_NAMES[i]}${me.perm[i]! > 1 ? ' ×' + me.perm[i] : ''}`);
    if (perm.length) mod += `${mod ? '  |  ' : ''}${perm.join(' · ')}`;
    if (me.warhead >= 0) mod = 'GUIDING LAST LIGHT · FIRE TO DETONATE';
    this.set('mod', mod, () => (this.el.mod!.textContent = mod));
    this.hitT = Math.max(0, this.hitT - dt);
    const hk = this.hitT > 0 ? this.hitKind : '';
    if (!hk) this.hitKind = '';
    this.set('hit', hk, () => (this.el.hit!.className = `ch-hit ${hk}`));

    // ---- Damage direction: arc rotated toward the attacker, relative to view yaw ----
    const hurt = me.hurtT > 0 && me.alive;
    if (hurt) {
      // Direction to the attacker in view space: forward = (-sin yaw, -cos yaw), right =
      // (cos yaw, -sin yaw). 0 = straight ahead, positive = clockwise (to the right).
      const sy = Math.sin(me.s.yaw);
      const cy = Math.cos(me.s.yaw);
      const fwd = -me.hurtX * sy - me.hurtZ * cy;
      const right = me.hurtX * cy - me.hurtZ * sy;
      const rel = Math.atan2(right, fwd);
      this.el.hurt!.style.transform = `rotate(${(rel * 180) / Math.PI}deg)`;
    }
    this.el.hurt!.style.opacity = hurt ? String(Math.min(1, me.hurtT * 1.5)) : '0';

    // ---- Score and rank ----
    const ranked = sys.fighters.slice().sort((a, b) => b.frags - a.frags || a.deaths - b.deaths || a.id - b.id);
    const rank = ranked.indexOf(me) + 1;
    const lead = ranked[0]!;
    const score = `<b>${me.frags}</b> FRAGS · ${ordinal(rank)} of ${sys.fighters.length}${lead !== me ? ` · <span style="color:${hex(fighterColor(lead))}">${esc(lead.name)}</span> ${lead.frags}` : ' · LEADING'}`;
    this.set('score', score, () => (this.el.score!.innerHTML = score));

    // ---- Status: marked target, spawn protection ----
    const marked = sys.fighters.some((o) => o.markT > 0 && o.markBy === me.id);
    const dome = me.alive ? inDome(sys, me.s.x, me.s.y + 1, me.s.z) : -1;
    const status = me.protectT > 0 && me.alive ? 'SPAWN PROTECTED' : me.freezeT > 0 ? 'FROZEN' : dome === AreaKind.SlowDome ? 'SLOW TIME' : dome === AreaKind.HasteDome ? 'HASTE' : marked ? 'TARGET MARKED' : me.echo.active ? 'ECHO LIVE' : '';
    this.set('status', status, () => (this.el.status!.textContent = status));

    // ---- Feed ageing ----
    for (const f of this.feed) f.t -= dt;
    const before = this.feed.length;
    this.feed = this.feed.filter((f) => f.t > 0);
    if (before !== this.feed.length) this.last.feed = '';
    const feed = this.feed.map((f) => f.html).join('');
    this.set('feed', feed, () => (this.el.feed!.innerHTML = feed));

    this.bannerT -= dt;
    this.subT -= dt;
    if (this.bannerT <= 0) this.el.banner!.classList.remove('show');
    if (this.subT <= 0) this.el.sub!.classList.remove('show');

    // ---- Death screen ----
    const dead = !me.alive;
    const by = this.killer ? `FRAGGED BY <b>${esc(this.killer)}</b>${this.killerWeapon ? ` · ${esc(this.killerWeapon)}` : ''}` : `FRAGGED${this.killerWeapon ? ` BY ${esc(this.killerWeapon.toUpperCase())}` : ''}`;
    const deadKey = dead ? `${by}|${me.deadT >= t.respawnDelay}` : '';
    this.set('dead', deadKey, () => {
      this.el.dead!.classList.toggle('show', dead);
      this.el['dead-by']!.innerHTML = by;
      this.el.dead!.classList.toggle('ready', me.deadT >= t.respawnDelay);
    });
    this.root.classList.toggle('dead', dead);

    // ---- Scoreboard ----
    this.el.board!.classList.toggle('show', showBoard);
    if (showBoard) {
      const board = this.table(ranked, me, true);
      this.set('board', board, () => (this.el.board!.innerHTML = board));
    }
  }

  /** Standings table; `streak` adds the live streak column (scoreboard, not results). */
  private table(ranked: Fighter[], me: Fighter, streak: boolean): string {
    const pts = this.points;
    const rows = ranked
      .map((f, i) => {
        const si = this.seat(f.id);
        const who = si ? `<small>${esc(si.role)} · T${si.tier}</small>` : '';
        const team = f.team >= 0 ? `<td style="color:${hex(fighterColor(f))}">${TEAM_NAMES[f.team]}</td>` : '';
        return `<tr class="${f === me ? 'me' : ''}"><td>${i + 1}</td><td style="color:${hex(fighterColor(f))}">${esc(f.name)} ${who}</td>${team}${pts ? `<td>${Math.floor(pts[f.id]!)}</td>` : ''}<td>${f.frags}</td><td>${f.deaths}</td>${streak ? `<td>${f.streak}</td>` : ''}</tr>`;
      })
      .join('');
    const teamTh = ranked.some((f) => f.team >= 0) ? '<th>TEAM</th>' : '';
    return `<table><tr><th></th><th>CONTESTANT</th>${teamTh}${pts ? '<th>HILL</th>' : ''}<th>FRAGS</th><th>DEATHS</th>${streak ? '<th>STREAK</th>' : ''}</tr>${rows}</table>`;
  }

  /** Match strip, countdown and results. Call every frame after update(). */
  updateMatch(m: Match, sys: CombatSystem, me: Fighter, dt: number): void {
    const lim = m.limits;
    const obj = m.objective;
    this.points = obj && obj.mode === 'koth' ? obj.points : null;
    const goal = obj ? (obj.mode === 'heist' ? ` · FIRST TO ${obj.t.heist.captureLimit} CAPTURES` : ` · FIRST TO ${obj.t.koth.scoreLimit}`) : lim.fragLimit > 0 ? ` · FIRST TO ${lim.fragLimit}` : '';
    // ---- Clock and limit ----
    let clk: string;
    if (m.phase === MatchPhase.Warmup) clk = 'GET READY';
    else if (m.phase === MatchPhase.Over) clk = 'MATCH OVER';
    else clk = `${lim.timeLimit > 0 ? clock(m.remaining) : clock(m.time)}${goal}`;
    this.set('clock', clk, () => (this.el.clock!.textContent = clk));
    const core = (t: number): string => (obj && obj.mode === 'heist' ? `<em>${CORE_STATE[obj.cores[t]!.state]}</em>` : '');
    let teams = m.team
      ? `<span class="t0 ${me.team === 0 ? 'mine' : ''}">${core(0)}${TEAM_NAMES[0]} ${m.teamScores[0]}</span><span class="t1 ${me.team === 1 ? 'mine' : ''}">${m.teamScores[1]} ${TEAM_NAMES[1]}${core(1)}</span>`
      : '';
    if (obj && obj.mode === 'koth') {
      const h = obj.holder;
      const who = h === -2 ? 'CONTESTED' : h === -1 ? 'OPEN' : h === me.id ? 'YOURS' : esc(sys.fighters[h]!.name.toUpperCase());
      teams = `<span class="hill ${h === me.id ? 'mine' : ''}">HILL ${who} · YOU ${Math.floor(obj.points[me.id]!)} · MOVES ${Math.ceil(obj.moveT)}</span>`;
    }
    this.set('teams', teams, () => (this.el.teams!.innerHTML = teams));

    // ---- Hype meter: fills toward a spectacle; shows the spectacle while it runs ----
    const spect = m.spectacle >= 0;
    const pct = spect ? (m.spectacleT / m.t.hype.spectacleTime) * 100 : m.hype;
    const hk = `${spect ? m.spectacle : -1}|${Math.round(pct)}|${m.t.hype.enabled}`;
    this.set('hype', hk, () => {
      this.el.hype!.style.display = m.t.hype.enabled ? '' : 'none';
      (this.el.hype!.querySelector('.bar div') as HTMLElement).style.width = `${pct}%`;
      this.el.hype!.querySelector('span')!.textContent = spect ? `${SPECTACLE_NAMES[m.spectacle]} ${Math.ceil(m.spectacleT)}` : 'HYPE';
      this.el.hype!.classList.toggle('spect', spect);
      this.el.hype!.classList.toggle('hot', !spect && m.hype >= 75);
    });

    // ---- Countdown: 3 2 1, then FIGHT for a moment ----
    if (m.phase !== this.lastPhase) {
      if (m.phase === MatchPhase.Live && this.lastPhase === MatchPhase.Warmup) this.fightT = 0.9;
      this.lastPhase = m.phase;
    }
    this.fightT = Math.max(0, this.fightT - dt);
    const count = m.phase === MatchPhase.Warmup ? String(Math.max(1, Math.ceil(m.t.warmup - m.phaseT))) : this.fightT > 0 ? 'FIGHT' : '';
    this.set('count', count, () => {
      this.el.count!.textContent = count;
      this.el.count!.classList.remove('pop');
      void this.el.count!.offsetWidth;
      if (count) this.el.count!.classList.add('pop');
    });

    // ---- Results ----
    const over = m.phase === MatchPhase.Over;
    const ready = over && m.phaseT >= 2;
    let res = '';
    if (over) {
      const ranked = m.standings(sys).map((id) => sys.fighters[id]!);
      let head: string;
      if (m.team) head = m.winner < 0 ? 'DRAW' : `${TEAM_NAMES[m.winner]} TEAM WINS${me.team === m.winner ? ' · VICTORY' : ''}`;
      else if (m.winner < 0) head = 'DRAW';
      else head = m.winner === me.id ? 'VICTORY' : `${esc(sys.fighters[m.winner]!.name)} WINS`;
      const place = ranked.indexOf(me) + 1;
      const sub = m.team ? `${TEAM_NAMES[0]} ${m.teamScores[0]} · ${m.teamScores[1]} ${TEAM_NAMES[1]}` : `You placed ${ordinal(place)} of ${ranked.length}`;
      res = `<h1>${head}</h1><h2>${sub}</h2>${this.table(ranked, me, false)}<div class="hint">${ready ? 'FIRE / ENTER: REMATCH · G: NEW ARENA' : ''}</div>`;
    }
    this.set('results', res, () => {
      this.el.results!.innerHTML = res;
      this.el.results!.classList.toggle('show', over);
    });
    this.root.classList.toggle('over', over);
  }
}
