import { describe, it, expect } from 'vitest';
import {
  calculateTransportCO2,
  calculateDietCO2,
  calculateEnergyCO2,
  calculateShoppingCO2,
  calculateFlightAnnualCO2,
  calculateFlightCO2,
  calculateActivityCO2,
  calculateDailyTotal,
  calculateBaselineFromQuiz,
  calculateReduction,
  calculateRouteComparison,
  getComparisonLevel,
  getMotivationalMessage
} from '../utils/carbonCalculations';
import { Activity, QuizAnswers } from '../types';

describe('carbonCalculations', () => {

  describe('calculateTransportCO2', () => {
    it('calculates car emissions correctly (0.21 kg/km)', () => {
      expect(calculateTransportCO2('car', 10)).toBe(2.1);
      expect(calculateTransportCO2('car', 100)).toBe(21);
    });
    it('calculates bus emissions correctly (0.089 kg/km)', () => {
      expect(calculateTransportCO2('bus', 10)).toBeCloseTo(0.89);
    });
    it('calculates train emissions correctly (0.041 kg/km)', () => {
      expect(calculateTransportCO2('train', 100)).toBeCloseTo(4.1);
    });
    it('calculates walk/cycle emissions as 0', () => {
      expect(calculateTransportCO2('walk', 50)).toBe(0);
    });
    it('returns 0 for negative distances', () => {
      expect(calculateTransportCO2('car', -10)).toBe(0);
    });
    it('returns 0 for unknown modes', () => {
      expect(calculateTransportCO2('teleport', 100)).toBe(0);
    });
  });

  describe('calculateDietCO2', () => {
    it('returns correct values for all diet types', () => {
      expect(calculateDietCO2('meat_daily')).toBe(2500);
      expect(calculateDietCO2('meat_sometimes')).toBe(1900);
      expect(calculateDietCO2('vegetarian')).toBe(1400);
      expect(calculateDietCO2('vegan')).toBe(1000);
    });
    it('returns 0 for unknown diet types', () => {
      expect(calculateDietCO2('unknown_diet')).toBe(0);
    });
  });

  describe('calculateEnergyCO2', () => {
    it('returns correct value for standard grid', () => {
      expect(calculateEnergyCO2('standard_grid')).toBe(2400);
    });
    it('returns correct value for renewable', () => {
      expect(calculateEnergyCO2('renewable')).toBe(500);
    });
    it('returns correct value for solar', () => {
      expect(calculateEnergyCO2('solar')).toBe(200);
    });
    it('returns correct value for no electricity', () => {
      expect(calculateEnergyCO2('no_electricity')).toBe(0);
    });
    it('returns 0 for unknown energy type', () => {
      expect(calculateEnergyCO2('magic')).toBe(0);
    });
  });

  describe('calculateShoppingCO2', () => {
    it('returns correct value for buy often', () => {
      expect(calculateShoppingCO2('buy_often')).toBe(1200);
    });
    it('returns correct value for occasionally', () => {
      expect(calculateShoppingCO2('occasionally')).toBe(600);
    });
    it('returns correct value for rarely', () => {
      expect(calculateShoppingCO2('rarely')).toBe(300);
    });
    it('returns correct value for secondhand', () => {
      expect(calculateShoppingCO2('secondhand')).toBe(100);
    });
    it('returns 0 for unknown shopping type', () => {
      expect(calculateShoppingCO2('never')).toBe(0);
    });
  });

  describe('calculateFlightAnnualCO2', () => {
    it('returns correct value for high', () => {
      expect(calculateFlightAnnualCO2('high')).toBe(7650);
    });
    it('returns correct value for medium', () => {
      expect(calculateFlightAnnualCO2('medium')).toBe(3825);
    });
    it('returns correct value for low', () => {
      expect(calculateFlightAnnualCO2('low')).toBe(1275);
    });
    it('returns correct value for none', () => {
      expect(calculateFlightAnnualCO2('none')).toBe(0);
    });
    it('returns 0 for unknown flight freq', () => {
      expect(calculateFlightAnnualCO2('daily')).toBe(0);
    });
  });

  describe('calculateFlightCO2', () => {
    it('calculates flight emissions correctly', () => {
      expect(calculateFlightCO2(1000)).toBe(255);
    });
    it('calculates short haul correctly', () => {
      expect(calculateFlightCO2(500)).toBe(127.5);
    });
    it('returns 0 for negative distances', () => {
      expect(calculateFlightCO2(-500)).toBe(0);
    });
  });

  describe('calculateActivityCO2', () => {
    it('calculates car correctly with value', () => {
      expect(calculateActivityCO2('car', 10)).toBe(2.1);
    });
    it('calculates walk correctly with value', () => {
      expect(calculateActivityCO2('walk', 10)).toBe(0);
    });
    it('calculates meat_meal correctly without value', () => {
      expect(calculateActivityCO2('meat_meal')).toBe(3.3);
    });
    it('calculates online_delivery correctly without value', () => {
      expect(calculateActivityCO2('online_delivery')).toBe(0.5);
    });
    it('calculates ac correctly with value', () => {
      expect(calculateActivityCO2('ac', 4)).toBe(2.0);
    });
    it('returns 0 for negative values', () => {
      expect(calculateActivityCO2('car', -10)).toBe(0);
    });
    it('returns baseFactor for missing value where required', () => {
      expect(calculateActivityCO2('car')).toBe(0.21);
    });
  });

  describe('calculateDailyTotal', () => {
    it('sums multiple activities correctly', () => {
      const activities: Activity[] = [
        { type: 'car', value: 10, co2: 2.1 },
        { type: 'meat_meal', co2: 3.3 },
        { type: 'ac', value: 2, co2: 1.0 },
      ];
      expect(calculateDailyTotal(activities)).toBeCloseTo(6.4);
    });
    it('returns 0 for empty array', () => {
      expect(calculateDailyTotal([])).toBe(0);
    });
  });

  describe('calculateBaselineFromQuiz', () => {
    it('calculates a high emission profile correctly (tonnes)', () => {
      const answers: QuizAnswers = {
        transport: 'car',
        diet: 'meat_daily',
        energy: 'standard_grid',
        shopping: 'buy_often',
        flights: 'high',
      };
      expect(calculateBaselineFromQuiz(answers)).toBeCloseTo(15.85);
    });
    it('calculates a low emission profile correctly (tonnes)', () => {
      const answers: QuizAnswers = {
        transport: 'walk',
        diet: 'vegan',
        energy: 'renewable',
        shopping: 'secondhand',
        flights: 'none',
      };
      expect(calculateBaselineFromQuiz(answers)).toBeCloseTo(1.6);
    });
  });

  describe('calculateReduction', () => {
    it('calculates correct positive reduction', () => {
      expect(calculateReduction(10, 8)).toBe(20);
    });
    it('clamps to 100% max', () => {
      expect(calculateReduction(10, 0)).toBe(100);
    });
    it('clamps to 0% min (no negative reduction)', () => {
      expect(calculateReduction(10, 12)).toBe(0);
    });
    it('handles baseline 0 safely', () => {
      expect(calculateReduction(0, 5)).toBe(0);
    });
  });

  describe('calculateRouteComparison', () => {
    it('calculates comparisons correctly', () => {
      const res = calculateRouteComparison(1000);
      expect(res.car).toBe(210);
      expect(res.train).toBe(41);
      expect(res.flight).toBe(255);
    });
  });

  describe('getComparisonLevel', () => {
    it('returns green for low footprint', () => {
      expect(getComparisonLevel(1.5)).toBe('green');
    });
    it('returns amber for moderate footprint', () => {
      expect(getComparisonLevel(2.5)).toBe('amber');
    });
    it('returns red for high footprint', () => {
      expect(getComparisonLevel(4.0)).toBe('red');
    });
  });

  describe('getMotivationalMessage', () => {
    it('returns great message for low emissions', () => {
      expect(getMotivationalMessage(1.0)).toMatch(/Amazing/i);
    });
    it('returns warning for high emissions', () => {
      expect(getMotivationalMessage(5.0)).toMatch(/higher than average/i);
    });
  });

});
