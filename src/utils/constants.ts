export const TRANSPORT_FACTORS: Record<string, number> = {
  car: 0.21,
  motorbike: 0.11,
  bus: 0.089,
  train: 0.041,
  walk: 0,
};

export const DIET_ANNUAL_CO2: Record<string, number> = {
  meat_daily: 2500,
  meat_sometimes: 1900,
  vegetarian: 1400,
  vegan: 1000,
};

export const ENERGY_ANNUAL_CO2: Record<string, number> = {
  standard_grid: 2400,
  renewable: 500,
  solar: 200,
  no_electricity: 0,
};

export const SHOPPING_ANNUAL_CO2: Record<string, number> = {
  buy_often: 1200,
  occasionally: 600,
  rarely: 300,
  secondhand: 100,
};

export const FLIGHT_ANNUAL_CO2: Record<string, number> = {
  none: 0,
  low: 1275,
  medium: 3825,
  high: 7650,
};

export const ACTIVITY_CO2: Record<string, number> = {
  car: 0.21,
  motorbike: 0.11,
  bus: 0.089,
  train: 0.041,
  walk: 0,
  meat_meal: 3.3,
  ac: 0.5,
  online_delivery: 0.5,
  domestic_flight: 0.255,
};

export const INDIA_AVERAGE_CO2 = 1.9; // tonnes/year

export const BADGE_DEFINITIONS = [
  { id: 'first_step', name: 'First Step', description: 'Log your first activity', icon: '🌱' },
  { id: 'week_warrior', name: 'Week Warrior', description: '7-day logging streak', icon: '🔥' },
  { id: 'month_master', name: 'Month Master', description: '30-day logging streak', icon: '👑' },
  { id: 'green_eater', name: 'Green Eater', description: 'Log 7 meat-free days', icon: '🥗' },
  { id: 'reducer_10', name: '10% Reducer', description: 'Reduce footprint by 10% vs baseline', icon: '📉' },
  { id: 'carbon_half', name: 'Carbon Half', description: 'Reduce footprint by 50% vs baseline', icon: '🏆' },
  { id: 'map_explorer', name: 'Map Explorer', description: 'Use the route calculator tool', icon: '🗺️' },
  { id: 'ai_whisperer', name: 'AI Whisperer', description: 'Use Gemini insights 3 times', icon: '🤖' },
];

export const CHALLENGE_DEFINITIONS = [
  { id: 'meat_free_mondays', title: 'Meat-free Mondays', description: 'No meat for one day a week', category: 'diet', durationDays: 30, co2SavingPerDay: 3.3 },
  { id: 'walk_instead', title: 'Walk instead of drive', description: 'Replace short car trips with walking', category: 'transport', durationDays: 30, co2SavingPerDay: 1.5 },
  { id: 'no_online_shopping', title: 'No online shopping', description: 'Avoid online shopping for a month', category: 'shopping', durationDays: 30, co2SavingPerDay: 2.0 },
  { id: 'line_dry', title: 'Line-dry laundry', description: 'Don\'t use the dryer', category: 'energy', durationDays: 30, co2SavingPerDay: 1.8 },
  { id: 'cold_showers', title: 'Cold showers', description: 'Take cold showers to save heating energy', category: 'energy', durationDays: 30, co2SavingPerDay: 0.5 },
];

export const MAX_INPUT_VALUES = {
  km: 50000,
  hours: 24,
};

export const QUIZ_QUESTIONS = [
  {
    text: 'What is your primary mode of transport?',
    options: [
      { label: 'Car', value: 'car' },
      { label: 'Motorbike', value: 'motorbike' },
      { label: 'Bus', value: 'bus' },
      { label: 'Train', value: 'train' },
      { label: 'Walk/Cycle', value: 'walk' },
    ],
  },
  {
    text: 'How would you describe your diet?',
    options: [
      { label: 'Meat every day', value: 'meat_daily' },
      { label: 'Meat sometimes', value: 'meat_sometimes' },
      { label: 'Vegetarian', value: 'vegetarian' },
      { label: 'Vegan', value: 'vegan' },
    ],
  },
  {
    text: 'What kind of energy powers your home?',
    options: [
      { label: 'Standard Grid', value: 'standard_grid' },
      { label: 'Renewable Mix', value: 'renewable' },
      { label: 'Solar Panels', value: 'solar' },
      { label: 'No Electricity', value: 'no_electricity' },
    ],
  },
  {
    text: 'What are your shopping habits for non-essentials?',
    options: [
      { label: 'Buy new often', value: 'buy_often' },
      { label: 'Occasionally', value: 'occasionally' },
      { label: 'Rarely', value: 'rarely' },
      { label: 'Second-hand only', value: 'secondhand' },
    ],
  },
  {
    text: 'How many flights do you take per year?',
    options: [
      { label: '0', value: 'none' },
      { label: '1–2', value: 'low' },
      { label: '3–5', value: 'medium' },
      { label: '6+', value: 'high' },
    ],
  },
];
