import { useState } from 'react';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { getColorName } from '@manti-ui/folds';
import { describe, expect, it, vi } from 'vitest';

import { ColorPicker } from './ColorPicker.js';

describe('ColorPicker formats', () => {
  it('keeps the existing rgba output as the default format', () => {
    render(<ColorPicker defaultValue="#7c3aed" />);

    expect(screen.getByText('rgba(124, 58, 237, 1)')).toBeInTheDocument();
  });

  it('serializes HSLA and HSBA output through the Zag color model', () => {
    render(
      <>
        <ColorPicker label="HSL" format="hsla" defaultValue="#ff0000" />
        <ColorPicker label="HSB" format="hsba" defaultValue="#ff0000" />
      </>,
    );

    expect(screen.getByText('hsla(0, 100%, 50%, 1)')).toBeInTheDocument();
    expect(screen.getByText('hsba(0, 100%, 100%, 1)')).toBeInTheDocument();
  });

  it('uses the selected format for trigger text and the initial copy tab', async () => {
    render(
      <ColorPicker
        format="oklch"
        defaultValue="#ff0000"
        formats={['hex', 'oklch']}
      />,
    );

    const trigger = screen.getByRole('button', {
      name: `Select color. Current color: ${getColorName('#ff0000')}, oklch(0.628 0.258 29.2)`,
    });
    fireEvent.click(trigger);
    await waitFor(() =>
      expect(trigger).toHaveAttribute('aria-expanded', 'true'),
    );
    expect(screen.getByText('oklch(0.628 0.258 29.2)')).toBeInTheDocument();
    expect(screen.getByRole('tab', { name: 'OKLCH' })).toHaveAttribute(
      'aria-selected',
      'true',
    );
  });

  it('keeps palette keyboard interaction in native OKLCH channels', async () => {
    const onValueChange = vi.fn();
    render(
      <ColorPicker
        colorSpace="oklch"
        format="oklch"
        defaultValue="oklch(0.5 0.1 40)"
        onValueChange={onValueChange}
      />,
    );

    const trigger = screen.getByRole('button', {
      name: `Select color. Current color: ${getColorName('oklch(0.5 0.1 40)')}, oklch(0.5 0.1 40)`,
    });
    fireEvent.click(trigger);
    await waitFor(() =>
      expect(trigger).toHaveAttribute('aria-expanded', 'true'),
    );

    const areaThumb = screen.getByRole('slider', {
      name: 'chroma and lightness',
    });
    expect(areaThumb).toHaveAttribute(
      'aria-valuetext',
      `chroma 0.1, lightness 0.5, ${getColorName('oklch(0.5 0.1 40)')}`,
    );

    fireEvent.keyDown(areaThumb, { key: 'ArrowRight' });

    await waitFor(() =>
      expect(onValueChange).toHaveBeenLastCalledWith('oklch(0.5 0.101 40)'),
    );
  });

  it('maps pointer selection directly to native OKLCH area channels', async () => {
    const onValueChange = vi.fn();
    render(
      <ColorPicker
        colorSpace="oklch"
        format="oklch"
        defaultValue="oklch(0.5 0.1 40)"
        onValueChange={onValueChange}
      />,
    );

    fireEvent.click(
      screen.getByRole('button', {
        name: `Select color. Current color: ${getColorName('oklch(0.5 0.1 40)')}, oklch(0.5 0.1 40)`,
      }),
    );
    const area = document.querySelector<HTMLElement>(
      "[data-scope='color-picker'][data-part='area']",
    );
    if (!area) throw new Error('Native color area was not rendered');
    Object.defineProperty(area, 'getBoundingClientRect', {
      configurable: true,
      value: () => ({
        left: 0,
        top: 0,
        width: 100,
        height: 100,
        right: 100,
        bottom: 100,
      }),
    });

    fireEvent.pointerDown(area, {
      button: 0,
      clientX: 50,
      clientY: 25,
      pointerId: 1,
    });

    await waitFor(() =>
      expect(onValueChange).toHaveBeenLastCalledWith('oklch(0.75 0.2 40)'),
    );
  });

  it('reports format-tab changes and emits values in the selected format', async () => {
    const onFormatChange = vi.fn();
    const onValueChange = vi.fn();
    render(
      <ColorPicker
        defaultValue="#ff0000"
        formats={['rgba', 'oklch']}
        onFormatChange={onFormatChange}
        onValueChange={onValueChange}
      />,
    );

    const trigger = screen.getByRole('button', {
      name: `Select color. Current color: ${getColorName('#ff0000')}, rgba(255, 0, 0, 1)`,
    });
    fireEvent.click(trigger);
    await waitFor(() =>
      expect(trigger).toHaveAttribute('aria-expanded', 'true'),
    );
    fireEvent.click(screen.getByRole('tab', { name: 'OKLCH' }));

    await waitFor(() => expect(onFormatChange).toHaveBeenCalledWith('oklch'));
    expect(screen.getByText('oklch(0.628 0.258 29.2)')).toBeInTheDocument();

    fireEvent.change(screen.getByRole('textbox', { name: 'Color value' }), {
      target: { value: 'oklch(0.7 0.15 270)' },
    });

    await waitFor(() =>
      expect(onValueChange).toHaveBeenCalledWith('oklch(0.7 0.15 270)'),
    );
  });

  it('serializes translucent hex colors with an alpha byte', () => {
    render(
      <ColorPicker
        format="hex"
        defaultValue="rgba(255, 0, 0, 0.5)"
        formats={['hex']}
      />,
    );

    expect(screen.getByText('#FF000080')).toBeInTheDocument();
  });

  it('does not commit invalid or half-typed values', async () => {
    const onValueChange = vi.fn();
    render(
      <ColorPicker
        format="oklch"
        defaultValue="#ff0000"
        onValueChange={onValueChange}
      />,
    );

    const trigger = screen.getByRole('button', {
      name: `Select color. Current color: ${getColorName('#ff0000')}, oklch(0.628 0.258 29.2)`,
    });
    fireEvent.click(trigger);
    await waitFor(() =>
      expect(trigger).toHaveAttribute('aria-expanded', 'true'),
    );
    const input = screen.getByRole('textbox', { name: 'Color value' });
    fireEvent.change(input, { target: { value: 'oklch(' } });

    await waitFor(() => {
      expect(screen.getByText('oklch(0.628 0.258 29.2)')).toBeInTheDocument();
    });
    expect(onValueChange).not.toHaveBeenCalled();
  });
});

