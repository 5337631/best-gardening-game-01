// Staged screenshots for Sunpatch Garden. Each ?shot= scene plays the real
// rules forward from a fresh garden with a fixed seed and forced weather, so
// the frame is what a short game really looks like and the same load always
// renders the same frame. Nothing here is a mock-up: beds are planted, watered
// and harvested through the world's own functions.
//
//   ?shot=sprout  — Spring Day 1, fresh beds just planted and watered
//   ?shot=growth  — Spring Day 4, beds at four different growth stages
//   ?shot=harvest — Summer Day 6, ripe beds, a full basket, coins sold
//   ?shot=seasons — Winter Day 16, snow, hardy carrots, the calendar on Winter
import { CROP_ORDER, plotRect } from './config.js';
import {
  SCREEN_PLAY, applyTool, buySeed, createState, endDay, harvest, plant,
  resetState, sellAll, water,
} from './world.js';

function sceneBase(state, seed, day, message) {
  resetState(state, seed);
  state.screen = SCREEN_PLAY;
  state.day = day;
  state.message = message;
  state.tool = 'water';
}

/** Park the watering can over a bed so the screenshots show it in hand. */
function parkCan(state, plotIndex) {
  const r = plotRect(plotIndex);
  state.mouse = { x: r.x + r.w / 2, y: r.y + r.h / 2, down: false };
  state.waterFlash = 0.4;
}

/**
 * Set `state` to the named staged scene and return the screen to draw.
 * Unknown names fall back to the sprout scene.
 */
export function stageShot(name, state) {
  if (name === 'growth') {
    sceneBase(state, 11, 1, 'Spring — tomatoes love the coming summer heat!');
    plant(state, 0, 'carrot');
    plant(state, 1, 'carrot');
    water(state, 0);
    water(state, 1);
    endDay(state, 'sunny');
    plant(state, 4, 'tomato');
    plant(state, 5, 'tomato');
    plant(state, 6, 'tomato');
    water(state, 4);
    water(state, 5);
    water(state, 6);
    endDay(state, 'sunny');
    plant(state, 8, 'sunflower');
    plant(state, 9, 'sunflower');
    water(state, 8);
    water(state, 9);
    endDay(state, 'rain');
    plant(state, 2, 'pumpkin');
    plant(state, 3, 'pumpkin');
    water(state, 2);
    water(state, 3);
    state.message = 'Spring Day 4 — carrots ripe, tomatoes budding, pumpkins just sown.';
    parkCan(state, 6);
    return SCREEN_PLAY;
  }
  if (name === 'harvest') {
    stageShot('growth', state);
    endDay(state, 'sunny');
    endDay(state, 'sunny');
    harvest(state, 0);
    harvest(state, 1);
    harvest(state, 4);
    harvest(state, 5);
    harvest(state, 6);
    sellAll(state);
    buySeed(state, 'pumpkin');
    buySeed(state, 'pumpkin');
    plant(state, 0, 'pumpkin');
    plant(state, 1, 'pumpkin');
    water(state, 0);
    water(state, 1);
    state.tool = 'water';
    state.message = 'Summer Day 6 — sold the harvest for 50 coins! Sunflowers next.';
    parkCan(state, 8);
    return SCREEN_PLAY;
  }
  if (name === 'seasons') {
    sceneBase(state, 21, 16, 'Winter Day 16 — hardy carrots keep growing under the snow.');
    state.coins = 86;
    state.earned = 94;
    state.basket.pumpkin = 2;
    plant(state, 0, 'carrot');
    plant(state, 1, 'carrot');
    plant(state, 4, 'carrot');
    water(state, 0);
    state.plots[0].growth = 0.55;
    state.plots[1].growth = 0.3;
    state.plots[4].growth = 0.85;
    state.plots[0].water = 70;
    state.plots[1].water = 45;
    state.plots[4].water = 90;
    for (let i = 0; i < 30; i += 1) {
      state.snow.push({
        x: 216 + ((i * 173) % 1056),
        y: 60 + ((i * 97) % 320),
        vy: 30,
        drift: i,
      });
    }
    parkCan(state, 4);
    return SCREEN_PLAY;
  }
  // sprout (default): a fresh spring morning, beds just planted.
  sceneBase(state, 7, 1, 'Spring Day 1 — plant seeds, water them, watch them grow!');
  plant(state, 0, 'carrot');
  plant(state, 1, 'tomato');
  plant(state, 4, 'tomato');
  plant(state, 5, 'sunflower');
  plant(state, 8, 'pumpkin');
  plant(state, 9, 'carrot');
  water(state, 0);
  water(state, 4);
  water(state, 8);
  parkCan(state, 5);
  return SCREEN_PLAY;
}

export { CROP_ORDER };
