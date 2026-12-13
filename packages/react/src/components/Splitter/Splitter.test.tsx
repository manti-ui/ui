import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { Splitter } from './Splitter.js';

const threePanels = [
  { id: 'a', content: 'Left' },
  { id: 'b', content: 'Center' },
  { id: 'c', content: 'Right' },
];

// Zag's splitter machine initializes sizes from the root element's measured
// extent; jsdom reports 0x0 without a bounding rect.
function mockRootRect() {
  vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockReturnValue({
    x: 0,
    y: 0,
    top: 0,
    left: 0,
    right: 600,
    bottom: 200,
    width: 600,
    height: 200,
    toJSON: () => ({}),
  });
}

describe('Splitter', () => {
  it('renders panels and a resize separator for each boundary', () => {
    render(
      <Splitter
        orientation="vertical"
        panels={[
          { id: 'left', content: 'Navigation' },
          { id: 'right', content: 'Workspace' },
        ]}
      />,
    );

    expect(screen.getByText('Navigation')).toBeInTheDocument();
    expect(screen.getByText('Workspace')).toBeInTheDocument();
    expect(screen.getByRole('separator')).toHaveAttribute(
      'aria-orientation',
      'vertical',
    );
  });

  it('defaults every separator to tabIndex 0 and overrides it via getTriggerProps', () => {
    const { rerender } = render(<Splitter panels={threePanels} />);

    const defaultSeparators = screen.getAllByRole('separator');
    expect(defaultSeparators).toHaveLength(2);
    for (const separator of defaultSeparators) {
      expect(separator).toHaveAttribute('tabindex', '0');
    }

    rerender(
      <Splitter
        panels={threePanels}
        getTriggerProps={() => ({ tabIndex: -1 })}
      />,
    );

    for (const separator of screen.getAllByRole('separator')) {
      expect(separator).toHaveAttribute('tabindex', '-1');
    }
  });

  it('passes the "<before>:<after>" trigger id and attaches a returned ref', () => {
    const receivedIds: string[] = [];
    const elements: Record<string, HTMLDivElement | null> = {};

    render(
      <Splitter
        panels={threePanels}
        getTriggerProps={(id) => {
          receivedIds.push(id);
          return {
            ref: (el) => {
              elements[id] = el;
            },
          };
        }}
      />,
    );

    const separators = screen.getAllByRole('separator');
    expect(receivedIds).toEqual(['a:b', 'b:c']);
    expect(elements['a:b']).toBe(separators[0]);
    expect(elements['b:c']).toBe(separators[1]);
  });

  it('resizes panels on an arrow key when a tabIndex -1 separator is focused from code', async () => {
    mockRootRect();

    const onResize = vi.fn();
    let triggerEl: HTMLDivElement | null = null;

    render(
      <Splitter
        panels={[
          { id: 'a', content: 'Left' },
          { id: 'b', content: 'Right' },
        ]}
        defaultSize={[30, 70]}
        onResize={onResize}
        getTriggerProps={() => ({
          tabIndex: -1,
          ref: (el) => {
            triggerEl = el;
          },
        })}
      />,
    );

    expect(triggerEl).not.toBeNull();
    expect(triggerEl).toHaveAttribute('tabindex', '-1');

    triggerEl!.focus();
    expect(triggerEl).toHaveFocus();

    fireEvent.keyDown(triggerEl!, { key: 'ArrowRight' });

    await waitFor(() => expect(onResize).toHaveBeenCalled());
    const [nextSizes] = onResize.mock.calls.at(-1)!;
    expect(nextSizes[0]).toBeGreaterThan(30);
    expect(nextSizes[1]).toBeLessThan(70);
  });

  it('chains consumer event handlers with Zag keyboard resizing', async () => {
    mockRootRect();

    const onResize = vi.fn();
    const onKeyDown = vi.fn();

    render(
      <Splitter
        panels={[
          { id: 'a', content: 'Left' },
          { id: 'b', content: 'Right' },
        ]}
        defaultSize={[50, 50]}
        onResize={onResize}
        getTriggerProps={() => ({
          tabIndex: -1,
          onKeyDown,
        })}
      />,
    );

    const separator = screen.getByRole('separator');
    separator.focus();
    fireEvent.keyDown(separator, { key: 'ArrowRight' });

    expect(onKeyDown).toHaveBeenCalledOnce();
    await waitFor(() => expect(onResize).toHaveBeenCalled());
  });

  it('names each separator from aria-label returned by getTriggerProps', () => {
    const labels: Record<string, string> = {
      'a:b': 'Resize Left and Center',
      'b:c': 'Resize Center and Right',
    };

    render(
      <Splitter
        panels={threePanels}
        getTriggerProps={(id) => ({
          'aria-label': labels[id],
        })}
      />,
    );

    expect(
      screen.getByRole('separator', { name: 'Resize Left and Center' }),
    ).toHaveAttribute('data-id', 'a:b');
    expect(
      screen.getByRole('separator', { name: 'Resize Center and Right' }),
    ).toHaveAttribute('data-id', 'b:c');
  });
});
