// Sunpatch Garden — everything the player sees, drawn on one 1280x480
// canvas with plain shapes: sky, beds, crops at five growth stages, the
// seed shelf, the harvest basket, the season calendar, the toolbar and the
// watering can held in the player's hand.
import {
  CROPS, CROP_ORDER, DAYS_PER_SEASON, END_DAY_BUTTON, GARDEN, GOAL_COINS,
  MUTE_BUTTON, PANEL, SEASON_ORDER, SEASONS, SELL_ALL_BUTTON,
  STAGE_NAMES, TOOLBAR, VIEW_HEIGHT, VIEW_WIDTH, plotRect, seedRowRect,
  toolButtonRect,
} from './config.js';
import { dayInSeason, seasonOf, stageOf } from './world.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_PAUSE = 'pause';

const TOOL_LABELS = [
  { id: 'water', label: 'Watering Can', key: 'W' },
  { id: 'plant', label: 'Plant Seeds', key: '1-4' },
  { id: 'harvest', label: 'Harvest', key: 'H' },
];

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function text(ctx, str, x, y, size, color, weight, align) {
  ctx.fillStyle = color;
  ctx.font = `${weight || 'normal'} ${size}px sans-serif`;
  ctx.textAlign = align || 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(str, x, y);
}

function leaf(ctx, x, y, len, angle, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(0, -len / 2, len / 3.2, len / 2, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/** One crop plant at growth stage 0-4, rooted at (x, y), height ~52*s. */
export function drawCrop(ctx, cropId, stage, x, y, s, sway) {
  const crop = CROPS[cropId];
  const g = ctx;
  if (stage === 0) {
    g.fillStyle = '#5b4636';
    for (let i = -1; i <= 1; i += 1) {
      g.beginPath();
      g.arc(x + i * 10 * s, y - 2 * s, 2.4 * s, 0, Math.PI * 2);
      g.fill();
    }
    g.fillStyle = 'rgba(0,0,0,0.12)';
    g.beginPath();
    g.ellipse(x, y, 16 * s, 3 * s, 0, 0, Math.PI * 2);
    g.fill();
    return;
  }
  if (cropId === 'tomato') {
    const h = stage === 1 ? 14 : stage === 2 ? 24 : 34;
    g.strokeStyle = crop.leaf;
    g.lineWidth = 3 * s;
    g.beginPath();
    g.moveTo(x, y);
    g.quadraticCurveTo(x + sway * 4, y - h * 0.6 * s, x + sway * 6, y - h * s);
    g.stroke();
    leaf(g, x - 6 * s, y - h * 0.45 * s, 14 * s, -0.9, crop.leaf);
    leaf(g, x + 6 * s, y - h * 0.55 * s, 14 * s, 0.9, crop.leaf);
    leaf(g, x, y - h * 0.8 * s, 16 * s, -0.2, '#3a8f3e');
    if (stage >= 2) {
      leaf(g, x - 10 * s, y - h * 0.25 * s, 12 * s, -1.2, crop.leaf);
      leaf(g, x + 10 * s, y - h * 0.3 * s, 12 * s, 1.2, crop.leaf);
    }
    if (stage === 3) {
      g.fillStyle = '#7cb342';
      for (const [dx, dy] of [[-7, -h * 0.7], [6, -h * 0.55], [0, -h * 0.85]]) {
        g.beginPath();
        g.arc(x + dx * s, y + dy * s, 3.5 * s, 0, Math.PI * 2);
        g.fill();
      }
    }
    if (stage === 4) {
      g.fillStyle = crop.color;
      for (const [dx, dy] of [[-8, -h * 0.6], [7, -h * 0.75], [0, -h * 0.45], [-2, -h * 0.9]]) {
        g.beginPath();
        g.arc(x + dx * s, y + dy * s, 5 * s, 0, Math.PI * 2);
        g.fill();
        g.fillStyle = 'rgba(255,255,255,0.5)';
        g.beginPath();
        g.arc(x + dx * s - 1.5 * s, y + dy * s - 1.5 * s, 1.4 * s, 0, Math.PI * 2);
        g.fill();
        g.fillStyle = crop.color;
      }
    }
    return;
  }
  if (cropId === 'carrot') {
    const h = stage === 1 ? 12 : stage === 2 ? 20 : 28;
    g.strokeStyle = crop.leaf;
    g.lineWidth = 2.4 * s;
    for (const a of [-0.5, -0.15, 0.2, 0.55]) {
      g.beginPath();
      g.moveTo(x, y);
      g.quadraticCurveTo(x + Math.sin(a) * 8 * s, y - h * 0.6 * s, x + Math.sin(a) * 12 * s + sway * 3, y - h * s);
      g.stroke();
    }
    leaf(g, x - 4 * s, y - h * 0.7 * s, 12 * s, -0.6, crop.leaf);
    leaf(g, x + 4 * s, y - h * 0.7 * s, 12 * s, 0.6, '#57a75a');
    if (stage >= 3) {
      g.fillStyle = crop.color;
      g.beginPath();
      g.moveTo(x - 7 * s, y - 2 * s);
      g.lineTo(x + 7 * s, y - 2 * s);
      g.lineTo(x, y + 8 * s);
      g.closePath();
      g.fill();
    }
    if (stage === 4) {
      g.fillStyle = '#e86a0a';
      g.beginPath();
      g.moveTo(x - 9 * s, y - 2 * s);
      g.lineTo(x + 9 * s, y - 2 * s);
      g.lineTo(x, y + 13 * s);
      g.closePath();
      g.fill();
      g.strokeStyle = '#b34d00';
      g.lineWidth = 1 * s;
      g.beginPath();
      g.moveTo(x - 4 * s, y + 2 * s);
      g.lineTo(x - 2 * s, y + 7 * s);
      g.moveTo(x + 4 * s, y + 2 * s);
      g.lineTo(x + 2 * s, y + 7 * s);
      g.stroke();
    }
    return;
  }
  if (cropId === 'pumpkin') {
    const spread = stage === 1 ? 10 : stage === 2 ? 18 : 26;
    g.strokeStyle = crop.leaf;
    g.lineWidth = 2.6 * s;
    g.beginPath();
    g.moveTo(x, y);
    g.quadraticCurveTo(x - spread * s, y - 6 * s, x - spread * 1.4 * s, y - 2 * s);
    g.moveTo(x, y);
    g.quadraticCurveTo(x + spread * s, y - 8 * s, x + spread * 1.4 * s, y - 3 * s);
    g.stroke();
    leaf(g, x - spread * 0.7 * s, y - 6 * s, 13 * s, -0.8, crop.leaf);
    leaf(g, x + spread * 0.7 * s, y - 7 * s, 13 * s, 0.8, '#3a8f3e');
    leaf(g, x, y - 8 * s, 12 * s, 0, crop.leaf);
    if (stage === 3) {
      g.fillStyle = '#8bc34a';
      g.beginPath();
      g.arc(x + 10 * s, y - 4 * s, 5 * s, 0, Math.PI * 2);
      g.fill();
    }
    if (stage === 4) {
      g.fillStyle = crop.color;
      g.beginPath();
      g.ellipse(x + 8 * s, y - 9 * s, 15 * s, 11 * s, 0, 0, Math.PI * 2);
      g.fill();
      g.strokeStyle = '#c96a12';
      g.lineWidth = 1.4 * s;
      for (const dx of [-6, 0, 6]) {
        g.beginPath();
        g.ellipse(x + 8 * s, y - 9 * s, (8 - Math.abs(dx) * 0.5) * s, 11 * s, 0, -1.2, 1.2);
        g.stroke();
      }
      g.fillStyle = '#2e7d32';
      g.fillRect(x + 5 * s, y - 22 * s, 5 * s, 5 * s);
    }
    return;
  }
  // sunflower
  const h = stage === 1 ? 14 : stage === 2 ? 30 : stage === 3 ? 40 : 48;
  g.strokeStyle = '#4c9a2a';
  g.lineWidth = 3 * s;
  g.beginPath();
  g.moveTo(x, y);
  g.quadraticCurveTo(x + sway * 3, y - h * 0.5 * s, x + sway * 5, y - h * s);
  g.stroke();
  leaf(g, x - 7 * s, y - h * 0.4 * s, 13 * s, -0.9, '#4c9a2a');
  leaf(g, x + 7 * s, y - h * 0.55 * s, 13 * s, 0.9, '#5da83c');
  if (stage === 3) {
    g.fillStyle = '#8bc34a';
    g.beginPath();
    g.arc(x + sway * 5, y - h * s, 5 * s, 0, Math.PI * 2);
    g.fill();
  }
  if (stage === 4) {
    const hx = x + sway * 5;
    const hy = y - h * s;
    g.fillStyle = crop.color;
    for (let i = 0; i < 10; i += 1) {
      const a = (i / 10) * Math.PI * 2;
      g.save();
      g.translate(hx, hy);
      g.rotate(a);
      g.beginPath();
      g.ellipse(0, -11 * s, 4 * s, 7 * s, 0, 0, Math.PI * 2);
      g.fill();
      g.restore();
    }
    g.fillStyle = '#6d4c41';
    g.beginPath();
    g.arc(hx, hy, 8 * s, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = '#4e342e';
    for (let i = 0; i < 5; i += 1) {
      g.beginPath();
      g.arc(hx + (i - 2) * 3 * s, hy + (i % 2 === 0 ? -2 : 2) * s, 1.2 * s, 0, Math.PI * 2);
      g.fill();
    }
  }
}

/** The watering can, held in hand, tilted over a bed. */
export function drawWateringCan(ctx, x, y, s, pouring) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(-0.12);
  ctx.fillStyle = '#4a90c2';
  rr(ctx, -16 * s, -10 * s, 30 * s, 20 * s, 4 * s);
  ctx.fill();
  ctx.fillStyle = '#3a78a8';
  ctx.fillRect(-16 * s, -10 * s, 30 * s, 5 * s);
  ctx.strokeStyle = '#3a78a8';
  ctx.lineWidth = 3 * s;
  ctx.beginPath();
  ctx.moveTo(12 * s, -6 * s);
  ctx.quadraticCurveTo(26 * s, -4 * s, 28 * s, 8 * s);
  ctx.stroke();
  ctx.fillStyle = '#6db3e0';
  ctx.beginPath();
  ctx.arc(28 * s, 10 * s, 4 * s, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#2f6da3';
  ctx.lineWidth = 2.4 * s;
  ctx.beginPath();
  ctx.arc(-18 * s, 0, 7 * s, -1.2, 1.4);
  ctx.stroke();
  if (pouring) {
    ctx.fillStyle = 'rgba(90,170,230,0.85)';
    for (let i = 0; i < 5; i += 1) {
      ctx.beginPath();
      ctx.arc(30 * s + i * 2 * s, 16 * s + i * 7 * s, 2.2 * s, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}

function drawSun(ctx, x, y, r) {
  ctx.fillStyle = '#ffd54f';
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,213,79,0.7)';
  ctx.lineWidth = 3;
  for (let i = 0; i < 8; i += 1) {
    const a = (i / 8) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(x + Math.cos(a) * (r + 4), y + Math.sin(a) * (r + 4));
    ctx.lineTo(x + Math.cos(a) * (r + 11), y + Math.sin(a) * (r + 11));
    ctx.stroke();
  }
}

function drawPlot(ctx, state, i) {
  const plot = state.plots[i];
  const r = plotRect(i);
  const wet = plot.water >= 50;
  ctx.fillStyle = wet ? '#6d4c2f' : '#8a6a45';
  rr(ctx, r.x, r.y, r.w, r.h, 10);
  ctx.fill();
  ctx.strokeStyle = '#5d4126';
  ctx.lineWidth = 2;
  rr(ctx, r.x, r.y, r.w, r.h, 10);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(0,0,0,0.18)';
  ctx.lineWidth = 2;
  for (let k = 1; k <= 3; k += 1) {
    const y = r.y + (k * r.h) / 4;
    ctx.beginPath();
    ctx.moveTo(r.x + 10, y);
    ctx.lineTo(r.x + r.w - 10, y);
    ctx.stroke();
  }
  if (seasonOf(state) === 'winter') {
    ctx.fillStyle = 'rgba(255,255,255,0.55)';
    rr(ctx, r.x + 2, r.y + 2, r.w - 4, 12, 6);
    ctx.fill();
  }
  const stage = stageOf(plot);
  if (plot.crop) {
    const sway = Math.sin(state.time * 1.4 + i) * 0.12;
    const baseY = r.y + r.h - 26;
    drawCrop(ctx, plot.crop, stage, r.x + 52, baseY, 0.95, sway);
    drawCrop(ctx, plot.crop, stage, r.x + 128, baseY, 1.05, -sway);
    drawCrop(ctx, plot.crop, stage, r.x + 204, baseY, 0.95, sway * 0.7);
    text(ctx, `${CROPS[plot.crop].name} · ${STAGE_NAMES[stage]} ${stage === 4 ? '' : `${Math.round(plot.growth * 100)}%`}`, r.x + 10, r.y + 13, 12, '#fff8e7', 'bold');
    if (stage === 4) {
      const tw = Math.sin(state.time * 4 + i) * 0.5 + 0.5;
      ctx.fillStyle = `rgba(255,215,0,${0.75 + tw * 0.25})`;
      rr(ctx, r.x + r.w - 66, r.y + 5, 58, 18, 9);
      ctx.fill();
      text(ctx, 'READY!', r.x + r.w - 37, r.y + 14, 11, '#5d4037', 'bold', 'center');
    }
  } else {
    text(ctx, 'empty bed', r.x + 10, r.y + 13, 12, 'rgba(255,248,231,0.75)', 'normal');
  }
  if (plot.pest) {
    const bx = r.x + r.w - 26;
    const by = r.y + r.h - 26;
    ctx.fillStyle = '#3e2723';
    ctx.beginPath();
    ctx.ellipse(bx, by, 7, 5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#3e2723';
    ctx.lineWidth = 1.4;
    for (const d of [-0.6, 0, 0.6]) {
      ctx.beginPath();
      ctx.moveTo(bx - 4, by - 3);
      ctx.lineTo(bx - 9, by - 8 + d * 4);
      ctx.moveTo(bx + 4, by - 3);
      ctx.lineTo(bx + 9, by - 8 + d * 4);
      ctx.stroke();
    }
    text(ctx, 'aphids! click to squash', r.x + r.w - 8, r.y + r.h - 12, 11, '#ffccbc', 'bold', 'right');
  }
  // Moisture bar along the bed's foot.
  ctx.fillStyle = 'rgba(0,0,0,0.25)';
  rr(ctx, r.x + 10, r.y + r.h - 12, r.w - 20, 6, 3);
  ctx.fill();
  ctx.fillStyle = plot.water >= 50 ? '#4fc3f7' : plot.water >= 20 ? '#ffb74d' : '#ef5350';
  rr(ctx, r.x + 10, r.y + r.h - 12, (r.w - 20) * (plot.water / 100), 6, 3);
  ctx.fill();
}

function drawTopBar(ctx, state) {
  ctx.fillStyle = '#2e5d33';
  ctx.fillRect(0, 0, VIEW_WIDTH, 52);
  text(ctx, 'Sunpatch Garden', 16, 27, 21, '#fff8e7', 'bold');
  const seasonId = seasonOf(state);
  const dayNum = dayInSeason(state.day);
  let cx = 400;
  for (const id of SEASON_ORDER) {
    const s = SEASONS[id];
    const current = id === seasonId;
    ctx.fillStyle = current ? s.color : 'rgba(255,255,255,0.14)';
    rr(ctx, cx, 6, 118, 40, 8);
    ctx.fill();
    if (current) {
      ctx.strokeStyle = '#fff8e7';
      ctx.lineWidth = 2;
      rr(ctx, cx, 6, 118, 40, 8);
      ctx.stroke();
    }
    text(ctx, s.name, cx + 59, 18, 13, current ? '#ffffff' : '#dcedc8', 'bold', 'center');
    for (let d = 0; d < DAYS_PER_SEASON; d += 1) {
      const dx = cx + 24 + d * 18;
      const filled = current && d < dayNum;
      ctx.fillStyle = filled ? '#ffd54f' : 'rgba(255,255,255,0.35)';
      ctx.beginPath();
      ctx.arc(dx, 36, current && d === dayNum - 1 ? 5 : 4, 0, Math.PI * 2);
      ctx.fill();
    }
    cx += 124;
  }
  text(ctx, `Day ${state.day}`, 920, 27, 16, '#fff8e7', 'bold');
  text(ctx, `Coins: ${state.coins}`, 1000, 27, 16, '#ffd54f', 'bold');
  text(ctx, `Goal ${state.earned}/${GOAL_COINS}`, 1100, 27, 14, '#dcedc8', 'normal');
  // Mute button: a small speaker.
  ctx.fillStyle = 'rgba(255,255,255,0.14)';
  rr(ctx, MUTE_BUTTON.x, MUTE_BUTTON.y, MUTE_BUTTON.w, MUTE_BUTTON.h, 8);
  ctx.fill();
  ctx.fillStyle = '#fff8e7';
  ctx.beginPath();
  ctx.moveTo(MUTE_BUTTON.x + 8, MUTE_BUTTON.y + 14);
  ctx.lineTo(MUTE_BUTTON.x + 14, MUTE_BUTTON.y + 14);
  ctx.lineTo(MUTE_BUTTON.x + 19, MUTE_BUTTON.y + 9);
  ctx.lineTo(MUTE_BUTTON.x + 19, MUTE_BUTTON.y + 27);
  ctx.lineTo(MUTE_BUTTON.x + 14, MUTE_BUTTON.y + 22);
  ctx.lineTo(MUTE_BUTTON.x + 8, MUTE_BUTTON.y + 22);
  ctx.closePath();
  ctx.fill();
  if (state.muted) {
    ctx.strokeStyle = '#ff8a65';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(MUTE_BUTTON.x + 22, MUTE_BUTTON.y + 11);
    ctx.lineTo(MUTE_BUTTON.x + 31, MUTE_BUTTON.y + 25);
    ctx.moveTo(MUTE_BUTTON.x + 31, MUTE_BUTTON.y + 11);
    ctx.lineTo(MUTE_BUTTON.x + 22, MUTE_BUTTON.y + 25);
    ctx.stroke();
  } else {
    ctx.strokeStyle = '#fff8e7';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(MUTE_BUTTON.x + 22, MUTE_BUTTON.y + 18, 5, -0.9, 0.9);
    ctx.stroke();
  }
}

function drawPanel(ctx, state) {
  ctx.fillStyle = '#fff8e7';
  rr(ctx, PANEL.x, PANEL.y, PANEL.w, PANEL.h, 10);
  ctx.fill();
  ctx.strokeStyle = '#c9a86a';
  ctx.lineWidth = 2;
  rr(ctx, PANEL.x, PANEL.y, PANEL.w, PANEL.h, 10);
  ctx.stroke();
  text(ctx, 'SEED SHELF — click to plant', PANEL.x + 10, PANEL.y + 16, 12, '#5d4037', 'bold');
  for (let i = 0; i < CROP_ORDER.length; i += 1) {
    const id = CROP_ORDER[i];
    const crop = CROPS[id];
    const r = seedRowRect(i);
    const selected = state.selectedSeed === id && state.tool === 'plant';
    ctx.fillStyle = selected ? '#c8e6c9' : '#f5eeda';
    rr(ctx, r.x, r.y, r.w, r.h, 8);
    ctx.fill();
    if (selected) {
      ctx.strokeStyle = '#2e7d32';
      ctx.lineWidth = 2;
      rr(ctx, r.x, r.y, r.w, r.h, 8);
      ctx.stroke();
    }
    ctx.fillStyle = crop.color;
    ctx.beginPath();
    ctx.arc(r.x + 16, r.y + 14, 8, 0, Math.PI * 2);
    ctx.fill();
    leaf(ctx, r.x + 16, r.y + 8, 8, -0.5, crop.leaf);
    text(ctx, crop.name, r.x + 30, r.y + 12, 13, '#3e2723', 'bold');
    text(ctx, crop.blurb, r.x + 30, r.y + 29, 10, '#8d6e63', 'normal');
    text(ctx, `x${state.seeds[id]}`, r.x + r.w - 52, r.y + 12, 13, '#3e2723', 'bold');
    text(ctx, `${crop.seed}c`, r.x + r.w - 52, r.y + 29, 11, '#8d6e63', 'normal');
    ctx.fillStyle = '#2e7d32';
    rr(ctx, r.x + r.w - 26, r.y + 10, 20, 24, 5);
    ctx.fill();
    text(ctx, '+', r.x + r.w - 16, r.y + 22, 15, '#ffffff', 'bold', 'center');
  }
  const hy = PANEL.y + 232;
  text(ctx, 'HARVEST BASKET', PANEL.x + 10, hy, 12, '#5d4037', 'bold');
  let totalValue = 0;
  for (let i = 0; i < CROP_ORDER.length; i += 1) {
    const id = CROP_ORDER[i];
    const crop = CROPS[id];
    const y = hy + 20 + i * 20;
    ctx.fillStyle = crop.color;
    ctx.beginPath();
    ctx.arc(PANEL.x + 16, y, 5, 0, Math.PI * 2);
    ctx.fill();
    text(ctx, `${crop.name} x${state.basket[id]}`, PANEL.x + 28, y, 12, '#3e2723', 'normal');
    const value = state.basket[id] * crop.sell;
    totalValue += value;
    text(ctx, `${value}c`, PANEL.x + PANEL.w - 12, y, 12, '#3e2723', 'normal', 'right');
  }
  text(ctx, `Basket value: ${totalValue} coins`, PANEL.x + 10, hy + 108, 12, '#5d4037', 'bold');
  ctx.fillStyle = totalValue > 0 ? '#ef8f1f' : '#bcaaa4';
  rr(ctx, SELL_ALL_BUTTON.x, SELL_ALL_BUTTON.y, SELL_ALL_BUTTON.w, SELL_ALL_BUTTON.h, 8);
  ctx.fill();
  text(ctx, 'Sell All', SELL_ALL_BUTTON.x + SELL_ALL_BUTTON.w / 2, SELL_ALL_BUTTON.y + 17, 14, '#ffffff', 'bold', 'center');
  const goalY = PANEL.y + 390;
  text(ctx, `Festival goal: ${state.earned} / ${GOAL_COINS} coins`, PANEL.x + 10, goalY, 11, '#5d4037', 'bold');
  ctx.fillStyle = 'rgba(0,0,0,0.15)';
  rr(ctx, PANEL.x + 10, goalY + 10, PANEL.w - 20, 8, 4);
  ctx.fill();
  ctx.fillStyle = '#f7c948';
  rr(ctx, PANEL.x + 10, goalY + 10, (PANEL.w - 20) * Math.min(1, state.earned / GOAL_COINS), 8, 4);
  ctx.fill();
}

function drawToolbar(ctx, state) {
  ctx.fillStyle = '#fff8e7';
  rr(ctx, TOOLBAR.x, TOOLBAR.y, TOOLBAR.w, TOOLBAR.h, 10);
  ctx.fill();
  ctx.strokeStyle = '#c9a86a';
  ctx.lineWidth = 2;
  rr(ctx, TOOLBAR.x, TOOLBAR.y, TOOLBAR.w, TOOLBAR.h, 10);
  ctx.stroke();
  for (let i = 0; i < TOOL_LABELS.length; i += 1) {
    const tool = TOOL_LABELS[i];
    const r = toolButtonRect(i);
    const selected = state.tool === tool.id;
    ctx.fillStyle = selected ? '#2e7d32' : '#f5eeda';
    rr(ctx, r.x, r.y, r.w, r.h, 8);
    ctx.fill();
    if (selected) {
      ctx.strokeStyle = '#1b5e20';
      ctx.lineWidth = 2;
      rr(ctx, r.x, r.y, r.w, r.h, 8);
      ctx.stroke();
    }
    if (tool.id === 'water') drawWateringCan(ctx, r.x + 24, r.y + 24, 0.85, false);
    if (tool.id === 'plant') {
      ctx.fillStyle = selected ? '#fff8e7' : '#5da83c';
      ctx.beginPath();
      ctx.arc(r.x + 24, r.y + 20, 7, 0, Math.PI * 2);
      ctx.fill();
      leaf(ctx, r.x + 24, r.y + 15, 9, -0.5, selected ? '#a5d6a7' : '#2f7d32');
    }
    if (tool.id === 'harvest') {
      ctx.strokeStyle = selected ? '#fff8e7' : '#8d6e63';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.arc(r.x + 24, r.y + 22, 10, 0.2, Math.PI - 0.2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(r.x + 14, r.y + 22);
      ctx.lineTo(r.x + 34, r.y + 22);
      ctx.stroke();
    }
    text(ctx, tool.label, r.x + 52, r.y + 18, 13, selected ? '#ffffff' : '#3e2723', 'bold');
    text(ctx, `key ${tool.key}`, r.x + 52, r.y + 33, 10, selected ? '#c8e6c9' : '#8d6e63', 'normal');
  }
  const weatherText = state.weather === 'rain'
    ? 'Rain — beds watered free'
    : state.weather === 'sunny'
      ? 'Sunny — crops grow fast'
      : 'Cloudy — a steady day';
  if (state.weather === 'rain') {
    ctx.fillStyle = '#5b8db8';
    for (let i = 0; i < 3; i += 1) {
      ctx.beginPath();
      ctx.arc(716 + i * 8, 432, 2.5, 0, Math.PI * 2);
      ctx.fill();
    }
  } else {
    drawSun(ctx, 716, 432, 9);
  }
  text(ctx, weatherText, 736, 432, 13, '#5d4037', 'bold');
  text(ctx, state.message, 736, 452, 12, '#8d6e63', 'normal');
  ctx.fillStyle = '#2e7d32';
  rr(ctx, END_DAY_BUTTON.x, END_DAY_BUTTON.y, END_DAY_BUTTON.w, END_DAY_BUTTON.h, 10);
  ctx.fill();
  text(ctx, 'End Day  >', END_DAY_BUTTON.x + END_DAY_BUTTON.w / 2, END_DAY_BUTTON.y + 25, 16, '#ffffff', 'bold', 'center');
}

function drawFence(ctx) {
  ctx.fillStyle = '#a1887f';
  for (let x = GARDEN.x; x < GARDEN.x + GARDEN.w; x += 88) {
    ctx.fillRect(x, GARDEN.y - 2, 8, 16);
  }
  ctx.fillStyle = '#8d6e63';
  ctx.fillRect(GARDEN.x, GARDEN.y + 2, GARDEN.w, 4);
  ctx.fillRect(GARDEN.x, GARDEN.y + 10, GARDEN.w, 4);
}

/** Draw the whole game for `state` onto `ctx`. */
export function renderGame(ctx, state) {
  const seasonId = seasonOf(state);
  const season = SEASONS[seasonId];
  const sky = ctx.createLinearGradient(0, 0, 0, VIEW_HEIGHT);
  sky.addColorStop(0, season.skyTop);
  sky.addColorStop(1, season.skyBottom);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT);

  // The lawn behind the beds. (The sky gradient above is the backdrop; the
  // sun, clouds and birds live in the toolbar weather line instead, since
  // the panel and the lawn cover the sky here.)
  ctx.fillStyle = season.ground;
  rr(ctx, GARDEN.x - 4, GARDEN.y - 4, GARDEN.w + 8, GARDEN.h + 8, 12);
  ctx.fill();
  drawFence(ctx);
  for (let i = 0; i < 12; i += 1) drawPlot(ctx, state, i);

  // Snowfall in winter.
  if (seasonId === 'winter') {
    ctx.fillStyle = 'rgba(255,255,255,0.9)';
    for (const s of state.snow) {
      ctx.beginPath();
      ctx.arc(s.x, s.y, 2.2, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  drawTopBar(ctx, state);
  drawPanel(ctx, state);
  drawToolbar(ctx, state);

  // Floaters rising off the beds.
  for (const f of state.floaters) {
    text(ctx, f.text, f.x, f.y, 14, f.color, 'bold', 'center');
  }
  // Confetti.
  for (const p of state.particles) {
    ctx.fillStyle = p.color;
    ctx.fillRect(p.x, p.y, p.size, p.size);
  }

  // The watering can in the player's hand, over the bed the mouse rests on.
  if (state.screen === SCREEN_PLAY && state.tool === 'water') {
    const m = state.mouse;
    if (m.x >= GARDEN.x && m.x <= GARDEN.x + GARDEN.w && m.y >= GARDEN.y && m.y <= GARDEN.y + GARDEN.h) {
      drawWateringCan(ctx, m.x, m.y - 6, 1.1, state.waterFlash > 0);
    }
  }

  if (state.goalReached) {
    ctx.fillStyle = 'rgba(255,213,79,0.95)';
    rr(ctx, 480, 60, 320, 30, 15);
    ctx.fill();
    ctx.strokeStyle = '#e8a100';
    ctx.lineWidth = 2;
    rr(ctx, 480, 60, 320, 30, 15);
    ctx.stroke();
    text(ctx, 'Harvest Festival! Goal reached!', 640, 76, 14, '#5d4037', 'bold', 'center');
  }

  if (state.screen === SCREEN_TITLE) {
    ctx.fillStyle = 'rgba(30,50,30,0.55)';
    ctx.fillRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT);
    ctx.fillStyle = '#fff8e7';
    rr(ctx, 340, 96, 600, 288, 16);
    ctx.fill();
    ctx.strokeStyle = '#2e7d32';
    ctx.lineWidth = 3;
    rr(ctx, 340, 96, 600, 288, 16);
    ctx.stroke();
    drawWateringCan(ctx, 640, 160, 1.6, false);
    text(ctx, 'Sunpatch Garden', 640, 210, 34, '#2e5d33', 'bold', 'center');
    text(ctx, 'Plant seeds. Water them. Harvest. Sell. Reach 150 coins!', 640, 248, 16, '#5d4037', 'normal', 'center');
    text(ctx, 'Click a seed packet, then a bed to plant. W waters, H harvests.', 640, 278, 14, '#8d6e63', 'normal', 'center');
    text(ctx, 'Seasons change every 5 days — plant what the season loves.', 640, 302, 14, '#8d6e63', 'normal', 'center');
    text(ctx, 'Click anywhere to start', 640, 344, 17, '#2e7d32', 'bold', 'center');
  }

  if (state.screen === SCREEN_PAUSE) {
    ctx.fillStyle = 'rgba(30,50,30,0.55)';
    ctx.fillRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT);
    text(ctx, 'Paused — press P to keep gardening', 640, 240, 24, '#fff8e7', 'bold', 'center');
  }
}
