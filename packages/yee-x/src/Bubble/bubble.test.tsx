import '@testing-library/jest-dom/vitest';
import { render, screen } from '@testing-library/react';
import React from 'react';
import { describe, expect, it } from 'vitest';
import Bubble from './bubble';
import BubbleList from './bubble-list';

describe('Bubble', () => {
  it('renders content with typing class by default', () => {
    const { container } = render(<Bubble content="hello" />);
    expect(container.querySelector('.yee-bubble')).toBeInTheDocument();
    expect(container.querySelector('.yee-bubble-typing')).toBeInTheDocument();
    expect(screen.getByText('hello')).toBeInTheDocument();
  });

  it('marks loading state on the root without latest', () => {
    const { container } = render(<Bubble content="hello" loading />);
    const root = container.querySelector('.yee-bubble');
    expect(root).toHaveClass('yee-bubble-loading');
    expect(root).not.toHaveClass('yee-bubble-latest');
    expect(
      container.querySelector('.yee-bubble-loading .yee-bubble-content'),
    ).toBeInTheDocument();
  });

  it('sets latest only on the last list item', () => {
    const { container } = render(
      <BubbleList
        items={[
          { role: 'a', content: 'one' },
          { role: 'a', content: 'two' },
        ]}
        roles={{ a: { role: 'a', placement: 'start' } }}
      />,
    );
    const bubbles = container.querySelectorAll('.yee-bubble');
    expect(bubbles).toHaveLength(2);
    expect(bubbles[0]).not.toHaveClass('yee-bubble-latest');
    expect(bubbles[1]).toHaveClass('yee-bubble-latest');
    expect(bubbles[1]).toHaveClass('yee-bubble-typing');
  });

  it('renders nothing when visible is false', () => {
    const { container } = render(<Bubble content="x" visible={false} />);
    expect(container.querySelector('.yee-bubble')).not.toBeInTheDocument();
  });
});
