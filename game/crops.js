// crops.js — crop types, growth stages and the four seasons of Sunny Acres.
// Every crop pays off on a different schedule, so the player must choose what to
// plant now against what the current season rewards.

export const CROPS = {
  carrot:  { name: 'Carrot',  growDays: 2, seedCost: 2,  sellPrice: 6,  color: '#ff7f2a', leaf: '#3f9e4d', seedColor: '#e8a34c' },
  tomato:  { name: 'Tomato',  growDays: 4, seedCost: 5,  sellPrice: 15, color: '#e23b2e', leaf: '#2f7d32', seedColor: '#c94f43' },
  pumpkin: { name: 'Pumpkin', growDays: 6, seedCost: 10, sellPrice: 30, color: '#ff9d1f', leaf: '#2e7d32', seedColor: '#f2c14e' },
};
export const CROP_ORDER = ['carrot', 'tomato', 'pumpkin'];

// Growth stages shown on screen: seed -> sprout -> growing -> mature -> ready.
export const STAGE_NAMES = ['Seed', 'Sprout', 'Growing', 'Mature', 'Ready to harvest'];
export function growthStage(crop, daysGrown) {
  if (daysGrown >= crop.growDays) return 4;
  return Math.min(3, Math.floor((daysGrown / crop.growDays) * 4));
}
export function isReady(crop, daysGrown) { return daysGrown >= crop.growDays; }

// A season lasts 7 days. Growth speed and the star crop change with the season,
// so the best planting choice changes as the calendar turns.
export const SEASONS = [
  { name: 'Spring', days: 7, growth: 1.0,  starCrop: 'carrot',  tint: '#8fce6e', blurb: 'Gentle rain — steady growth' },
  { name: 'Summer', days: 7, growth: 1.25, starCrop: 'tomato',  tint: '#ffd94d', blurb: 'Long sunny days — crops grow faster' },
  { name: 'Autumn', days: 7, growth: 0.75, starCrop: 'pumpkin', tint: '#e8862e', blurb: 'Cool air — slow growth, pumpkins shine' },
  { name: 'Winter', days: 7, growth: 0.5,  starCrop: 'carrot',  tint: '#bcd6f7', blurb: 'Frost — slow growth, plan ahead' },
];
export const SEASON_LENGTH = 7;

export function seasonForDay(day) {
  const idx = Math.floor((day - 1) / SEASON_LENGTH) % SEASONS.length;
  const season = SEASONS[idx];
  const dayInSeason = ((day - 1) % SEASON_LENGTH) + 1;
  return { season, index: idx, dayInSeason };
}
export function sellValue(cropId, season) {
  const crop = CROPS[cropId];
  return crop.sellPrice * (season.starCrop === cropId ? 2 : 1);
}
