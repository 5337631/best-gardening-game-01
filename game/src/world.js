// Sunpatch Garden — the garden itself: beds, crops, water, seasons, weather,
// pests and the coin economy. No drawing here, only rules, so the same state
// can be played by hand, driven by the screenshot stager, or stepped by tests.
import {
  CROPS, CROP_ORDER, DAYS_PER_SEASON, GOAL_COINS, SEASON_ORDER, SEASONS,
  START_COINS, START_SEEDS,
} from './config.js';
import { createRng, pickWeighted } from './random.js';

export const TOOL_WATER = 'water';
export const TOOL_PLANT = 'plant';
export const TOOL_HARVEST = 'harvest';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_PAUSE = 'pause';

/** A fresh garden: 12 empty beds, a few coins and a few seeds of each crop. */
export function createState(seed) {
  const seeds = {};
  const basket = {};
  for (const id of CROP_ORDER) {
    seeds[id] = START_SEEDS;
    basket[id] = 0;
  }
  return {
    seed,
    rng: createRng(seed),
    screen: SCREEN_TITLE,
    day: 1,
    coins: START_COINS,
    earned: 0,
    harvested: 0,
    sold: 0,
    seeds,
    basket,
    plots: Array.from({ length: 12 }, () => ({ crop: null, growth: 0, water: 50, pest: false })),
    weather: 'sunny',
    tool: TOOL_WATER,
    selectedSeed: 'tomato',
    muted: false,
    message: 'Welcome to Sunpatch Garden! Plant seeds, water them, harvest, sell.',
    floaters: [],
    particles: [],
    snow: [],
    goalReached: false,
    yearBonusPaid: 0,
    mouse: { x: 640, y: 240, down: false },
    waterFlash: 0,
    time: 0,
  };
}

/** Reset `state` in place to a fresh garden with a new seed. */
export function resetState(state, seed) {
  const fresh = createState(seed);
  for (const key of Object.keys(fresh)) state[key] = fresh[key];
}

export function seasonForDay(day) {
  const index = Math.floor((day - 1) / DAYS_PER_SEASON) % SEASON_ORDER.length;
  return SEASON_ORDER[index];
}

export function seasonOf(state) {
  return seasonForDay(state.day);
}

export function dayInSeason(day) {
  return ((day - 1) % DAYS_PER_SEASON) + 1;
}

/** Growth speed for a crop in a season: 1 in season, 0.5 out of it, 0 in frost. */
export function seasonFactor(cropId, seasonId) {
  const crop = CROPS[cropId];
  if (seasonId === 'winter') return cropId === 'carrot' ? 0.3 : 0;
  return crop.seasons.includes(seasonId) ? 1 : 0.5;
}

/** 0 seed, 1 sprout, 2 growing, 3 budding, 4 ripe; -1 for an empty bed. */
export function stageOf(plot) {
  if (!plot.crop) return -1;
  if (plot.growth >= 1) return 4;
  if (plot.growth < 0.06) return 0;
  if (plot.growth < 0.3) return 1;
  if (plot.growth < 0.6) return 2;
  return 3;
}

export function waterFactor(plot) {
  if (plot.water >= 50) return 1;
  if (plot.water >= 20) return 0.6;
  return 0.25;
}

function say(state, text) {
  state.message = text;
}

function float(state, x, y, text, color) {
  state.floaters.push({ x, y, text, color: color || '#2e7d32', ttl: 1.6 });
}

/** Plant the selected seed in bed `i`. Returns true when a seed went in. */
export function plant(state, i, cropId) {
  const plot = state.plots[i];
  if (plot.crop) {
    say(state, 'That bed is already planted — harvest it first.');
    return false;
  }
  if (state.seeds[cropId] <= 0) {
    say(state, `No ${CROPS[cropId].name} seeds left — buy more from the seed shelf.`);
    return false;
  }
  state.seeds[cropId] -= 1;
  plot.crop = cropId;
  plot.growth = 0;
  plot.water = Math.max(plot.water, 60);
  plot.pest = false;
  say(state, `Planted ${CROPS[cropId].name}. Keep it watered!`);
  return true;
}

/** Soak bed `i` to full moisture. */
export function water(state, i) {
  const plot = state.plots[i];
  plot.water = 100;
  state.waterFlash = 0.5;
  if (!plot.crop) say(state, 'Soil watered — now plant a seed in it.');
  else say(state, `Watered the ${CROPS[plot.crop].name}.`);
  return true;
}

/** Pick a ripe crop into the harvest basket. */
export function harvest(state, i) {
  const plot = state.plots[i];
  if (!plot.crop) {
    say(state, 'Nothing grows here yet.');
    return false;
  }
  if (plot.growth < 1) {
    say(state, `${CROPS[plot.crop].name} is not ripe yet — ${Math.round(plot.growth * 100)}% grown.`);
    return false;
  }
  const crop = CROPS[plot.crop];
  state.basket[plot.crop] += 1;
  state.harvested += 1;
  plot.crop = null;
  plot.growth = 0;
  plot.water = 40;
  say(state, `Harvested a ${crop.name}! Sell it from the basket.`);
  return true;
}

/** Buy one seed of a crop, when the coins cover it. */
export function buySeed(state, cropId) {
  const crop = CROPS[cropId];
  if (state.coins < crop.seed) {
    say(state, `A ${crop.name} seed costs ${crop.seed} coins — you have ${state.coins}.`);
    return false;
  }
  state.coins -= crop.seed;
  state.seeds[cropId] += 1;
  say(state, `Bought a ${crop.name} seed for ${crop.seed} coins.`);
  return true;
}

