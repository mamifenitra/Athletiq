import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import RatingInput from './RatingInput';

describe('RatingInput', () => {
  it('coche la note courante et remonte les changements', () => {
    const onChange = vi.fn();
    render(<RatingInput value={3} onChange={onChange} />);

    expect(screen.getByRole('radio', { name: '3 étoiles' })).toBeChecked();

    fireEvent.click(screen.getByRole('radio', { name: '5 étoiles' }));
    expect(onChange).toHaveBeenCalledWith(5);

    fireEvent.click(screen.getByRole('button', { name: 'Effacer' }));
    expect(onChange).toHaveBeenCalledWith(0);
  });

  it('expose un groupe de radios accessible', () => {
    render(<RatingInput value={0} onChange={() => {}} />);

    expect(screen.getByRole('group', { name: 'Satisfaction' })).toBeInTheDocument();
    expect(screen.getAllByRole('radio')).toHaveLength(5);
  });
});
