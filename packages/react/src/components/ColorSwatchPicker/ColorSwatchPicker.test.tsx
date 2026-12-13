import { useState } from 'react';
import { getColorName } from '@manti-ui/folds';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { ColorSwatchPicker } from './ColorSwatchPicker.js';
import type { ColorSwatchPickerItem } from './ColorSwatchPicker.js';

// A 3 × 2 grid:
//   Red    Orange  Yellow
//   Green  Blue    Violet
const palette: ColorSwatchPickerItem[] = [
  { color: '#dc2626', colorName: 'Red' },
  { color: '#ea580c', colorName: 'Orange' },
  { color: '#facc15', colorName: 'Yellow' },
  { color: '#16a34a', colorName: 'Green' },
  { color: '#2563eb', colorName: 'Blue' },
  { color: '#7c3aed', colorName: 'Violet' },
];

function highlighted() {
  const listbox = screen.getByRole('listbox');
  const id = listbox.getAttribute('aria-activedescendant');
  return id ? document.getElementById(id)?.getAttribute('aria-label') : null;
}

describe('ColorSwatchPicker', () => {
  it('renders a named listbox of options named by their colors', () => {
    render(
      <ColorSwatchPicker
        items={[{ color: '#1d4ed8' }, { color: '#dc2626', colorName: 'Fire' }]}
        defaultValue="#dc2626"
      />,
    );

    const listbox = screen.getByRole('listbox', { name: 'Color swatches' });
    expect(listbox).toHaveAttribute('aria-orientation', 'horizontal');

    const generated = screen.getByRole('option', {
      name: getColorName('#1d4ed8'),
    });
    expect(generated).toHaveAttribute('aria-selected', 'false');
    expect(screen.getByRole('option', { name: 'Fire' })).toHaveAttribute(
      'aria-selected',
      'true',
    );
  });

  it('lets a label or aria-label replace the default name', () => {
    const { unmount } = render(
      <ColorSwatchPicker items={palette} aria-label="Accent" />,
    );
    expect(screen.getByRole('listbox')).toHaveAccessibleName('Accent');
    unmount();

    render(<ColorSwatchPicker items={palette} label="Theme color" />);
    expect(screen.getByRole('listbox')).toHaveAccessibleName('Theme color');
  });

  it('stamps the stack orientation', () => {
    render(
      <ColorSwatchPicker
        items={palette}
        layout="stack"
        orientation="horizontal"
      />,
    );
    expect(screen.getByRole('listbox')).toHaveAttribute(
      'aria-orientation',
      'horizontal',
    );
  });

  it('starts with nothing selected and no change reported', () => {
    const onValueChange = vi.fn();
    render(<ColorSwatchPicker items={palette} onValueChange={onValueChange} />);

    for (const option of screen.getAllByRole('option')) {
      expect(option).toHaveAttribute('aria-selected', 'false');
    }
    fireEvent.focus(screen.getByRole('listbox'));
    expect(onValueChange).not.toHaveBeenCalled();
  });

  it('moves in two dimensions and selects only on Space or Enter', async () => {
    const onValueChange = vi.fn();
    render(
      <ColorSwatchPicker
        items={palette}
        columns={3}
        onValueChange={onValueChange}
      />,
    );
    const listbox = screen.getByRole('listbox');
    listbox.focus();
    fireEvent.focus(listbox);
    await waitFor(() => expect(highlighted()).toBe('Red'));

    fireEvent.keyDown(listbox, { key: 'ArrowRight' });
    await waitFor(() => expect(highlighted()).toBe('Orange'));
    fireEvent.keyDown(listbox, { key: 'ArrowDown' });
    await waitFor(() => expect(highlighted()).toBe('Blue'));
    fireEvent.keyDown(listbox, { key: 'ArrowLeft' });
    await waitFor(() => expect(highlighted()).toBe('Green'));
    fireEvent.keyDown(listbox, { key: 'ArrowUp' });
    await waitFor(() => expect(highlighted()).toBe('Red'));
    fireEvent.keyDown(listbox, { key: 'End' });
    await waitFor(() => expect(highlighted()).toBe('Violet'));
    fireEvent.keyDown(listbox, { key: 'Home' });
    await waitFor(() => expect(highlighted()).toBe('Red'));
    expect(onValueChange).not.toHaveBeenCalled();

    fireEvent.keyDown(listbox, { key: 'ArrowRight' });
    await waitFor(() => expect(highlighted()).toBe('Orange'));
    fireEvent.keyDown(listbox, { key: ' ' });
    await waitFor(() => expect(onValueChange).toHaveBeenCalledWith('#ea580c'));

    fireEvent.keyDown(listbox, { key: 'ArrowDown' });
    await waitFor(() => expect(highlighted()).toBe('Blue'));
    fireEvent.keyDown(listbox, { key: 'Enter' });
    await waitFor(() =>
      expect(onValueChange).toHaveBeenLastCalledWith('#2563eb'),
    );
    expect(screen.getByRole('option', { name: 'Blue' })).toHaveAttribute(
      'aria-selected',
      'true',
    );
  });

  it('moves to the swatch whose name starts with the typed text', async () => {
    render(<ColorSwatchPicker items={palette} columns={3} />);
    const listbox = screen.getByRole('listbox');
    listbox.focus();
    fireEvent.focus(listbox);

    fireEvent.keyDown(listbox, { key: 'v' });
    await waitFor(() => expect(highlighted()).toBe('Violet'));
  });

  it('lays out swatches at the picker size', () => {
    const { unmount } = render(<ColorSwatchPicker items={palette} size="sm" />);
    for (const swatch of screen.getAllByRole('img', { hidden: true })) {
      expect(swatch).toHaveAttribute('data-size', 'sm');
    }
    unmount();

    render(<ColorSwatchPicker items={palette} size="lg" />);
    for (const swatch of screen.getAllByRole('img', { hidden: true })) {
      expect(swatch).toHaveAttribute('data-size', 'lg');
    }
  });

  it('highlights the selected swatch on focus and steps left/right with defaultValue', async () => {
    const onValueChange = vi.fn();
    render(
      <ColorSwatchPicker
        items={palette}
        columns={3}
        defaultValue="#2563eb"
        onValueChange={onValueChange}
      />,
    );

    const blue = screen.getByRole('option', { name: 'Blue' });
    const violet = screen.getByRole('option', { name: 'Violet' });
    const green = screen.getByRole('option', { name: 'Green' });
    const orange = screen.getByRole('option', { name: 'Orange' });

    // No highlight ring at rest before focus.
    expect(blue).not.toHaveAttribute('data-highlighted');

    const listbox = screen.getByRole('listbox');
    listbox.focus();
    fireEvent.focus(listbox);

    await waitFor(() => {
      expect(highlighted()).toBe('Blue');
      expect(blue).toHaveAttribute('data-highlighted');
    });

    fireEvent.keyDown(listbox, { key: 'ArrowRight' });
    await waitFor(() => {
      expect(highlighted()).toBe('Violet');
      expect(violet).toHaveAttribute('data-highlighted');
      expect(blue).not.toHaveAttribute('data-highlighted');
    });

    fireEvent.keyDown(listbox, { key: 'ArrowLeft' });
    await waitFor(() => {
      expect(highlighted()).toBe('Blue');
      expect(blue).toHaveAttribute('data-highlighted');
    });

    fireEvent.keyDown(listbox, { key: 'ArrowLeft' });
    await waitFor(() => {
      expect(highlighted()).toBe('Green');
      expect(green).toHaveAttribute('data-highlighted');
    });

    fireEvent.keyDown(listbox, { key: 'ArrowRight' });
    await waitFor(() => expect(highlighted()).toBe('Blue'));
    fireEvent.keyDown(listbox, { key: 'ArrowUp' });
    await waitFor(() => {
      expect(highlighted()).toBe('Orange');
      expect(orange).toHaveAttribute('data-highlighted');
    });
    expect(onValueChange).not.toHaveBeenCalled();

    fireEvent.blur(listbox);
    await waitFor(() => expect(orange).not.toHaveAttribute('data-highlighted'));
  });

  it('highlights the controlled value on initial focus and after value updates', async () => {
    function ControlledPicker() {
      const [color, setColor] = useState<string | null>(null);
      return (
        <>
          <button type="button" onClick={() => setColor('#2563eb')}>
            Pick Blue
          </button>
          <ColorSwatchPicker
            items={palette}
            columns={3}
            value={color}
            onValueChange={setColor}
          />
        </>
      );
    }

    const { unmount } = render(
      <ColorSwatchPicker items={palette} columns={3} value="#2563eb" />,
    );
    let listbox = screen.getByRole('listbox');
    listbox.focus();
    fireEvent.focus(listbox);
    await waitFor(() => {
      expect(highlighted()).toBe('Blue');
      expect(screen.getByRole('option', { name: 'Blue' })).toHaveAttribute(
        'data-highlighted',
      );
    });
    fireEvent.keyDown(listbox, { key: 'ArrowRight' });
    await waitFor(() => {
      expect(highlighted()).toBe('Violet');
      expect(screen.getByRole('option', { name: 'Violet' })).toHaveAttribute(
        'data-highlighted',
      );
    });
    unmount();

    // Start null, then transition controlled value before first focus.
    render(<ControlledPicker />);
    fireEvent.click(screen.getByRole('button', { name: 'Pick Blue' }));
    listbox = screen.getByRole('listbox');
    listbox.focus();
    fireEvent.focus(listbox);
    await waitFor(() => {
      expect(highlighted()).toBe('Blue');
      expect(screen.getByRole('option', { name: 'Blue' })).toHaveAttribute(
        'data-highlighted',
      );
    });
    fireEvent.keyDown(listbox, { key: 'ArrowRight' });
    await waitFor(() => expect(highlighted()).toBe('Violet'));
  });

  it('restores highlight and arrow navigation after pointer hover, leave, and refocus', async () => {
    render(
      <ColorSwatchPicker items={palette} columns={3} defaultValue="#2563eb" />,
    );
    const listbox = screen.getByRole('listbox');
    const blue = screen.getByRole('option', { name: 'Blue' });
    const green = screen.getByRole('option', { name: 'Green' });
    const violet = screen.getByRole('option', { name: 'Violet' });

    fireEvent.pointerMove(green, { pointerType: 'mouse' });
    fireEvent.pointerLeave(green, { pointerType: 'mouse' });
    fireEvent.mouseDown(green);
    fireEvent.click(green);
    fireEvent.pointerLeave(green, { pointerType: 'mouse' });
    fireEvent.blur(listbox);
    await waitFor(() => expect(green).not.toHaveAttribute('data-highlighted'));

    listbox.focus();
    fireEvent.focus(listbox);
    await waitFor(() => {
      expect(highlighted()).toBe('Green');
      expect(green).toHaveAttribute('data-highlighted');
    });

    fireEvent.keyDown(listbox, { key: 'ArrowRight' });
    await waitFor(() => {
      expect(highlighted()).toBe('Blue');
      expect(blue).toHaveAttribute('data-highlighted');
    });
    fireEvent.keyDown(listbox, { key: 'ArrowRight' });
    await waitFor(() => {
      expect(highlighted()).toBe('Violet');
      expect(violet).toHaveAttribute('data-highlighted');
    });
  });

  it('recovers highlight when the previously highlighted item is removed', async () => {
    const { rerender } = render(
      <ColorSwatchPicker items={palette} columns={3} defaultValue="#7c3aed" />,
    );
    const listbox = screen.getByRole('listbox');
    listbox.focus();
    fireEvent.focus(listbox);
    await waitFor(() => expect(highlighted()).toBe('Violet'));

    // Remove Violet so Zag clears highlightedValue via syncHighlightedValue.
    rerender(
      <ColorSwatchPicker
        items={palette.slice(0, 5)}
        columns={3}
        defaultValue="#7c3aed"
      />,
    );
    await waitFor(() => expect(highlighted()).toBeNull());

    fireEvent.keyDown(listbox, { key: 'ArrowRight' });
    await waitFor(() => {
      expect(highlighted()).toBe('Red');
      expect(screen.getByRole('option', { name: 'Red' })).toHaveAttribute(
        'data-highlighted',
      );
    });
  });
});
