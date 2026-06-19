import {
  TRANSPORT_FACTORS,
  DIET_ANNUAL_CO2,
  ENERGY_ANNUAL_CO2,
  SHOPPING_ANNUAL_CO2,
  FLIGHT_ANNUAL_CO2,
  ACTIVITY_CO2,
  INDIA_AVERAGE_CO2,
} from './constants';
import { Activity, QuizAnswers, ActivityType } from '../types';

/**
 * Calculates CO2 emissions for transport based on mode and distance.
 * @param mode Transport mode (car, motorbike, bus, train, walk)
 * @param km Distance traveled in kilometers
 * @returns CO2 emissions in kg
 */
export function calculateTransportCO2(mode: string, km: number): number {
  if (km == null || km < 0) return 0;
  const factor = TRANSPORT_FACTORS[mode] || 0;
  return factor * km;
}

/**
 * Returns the annual CO2 emissions for a given diet type.
 * @param type Diet type (meat_daily, meat_sometimes, vegetarian, vegan)
 * @returns Annual CO2 emissions in kg
 */
export function calculateDietCO2(type: string): number {
  if (!type) return 0;
  return DIET_ANNUAL_CO2[type] || 0;
}

/**
 * Returns the annual CO2 emissions for home energy source.
 * @param source Energy source (standard_grid, renewable, solar, no_electricity)
 * @returns Annual CO2 emissions in kg
 */
export function calculateEnergyCO2(source: string): number {
  if (!source) return 0;
  return ENERGY_ANNUAL_CO2[source] || 0;
}

/**
 * Returns the annual CO2 emissions based on shopping habits.
 * @param frequency Shopping frequency (buy_often, occasionally, rarely, secondhand)
 * @returns Annual CO2 emissions in kg
 */
export function calculateShoppingCO2(frequency: string): number {
  if (!frequency) return 0;
  return SHOPPING_ANNUAL_CO2[frequency] || 0;
}

/**
 * Calculates CO2 emissions for a specific flight distance.
 * @param km Distance traveled in kilometers
 * @returns CO2 emissions in kg
 */
export function calculateFlightCO2(km: number): number {
  if (km == null || km < 0) return 0;
  return 0.255 * km;
}

/**
 * Returns the baseline annual CO2 emissions for flight frequency.
 * @param frequency Flight frequency (none, low, medium, high)
 * @returns Annual CO2 emissions in kg
 */
export function calculateFlightAnnualCO2(frequency: string): number {
  if (!frequency) return 0;
  return FLIGHT_ANNUAL_CO2[frequency] || 0;
}

/**
 * Calculates CO2 emissions for a single daily activity.
 * @param type Type of activity
 * @param value Quantity (e.g., km or hours), if applicable
 * @returns CO2 emissions in kg
 */
export function calculateActivityCO2(type: ActivityType, value?: number): number {
  const baseFactor = ACTIVITY_CO2[type] || 0;
  if (value != null) {
    if (value < 0) return 0;
    return baseFactor * value;
  }
  return baseFactor;
}

/**
 * Calculates total CO2 emissions for an array of daily activities.
 * @param activities Array of Activity objects
 * @returns Total CO2 emissions in kg
 */
export function calculateDailyTotal(activities: Activity[]): number {
  if (!activities || !Array.isArray(activities)) return 0;
  return activities.reduce((total, activity) => {
    return total + calculateActivityCO2(activity.type, activity.value);
  }, 0);
}

/**
 * Calculates the baseline annual footprint based on onboarding quiz answers.
 * @param answers The user's quiz answers
 * @returns Baseline footprint in TONNES per year
 */
export function calculateBaselineFromQuiz(answers: QuizAnswers): number {
  if (!answers) return 0;
  
  const transport = calculateTransportCO2(answers.transport, 10000); // Rough estimate of annual km
  const diet = calculateDietCO2(answers.diet);
  const energy = calculateEnergyCO2(answers.energy);
  const shopping = calculateShoppingCO2(answers.shopping);
  const flights = calculateFlightAnnualCO2(answers.flights);

  const totalKg = transport + diet + energy + shopping + flights;
  return totalKg / 1000; // Convert to tonnes
}

/**
 * Calculates the percentage reduction from baseline.
 * @param baseline Baseline emissions
 * @param current Current emissions
 * @returns Percentage reduction (0-100)
 */
export function calculateReduction(baseline: number, current: number): number {
  if (baseline <= 0 || current < 0) return 0;
  if (current >= baseline) return 0;
  const reduction = ((baseline - current) / baseline) * 100;
  return Math.min(Math.max(reduction, 0), 100);
}

/**
 * Compares CO2 emissions for different transport modes over a given distance.
 * @param distanceKm Distance in kilometers
 * @returns Object with CO2 emissions for car, train, and flight
 */
export function calculateRouteComparison(distanceKm: number): { car: number; train: number; flight: number } {
  const dist = distanceKm && distanceKm >= 0 ? distanceKm : 0;
  return {
    car: calculateTransportCO2('car', dist),
    train: calculateTransportCO2('train', dist),
    flight: calculateFlightCO2(dist),
  };
}

/**
 * Determines the comparison level based on user's total tonnes.
 * @param userTonnes User's annual footprint in tonnes
 * @returns 'green', 'amber', or 'red'
 */
export function getComparisonLevel(userTonnes: number): 'green' | 'amber' | 'red' {
  if (userTonnes == null || userTonnes < 0) return 'green';
  if (userTonnes <= INDIA_AVERAGE_CO2) return 'green';
  if (userTonnes <= INDIA_AVERAGE_CO2 * 2) return 'amber';
  return 'red';
}

/**
 * Returns a motivational message based on user's score.
 * @param userTonnes User's annual footprint in tonnes
 * @returns A motivational string
 */
export function getMotivationalMessage(userTonnes: number): string {
  const level = getComparisonLevel(userTonnes);
  if (level === 'green') return "Amazing job! You're emitting less than the Indian average. Keep leading the way!";
  if (level === 'amber') return "You're making an effort, but there's room to improve. Let's find ways to lower your footprint.";
  return "Your footprint is higher than average. Small changes can make a big difference. Check the insights page for tips!";
}
