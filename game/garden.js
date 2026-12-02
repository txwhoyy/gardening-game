// garden.js — the beds grid, soil moisture and the day cycle.
// Water and soil carry between days: a watered plot keeps growing tomorrow,
// a dry plot stalls. That is the core decision of the game.

import { CROPS, SEASONS, SEASON_LENGTH, seasonForDay, sellValue } from './crops.js';

export const BED_ROWS = 4;
export const BED_COLS = 6;
export const DAILY_WATER_LOSS = 40;

export function makePlot() {
  return { crop: null, daysGrown: 0, moisture: 0 };
}

export function makeGarden() {
  const plots = [];
  for (let r = 0; r < BED_ROWS; r++) {
    for (let c = 0; c < BED_COLS; c++) plots.push(makePlot());
  }
  return {
    plots,
    day: 1,
    coins: 20,
    seeds: { carrot: 5, tomato: 3, pumpkin: 2 },
    harvest: { carrot: 0, tomato: 0, pumpkin: 0 },
    earned: 0,
    log: ['Welcome to Sunny Acres! Plant a seed, water it, harvest it.'],
  };
}

export function plotAt(garden, row, col) {
  return garden.plots[row * BED_COLS + col];
}

// Planting costs one seed from the inventory and only works on an empty plot.
export function plantSeed(garden, row, col, cropId) {
  const plot = plotAt(garden, row, col);
  if (plot.crop) return 'That plot is already planted.';
  if (garden.seeds[cropId] <= 0) return `No ${CROPS[cropId].name} seeds left — buy more first.`;
  garden.seeds[cropId]--;
  plot.crop = cropId;
  plot.daysGrown = 0;
  garden.log.push(`Planted a ${CROPS[cropId].name} seed.`);
  return null;
}

// The watering can soaks the soil to full. Moisture carries into the next day.
export function waterPlot(garden, row, col) {
  const plot = plotAt(garden, row, col);
  if (!plot.crop) return 'Nothing planted here to water.';
  if (plot.moisture >= 100) return 'This soil is already soaked.';
  plot.moisture = 100;
  garden.log.push('Watered a plot — the soil is soaked.');
  return null;
}

// Harvesting a ready crop sells it at once and counts it in the harvest inventory.
export function harvestPlot(garden, row, col) {
  const plot = plotAt(garden, row, col);
  if (!plot.crop) return 'Nothing to harvest here.';
  const crop = CROPS[plot.crop];
  if (plot.daysGrown < crop.growDays) return `Not ready yet — ${crop.name} needs ${crop.growDays - plot.daysGrown} more day(s).`;
  const { season } = seasonForDay(garden.day);
  const value = sellValue(plot.crop, season);
  garden.coins += value;
  garden.earned += value;
  garden.harvest[plot.crop]++;
  garden.log.push(`Harvested a ${crop.name} for ${value} coins${season.starCrop === plot.crop ? ' (season star crop x2!)' : ''}.`);
  plot.crop = null;
  plot.daysGrown = 0;
  plot.moisture = 0;
  return null;
}

export function buySeeds(garden, cropId) {
  const crop = CROPS[cropId];
  if (garden.coins < crop.seedCost) return `Not enough coins for ${crop.name} seeds.`;
  garden.coins -= crop.seedCost;
  garden.seeds[cropId]++;
  garden.log.push(`Bought a ${crop.name} seed for ${crop.seedCost} coins.`);
  return null;
}

// Ending the day is clean and visible: watered crops grow (faster in summer,
// slower in winter), dry crops stall, soil dries out, the calendar turns.
export function endDay(garden) {
  const { season } = seasonForDay(garden.day);
  let grew = 0, stalled = 0;
  for (const plot of garden.plots) {
    if (!plot.crop) { plot.moisture = Math.max(0, plot.moisture - DAILY_WATER_LOSS); continue; }
    if (plot.moisture > 0) {
      plot.daysGrown += season.growth;
      grew++;
    } else stalled++;
    plot.moisture = Math.max(0, plot.moisture - DAILY_WATER_LOSS);
  }
  garden.day++;
  const next = seasonForDay(garden.day);
  let msg = `Day ${garden.day} — ${grew} crop(s) grew${stalled ? `, ${stalled} stalled (dry soil)` : ''}.`;
  if (next.dayInSeason === 1) {
    msg += ` A new season begins: ${next.season.name}! Star crop: ${CROPS[next.season.starCrop].name} (sells x2).`;
  }
  garden.log.push(msg);
  if (garden.log.length > 4) garden.log = garden.log.slice(-4);
  return msg;
}

export function seasonName(day) { return seasonForDay(day).season.name; }
export function seasonIndex(day) { return seasonForDay(day).index; }
export { SEASONS, SEASON_LENGTH };
