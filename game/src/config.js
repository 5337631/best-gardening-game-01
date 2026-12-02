// Sunpatch Garden — layout, crops, seasons and tuning. One job: the numbers
// every other module agrees on, so a bed, a seed packet and the calendar all
// line up on the same 1280x480 stage.
export const VIEW_WIDTH = 1280;
export const VIEW_HEIGHT = 480;
export const SEED_DEFAULT = 20261201;
export const GOAL_COINS = 150;
export const START_COINS = 20;
export const START_SEEDS = 3;
export const DAYS_PER_SEASON = 5;

export const SEASON_ORDER = ['spring', 'summer', 'autumn', 'winter'];
export const SEASONS = {
  spring: { name: 'Spring', color: '#5da83c', skyTop: '#a8d8f0', skyBottom: '#eaf7d8', ground: '#8fce6a', hint: 'mild days, steady growth' },
  summer: { name: 'Summer', color: '#e8a100', skyTop: '#7ec8f7', skyBottom: '#fff3c4', ground: '#79c94f', hint: 'hot sun, fast growth' },
  autumn: { name: 'Autumn', color: '#d2691e', skyTop: '#f7c489', skyBottom: '#ffedcf', ground: '#a8b45a', hint: 'cool air, pumpkins thrive' },
  winter: { name: 'Winter', color: '#5b8db8', skyTop: '#cfe4f7', skyBottom: '#f4f8ff', ground: '#dfe9d8', hint: 'frost — only hardy carrots grow' },
};

// A crop pays off on its own schedule: days is how many watered, in-season
// days it takes to ripen; seasons lists where it grows at full speed.
export const CROPS = {
  tomato: { name: 'Tomato', seed: 4, sell: 12, days: 3, seasons: ['summer', 'spring'], color: '#e23b2e', leaf: '#2f7d32', blurb: 'loves summer sun' },
  carrot: { name: 'Carrot', seed: 2, sell: 7, days: 2, seasons: ['spring', 'autumn', 'winter'], color: '#f07f13', leaf: '#3e8e41', blurb: 'quick, grows all year' },
  pumpkin: { name: 'Pumpkin', seed: 6, sell: 18, days: 4, seasons: ['autumn'], color: '#ef8f1f', leaf: '#2e7d32', blurb: 'slow, worth the most' },
  sunflower: { name: 'Sunflower', seed: 3, sell: 10, days: 3, seasons: ['summer'], color: '#f7c948', leaf: '#4c9a2a', blurb: 'tall and cheerful' },
};
export const CROP_ORDER = ['tomato', 'carrot', 'pumpkin', 'sunflower'];
export const STAGE_NAMES = ['seed', 'sprout', 'growing', 'budding', 'ripe'];

// ---- stage geometry (the whole game is one fixed 1280x480 canvas) ----
export const TOP_H = 52;
export const PANEL = { x: 8, y: 60, w: 200, h: 412 };
export const GARDEN = { x: 216, y: 60, w: 1056, h: 328 };
export const PLOT_W = 256;
export const PLOT_H = 104;
export const PLOT_GAP = 8;
export const TOOLBAR = { x: 216, y: 404, w: 1056, h: 68 };

/** Plot `index` (0-11, row-major, 4 columns) as a rectangle on the canvas. */
export function plotRect(index) {
  const col = index % 4;
  const row = Math.floor(index / 4);
  return {
    x: GARDEN.x + col * (PLOT_W + PLOT_GAP),
    y: GARDEN.y + row * (PLOT_H + PLOT_GAP),
    w: PLOT_W,
    h: PLOT_H,
  };
}

/** Which plot, if any, the point (x, y) falls on. */
export function plotIndexAt(x, y) {
  for (let i = 0; i < 12; i += 1) {
    const r = plotRect(i);
    if (x >= r.x && x < r.x + r.w && y >= r.y && y < r.y + r.h) return i;
  }
  return -1;
}

/** Seed-packet row `i` in the left panel. */
export function seedRowRect(i) {
  return { x: PANEL.x + 8, y: 88 + i * 48, w: PANEL.w - 16, h: 44 };
}

/** Tool buttons in the bottom toolbar, left to right: water, plant, harvest. */
export function toolButtonRect(i) {
  return { x: TOOLBAR.x + 8 + i * 158, y: TOOLBAR.y + 12, w: 150, h: 44 };
}

export const END_DAY_BUTTON = { x: 1112, y: 412, w: 152, h: 48 };
export const SELL_ALL_BUTTON = { x: PANEL.x + 8, y: 410, w: PANEL.w - 16, h: 30 };
export const MUTE_BUTTON = { x: 1236, y: 8, w: 36, h: 36 };
