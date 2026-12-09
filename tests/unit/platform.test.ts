import { describe, expect, it } from 'vitest';
import { ALL_SETTINGS, applySettings, defaultSettings, getSetting, sanitizeSettings, SETTINGS } from '../../src/core/settings';
import { config } from '../../src/core/config';
import { exportProfileCode, importProfileCode, newProfile, ProfileStore, sanitizeProfile } from '../../src/platform/profile';
import { MemoryKV } from '../../src/platform/storage';
import { Achievements, ACHIEVEMENTS } from '../../src/platform/achievements';
import { Leaderboard } from '../../src/game/gauntlet/leaderboard';
import { PadNav, navFromKey, type NavCmd } from '../../src/ui/menu/navInput';
import { DynamicResolution, pickTier, stepDown, ThermalMonitor } from '../../src/render/scaler';
import { InputCollector } from '../../src/input/collector';
import { Action, bit, emptyFrame } from '../../src/input/actions';
import { defaultBindings, PadButton, rebindKey, rebindMouse, rebindMove } from '../../src/input/bindings';
import { clampToScreen, defaultTouchLayout, sanitizeTouchLayout } from '../../src/input/touchLayout';
import { Progress } from '../../src/game/progress';
import { CombatEventType as E, EventFlag, type CombatEvent } from '../../src/game/combat/types';
import { WeaponId } from '../../src/game/combat/config';
import { PALETTES } from '../../src/ui/palettes';

const ev = (type: number, a: number, b: number, weapon = 0, flags = 0, value = 0): CombatEvent => ({ type, a, b, weapon, value, flags, x: 0, y: 0, z: 0, x2: 0, y2: 0, z2: 0 }) as unknown as CombatEvent;

describe('settings', () => {
  it('defaults are valid against the schema and survive sanitising unchanged', () => {
    expect(sanitizeSettings(defaultSettings())).toEqual(defaultSettings());
    for (const d of ALL_SETTINGS) {
      const v = getSetting(defaultSettings(), d.key);
      if (d.kind === 'slider') expect(v as number).toBeGreaterThanOrEqual(d.min), expect(v as number).toBeLessThanOrEqual(d.max);
      if (d.kind === 'choice') expect(d.options.some((o) => o.value === v)).toBe(true);
    }
  });

  it('rejects wrong types, clamps numbers and drops unknown choices', () => {
    const s = sanitizeSettings({ fov: 400, invertY: 'yes', quality: 'ultra', beatWindowMs: 150, crosshair: { size: -3, color: '#123456', style: 'dot' }, junk: 1 });
    expect(s.fov).toBe(120);
    expect(s.invertY).toBe(false);
    expect(s.quality).toBe('auto');
    expect(s.beatWindowMs).toBe(150);
    expect(s.crosshair.size).toBe(0.5);
    expect(s.crosshair.color).toBe('#ffffff');
    expect(s.crosshair.style).toBe('dot');
    expect(sanitizeSettings(null)).toEqual(defaultSettings());
  });

  it('applies to the live tunables, including the 200 ms beat window', () => {
    const s = defaultSettings();
    s.beatWindowMs = 200;
    s.padLookSpeed = 2;
    s.reducedMotion = true;
    s.fov = 90;
    const drop = { window: 0.08 };
    const audio = { master: 0, sfx: 0, music: 0, announcer: 0, voice: false };
    const input = { ...config.input };
    const render = { ...config.render };
    applySettings(s, { input, render, drop, audio }, 'medium');
    expect(drop.window).toBeCloseTo(0.2);
    expect(input.padYawRate).toBe(520);
    expect(render.reducedMotion).toBe(true);
    expect(render.fov).toBe(90);
    expect(render.quality).toBe('medium');
    expect(audio.master).toBe(s.masterVolume);
  });

  it('every menu section has rows and every key is unique', () => {
    const keys = ALL_SETTINGS.map((d) => d.key);
    expect(new Set(keys).size).toBe(keys.length);
    for (const sec of ['controls', 'video', 'accessibility', 'audio']) expect(SETTINGS.some((d) => d.section === sec)).toBe(true);
  });
});

