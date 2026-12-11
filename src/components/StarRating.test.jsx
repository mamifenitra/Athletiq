import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import StarRating from './StarRating';

describe('StarRating', () => {
  it('affiche les étoiles pleines et vides', () => {
    render(<StarRating rating={3} />);

    expect(screen.getByRole('img', { name: '3 étoiles sur 5' })).toHaveTextContent('★★★☆☆');
  });

  it('accorde le libellé au singulier', () => {
    render(<StarRating rating={1} />);

    expect(screen.getByRole('img', { name: '1 étoile sur 5' })).toBeInTheDocument();
  });

  it("ne rend rien sans note", () => {
    const { container } = render(<StarRating rating={0} />);

    expect(container).toBeEmptyDOMElement();
  });
});