const openPanel = async (trigger: HTMLElement) => {
  fireEvent.click(trigger);
  await waitFor(() => expect(trigger).toHaveAttribute('aria-expanded', 'true'));
};

const valueText = (name: string) =>
  screen.getByRole('slider', { name }).getAttribute('aria-valuetext') ?? '';

const endsWithName = (name: string) =>
  new RegExp(`, ${name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`);

describe('ColorPicker color names', () => {
  it('leads the Zag trigger name with the color name and keeps the value', () => {
    render(<ColorPicker defaultValue="#ff0000" />);

    expect(
      screen.getByRole('button', {
        name: `Select color. Current color: ${getColorName('#ff0000')}, rgba(255, 0, 0, 1)`,
      }),
    ).toBeInTheDocument();
  });

  it('keeps the color name in a labelled Zag trigger name', () => {
    render(<ColorPicker label="Accent" defaultValue="#ff0000" />);

    expect(
      screen.getByRole('button', {
        name: `Accent Select color. Current color: ${getColorName('#ff0000')}, rgba(255, 0, 0, 1)`,
      }),
    ).toBeInTheDocument();
  });

  it('leads the OKLCH trigger name with the color name and keeps the value', () => {
    render(<ColorPicker colorSpace="oklch" defaultValue="oklch(0.5 0.1 40)" />);

    expect(
      screen.getByRole('button', {
        name: `Select color. Current color: ${getColorName('oklch(0.5 0.1 40)')}, oklch(0.5 0.1 40)`,
      }),
    ).toBeInTheDocument();
  });

  it('names the color in the Zag area and slider value text and follows the keyboard', async () => {
    const onValueChange = vi.fn();
    render(
      <ColorPicker defaultValue="#ff0000" onValueChange={onValueChange} />,
    );
    await openPanel(screen.getByRole('button', { name: /^Select color/ }));

    const red = getColorName('#ff0000');
    const sliders = screen.getAllByRole('slider');
    expect(sliders).toHaveLength(3);
    for (const slider of sliders) {
      expect(slider.getAttribute('aria-valuetext')).toMatch(endsWithName(red));
    }
    expect(valueText('hue')).toBe(`hue 0, ${red}`);

    const area = screen.getByRole('slider', {
      name: 'saturation and brightness',
    });
    fireEvent.focus(area);
    // Zag reads the value it last rendered, so let each step land first.
    for (let i = 1; i <= 5; i++) {
      fireEvent.keyDown(area, { key: 'ArrowDown', shiftKey: true });
      await waitFor(() => expect(onValueChange).toHaveBeenCalledTimes(i));
    }

    await waitFor(() => {
      const next = getColorName(onValueChange.mock.lastCall?.[0] as string);
      expect(next).not.toBe(red);
      for (const slider of screen.getAllByRole('slider')) {
        expect(slider.getAttribute('aria-valuetext')).toMatch(
          endsWithName(next),
        );
      }
    });
  });

  it('names the color in the OKLCH area and slider value text and follows the keyboard', async () => {
    const onValueChange = vi.fn();
    render(
      <ColorPicker
        colorSpace="oklch"
        format="oklch"
        defaultValue="oklch(0.5 0.1 40)"
        onValueChange={onValueChange}
      />,
    );
    await openPanel(screen.getByRole('button', { name: /^Select color/ }));

    const start = getColorName('oklch(0.5 0.1 40)');
    expect(valueText('chroma and lightness')).toBe(
      `chroma 0.1, lightness 0.5, ${start}`,
    );
    expect(valueText('hue')).toBe(`hue 40, ${start}`);
    expect(valueText('alpha')).toBe(`alpha 1, ${start}`);

    const area = screen.getByRole('slider', { name: 'chroma and lightness' });
    for (let i = 0; i < 6; i++) {
      fireEvent.keyDown(area, { key: 'ArrowUp', shiftKey: true });
    }

    await waitFor(() => expect(onValueChange).toHaveBeenCalledTimes(6));
    const next = getColorName(onValueChange.mock.lastCall?.[0] as string);
    expect(next).not.toBe(start);
    for (const slider of ['chroma and lightness', 'hue', 'alpha']) {
      expect(valueText(slider)).toMatch(endsWithName(next));
    }
  });

  it.each([
    ['Zag', {}],
    ['OKLCH', { colorSpace: 'oklch' as const }],
  ])(
    'lets colorName replace the generated name on the %s path',
    async (_path, props) => {
      const colorName = vi.fn((color: string) =>
        color === '#FF0000' ? 'Brand red' : undefined,
      );
      render(
        <ColorPicker
          {...props}
          format="hex"
          formats={['hex']}
          defaultValue="#ff0000"
          colorName={colorName}
        />,
      );

      const trigger = screen.getByRole('button', {
        name: 'Select color. Current color: Brand red, #FF0000',
      });
      expect(colorName).toHaveBeenCalledWith('#FF0000');
      await openPanel(trigger);

      const sliders = screen.getAllByRole('slider');
      expect(sliders).toHaveLength(3);
      for (const slider of sliders) {
        const text = slider.getAttribute('aria-valuetext') ?? '';
        expect(text).toMatch(/, Brand red$/);
        expect(text).not.toContain(getColorName('#ff0000'));
      }
    },
  );

  it('falls back to the generated name when colorName returns undefined', () => {
    render(<ColorPicker defaultValue="#ff0000" colorName={() => undefined} />);

    expect(
      screen.getByRole('button', {
        name: `Select color. Current color: ${getColorName('#ff0000')}, rgba(255, 0, 0, 1)`,
      }),
    ).toBeInTheDocument();
  });
});