describe('profile', () => {
  it('round-trips through a profile code', async () => {
    const p = newProfile(1000);
    p.name = 'TESTER';
    p.settings.colorBlind = 'tritanopia';
    p.settings.crosshair.gap = 9;
    p.stats.frags = 42;
    p.recentSeeds = ['A-B-C-1'];
    p.achievements.FIRST_FRAG = 5;
    p.bindings = defaultBindings();
    rebindKey(p.bindings, Action.Jump, 'KeyF');
    p.touchLayout = defaultTouchLayout();
    p.touchLayout[0]!.size = 100;
    const code = await exportProfileCode(p);
    expect(code.startsWith('HSP1.')).toBe(true);
    const back = await importProfileCode(code, 2000);
    expect(back.name).toBe('TESTER');
    expect(back.settings.colorBlind).toBe('tritanopia');
    expect(back.settings.crosshair.gap).toBe(9);
    expect(back.stats.frags).toBe(42);
    expect(back.achievements.FIRST_FRAG).toBe(5);
    expect(back.bindings!.keys.KeyF).toBe(Action.Jump);
    expect(back.touchLayout![0]!.size).toBe(100);
    expect(back.recentSeeds).toEqual(['A-B-C-1']);
  });

  it('rejects damaged and foreign codes with a readable message', async () => {
    const code = await exportProfileCode(newProfile());
    const parts = code.split('.');
    await expect(importProfileCode(`${parts[0]}.${parts[1]}.deadbeef`)).rejects.toThrow(/checksum/);
    await expect(importProfileCode('hello')).rejects.toThrow(/not a HYPERSPIRE/);
    await expect(importProfileCode(`HSP1.@@@@.${parts[2]}`)).rejects.toThrow(/damaged/);
  });

  it('sanitises tampered data: unknown achievements, bad bindings and huge values', () => {
    const p = sanitizeProfile({ name: '<script>x</script>', achievements: { FIRST_FRAG: 1, HACKED: 2 }, bindings: { keys: { KeyW: 99, Space: 2 }, padButtons: { 0: 2, 77: 1 } }, stats: { frags: -5, wins: 'x' } });
    expect(p.name).toBe('SCRIPTXSCRIPT');
    expect(Object.keys(p.achievements)).toEqual(['FIRST_FRAG']);
    expect(p.bindings!.keys).toEqual({ Space: 2 });
    expect(p.bindings!.padButtons).toEqual({ 0: 2 });
    expect(p.stats.frags).toBe(0);
    expect(p.stats.wins).toBe(0);
  });

  it('saves to the key-value store and reloads; boards live in the profile', async () => {
    const kv = new MemoryKV();
    const st = await ProfileStore.load(kv, null);
    expect(st.isNew).toBe(true);
    st.profile.settings.fov = 111;
    st.rememberSeed('ONE-TWO-THREE-4');
    const lb = new Leaderboard(st.boardStorage());
    lb.submit({ seed: 'S', score: 10, time: 60, par: 600, kills: 1, deaths: 0, at: 1, name: 'YOU' });
    await st.flush();
    const again = await ProfileStore.load(kv, null);
    expect(again.isNew).toBe(false);
    expect(again.profile.settings.fov).toBe(111);
    expect(again.profile.recentSeeds[0]).toBe('ONE-TWO-THREE-4');
    expect(new Leaderboard(again.boardStorage()).best('S')?.score).toBe(10);
  });
});

describe('achievements and progress', () => {
  it('unlock once, ignore unknown ids, mirror to a sink', () => {
    const rec: Record<string, number> = {};
    const sent: string[] = [];
    const a = new Achievements(rec);
    a.sink = { unlock: (id) => sent.push(id) };
    expect(a.unlock('FIRST_FRAG', 1)).toBe(true);
    expect(a.unlock('FIRST_FRAG', 2)).toBe(false);
    expect(a.unlock('NOPE')).toBe(false);
    expect(rec).toEqual({ FIRST_FRAG: 1 });
    expect(sent).toEqual(['FIRST_FRAG']);
    expect(new Set(ACHIEVEMENTS.map((x) => x.id)).size).toBe(ACHIEVEMENTS.length);
  });

  it('streaks, Last Light, on-beat Drop Cannon and Gauntlet par unlock from events', () => {
    const p = newProfile();
    const a = new Achievements(p.achievements);
    const g = new Progress(p.stats, a);
    for (let i = 0; i < 5; i++) g.onEvent(ev(E.Frag, 0, 1 + i, WeaponId.Tally), 0, i);
    expect(a.has('STREAK_5')).toBe(true);
    g.onEvent(ev(E.Frag, 3, 0, WeaponId.Tally), 0, 10);
    expect(p.stats.bestStreak).toBe(5);
    g.onEvent(ev(E.Frag, 0, 2, WeaponId.LastLight), 0, 11);
    expect(a.has('LAST_LIGHT')).toBe(true);
    g.onEvent(ev(E.Shot, 0, -1, WeaponId.DropCannon, 1), 0, 20);
    g.onEvent(ev(E.Frag, 0, 2, WeaponId.DropCannon), 0, 20.3);
    expect(a.has('ON_BEAT')).toBe(true);
    g.onEvent(ev(E.Hit, 0, 2, WeaponId.Tally, EventFlag.Head, 10), 0, 21);
    expect(p.stats.headshots).toBe(1);
    g.gauntletOver(true, false, 500, 600, 1, true);
    expect(a.has('GAUNTLET_CLEAR') && a.has('GAUNTLET_PAR') && a.has('DAILY_TOP')).toBe(true);
    const q = newProfile();
    const b = new Achievements(q.achievements);
    new Progress(q.stats, b).gauntletOver(true, true, 100, 600, -1, true);
    expect(b.count).toBe(0); // a skipped room never counts
  });
});

