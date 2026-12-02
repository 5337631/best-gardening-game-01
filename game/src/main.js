// Sunpatch Garden — the game loop. Owns the master state, routes input to
// the world, steps the garden forward, and hands each frame to render.js.
// A ?shot= query stages a fixed screenshot scene instead of playing.
import { CROP_ORDER, SEED_DEFAULT, VIEW_HEIGHT, VIEW_WIDTH } from './config.js';
import {
  SCREEN_PAUSE, SCREEN_PLAY, SCREEN_TITLE, TOOL_HARVEST, TOOL_PLANT,
  TOOL_WATER, applyTool, buySeed, createState, endDay, resetState, sellAll,
  updateFx,
} from './world.js';
import { createInput } from './input.js';
import { renderGame } from './render.js';
import { stageShot } from './shots.js';
import { ensureAudio, playSound, setMuted } from './sound.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
canvas.width = VIEW_WIDTH;
canvas.height = VIEW_HEIGHT;

/** The master state: everything the garden needs to run or be drawn. */
const state = createState(SEED_DEFAULT);

const params = new URLSearchParams(window.location.search);
const shotName = params.get('shot');
let shotMode = false;
if (shotName) {
  shotMode = true;
  state.screen = stageShot(shotName, state);
  state.time = 0;
}

const mouse = createInput(canvas, {
  onAnyClick() {
    ensureAudio(state);
    if (state.screen === SCREEN_TITLE) {
      state.screen = SCREEN_PLAY;
      playSound('day');
    }
  },
  onPlot(i) {
    if (state.screen !== SCREEN_PLAY) return;
    ensureAudio(state);
    const result = applyTool(state, i);
    if (result === 'water') playSound('water');
    else if (result === 'plant') playSound('plant');
    else if (result === 'harvest') playSound('harvest');
    else if (result === 'pest') playSound('pest');
    else playSound('error');
  },
  onSeed(i) {
    if (state.screen !== SCREEN_PLAY) return;
    ensureAudio(state);
    state.selectedSeed = CROP_ORDER[i];
    state.tool = TOOL_PLANT;
    playSound('click');
  },
  onBuy(i) {
    if (state.screen !== SCREEN_PLAY) return;
    ensureAudio(state);
    if (buySeed(state, CROP_ORDER[i])) playSound('coin');
    else playSound('error');
  },
  onBuySeedSelected() {
    if (state.screen !== SCREEN_PLAY) return;
    if (buySeed(state, state.selectedSeed)) playSound('coin');
    else playSound('error');
  },
  onTool(id) {
    if (state.screen !== SCREEN_PLAY) return;
    state.tool = id;
    playSound('click');
  },
  onEndDay() {
    if (state.screen !== SCREEN_PLAY) return;
    ensureAudio(state);
    const before = state.goalReached;
    const events = endDay(state);
    playSound('day');
    if (events.ripened > 0) playSound('harvest');
    if (!before && state.goalReached) playSound('goal');
  },
  onSellAll() {
    if (state.screen !== SCREEN_PLAY) return;
    ensureAudio(state);
    if (sellAll(state) > 0) playSound('coin');
    else playSound('error');
  },
  onStart() {
    ensureAudio(state);
    if (state.screen === SCREEN_TITLE) {
      state.screen = SCREEN_PLAY;
      playSound('day');
    }
  },
  onMute() {
    state.muted = !state.muted;
    setMuted(state.muted);
  },
  onPause() {
    if (state.screen === SCREEN_PLAY) state.screen = SCREEN_PAUSE;
    else if (state.screen === SCREEN_PAUSE) state.screen = SCREEN_PLAY;
  },
});
state.mouse = mouse;

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.1, (now - last) / 1000);
  last = now;
  if (state.screen === SCREEN_PLAY) updateFx(state, dt);
  renderGame(ctx, state);
  requestAnimationFrame(frame);
}

if (shotMode) {
  renderGame(ctx, state);
  window.__shotReady = true;
} else {
  requestAnimationFrame(frame);
}

// Exposed for play-testing and for the screenshot driver: the live state,
// the world functions, and the tools to drive a plot by index.
window.__sunpatch = {
  state,
  applyTool,
  buySeed,
  endDay,
  sellAll,
  reset: (seed) => resetState(state, seed || SEED_DEFAULT),
};
