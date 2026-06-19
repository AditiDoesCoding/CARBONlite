import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import { ActivityButton } from '../components/ActivityButton';
import { StreakCounter } from '../components/StreakCounter';
import { TipCard } from '../components/TipCard';

describe('UI Components', () => {

  describe('ActivityButton', () => {
    it('renders with correct label and icon', () => {
      render(<ActivityButton icon="🚗" label="Drove Car" onClick={() => {}} />);
      expect(screen.getByText('Drove Car')).toBeInTheDocument();
      expect(screen.getByText('🚗')).toBeInTheDocument();
    });

    it('calls onClick when clicked', () => {
      const handleClick = vi.fn();
      render(<ActivityButton icon="🚗" label="Drove Car" onClick={handleClick} />);
      fireEvent.click(screen.getByRole('button'));
      expect(handleClick).toHaveBeenCalledTimes(1);
    });

    it('applies selected class when selected=true', () => {
      const { container } = render(<ActivityButton icon="🚗" label="Drove Car" selected={true} onClick={() => {}} />);
      expect(container.firstChild).toHaveClass('selected');
    });
  });

  describe('StreakCounter', () => {
    it('shows correct number of days', () => {
      render(<StreakCounter streak={5} />);
      expect(screen.getByText('5 Days')).toBeInTheDocument();
    });

    it('handles singular day correctly', () => {
      render(<StreakCounter streak={1} />);
      expect(screen.getByText('1 Day')).toBeInTheDocument();
    });

    it('applies fire animation for streaks >= 3', () => {
      render(<StreakCounter streak={3} />);
      const icon = screen.getByText('🔥');
      expect(icon).toHaveClass('streak-fire');
    });

    it('greys out fire for streaks < 3', () => {
      render(<StreakCounter streak={2} />);
      const icon = screen.getByText('🔥');
      expect(icon).toHaveClass('grayscale');
    });
  });

  describe('TipCard', () => {
    it('renders tip text and saving badge', () => {
      const tip = {
        tip: 'Take the bus instead of driving.',
        saving_kg: 15,
        category: 'transport'
      };
      
      render(<TipCard tip={tip} />);
      expect(screen.getByText('Take the bus instead of driving.')).toBeInTheDocument();
      expect(screen.getByText('↓ Saves ~15kg/mo')).toBeInTheDocument();
      expect(screen.getByText('transport')).toBeInTheDocument();
    });
  });

});