describe('menu navigation input', () => {
  it('maps keys, WASD and Xbox Edge Gamepad* keys', () => {
    expect(navFromKey('ArrowDown', 'ArrowDown')).toBe('down');
    expect(navFromKey('KeyW', 'w')).toBe('up');
    expect(navFromKey('', 'GamepadA')).toBe('accept');
    expect(navFromKey('', 'GamepadDPadLeft')).toBe('left');
    expect(navFromKey('Escape', 'Escape')).toBe('back');
    expect(navFromKey('KeyZ', 'z')).toBe(null);
  });

  it('pad: waits for release, fires edges, repeats held directions', () => {
    const n = new PadNav();
    const got: NavCmd[] = [];
    const run = (buttons: number, frames: number, lx = 0, ly = 0): void => {
      for (let i = 0; i < frames; i++) n.update(1 / 60, buttons, lx, ly, (c) => got.push(c));
    };
    run(1 << PadButton.A, 5); // A held when the menu opened: ignored
    expect(got).toEqual([]);
    run(0, 1);
    run(1 << PadButton.A, 1);
    expect(got).toEqual(['accept']);
    got.length = 0;
    run(0, 1);
    run(1 << PadButton.DDown, 60); // 1 s: first press, repeats after 0.38 s every 0.09 s
    expect(got[0]).toBe('down');
    expect(got.length).toBeGreaterThanOrEqual(7);
    expect(got.length).toBeLessThanOrEqual(9);
    got.length = 0;
    run(0, 1);
    run(0, 1, 0.9, 0.1); // stick right
    run(0, 1, 0.45, 0); // inside hysteresis: still right, no new edge
    expect(got).toEqual(['right']);
  });
});

describe('performance scaling', () => {
  it('dynamic resolution steps down under load and recovers slowly, never below the floor', () => {
    const d = new DynamicResolution(0.6, 16.7);
    for (let i = 0; i < 300; i++) d.update(28);
    expect(d.scale).toBe(0.6);
    expect(d.atFloor).toBe(true);
    for (let i = 0; i < 60; i++) d.update(8);
    expect(d.scale).toBeLessThan(0.7); // up is slow (2 s per step)
    for (let i = 0; i < 2000; i++) d.update(8);
    expect(d.scale).toBe(1);
  });

  it('thermal monitor steps down only after a sustained rise at the resolution floor', () => {
    const t = new ThermalMonitor(5, 4, 1.3, 5);
    let fired = 0;
    for (let i = 0; i < 600; i++) fired += t.update(16.7, true) ? 1 : 0; // 10 s at baseline
    expect(fired).toBe(0);
    expect(t.baselineMs).toBeCloseTo(16.7, 1);
    for (let i = 0; i < 300; i++) fired += t.update(25, false) ? 1 : 0; // hot but dyn-res has room
    expect(fired).toBe(0);
    for (let i = 0; i < 600; i++) fired += t.update(25, true) ? 1 : 0;
    expect(fired).toBe(1);
    expect(stepDown('high')).toBe('medium');
    expect(stepDown('low')).toBe('low');
  });

  it('benchmark picks a tier from headroom', () => {
    expect(pickTier(8, 16.7)).toBe('high');
    expect(pickTier(18, 16.7)).toBe('medium');
    expect(pickTier(40, 16.7)).toBe('low');
  });
});

