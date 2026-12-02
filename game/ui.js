// ui.js — everything the player sees: the season calendar strip, the seed and
// harvest inventories, the toolbar, the watering-can cursor and the garden itself.

import { CROPS, CROP_ORDER, STAGE_NAMES, SEASONS, SEASON_LENGTH, growthStage, seasonForDay } from './crops.js';
import { BED_ROWS, BED_COLS } from './garden.js';

export const GRID_X = 300;
export const GRID_Y = 150;
export const PLOT = 92;
export const GAP = 14;

export function plotRect(row, col) {
  return { x: GRID_X + col * (PLOT + GAP), y: GRID_Y + row * (PLOT + GAP), w: PLOT, h: PLOT };
}
export function plotAtPoint(x, y) {
  for (let r = 0; r < BED_ROWS; r++) {
    for (let c = 0; c < BED_COLS; c++) {
      const rc = plotRect(r, c);
      if (x >= rc.x && x < rc.x + rc.w && y >= rc.y && y < rc.y + rc.h) return { row: r, col: c };
    }
  }
  return null;
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function drawBackground(ctx) {
  const g = ctx.createLinearGradient(0, 0, 0, 800);
  g.addColorStop(0, '#7ec850');
  g.addColorStop(1, '#5aa843');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 1280, 800);
  // soft sun in the corner
  ctx.fillStyle = '#fff3b0';
  ctx.beginPath(); ctx.arc(1180, 70, 42, 0, Math.PI * 2); ctx.fill();
}

// The season calendar: all four seasons in a strip, the current one lit up,
// with the day inside the season and the star crop that sells double.
export function drawCalendar(ctx, day) {
  const { season, index, dayInSeason } = seasonForDay(day);
  ctx.fillStyle = 'rgba(0,0,0,0.25)';
  roundRect(ctx, 280, 12, 720, 66, 12); ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 20px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(`Day ${day}`, 296, 40);
  ctx.font = '15px sans-serif';
  ctx.fillStyle = '#ffe9a8';
  ctx.fillText(`${season.name} — day ${dayInSeason} of ${SEASON_LENGTH}`, 296, 62);
  SEASONS.forEach((s, i) => {
    const x = 520 + i * 118;
    ctx.fillStyle = i === index ? s.tint : 'rgba(255,255,255,0.18)';
    roundRect(ctx, x, 22, 106, 44, 8); ctx.fill();
    ctx.fillStyle = i === index ? '#26331f' : '#fff';
    ctx.font = 'bold 15px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(s.name, x + 53, 41);
    ctx.font = '12px sans-serif';
    ctx.fillText(`★ ${CROPS[s.starCrop].name} x2`, x + 53, 58);
  });
  ctx.textAlign = 'left';
}

export function drawHeader(ctx, garden) {
  ctx.fillStyle = '#2e5d3a';
  ctx.font = 'bold 30px sans-serif';
  ctx.fillText('🌻 Sunny Acres', 16, 44);
  ctx.font = '15px sans-serif';
  ctx.fillStyle = '#dff3d0';
  ctx.fillText('Plant • Water • Harvest', 16, 68);
  ctx.fillStyle = '#ffd94d';
  roundRect(ctx, 1020, 16, 244, 56, 12); ctx.fill();
  ctx.fillStyle = '#5a3d00';
  ctx.font = 'bold 24px sans-serif';
  ctx.fillText(`🪙 ${garden.coins} coins`, 1040, 52);
}