async function openHueSlider(
  initialFormatted: string,
  initialColor = initialFormatted,
) {
  const trigger = screen.getByRole('button', {
    name: `Select color. Current color: ${getColorName(initialColor)}, ${initialFormatted}`,
  });
  await openPanel(trigger);
  return screen.getByRole('slider', { name: 'hue' });
}

describe('ColorPicker hue slider keyboard stepping', () => {
  it.each([
    {
      label: 'default rgba',
      format: undefined,
      initial: 'rgba(124, 58, 237, 1)',
      plus1: 'rgba(127, 58, 237, 1)',
      plus10: 'rgba(153, 58, 237, 1)',
      plus15: 'rgba(168, 58, 237, 1)',
      home: 'rgba(237, 58, 58, 1)',
      afterHomePageUp: 'rgba(237, 103, 58, 1)',
    },
    {
      label: 'hex',
      format: 'hex' as const,
      initial: '#7C3AED',
      plus1: '#7F3AED',
      plus10: '#993AED',
      plus15: '#A83AED',
      home: '#ED3A3A',
      afterHomePageUp: '#ED673A',
    },
  ])(
    'steps hue via keyboard without throwing in $label format',
    async ({
      format,
      initial,
      plus1,
      plus10,
      plus15,
      home,
      afterHomePageUp,
    }) => {
      const onValueChange = vi.fn();
      const { container } = render(
        <ColorPicker
          format={format}
          defaultValue="#7c3aed"
          name="accent"
          onValueChange={onValueChange}
        />,
      );

      const hueThumb = await openHueSlider(initial);
      const hiddenInput = container.querySelector<HTMLInputElement>(
        'input[name="accent"]',
      );
      expect(hiddenInput).not.toBeNull();

      const assertHueInBounds = (expectedColor: string) => {
        const current = Number(hueThumb.getAttribute('aria-valuenow'));
        expect(current).toBeGreaterThanOrEqual(0);
        expect(current).toBeLessThanOrEqual(360);
        expect(hueThumb).toHaveAttribute(
          'aria-valuetext',
          `hue ${current}, ${getColorName(expectedColor)}`,
        );
      };

      fireEvent.keyDown(hueThumb, { key: 'ArrowRight' });
      await waitFor(() =>
        expect(onValueChange).toHaveBeenLastCalledWith(plus1),
      );
      expect(screen.getByText(plus1)).toBeInTheDocument();
      expect(hiddenInput).toHaveValue('rgba(127, 58, 237, 1)');
      assertHueInBounds(plus1);

      fireEvent.keyDown(hueThumb, { key: 'ArrowLeft' });
      await waitFor(() =>
        expect(onValueChange).toHaveBeenLastCalledWith(initial),
      );
      assertHueInBounds(initial);

      fireEvent.keyDown(hueThumb, { key: 'ArrowUp' });
      await waitFor(() =>
        expect(onValueChange).toHaveBeenLastCalledWith(plus1),
      );
      assertHueInBounds(plus1);

      fireEvent.keyDown(hueThumb, { key: 'ArrowDown' });
      await waitFor(() =>
        expect(onValueChange).toHaveBeenLastCalledWith(initial),
      );
      assertHueInBounds(initial);

      fireEvent.keyDown(hueThumb, { key: 'ArrowRight', shiftKey: true });
      await waitFor(() =>
        expect(onValueChange).toHaveBeenLastCalledWith(plus10),
      );
      assertHueInBounds(plus10);

      fireEvent.keyDown(hueThumb, { key: 'ArrowLeft', shiftKey: true });
      await waitFor(() =>
        expect(onValueChange).toHaveBeenLastCalledWith(initial),
      );
      assertHueInBounds(initial);

      fireEvent.keyDown(hueThumb, { key: 'PageUp' });
      await waitFor(() =>
        expect(onValueChange).toHaveBeenLastCalledWith(plus15),
      );
      assertHueInBounds(plus15);

      fireEvent.keyDown(hueThumb, { key: 'PageDown' });
      await waitFor(() =>
        expect(onValueChange).toHaveBeenLastCalledWith(initial),
      );
      assertHueInBounds(initial);

      fireEvent.keyDown(hueThumb, { key: 'Home' });
      await waitFor(() => expect(onValueChange).toHaveBeenLastCalledWith(home));
      expect(hueThumb).toHaveAttribute('aria-valuenow', '0');
      expect(hueThumb).toHaveAttribute(
        'aria-valuetext',
        `hue 0, ${getColorName(home)}`,
      );

      const callsAtMin = onValueChange.mock.calls.length;
      fireEvent.keyDown(hueThumb, { key: 'ArrowLeft' });
      await waitFor(() =>
        expect(hueThumb).toHaveAttribute('aria-valuenow', '0'),
      );
      expect(onValueChange).toHaveBeenCalledTimes(callsAtMin);

      fireEvent.keyDown(hueThumb, { key: 'PageUp' });
      await waitFor(() =>
        expect(onValueChange).toHaveBeenLastCalledWith(afterHomePageUp),
      );
      assertHueInBounds(afterHomePageUp);

      fireEvent.keyDown(hueThumb, { key: 'End' });
      await waitFor(() => expect(onValueChange).toHaveBeenLastCalledWith(home));
      assertHueInBounds(home);
    },
  );

  it.each([
    {
      format: 'hsla' as const,
      initial: 'hsla(120, 100%, 50%, 1)',
      plus1: 'hsla(121, 100%, 50%, 1)',
      plus10: 'hsla(130, 100%, 50%, 1)',
      plus15: 'hsla(135, 100%, 50%, 1)',
      min: 'hsla(0, 100%, 50%, 1)',
      max: 'hsla(360, 100%, 50%, 1)',
    },
    {
      format: 'hsba' as const,
      initial: 'hsba(120, 100%, 100%, 1)',
      plus1: 'hsba(121, 100%, 100%, 1)',
      plus10: 'hsba(130, 100%, 100%, 1)',
      plus15: 'hsba(135, 100%, 100%, 1)',
      min: 'hsba(0, 100%, 100%, 1)',
      max: 'hsba(360, 100%, 100%, 1)',
    },
  ])(
    'continues stepping hue via keyboard in $format format',
    async ({ format, initial, plus1, plus10, plus15, min, max }) => {
      const onValueChange = vi.fn();
      render(
        <ColorPicker
          format={format}
          defaultValue="#00ff00"
          onValueChange={onValueChange}
        />,
      );

      const hueThumb = await openHueSlider(initial, '#00ff00');

      fireEvent.keyDown(hueThumb, { key: 'ArrowRight' });
      await waitFor(() =>
        expect(onValueChange).toHaveBeenLastCalledWith(plus1),
      );
      expect(hueThumb).toHaveAttribute('aria-valuenow', '121');

      fireEvent.keyDown(hueThumb, { key: 'ArrowLeft' });
      await waitFor(() =>
        expect(onValueChange).toHaveBeenLastCalledWith(initial),
      );

      fireEvent.keyDown(hueThumb, { key: 'ArrowRight', shiftKey: true });
      await waitFor(() =>
        expect(onValueChange).toHaveBeenLastCalledWith(plus10),
      );
      expect(hueThumb).toHaveAttribute('aria-valuenow', '130');

      fireEvent.keyDown(hueThumb, { key: 'ArrowLeft', shiftKey: true });
      await waitFor(() =>
        expect(onValueChange).toHaveBeenLastCalledWith(initial),
      );

      fireEvent.keyDown(hueThumb, { key: 'PageUp' });
      await waitFor(() =>
        expect(onValueChange).toHaveBeenLastCalledWith(plus15),
      );
      expect(hueThumb).toHaveAttribute('aria-valuenow', '135');

      fireEvent.keyDown(hueThumb, { key: 'PageDown' });
      await waitFor(() =>
        expect(onValueChange).toHaveBeenLastCalledWith(initial),
      );

      fireEvent.keyDown(hueThumb, { key: 'Home' });
      await waitFor(() => expect(onValueChange).toHaveBeenLastCalledWith(min));
      expect(hueThumb).toHaveAttribute('aria-valuenow', '0');

      fireEvent.keyDown(hueThumb, { key: 'End' });
      await waitFor(() => expect(onValueChange).toHaveBeenLastCalledWith(max));
      expect(hueThumb).toHaveAttribute('aria-valuenow', '360');
    },
  );

  it('continues stepping hue after switching format tabs back to rgba and hex', async () => {
    const onValueChange = vi.fn();
    render(
      <ColorPicker
        defaultValue="#7c3aed"
        formats={['rgba', 'hex', 'hsla']}
        onValueChange={onValueChange}
      />,
    );

    const hueThumb = await openHueSlider('rgba(124, 58, 237, 1)');

    fireEvent.click(screen.getByRole('tab', { name: 'HSLA' }));
    await waitFor(() =>
      expect(screen.getByRole('tab', { name: 'HSLA' })).toHaveAttribute(
        'aria-selected',
        'true',
      ),
    );

    fireEvent.click(screen.getByRole('tab', { name: 'RGBA' }));
    await waitFor(() =>
      expect(screen.getByRole('tab', { name: 'RGBA' })).toHaveAttribute(
        'aria-selected',
        'true',
      ),
    );
    fireEvent.keyDown(hueThumb, { key: 'ArrowRight' });
    await waitFor(() =>
      expect(onValueChange).toHaveBeenLastCalledWith('rgba(127, 58, 237, 1)'),
    );

    fireEvent.click(screen.getByRole('tab', { name: 'HSLA' }));
    await waitFor(() =>
      expect(screen.getByRole('tab', { name: 'HSLA' })).toHaveAttribute(
        'aria-selected',
        'true',
      ),
    );
    fireEvent.click(screen.getByRole('tab', { name: 'HEX' }));
    await waitFor(() =>
      expect(screen.getByRole('tab', { name: 'HEX' })).toHaveAttribute(
        'aria-selected',
        'true',
      ),
    );
    fireEvent.keyDown(hueThumb, { key: 'ArrowLeft' });
    await waitFor(() =>
      expect(onValueChange).toHaveBeenLastCalledWith('#7C3AED'),
    );
  });

  it('supports controlled rgba values when stepping hue with the keyboard', async () => {
    const onValueChange = vi.fn();
    function ControlledColorPicker() {
      const [color, setColor] = useState('rgba(124, 58, 237, 1)');
      return (
        <ColorPicker
          value={color}
          onValueChange={(next) => {
            onValueChange(next);
            setColor(next);
          }}
        />
      );
    }

    render(<ControlledColorPicker />);
    const hueThumb = await openHueSlider('rgba(124, 58, 237, 1)');

    fireEvent.keyDown(hueThumb, { key: 'ArrowRight' });
    await waitFor(() =>
      expect(onValueChange).toHaveBeenLastCalledWith('rgba(127, 58, 237, 1)'),
    );
    expect(screen.getByText('rgba(127, 58, 237, 1)')).toBeInTheDocument();
  });

  it('ignores hue keyboard input when disabled', () => {
    const onValueChange = vi.fn();
    render(
      <ColorPicker
        disabled
        defaultValue="#7c3aed"
        onValueChange={onValueChange}
      />,
    );

    const trigger = screen.getByRole('button', {
      name: `Select color. Current color: ${getColorName('#7c3aed')}, rgba(124, 58, 237, 1)`,
    });
    expect(trigger).toBeDisabled();

    const hueThumb = screen.getByRole('slider', { name: 'hue', hidden: true });
    for (const key of ['ArrowRight', 'PageUp', 'Home', 'End']) {
      fireEvent.keyDown(hueThumb, { key });
    }

    expect(onValueChange).not.toHaveBeenCalled();
    expect(screen.getByText('rgba(124, 58, 237, 1)')).toBeInTheDocument();
  });

  it('leaves Escape, unrelated keys, and already-prevented events untouched', async () => {
    const onValueChange = vi.fn();
    render(
      <ColorPicker defaultValue="#7c3aed" onValueChange={onValueChange} />,
    );

    const trigger = screen.getByRole('button', {
      name: `Select color. Current color: ${getColorName('#7c3aed')}, rgba(124, 58, 237, 1)`,
    });
    const hueThumb = await openHueSlider('rgba(124, 58, 237, 1)');

    const unrelated = new KeyboardEvent('keydown', {
      key: 'a',
      bubbles: true,
      cancelable: true,
    });
    fireEvent(hueThumb, unrelated);
    expect(unrelated.defaultPrevented).toBe(false);
    expect(onValueChange).not.toHaveBeenCalled();

    const preventedEvent = new KeyboardEvent('keydown', {
      key: 'ArrowRight',
      bubbles: true,
      cancelable: true,
    });
    preventedEvent.preventDefault();
    fireEvent(hueThumb, preventedEvent);
    expect(onValueChange).not.toHaveBeenCalled();

    fireEvent.keyDown(hueThumb, { key: 'Escape' });
    await waitFor(() =>
      expect(trigger).toHaveAttribute('aria-expanded', 'false'),
    );
    expect(onValueChange).not.toHaveBeenCalled();
    expect(screen.getByText('rgba(124, 58, 237, 1)')).toBeInTheDocument();
  });
});
