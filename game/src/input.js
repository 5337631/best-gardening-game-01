// Sunpatch Garden — mouse and keyboard. Hit-tests the canvas against the
// geometry in config.js and hands each click to the callbacks main.js owns.
import {
  CROP_ORDER, END_DAY_BUTTON, MUTE_BUTTON, PANEL, SELL_ALL_BUTTON,
  TOOLBAR, plotIndexAt, seedRowRect, toolButtonRect,
} from './config.js';
import { TOOL_HARVEST, TOOL_PLANT, TOOL_WATER } from './world.js';

function inside(x, y, r) {
  return x >= r.x && x < r.x + r.w && y >= r.y && y < r.y + r.h;
}

/**
 * Wire the canvas up. `hooks` is what a click means: onPlot(i), onSeed(i),
 * onBuy(i), onTool(id), onEndDay(), onSellAll(), onStart(), onMute(),
 * onPause(), onKey(action). Returns the live mouse position for the renderer.
 */
export function createInput(canvas, hooks) {
  const mouse = { x: 640, y: 240, down: false };

  function toGame(event) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * canvas.width,
      y: ((event.clientY - rect.top) / rect.height) * canvas.height,
    };
  }

  canvas.addEventListener('mousemove', (event) => {
    const p = toGame(event);
    mouse.x = p.x;
    mouse.y = p.y;
  });
  canvas.addEventListener('mousedown', (event) => {
    mouse.down = true;
    const p = toGame(event);
    mouse.x = p.x;
    mouse.y = p.y;
  });
  canvas.addEventListener('mouseup', () => {
    mouse.down = false;
  });
  canvas.addEventListener('click', (event) => {
    const p = toGame(event);
    mouse.x = p.x;
    mouse.y = p.y;
    if (hooks.onAnyClick) hooks.onAnyClick();
    if (inside(p.x, p.y, MUTE_BUTTON)) {
      hooks.onMute();
      return;
    }
    const plot = plotIndexAt(p.x, p.y);
    if (plot >= 0) {
      hooks.onPlot(plot);
      return;
    }
    for (let i = 0; i < CROP_ORDER.length; i += 1) {
      const row = seedRowRect(i);
      if (inside(p.x, p.y, row)) {
        const buy = { x: row.x + row.w - 26, y: row.y + 10, w: 20, h: 24 };
        if (inside(p.x, p.y, buy)) hooks.onBuy(i);
        else hooks.onSeed(i);
        return;
      }
    }
    for (let i = 0; i < 3; i += 1) {
      if (inside(p.x, p.y, toolButtonRect(i))) {
        hooks.onTool([TOOL_WATER, TOOL_PLANT, TOOL_HARVEST][i]);
        return;
      }
    }
    if (inside(p.x, p.y, END_DAY_BUTTON)) {
      hooks.onEndDay();
      return;
    }
    if (inside(p.x, p.y, SELL_ALL_BUTTON)) {
      hooks.onSellAll();
      return;
    }
    if (p.y >= TOOLBAR.y && p.y < TOOLBAR.y + TOOLBAR.h) return;
    if (p.x < PANEL.x + PANEL.w && p.y >= PANEL.y) return;
    hooks.onStart();
  });

  window.addEventListener('keydown', (event) => {
    if (event.repeat) return;
    const key = event.key.toLowerCase();
    if (key >= '1' && key <= '4') hooks.onSeed(Number(key) - 1);
    else if (key === 'w') hooks.onTool(TOOL_WATER);
    else if (key === 'h') hooks.onTool(TOOL_HARVEST);
    else if (key === 'b') hooks.onBuySeedSelected();
    else if (key === ' ') { event.preventDefault(); hooks.onEndDay(); }
    else if (key === 'enter') hooks.onStart();
    else if (key === 'm') hooks.onMute();
    else if (key === 'p' || key === 'escape') hooks.onPause();
  });

  return mouse;
}