function drawCrop(ctx, cropId, stage, cx, cy) {
  const crop = CROPS[cropId];
  ctx.strokeStyle = crop.leaf;
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  if (stage === 0) {
    ctx.fillStyle = crop.seedColor;
    ctx.beginPath(); ctx.arc(cx, cy + 12, 5, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(cx + 10, cy + 16, 4, 0, Math.PI * 2); ctx.fill();
    return;
  }
  // stem + leaves, bigger with each stage
  const h = 8 + stage * 9;
  ctx.beginPath(); ctx.moveTo(cx, cy + 20); ctx.lineTo(cx, cy + 20 - h); ctx.stroke();
  ctx.fillStyle = crop.leaf;
  ctx.beginPath(); ctx.ellipse(cx - 12, cy + 14 - h * 0.6, 12, 6, -0.5, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(cx + 12, cy + 14 - h * 0.6, 12, 6, 0.5, 0, Math.PI * 2); ctx.fill();
  if (stage >= 2) {
    ctx.fillStyle = crop.color;
    const r = 6 + (stage - 1) * 5;
    ctx.beginPath(); ctx.arc(cx - 6, cy + 4, r * 0.7, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(cx + 8, cy + 8, r, 0, Math.PI * 2); ctx.fill();
  }
  if (stage === 4) {
    // ready: golden sparkle ring so a ready crop is obvious at a glance
    ctx.strokeStyle = '#ffd94d';
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(cx, cy + 6, 26, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 13px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('READY!', cx, cy - 24);
    ctx.textAlign = 'left';
  }
}

export function drawGarden(ctx, garden, hover) {
  ctx.fillStyle = 'rgba(0,0,0,0.18)';
  roundRect(ctx, GRID_X - 16, GRID_Y - 16, BED_COLS * (PLOT + GAP) - GAP + 32, BED_ROWS * (PLOT + GAP) - GAP + 32, 16);
  ctx.fill();
  for (let r = 0; r < BED_ROWS; r++) {
    for (let c = 0; c < BED_COLS; c++) {
      const rc = plotRect(r, c);
      const plot = garden.plots[r * BED_COLS + c];
      const wet = plot.moisture > 0;
      ctx.fillStyle = wet ? '#5d3a1e' : '#8a5a33';
      roundRect(ctx, rc.x, rc.y, rc.w, rc.h, 10); ctx.fill();
      ctx.fillStyle = wet ? '#4a2d16' : '#74482a';
      for (let i = 0; i < 3; i++) {
        roundRect(ctx, rc.x + 10, rc.y + 16 + i * 26, rc.w - 20, 8, 4); ctx.fill();
      }
      // moisture bar
      ctx.fillStyle = 'rgba(0,0,0,0.35)';
      ctx.fillRect(rc.x + 8, rc.y + rc.h - 12, rc.w - 16, 6);
      ctx.fillStyle = '#4db2ff';
      ctx.fillRect(rc.x + 8, rc.y + rc.h - 12, (rc.w - 16) * (plot.moisture / 100), 6);
      if (plot.crop) {
        const crop = CROPS[plot.crop];
        const stage = growthStage(crop, plot.daysGrown);
        drawCrop(ctx, plot.crop, stage, rc.x + rc.w / 2, rc.y + rc.h / 2 - 6);
        // The READY! callout already names stage 4, so only label earlier stages.
        if (stage < 4) {
          ctx.fillStyle = 'rgba(255,255,255,0.9)';
          ctx.font = '12px sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText(STAGE_NAMES[stage], rc.x + rc.w / 2, rc.y + 18);
          ctx.textAlign = 'left';
        }
      } else {
        ctx.fillStyle = 'rgba(255,255,255,0.55)';
        ctx.font = '13px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('empty', rc.x + rc.w / 2, rc.y + rc.h / 2);
        ctx.textAlign = 'left';
      }
      if (hover && hover.row === r && hover.col === c) {
        ctx.strokeStyle = '#fff';
        ctx.lineWidth = 3;
        roundRect(ctx, rc.x - 2, rc.y - 2, rc.w + 4, rc.h + 4, 12); ctx.stroke();
      }
    }
  }
}

// Seed inventory, harvest inventory and the tool toolbar (left sidebar).
export function drawSidebar(ctx, garden, tool, mouse) {
  ctx.fillStyle = 'rgba(0,0,0,0.28)';
  roundRect(ctx, 12, 96, 256, 560, 14); ctx.fill();
  let y = 122;
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 18px sans-serif';
  ctx.fillText('🧺 Seed Inventory', 28, y); y += 30;
  for (const id of CROP_ORDER) {
    const crop = CROPS[id];
    const selected = tool.type === 'seed' && tool.crop === id;
    ctx.fillStyle = selected ? '#ffd94d' : 'rgba(255,255,255,0.14)';
    roundRect(ctx, 24, y - 18, 232, 46, 9); ctx.fill();
    ctx.fillStyle = crop.color;
    ctx.beginPath(); ctx.arc(46, y + 5, 11, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = selected ? '#26331f' : '#fff';
    ctx.font = 'bold 15px sans-serif';
    ctx.fillText(`${crop.name}  x${garden.seeds[id]}`, 66, y + 4);
    ctx.font = '13px sans-serif';
    ctx.fillText(`${crop.growDays}d • ${crop.seedCost}c • sells ${crop.sellPrice}c`, 66, y + 20);
    ctx.font = 'bold 13px sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText('[1/2/3]', 244, y + 4);
    ctx.textAlign = 'left';
    y += 56;
  }
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 18px sans-serif';
  ctx.fillText('💧 Tools', 28, y + 6); y += 40;
  const tools = [
    { type: 'water', label: 'Watering Can [W]', icon: '💧' },
    { type: 'harvest', label: 'Harvest [H]', icon: '🧺' },
  ];
  for (const t of tools) {
    const selected = tool.type === t.type;
    ctx.fillStyle = selected ? '#ffd94d' : 'rgba(255,255,255,0.14)';
    roundRect(ctx, 24, y - 18, 232, 36, 9); ctx.fill();
    ctx.fillStyle = selected ? '#26331f' : '#fff';
    ctx.font = 'bold 15px sans-serif';
    ctx.fillText(`${t.icon} ${t.label}`, 36, y + 6);
    y += 46;
  }
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 18px sans-serif';
  ctx.fillText('🌾 Harvest Inventory', 28, y + 6); y += 32;
  ctx.font = '15px sans-serif';
  for (const id of CROP_ORDER) {
    ctx.fillText(`${CROPS[id].name}: ${garden.harvest[id]} harvested`, 28, y);
    y += 24;
  }
  ctx.fillStyle = '#ffe9a8';
  ctx.fillText(`Total earned: ${garden.earned} coins`, 28, y + 6);
  // message log — wrap long notes onto two lines instead of cutting them off
  ctx.fillStyle = 'rgba(0,0,0,0.28)';
  roundRect(ctx, 12, 668, 256, 120, 14); ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 15px sans-serif';
  ctx.fillText('📋 Garden notes', 28, 692);
  ctx.font = '13px sans-serif';
  let noteY = 714;
  for (const line of garden.log.slice(-2)) {
    const words = line.split(' ');
    let cur = '';
    for (const w of words) {
      if (ctx.measureText(cur + ' ' + w).width > 224 && cur) {
        ctx.fillText(cur, 28, noteY); noteY += 17; cur = w;
      } else cur = cur ? cur + ' ' + w : w;
    }
    if (cur) { ctx.fillText(cur, 28, noteY); noteY += 17; }
  }
  return y;
}

export function drawFooter(ctx, garden, tool) {
  ctx.fillStyle = 'rgba(0,0,0,0.28)';
  roundRect(ctx, 280, 668, 720, 120, 14); ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 16px sans-serif';
  ctx.fillText('How to play', 300, 694);
  ctx.font = '14px sans-serif';
  ctx.fillText('Click a plot to plant the selected seed, water it so it grows, harvest when READY.', 300, 716);
  ctx.fillText('Watered crops grow overnight — dry soil stalls them. Season star crops sell for double!', 300, 738);
  ctx.fillStyle = '#ffe9a8';
  ctx.fillText('Keys: 1/2/3 seeds • W watering can • H harvest • Enter end day', 300, 762);
  // End Day button
  ctx.fillStyle = '#ff8c1a';
  roundRect(ctx, 1020, 688, 244, 80, 14); ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 24px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('🌙 End Day ⏎', 1142, 720);
  ctx.font = '14px sans-serif';
  ctx.fillText('grow the garden', 1142, 746);
  ctx.textAlign = 'left';
}

// The watering can follows the mouse so the player always sees the tool in hand.
export function drawCursor(ctx, tool, mouse) {
  if (!mouse) return;
  if (tool.type === 'water') {
    ctx.font = '34px sans-serif';
    ctx.fillText('💧', mouse.x - 8, mouse.y - 8);
    ctx.fillStyle = 'rgba(77,178,255,0.5)';
    ctx.beginPath(); ctx.arc(mouse.x + 10, mouse.y + 14, 5, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(mouse.x + 18, mouse.y + 22, 3, 0, Math.PI * 2); ctx.fill();
  } else if (tool.type === 'harvest') {
    ctx.font = '30px sans-serif';
    ctx.fillText('🧺', mouse.x - 10, mouse.y - 6);
  } else {
    ctx.font = '26px sans-serif';
    ctx.fillText('🌱', mouse.x - 8, mouse.y - 4);
  }
}

export function endDayButtonRect() { return { x: 1020, y: 688, w: 244, h: 80 }; }
export function seedButtonRect(index) { return { x: 24, y: 134 + index * 56, w: 232, h: 46 }; }
export function toolButtonRect(index) { return { x: 24, y: 342 + index * 46, w: 232, h: 36 }; }