/** Sell everything in the harvest basket. Returns the coins earned. */
export function sellAll(state) {
  let total = 0;
  let count = 0;
  for (const id of CROP_ORDER) {
    total += state.basket[id] * CROPS[id].sell;
    count += state.basket[id];
    state.basket[id] = 0;
  }
  if (count === 0) {
    say(state, 'The basket is empty — harvest something ripe first.');
    return 0;
  }
  state.coins += total;
  state.earned += total;
  state.sold += count;
  say(state, `Sold ${count} crops for ${total} coins!`);
  return total;
}

/** Apply the currently held tool to bed `i` (pests are squashed first). */
export function applyTool(state, i) {
  const plot = state.plots[i];
  if (plot.pest) {
    plot.pest = false;
    say(state, 'Squashed the aphids! The plant can breathe again.');
    return 'pest';
  }
  if (state.tool === TOOL_WATER) return water(state, i) ? 'water' : null;
  if (state.tool === TOOL_PLANT) return plant(state, i, state.selectedSeed) ? 'plant' : null;
  if (state.tool === TOOL_HARVEST) return harvest(state, i) ? 'harvest' : null;
  return null;
}

function rollWeather(state) {
  return pickWeighted(state.rng, ['sunny', 'cloudy', 'rain'], [0.5, 0.25, 0.25]);
}

/**
 * End the day: weather rolls, crops grow overnight from their water and the
 * season, soil dries, and aphids may move in. `forcedWeather` pins the roll
 * for scripted scenes. Returns what happened, for sounds and floaters.
 */
export function endDay(state, forcedWeather) {
  const weather = forcedWeather || rollWeather(state);
  state.weather = weather;
  const season = seasonOf(state);
  const weatherFactor = weather === 'rain' ? 1.15 : weather === 'sunny' ? 1.1 : 1;
  let grown = 0;
  let ripened = 0;
  for (const plot of state.plots) {
    if (weather === 'rain') plot.water = 100;
    if (!plot.crop) {
      plot.water = Math.max(0, plot.water - 10);
      continue;
    }
    const rate = (1 / CROPS[plot.crop].days)
      * seasonFactor(plot.crop, season)
      * waterFactor(plot)
      * weatherFactor
      * (plot.pest ? 0.5 : 1);
    const before = plot.growth;
    plot.growth = Math.min(1, plot.growth + rate);
    if (plot.growth > before) grown += 1;
    if (before < 1 && plot.growth >= 1) ripened += 1;
    plot.water = Math.max(0, plot.water - 30);
  }
  // Aphids move into one planted bed, sometimes.
  let pestPlot = -1;
  const planted = state.plots.map((p, i) => (p.crop && !p.pest ? i : -1)).filter((i) => i >= 0);
  if (planted.length > 0 && state.rng() < 0.18) {
    pestPlot = planted[Math.floor(state.rng() * planted.length)];
    state.plots[pestPlot].pest = true;
  }
  state.day += 1;
  const newSeason = seasonOf(state);
  let note = `Day ${state.day} — ${SEASONS[newSeason].name}. `;
  if (weather === 'rain') note += 'Rain watered every bed for free. ';
  else if (weather === 'sunny') note += 'A sunny day — crops grew fast. ';
  else note += 'A cloudy day. ';
  if (ripened > 0) note += `${ripened} crop${ripened > 1 ? 's' : ''} ripened! `;
  if (pestPlot >= 0) note += 'Aphids on a bed — click them to squash! ';
  if (newSeason !== season) note += `Season changed to ${SEASONS[newSeason].name}. `;
  // A full year (20 days) earns a festival bonus.
  if (state.day % 20 === 1 && state.day > 1) {
    state.coins += 25;
    state.earned += 25;
    state.yearBonusPaid += 1;
    note += 'Harvest Festival! +25 coins for a full year of gardening. ';
  }
  say(state, note.trim());
  if (!state.goalReached && state.earned >= GOAL_COINS) {
    state.goalReached = true;
    say(state, `🎉 Goal reached — ${GOAL_COINS} coins earned! You are a master gardener!`);
    burstConfetti(state);
  }
  return { weather, grown, ripened, pestPlot, newSeason };
}

function burstConfetti(state) {
  for (let i = 0; i < 60; i += 1) {
    state.particles.push({
      x: 216 + state.rng() * 1056,
      y: 60 + state.rng() * 120,
      vx: (state.rng() - 0.5) * 120,
      vy: 40 + state.rng() * 80,
      ttl: 2 + state.rng(),
      color: ['#e23b2e', '#f7c948', '#5da83c', '#7fb2d9', '#ef8f1f'][i % 5],
      size: 3 + state.rng() * 4,
    });
  }
}

/** Advance floaters, particles and snowfall by `dt` seconds. */
export function updateFx(state, dt) {
  state.time += dt;
  for (const f of state.floaters) {
    f.y -= 24 * dt;
    f.ttl -= dt;
  }
  state.floaters = state.floaters.filter((f) => f.ttl > 0);
  for (const p of state.particles) {
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vy += 60 * dt;
    p.ttl -= dt;
  }
  state.particles = state.particles.filter((p) => p.ttl > 0);
  if (seasonOf(state) === 'winter') {
    if (state.snow.length < 40) {
      state.snow.push({ x: 216 + state.rng() * 1056, y: 60, vy: 30 + state.rng() * 30, drift: state.rng() * 6.28 });
    }
    for (const s of state.snow) {
      s.y += s.vy * dt;
      s.x += Math.sin(state.time + s.drift) * 12 * dt;
      if (s.y > 400) {
        s.y = 60;
        s.x = 216 + state.rng() * 1056;
      }
    }
  } else {
    state.snow = [];
  }
  if (state.waterFlash > 0) state.waterFlash = Math.max(0, state.waterFlash - dt);
}

export { float };