describe('input accessibility', () => {
  it('toggle mode: a tap holds crouch until the next tap', () => {
    const c = new InputCollector(defaultBindings(), { ...config.input });
    c.toggleMask = bit(Action.Crouch);
    const f = emptyFrame();
    c.keyDown('KeyC');
    c.keyUp('KeyC');
    c.sampleTick(1 / 60, f);
    expect(f.held & bit(Action.Crouch)).toBeTruthy();
    expect(f.pressed & bit(Action.Crouch)).toBeTruthy();
    c.sampleTick(1 / 60, f);
    expect(f.held & bit(Action.Crouch)).toBeTruthy();
    c.keyDown('KeyC');
    c.keyUp('KeyC');
    c.sampleTick(1 / 60, f);
    expect(f.held & bit(Action.Crouch)).toBe(0);
  });

  it('auto-mantle holds Jump for touch without ever pressing it', () => {
    const c = new InputCollector(defaultBindings(), { ...config.input, autoMantle: true });
    const f = emptyFrame();
    c.touchMove(0, 1);
    c.sampleTick(1 / 60, f);
    expect(f.held & bit(Action.Jump)).toBeTruthy();
    expect(f.pressed & bit(Action.Jump)).toBe(0);
    c.keyDown('KeyW');
    c.sampleTick(1 / 60, f);
    expect(f.held & bit(Action.Jump)).toBe(0); // keyboard player: no assist
  });

  it('gyro look adds to the tick and to pending look', () => {
    const c = new InputCollector(defaultBindings(), { ...config.input });
    const f = emptyFrame();
    c.gyroLook(0.1, -0.05);
    expect(c.pendingLook({ yaw: 0, pitch: 0 }).yaw).toBeCloseTo(0.1);
    c.sampleTick(1 / 60, f);
    expect(f.lookYaw).toBeCloseTo(0.1);
    expect(f.lookPitch).toBeCloseTo(-0.05);
    c.sampleTick(1 / 60, f);
    expect(Math.abs(f.lookYaw)).toBe(0);
  });

  it('rebinding keys, mouse buttons and movement keeps one owner per input', () => {
    const b = defaultBindings();
    rebindMouse(b, Action.Blink, 4);
    expect(b.mouseButtons[4]).toBe(Action.Blink);
    expect(Object.values(b.keys)).not.toContain(Action.Blink);
    rebindMove(b, 'forward', 'KeyI');
    expect(b.moveKeys.forward).toEqual(['KeyI', 'GamepadLeftThumbstickUp']);
    rebindKey(b, Action.Melee, 'KeyI');
    expect(b.moveKeys.forward).toEqual(['GamepadLeftThumbstickUp']);
    expect(b.keys.KeyI).toBe(Action.Melee);
  });

  it('Xbox Edge emulated Gamepad* keys drive controller bindings and movement', () => {
    const c = new InputCollector(defaultBindings(), { ...config.input });
    const f = emptyFrame();
    c.emulatedPad(PadButton.A, true);
    c.keyDown('GamepadLeftThumbstickUp');
    c.sampleTick(1 / 60, f);
    expect(f.pressed & bit(Action.Jump)).toBeTruthy();
    expect(f.moveY).toBe(1);
    expect(c.lastDevice).toBe('gamepad');
  });

  it('touch layouts are sanitised and kept on screen', () => {
    const l = sanitizeTouchLayout([{ action: Action.Fire, right: 5000, bottom: -10, size: 999, opacity: 0 }]);
    expect(l.length).toBe(defaultTouchLayout().length);
    expect(l[0]!.size).toBe(140);
    expect(l[0]!.opacity).toBe(0.15);
    clampToScreen(l[0]!, 800, 400);
    expect(l[0]!.right).toBe(660);
    expect(l[0]!.bottom).toBe(0);
  });

  it('colour-blind palettes keep enemy and ally colours far apart', () => {
    const rgb = (h: string): number[] => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
    for (const p of Object.values(PALETTES)) {
      const [e, a] = [rgb(p.css['--c-enemy']!), rgb(p.css['--c-ally']!)];
      expect(Math.hypot(e[0]! - a[0]!, e[1]! - a[1]!, e[2]! - a[2]!)).toBeGreaterThan(200);
    }
  });
});
