// main.js — game loop, input and the deterministic demo hook for screenshots.
// Sunny Acres: plant seeds, water them, harvest across four seasons.

import { CROPS, CROP_ORDER, seasonForDay } from './crops.js';
import { makeGarden, plantSeed, waterPlot, harvestPlot, endDay } from './garden.js';
import {
  drawBackground, drawCalendar, drawHeader, drawGarden, drawSidebar,
  drawFooter, drawCursor, plotAtPoint, endDayButtonRect, seedButtonRect, toolButtonRect,
} from './ui.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusEl = document.getElementById('status');

const garden = makeGarden();
let tool = { type: 'seed', crop: 'carrot' };
let mouse = null;
let hover = null;

// Deterministic demo states so screenshots show a complete garden.
// ?demo=mid — mixed growth stages, full inventories, watering can in hand.
// ?demo=harvest — many crops ready to pick. ?demo=early — day 1, first seeds in.
function applyDemo() {
  const demo = new URLSearchParams(location.search).get('demo');
  if (!demo) return;
  const plant = (row, col, crop, daysGrown, moisture) => {
    const plot = garden.plots[row * 6 + col];
    plot.crop = crop; plot.daysGrown = daysGrown; plot.moisture = moisture;
  };
  if (demo === 'mid') {
    garden.day = 10; // Summer, day 3 — tomatoes are the star crop
    garden.coins = 47;
    garden.seeds = { carrot: 8, tomato: 6, pumpkin: 4 };
    garden.harvest = { carrot: 3, tomato: 2, pumpkin: 1 };
    garden.earned = 54;
    plant(0, 0, 'carrot', 0, 100); plant(0, 1, 'carrot', 1, 100); plant(0, 2, 'carrot', 2, 60);
    plant(0, 3, 'tomato', 1, 100); plant(0, 4, 'tomato', 3, 100); plant(0, 5, 'tomato', 4, 40);
    plant(1, 0, 'pumpkin', 1, 100); plant(1, 1, 'pumpkin', 3, 100); plant(1, 2, 'pumpkin', 5, 100);
    plant(1, 3, 'pumpkin', 6, 80); plant(1, 4, 'carrot', 2, 100); plant(1, 5, 'tomato', 2, 0);
    plant(2, 0, 'carrot', 1, 100); plant(2, 1, 'tomato', 4, 100); plant(2, 2, 'pumpkin', 2, 100);
    plant(2, 3, 'carrot', 2, 60); plant(2, 4, 'tomato', 0, 100);
    plant(3, 0, 'pumpkin', 6, 100); plant(3, 1, 'pumpkin', 4, 100); plant(3, 2, 'carrot', 2, 100);
    tool = { type: 'water' };
    mouse = { x: 700, y: 300 }; // watering can in hand over the garden
    garden.log = ['Summer day 3 — tomatoes sell double!', 'Pumpkins are almost ready.', 'Watered the beds this morning.'];
  } else if (demo === 'harvest') {
    garden.day = 13; // Summer, day 6
    garden.coins = 62;
    garden.seeds = { carrot: 4, tomato: 5, pumpkin: 2 };
    garden.harvest = { carrot: 5, tomato: 3, pumpkin: 2 };
    garden.earned = 96;
    plant(0, 0, 'carrot', 2, 20); plant(0, 1, 'carrot', 2, 20); plant(0, 2, 'tomato', 4, 20);
    plant(0, 3, 'tomato', 4, 20); plant(0, 4, 'pumpkin', 6, 20); plant(0, 5, 'pumpkin', 6, 20);
    plant(1, 0, 'carrot', 2, 20); plant(1, 1, 'tomato', 4, 20); plant(1, 2, 'pumpkin', 6, 20);
    plant(1, 3, 'carrot', 1, 100); plant(1, 4, 'tomato', 2, 100); plant(1, 5, 'pumpkin', 3, 100);
    tool = { type: 'harvest' };
    mouse = { x: 500, y: 260 };
    garden.log = ['So many crops READY — harvest them!', 'Summer star crop: Tomato sells x2.'];
  } else if (demo === 'early') {
    garden.day = 1;
    plant(0, 0, 'carrot', 0, 100); plant(0, 1, 'carrot', 0, 100); plant(0, 2, 'tomato', 0, 100);
    garden.seeds = { carrot: 3, tomato: 2, pumpkin: 2 };
    garden.log = ['Spring day 1 — plant your first seeds!', 'Water them so they grow overnight.'];
  }
}

function announce(msg) {
  if (statusEl) statusEl.textContent = msg;
  const last = garden.log[garden.log.length - 1];
  if (last) announceLog(last);
}
function announceLog(msg) { if (statusEl) statusEl.textContent = msg; }

function render() {
  drawBackground(ctx);
  drawHeader(ctx, garden);
  drawCalendar(ctx, garden.day);
  drawGarden(ctx, garden, hover);
  drawSidebar(ctx, garden, tool, mouse);
  drawFooter(ctx, garden, tool);
  drawCursor(ctx, tool, mouse);
}

function inRect(x, y, r) { return x >= r.x && x < r.x + r.w && y >= r.y && y < r.y + r.h; }

function clickAt(x, y) {
  const btn = endDayButtonRect();
  if (inRect(x, y, btn)) { announceLog(endDay(garden)); render(); return; }
  for (let i = 0; i < 3; i++) {
    if (inRect(x, y, seedButtonRect(i))) { tool = { type: 'seed', crop: CROP_ORDER[i] }; render(); return; }
  }
  for (let i = 0; i < 2; i++) {
    if (inRect(x, y, toolButtonRect(i))) { tool = { type: i === 0 ? 'water' : 'harvest' }; render(); return; }
  }
  const p = plotAtPoint(x, y);
  if (p) {
    let msg = null;
    if (tool.type === 'seed') msg = plantSeed(garden, p.row, p.col, tool.crop);
    else if (tool.type === 'water') msg = waterPlot(garden, p.row, p.col);
    else msg = harvestPlot(garden, p.row, p.col);
    if (msg) announceLog(msg);
    render();
  }
}

canvas.addEventListener('click', (e) => {
  const r = canvas.getBoundingClientRect();
  clickAt((e.clientX - r.left) * (canvas.width / r.width), (e.clientY - r.top) * (canvas.height / r.height));
});
canvas.addEventListener('mousemove', (e) => {
  const r = canvas.getBoundingClientRect();
  mouse = {
    x: (e.clientX - r.left) * (canvas.width / r.width),
    y: (e.clientY - r.top) * (canvas.height / r.height),
  };
  hover = plotAtPoint(mouse.x, mouse.y);
  render();
});
window.addEventListener('keydown', (e) => {
  if (e.key === '1') tool = { type: 'seed', crop: 'carrot' };
  else if (e.key === '2') tool = { type: 'seed', crop: 'tomato' };
  else if (e.key === '3') tool = { type: 'seed', crop: 'pumpkin' };
  else if (e.key === 'w' || e.key === 'W') tool = { type: 'water' };
  else if (e.key === 'h' || e.key === 'H') tool = { type: 'harvest' };
  else if (e.key === 'Enter') { announceLog(endDay(garden)); render(); return; }
  else return;
  render();
});

applyDemo();
render();
