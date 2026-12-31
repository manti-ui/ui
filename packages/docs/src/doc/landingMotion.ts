import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { CustomEase } from 'gsap/CustomEase';

gsap.registerPlugin(ScrollTrigger, CustomEase);

function motionTokens(root: HTMLElement) {
  const style = getComputedStyle(root);
  const token = (name: string) =>
    style.getPropertyValue('--manti-' + name).trim();
  // GSAP expects unwrapped degrees and percentages. Read once at mount.
  const scene = (name: string) => {
    const value = parseFloat(style.getPropertyValue('--docs-' + name));
    if (!Number.isFinite(value))
      throw new Error('Missing landing token: ' + name);
    return value;
  };
  const curve = (name: string) => {
    const points = token('ease-' + name).match(/^cubic-bezier\((.+)\)$/)?.[1];
    return points
      ? CustomEase.create('', points)
      : (progress: number) => progress;
  };
  const seconds = (name: string) => {
    const value = token('duration-' + name);
    return parseFloat(value) / (value.endsWith('ms') ? 1000 : 1);
  };
  return {
    fast: seconds('fast'),
    base: seconds('base'),
    slow: seconds('slow'),
    slower: seconds('slower'),
    ease: curve('smooth'),
    soft: curve('soft'),
    separation: scene('switch-separation') / 100,
    captionOffset: scene('switch-caption-offset'),
    plateAngle: scene('switch-entry-angle'),
    plateScale: scene('switch-entry-scale'),
    plateOffset: scene('switch-entry-offset'),
    titleAngle: scene('title-entry-angle'),
    titleOffset: scene('title-entry-offset'),
    contentOffset: scene('content-entry-offset'),
    pitch: scene('switch-pitch'),
    yaw: scene('switch-yaw'),
    reflectionRange: scene('switch-reflection-range') / 100,
    playbackRate: scene('switch-playback-rate'),
    restAngle: scene('switch-rest-angle'),
    compactAngle: scene('switch-compact-angle'),
    compactScale: scene('switch-compact-scale'),
    compactTravel: scene('switch-compact-travel') / 100,
    previewOffset: scene('preview-entry-offset'),
    previewAngle: scene('preview-entry-angle'),
    cardSpread: scene('preview-card-spread'),
    dialTurn: scene('preview-dial-turn'),
    ribbonTravel: scene('preview-ribbon-travel'),
    statSpread: scene('stat-spread') / 100,
    statTurn: scene('stat-turn'),
    tokenPitch: scene('token-pitch'),
    tokenYaw: scene('token-yaw'),
    tokenLift: scene('token-lift'),
    tokenScale: scene('token-scale'),
    ctaRise: scene('cta-rise'),
    ctaSwell: scene('cta-swell'),
    ctaTurn: scene('cta-turn'),
    footerTurn: scene('footer-turn'),
    footerLift: scene('footer-lift'),
    navBadgeScale: scene('nav-badge-scale'),
    navMarkTurn: scene('nav-mark-turn'),
  };
}

type Timing = ReturnType<typeof motionTokens>;

function choreographSwitch(stage: HTMLElement, timing: Timing) {
  const { fast, base, slow, slower, ease, soft } = timing;
  const expanded = () => stage.dataset.expanded === 'true';
  const layers = stage.querySelectorAll('.docs-switch-layer');

  const image = stage.querySelector('image')!;
  const separation = Number(image.getAttribute('height')) * timing.separation;
  const glint = stage.querySelector('.docs-switch-glint')!;

  // Keep the fold aligned with the fallback in the SVG's coordinate system.
  // Keep a single reversible playhead for entry, manual toggles and scrolling.
  const unfold = gsap
    .timeline({ paused: true })
    .fromTo(
      layers[0],
      { y: -separation },
      { y: 0, duration: slower + slow, ease: soft },
      0,
    )
    .fromTo(
      layers[2],
      { y: separation },
      { y: 0, duration: slower + slow, ease: soft },
      fast,
    )
    .fromTo(
      '.docs-switch-caption',
      { opacity: 0 },
      { opacity: 1, duration: base, stagger: fast / 2 },
      slower,
    )
    .fromTo(
      '.docs-switch-caption path',
      { strokeDasharray: 1, strokeDashoffset: 1 },
      { strokeDashoffset: 0, duration: slower, stagger: fast / 2, ease: soft },
      slower,
    )
    .fromTo(
      '.docs-switch-caption text',
      { opacity: 0, y: timing.captionOffset },
      { opacity: 1, y: 0, duration: slow, stagger: fast / 2, ease },
      slower + base,
    );

  const shine = gsap.fromTo(
    '.docs-switch-glint',
    { attr: { x: Number(glint.getAttribute('x')) } },
    {
      attr: { x: Number(image.getAttribute('width')) },
      stagger: -fast,
      duration: slower * 2,
      ease: soft,
      paused: true,
    },
  );

  const intro = gsap
    .timeline({ paused: true, defaults: { ease } })
    .from(
      '.docs-hero-line > span',
      {
        yPercent: timing.titleOffset,
        rotation: timing.titleAngle,
        transformOrigin: 'left bottom',
        duration: slower * 2,
        stagger: fast,
      },
      0,
    )
    .from(
      '.docs-switch-tilt > svg',
      {
        rotation: timing.plateAngle,
        scale: timing.plateScale,
        yPercent: timing.plateOffset,
        opacity: 0,
        transformOrigin: 'center',
        duration: slower * 2 + base,
      },
      0,
    )
    .from(
      '.docs-landing-hero-copy > p, .docs-landing-hero-copy .docs-landing-actions',
      {
        yPercent: timing.contentOffset,
        opacity: 0,
        duration: slower + base,
        stagger: fast,
      },
      slow,
    )
    .from(
      '.docs-hero-tools > *',
      {
        yPercent: timing.contentOffset,
        opacity: 0,
        duration: slower + base,
        stagger: fast,
      },
      slower,
    );

  // The same light pass responds to pointer position after the opening.
  const reflect = gsap.quickTo(shine, 'progress', {
    duration: slower + base,
    ease,
  });
  function sweep(delay = 0) {
    reflect.tween.pause();
    shine.delay(delay).restart(true);
  }

  function playIntro() {
    intro.restart();
    sweep(slow);
    if (expanded()) unfold.timeScale(1).delay(base).restart(true);
    else unfold.pause(0);
  }

  function finishIntro() {
    intro.progress(1).pause();
    unfold.progress(expanded() ? 1 : 0).pause();
  }

  function followLight(position: number) {
    if (shine.isActive() || intro.isActive()) return;
    reflect(position);
  }

  return { unfold, sweep, followLight, playIntro, finishIntro, expanded };
}

// Keep travel, pointer tilt and plate separation on different wrappers.
function pointerMotion(
  stage: HTMLElement,
  timing: Timing,
  followLight: (position: number) => void,
  signal: AbortSignal,
) {
  const tilt = stage.querySelector('.docs-switch-tilt')!;
  const options = { duration: timing.slower + timing.base, ease: timing.ease };
  gsap.set(tilt, { transformPerspective: () => stage.clientWidth * 2 });
  const x = gsap.quickTo(tilt, 'rotationX', options);
  const y = gsap.quickTo(tilt, 'rotationY', options);
  const reset = () => {
    x(0);
    y(0);
    followLight(1);
  };
  stage.addEventListener(
    'pointermove',
    (event) => {
      if (
        event.pointerType !== 'mouse' ||
        stage.hasAttribute('data-travelling')
      )
        return;
      const bounds = stage.getBoundingClientRect();
      const horizontal = (event.clientX - bounds.left) / bounds.width;
      x((0.5 - (event.clientY - bounds.top) / bounds.height) * timing.pitch);
      y((horizontal - 0.5) * timing.yaw);
      followLight(0.5 + (horizontal - 0.5) * timing.reflectionRange);
    },
    { signal },
  );
  stage.addEventListener('pointerleave', reset, { signal });
  return reset;
}

// On wide screens the illustration lands on the actual Show layers control.
// On phones the controls wrap below it, so the plates close in place.
function scrollMotion(
  root: HTMLElement,
  stage: HTMLElement,
  timing: Timing,
  animation: ReturnType<typeof choreographSwitch>,
  resetTilt: () => void,
) {
  const target = root.querySelector<HTMLElement>(
    '.docs-hero-layers [data-part="control"]',
  )!;
  const travel = stage.querySelector('.docs-switch-travel')!;
  const desktop = window.matchMedia('(width > 62rem)');
  function distance(axis: 'x' | 'y') {
    const from = stage.getBoundingClientRect();
    const to = target.getBoundingClientRect();
    const size = axis === 'x' ? 'width' : 'height';
    return to[axis] - from[axis] + (to[size] - from[size]) / 2;
  }

  // This timeline is scrubbed by progress. All offsets below are fractions
  // of the travel distance, scaled to the same token-based time span.
  const span = timing.slower + timing.slow + timing.fast * 2;
  const journey = gsap
    .timeline({ paused: true, defaults: { ease: 'none' } })
    .to('.docs-switch-registration', { opacity: 0, duration: span / 5 }, 0)
    .to(
      travel,
      {
        y: () =>
          desktop.matches
            ? distance('y')
            : stage.offsetHeight * timing.compactTravel,
        duration: span,
      },
      0,
    )
    .to(
      travel,
      {
        x: () => (desktop.matches ? distance('x') : 0),
        rotation: () =>
          desktop.matches ? timing.restAngle : timing.compactAngle,
        scale: () =>
          desktop.matches
            ? target.offsetWidth / (stage.offsetWidth * 0.76)
            : timing.compactScale,
        duration: span * 0.85,
        ease: timing.soft,
      },
      span * 0.15,
    )
    .to(
      travel,
      { opacity: () => (desktop.matches ? 0 : 1), duration: span / 10 },
      span * 0.9,
    );

  const { unfold, expanded } = animation;
  let manual = false;
  const seek = gsap.quickTo(journey, 'progress', {
    duration: timing.slow,
    ease: timing.ease,
  });
  journey.eventCallback('onUpdate', () => {
    const progress = journey.progress();
    stage.toggleAttribute('data-travelling', progress > 0);
    // The compact illustration stays visible. Only the user folds its layers.
    if (desktop.matches && !manual && expanded())
      unfold.pause().progress(Math.max(0, 1 - progress * 2.2));
  });

  const trigger = ScrollTrigger.create({
    trigger: stage,
    start: () => (desktop.matches ? 'clamp(top 16%)' : 'clamp(top 20%)'),
    end: () => '+=' + stage.offsetHeight * (desktop.matches ? 0.95 : 0.62),
    onRefresh: (self) => {
      // Reset the measured frame before GSAP samples new starting transforms.
      const wasMoving = journey.progress() > 0;
      journey.progress(0, true).invalidate();
      if (!manual && wasMoving && expanded()) unfold.pause().progress(1);
      if (!manual && self.progress > 0) journey.progress(self.progress);
      else stage.removeAttribute('data-travelling');
    },
    onUpdate: (self) => {
      if (self.progress === 0) manual = false;
      if (manual) return;
      if (self.progress > 0 && !stage.hasAttribute('data-travelling'))
        resetTilt();
      seek(self.progress);
    },
  });

  // Manual interaction always takes priority until the user returns to the top.
  return () => {
    manual = trigger.progress > 0;
    if (manual) seek(0);
  };
}

function previewMotion(
  preview: HTMLElement,
  timing: Timing,
  signal: AbortSignal,
) {
  const {
    fast,
    slow,
    slower,
    ease,
    soft,
    previewOffset,
    previewAngle,
    cardSpread,
    ribbonTravel,
  } = timing;
  const stage = preview.querySelector<HTMLElement>('.docs-preview-stage')!;
  const ribbon = stage.querySelector('.docs-preview-ribbon')!;
  const dial = stage.querySelector('.docs-focus-dial')!;
  const traces = ribbon.querySelectorAll('.docs-ribbon-trace');
  const threads = ribbon.querySelectorAll('.docs-ribbon-threads path');
  const sides = stage.querySelectorAll(
    '.docs-focus-calendar, .docs-focus-summary',
  );
  // On touch screens only the dial, graph and strands animate under the controls.
  const widePointer = window.matchMedia(
    '(hover: hover) and (pointer: fine) and (width > 62rem)',
  );
  const moveCards = widePointer.matches;
  const offset = (i: number) => (moveCards ? (i === 0 ? 1 : -1) : 0);
  gsap.from('.docs-preview-header h2', {
    yPercent: previewOffset,
    opacity: 0,
    ease,
    duration: slower + slow,
    scrollTrigger: { trigger: preview, start: 'top 94%', once: true },
  });
  const assembly = gsap
    .timeline({ paused: true, defaults: { ease } })
    .fromTo(
      threads,
      { strokeDasharray: 1, strokeDashoffset: 1 },
      {
        strokeDashoffset: 0,
        duration: slower * 2,
        stagger: { amount: slow, from: 'center' },
        ease: soft,
      },
      0,
    )
    .from(
      dial,
      {
        yPercent: moveCards ? previewOffset : 0,
        rotationX: moveCards ? previewAngle : 0,
        transformPerspective: stage.clientWidth,
        duration: slower * 2,
        clearProps: 'transform',
      },
      fast,
    )
    .from(
      '.docs-focus-ticks',
      {
        rotation: -timing.dialTurn,
        transformOrigin: 'center',
        duration: slower * 2,
        ease: soft,
      },
      fast,
    )
    .from(
      sides,
      {
        xPercent: (i) => offset(i) * cardSpread,
        yPercent: moveCards ? previewOffset : 0,
        rotation: (i) => (offset(i) * previewAngle) / 2,
        duration: slower * 2,
        stagger: fast,
        clearProps: 'transform',
      },
      fast,
    )
    .from(
      '.docs-week-bar',
      { scaleY: 0, duration: slower, stagger: fast / 2 },
      slow,
    );
  ScrollTrigger.create({
    trigger: stage,
    start: 'top 96%',
    once: true,
    animation: assembly,
  });

  // Freeze the target between press and release, even on the first frame.
  function settle() {
    if (assembly.progress() < 1) assembly.progress(1).pause();
  }
  // End the entrance before the side cards reflow into a second row.
  widePointer.addEventListener('change', settle, { signal });
  stage.addEventListener(
    'pointerdown',
    () => {
      if (!assembly.isActive()) return;
      assembly.pause();
      const resume = () => {
        window.removeEventListener('pointerup', resume);
        window.removeEventListener('pointercancel', resume);
        assembly.play();
      };
      window.addEventListener('pointerup', resume, { signal });
      window.addEventListener('pointercancel', resume, { signal });
    },
    { signal },
  );
  preview.addEventListener(
    'focusin',
    () => {
      if (preview.querySelector(':focus-visible')) settle();
    },
    { signal },
  );
  if (preview.matches(':focus-within')) settle();

  gsap.fromTo(
    ribbon,
    {
      yPercent: ribbonTravel,
      rotation: -previewAngle / 2,
    },
    {
      yPercent: -ribbonTravel,
      rotation: previewAngle / 2,
      ease: 'none',
      scrollTrigger: {
        trigger: preview,
        start: 'top bottom',
        end: 'bottom top',
        scrub: slow,
      },
    },
  );

  // Pointer movement only bends the artwork. Card hit areas stay put.
  const drift = gsap.quickTo(ribbon, 'skewY', {
    duration: slower + slow,
    ease,
  });
  stage.addEventListener(
    'pointermove',
    (event) => {
      if (event.pointerType !== 'mouse' || preview.hasAttribute('data-quiet'))
        return;
      const bounds = stage.getBoundingClientRect();
      drift(
        ((event.clientY - bounds.top) / bounds.height - 0.5) * previewAngle,
      );
    },
    { signal },
  );
  stage.addEventListener('pointerleave', () => drift(0), { signal });

  const pulse = gsap.fromTo(
    traces,
    { strokeDashoffset: 1 },
    {
      strokeDashoffset: -1,
      duration: slower * 2 + slow,
      stagger: fast,
      ease: soft,
      paused: true,
    },
  );
  const wind = gsap.fromTo(
    '.docs-focus-ticks',
    { rotation: -timing.dialTurn, transformOrigin: 'center' },
    {
      rotation: 0,
      duration: slower + slow,
      ease: soft,
      paused: true,
      immediateRender: false,
    },
  );
  const scenes = [
    ...stage.querySelectorAll<HTMLElement>('.docs-preview-scene'),
  ];
  const entrances = scenes.map((scene) =>
    gsap.from(scene, {
      paused: true,
      immediateRender: false,
      opacity: 0,
      duration: slower,
      ease,
    }),
  );
  const changes = new MutationObserver((records) => {
    if (records.some((change) => change.attributeName === 'data-view')) {
      entrances.forEach((tween, i) => {
        if (scenes[i].hidden) tween.progress(1).pause();
        else tween.restart();
      });
      settle();
    }
    if (records.some((change) => change.attributeName === 'data-mode')) {
      settle();
      wind.restart();
    }
    if (preview.hasAttribute('data-quiet')) drift(0);
    else if (ScrollTrigger.isInViewport(stage)) pulse.restart();
  });
  changes.observe(preview, {
    attributes: true,
    attributeFilter: ['data-view', 'data-quiet'],
  });
  changes.observe(ribbon, {
    attributes: true,
    attributeFilter: ['data-variant'],
  });
  changes.observe(dial, {
    attributes: true,
    attributeFilter: ['data-running', 'data-mode'],
  });
  // Month lengths and workspace tabs can change the start of later sections.
  const sizes = new ResizeObserver(() => ScrollTrigger.refresh());
  sizes.observe(stage);
  signal.addEventListener(
    'abort',
    () => {
      sizes.disconnect();
      changes.disconnect();
    },
    { once: true },
  );
}

function statsMotion(root: HTMLElement, timing: Timing, signal: AbortSignal) {
  const { fast, slow, slower, ease, soft, statSpread, statTurn } = timing;
  const stats = root.querySelectorAll<HTMLAnchorElement>('.docs-stat');
  stats.forEach((link, index) => {
    const art = link.querySelector<SVGSVGElement>('.docs-stat-art')!;
    const parts = art.querySelectorAll<SVGGraphicsElement>('.docs-stat-part');
    const value = link.querySelector('.docs-stat-value')!;
    const caption = link.querySelector('.docs-stat-caption')!;
    const arrow = link.querySelector('.docs-stat-arrow')!;
    const effect = art.dataset.effect;

    // Cubes and sheets move along the same axes used to project the artwork.
    const shift =
      (axis: 'e' | 'f') => (_: number, part: SVGGraphicsElement) => {
        const group = part.parentNode as SVGGElement;
        return group.transform.baseVal.getItem(0).matrix[axis] * statSpread;
      };
    const pose = gsap.timeline({
      paused: true,
      defaults: { duration: slower, ease: soft },
    });
    if (effect === 'spread') {
      pose.to(parts, { x: shift('e'), y: shift('f') });
    } else {
      pose.to(parts, {
        transformOrigin: '50% 50%',
        rotation: (i) =>
          '+=' +
          (effect === 'focus' ? (statTurn * i) / parts.length : statTurn),
        stagger: { amount: fast },
      });
    }
    pose.to(
      arrow,
      {
        xPercent: timing.contentOffset,
        yPercent: -timing.contentOffset,
        duration: slow,
      },
      0,
    );

    // Assemble from the interactive pose, then let pointer and keyboard
    // users open it again. Only the artwork and type move, never the link.
    const reveal = gsap
      .timeline({
        paused: true,
        delay: index * fast,
        defaults: { ease },
        onStart: () => {
          if (!link.matches(':hover, :focus-visible'))
            pose.progress(1).reverse();
        },
      })
      .from(
        art,
        {
          yPercent: timing.contentOffset,
          opacity: 0,
          duration: slower + slow,
        },
        0,
      )
      .from(
        parts,
        {
          opacity: 0,
          duration: slow,
          stagger: { amount: slower },
        },
        0,
      )
      .from(
        value,
        { yPercent: timing.titleOffset, duration: slower + slow },
        fast,
      )
      .from(
        caption,
        { yPercent: timing.contentOffset, opacity: 0, duration: slower },
        slow,
      );
    ScrollTrigger.create({
      trigger: link,
      start: 'top 92%',
      once: true,
      onEnter: () => {
        if (reveal.progress() < 1) reveal.restart(true);
      },
    });

    const activate = () => {
      if (link.matches(':focus-visible')) reveal.progress(1).pause();
      pose.play();
    };
    const release = () => {
      if (!link.matches(':hover, :focus-visible')) pose.reverse();
    };
    link.addEventListener(
      'pointerenter',
      (event) => {
        if (event.pointerType !== 'touch') activate();
      },
      { signal },
    );
    link.addEventListener('pointerleave', release, { signal });
    link.addEventListener('focus', activate, { signal });
    link.addEventListener('blur', release, { signal });
    if (link.matches(':focus-visible')) activate();
  });
}

function tokenMotion(
  section: HTMLElement,
  timing: Timing,
  signal: AbortSignal,
) {
  const { fast, base, slow, slower, ease, soft } = timing;
  const art = section.querySelector<HTMLElement>('.docs-token-art')!;
  const stack = art.querySelector('.docs-token-stack')!;
  const plates = Array.from(
    art.querySelectorAll<SVGGElement>('.docs-token-plate'),
  );
  const guides = art.querySelector('.docs-token-guides')!;
  const heading = section.querySelector('.docs-token-heading')!;

  // The parent translations set the resting positions in the SVG. Assemble
  // from the centre without baking a second set of coordinates into GSAP.
  const entry = gsap
    .timeline({ paused: true, defaults: { ease } })
    .from(guides, { opacity: 0, duration: slower }, 0)
    .from(
      plates,
      {
        y: (_, plate: SVGGElement) =>
          -(plate.parentNode as SVGGElement).transform.baseVal.getItem(0).matrix
            .f,
        opacity: 0,
        duration: slower * 2,
        stagger: base,
        ease: soft,
      },
      0,
    );

  const pulses = art.querySelectorAll('.docs-token-pulse');
  const pulse = gsap
    .timeline({ paused: true, defaults: { ease: soft } })
    .from(
      art.querySelectorAll('.docs-token-sample'),
      {
        scale: 0,
        transformOrigin: '50% 50%',
        duration: slow,
        stagger: { amount: slower, grid: [7, 7], from: 'center' },
        immediateRender: false,
      },
      0,
    )
    .fromTo(
      pulses,
      { strokeDashoffset: 1, opacity: 1 },
      {
        strokeDashoffset: 0,
        duration: slower + slow,
        immediateRender: false,
      },
      base,
    )
    .to(pulses, { opacity: 0, duration: slow }, base + slower)
    .from(
      art.querySelector('.docs-token-cap')!,
      {
        opacity: 0,
        duration: slower,
        immediateRender: false,
      },
      slower,
    );

  const lifts = plates.map((plate) =>
    gsap.to(plate.querySelector('.docs-token-lift')!, {
      paused: true,
      y: -timing.tokenLift,
      scale: timing.tokenScale,
      svgOrigin: '0 0',
      ease,
      duration: slower,
    }),
  );
  function highlight(initial = false) {
    plates.forEach((plate, i) => {
      const selected = plate.dataset.tier === section.dataset.tier;
      if (initial) lifts[i].progress(selected ? 1 : 0);
      else if (selected) lifts[i].play();
      else lifts[i].reverse();
    });
  }
  highlight(true);
  gsap.from(heading.querySelectorAll('h2 span, p'), {
    opacity: 0,
    yPercent: timing.contentOffset,
    duration: slower + slow,
    stagger: fast,
    ease,
    scrollTrigger: { trigger: heading, start: 'top 92%', once: true },
  });

  ScrollTrigger.create({
    trigger: art,
    start: 'top 83%',
    once: true,
    onEnter: () => {
      if (entry.progress() < 1) {
        entry.play();
        pulse.delay(slow).restart(true);
      }
    },
  });

  // Controls always remain in the document flow and available to the keyboard.
  const settle = () => {
    if (entry.progress() < 1) entry.progress(1).pause();
  };
  section.addEventListener('focusin', settle, { signal });
  if (section.matches(':focus-within')) settle();

  const changes = new MutationObserver((records) => {
    for (const change of records) {
      if (change.attributeName === 'data-tier') highlight();
      if (
        change.attributeName === 'data-variant' &&
        ScrollTrigger.isInViewport(art)
      ) {
        pulse.delay(0).restart();
      }
    }
  });
  changes.observe(section, {
    attributes: true,
    attributeFilter: ['data-tier', 'data-variant'],
  });
  signal.addEventListener('abort', () => changes.disconnect(), { once: true });

  const tilt = { duration: slower + base, ease };
  const pitch = gsap.quickTo(stack, 'rotationX', tilt);
  const yaw = gsap.quickTo(stack, 'rotationY', tilt);
  art.addEventListener(
    'pointermove',
    (event) => {
      if (event.pointerType !== 'mouse') return;
      const bounds = art.getBoundingClientRect();
      pitch(
        (0.5 - (event.clientY - bounds.top) / bounds.height) *
          timing.tokenPitch,
      );
      yaw(
        ((event.clientX - bounds.left) / bounds.width - 0.5) * timing.tokenYaw,
      );
    },
    { signal },
  );
  art.addEventListener(
    'pointerleave',
    () => {
      pitch(0);
      yaw(0);
    },
    { signal },
  );
}

function closingMotion(cta: HTMLElement, timing: Timing, signal: AbortSignal) {
  const { fast, base, slow, slower, soft, ease, ctaRise, ctaSwell, ctaTurn } =
    timing;
  const mark = cta.querySelector('.docs-cta-mark')!;
  const rays = mark.querySelectorAll('path');
  const title = cta.querySelectorAll('.docs-cta-line > span');
  const underline = cta.querySelector('.docs-cta-word path')!;
  const waves = cta.querySelectorAll('.docs-cta-tide');
  const actions = cta.querySelector('.docs-landing-actions')!;

  // Keep the links fixed and clickable while the lettering and ink settle.
  const entry = gsap
    .timeline({ paused: true, defaults: { ease } })
    .from(
      mark,
      {
        yPercent: timing.contentOffset,
        rotation: -ctaTurn,
        opacity: 0,
        duration: slower + slow,
      },
      0,
    )
    .from(
      title,
      { yPercent: timing.titleOffset, duration: slower + slow, stagger: fast },
      fast,
    )
    .fromTo(
      underline,
      { strokeDasharray: 1, strokeDashoffset: 1 },
      { strokeDashoffset: 0, duration: slower + base, ease: soft },
      slower,
    )
    .from(
      cta.querySelector('p')!,
      { opacity: 0, yPercent: ctaRise, duration: slower },
      slow,
    )
    .from(
      waves,
      { opacity: 0, yPercent: ctaRise, duration: slower * 2, ease: soft },
      0,
    );

  const settle = () => entry.progress(1).pause();
  ScrollTrigger.create({
    trigger: cta,
    start: 'top 88%',
    animation: entry,
    once: true,
  });
  cta.addEventListener('focusin', settle, { signal });
  if (cta.matches(':focus-within')) settle();

  // Separate scroll drift from pointer parallax. Each sheet travels on its
  // own wrapper and the dots nearest the viewer move furthest.
  const drift = Array.from(waves, (wave, i) => {
    const direction = i ? -1 : 1;
    const bands = wave.querySelectorAll('path');
    gsap.fromTo(
      wave.parentNode,
      { yPercent: direction * ctaSwell },
      {
        yPercent: (-direction * ctaSwell) / 2,
        ease: 'none',
        scrollTrigger: {
          trigger: cta,
          start: 'top bottom',
          end: 'bottom bottom',
          scrub: slow,
        },
      },
    );
    const bend = gsap.to(bands, {
      paused: true,
      yPercent: (index) => (direction * ctaSwell * (index + 1)) / bands.length,
      duration: slower,
      ease: 'none',
    });
    return gsap.quickTo(bend, 'progress', {
      duration: slower + base,
      ease: soft,
    });
  });
  cta.addEventListener(
    'pointermove',
    (event) => {
      if (event.pointerType !== 'mouse') return;
      const bounds = cta.getBoundingClientRect();
      const t = (event.clientX - bounds.left) / bounds.width;
      drift[0](1 - t);
      drift[1](t);
    },
    { signal },
  );
  cta.addEventListener('pointerleave', () => drift.forEach((move) => move(0)), {
    signal,
  });

  const greet = gsap
    .timeline({ paused: true, defaults: { duration: slow, ease: soft } })
    .to(mark.querySelector('img')!, { rotation: ctaTurn }, 0)
    .to(rays, { scale: 1 + ctaSwell / 100, svgOrigin: '90 60' }, 0);
  const welcome = () => greet.play();
  const reset = () => {
    if (!actions.matches(':hover, :focus-within')) greet.reverse();
  };
  actions.addEventListener('pointerenter', welcome, { signal });
  actions.addEventListener('focusin', welcome, { signal });
  actions.addEventListener('pointerleave', reset, { signal });
  actions.addEventListener('focusout', reset, { signal });
}

function footerMotion(
  footer: HTMLElement,
  timing: Timing,
  signal: AbortSignal,
) {
  const { fast, base, slow, slower, ease, soft, footerTurn, footerLift } =
    timing;
  const signature = footer.querySelector('.docs-footer-signature')!;
  const top = signature.querySelector('.docs-footer-top')!;
  const logo = signature.querySelector('img')!;
  const words = signature.querySelectorAll('.docs-footer-name > span');

  // Wait for the signature itself on short screens. The directory stays still.
  const entry = gsap
    .timeline({ paused: true, defaults: { duration: slower + slow, ease } })
    .from(
      logo,
      { opacity: 0, yPercent: timing.contentOffset, rotation: -footerTurn },
      0,
    )
    .from(words, { yPercent: timing.titleOffset, stagger: fast }, fast);

  ScrollTrigger.create({
    trigger: signature,
    start: 'top bottom',
    animation: entry,
    once: true,
  });
  const settle = () => entry.progress(1).pause();
  footer.addEventListener('focusin', settle, { signal });
  if (footer.matches(':focus-within')) settle();

  gsap
    .timeline({
      defaults: { ease: 'none' },
      scrollTrigger: {
        trigger: signature,
        start: 'top bottom',
        end: 'bottom bottom',
        scrub: slow,
      },
    })
    .fromTo(
      top.querySelector('.docs-footer-progress')!,
      { strokeDasharray: 1, strokeDashoffset: 1 },
      { strokeDashoffset: 0 },
      0,
    )
    .from(
      top.querySelector('.docs-footer-ticks')!,
      { rotation: -footerTurn, svgOrigin: '60 60' },
      0,
    );

  const lift = gsap.to(top.querySelector('.docs-footer-arrow')!, {
    paused: true,
    yPercent: -footerLift,
    duration: base,
    ease: soft,
  });
  const raise = () => lift.play();
  const lower = () => {
    if (!top.matches(':hover, :focus-visible')) lift.reverse();
  };
  top.addEventListener('pointerenter', raise, { signal });
  top.addEventListener('pointerleave', lower, { signal });
  top.addEventListener('focus', raise, { signal });
  top.addEventListener('blur', lower, { signal });
}

function revealSections(
  root: HTMLElement,
  timing: Timing,
  signal: AbortSignal,
) {
  previewMotion(
    root.querySelector<HTMLElement>('.docs-landing-preview')!,
    timing,
    signal,
  );
  statsMotion(root, timing, signal);
  tokenMotion(
    root.querySelector<HTMLElement>('.docs-token-system')!,
    timing,
    signal,
  );
  closingMotion(
    root.querySelector<HTMLElement>('.docs-landing-cta')!,
    timing,
    signal,
  );
  footerMotion(
    root.querySelector<HTMLElement>('.docs-landing-footer')!,
    timing,
    signal,
  );
}

function navigationMotion(
  nav: HTMLElement,
  timing: Timing,
  signal: AbortSignal,
  intro: boolean,
) {
  const { fast, base, slow, slower, soft, ease } = timing;
  const brand = nav.querySelector('.docs-brand')!;
  const primary = nav.querySelector<HTMLElement>('.docs-nav-primary')!;
  const cursor = primary.querySelector('.docs-nav-cursor')!;
  const links = primary.querySelectorAll<HTMLElement>('a');

  if (intro) {
    const arrival = gsap.from(
      [
        brand,
        nav.querySelector('.docs-version')!,
        ...links,
        nav.querySelector('.docs-nav-actions')!,
      ],
      {
        yPercent: -timing.contentOffset,
        duration: slower,
        stagger: fast / 3,
        ease,
        clearProps: 'transform',
      },
    );
    nav.addEventListener('focusin', () => arrival.progress(1), { signal });
  }

  const tip = gsap.to(brand.querySelector('img')!, {
    paused: true,
    duration: slow,
    rotation: -timing.navMarkTurn,
    ease: soft,
  });
  const greet = () => tip.play();
  const reset = () => tip.reverse();
  brand.addEventListener('pointerenter', greet, { signal });
  brand.addEventListener('pointerleave', reset, { signal });
  brand.addEventListener('focus', greet, { signal });
  brand.addEventListener('blur', reset, { signal });

  // Slide one shared surface. Only the ink moves, never the link hit areas.
  const move = gsap.quickTo(cursor, 'x', { duration: slow, ease: soft });
  const resize = gsap.quickTo(cursor, 'width', { duration: slow, ease: soft });
  const show = gsap.to(cursor, {
    paused: true,
    opacity: 1,
    duration: fast,
    ease,
  });
  const track = (link: HTMLElement, immediate = false) => {
    const snap = immediate || !show.progress();
    const x = move(link.offsetLeft);
    const width = resize(link.offsetWidth);
    if (snap) {
      x.progress(1);
      width.progress(1);
    }
    show.play();
  };
  const sync = () => {
    const current = primary.querySelector<HTMLElement>(
      'a:focus-visible, a:hover',
    );
    if (current && current.offsetWidth) track(current, true);
    else show.reverse();
  };
  for (const link of links) {
    link.addEventListener('pointerenter', () => track(link), { signal });
    link.addEventListener('focus', () => track(link), { signal });
  }
  primary.addEventListener('pointerleave', sync, { signal });
  primary.addEventListener(
    'focusout',
    (event) => {
      if (!primary.contains(event.relatedTarget as Node | null)) sync();
    },
    { signal },
  );
  nav.toggleAttribute('data-glide', true);
  sync();

  gsap.to(nav.querySelector('.docs-nav-progress')!, {
    scaleX: 1,
    ease: 'none',
    scrollTrigger: { start: 0, end: 'max', scrub: true, onRefresh: sync },
  });

  const badge = nav.querySelector('.docs-version > span')!;
  const pulse = gsap
    .timeline({ paused: true })
    .to(badge, {
      scale: timing.navBadgeScale,
      duration: fast,
      ease,
    })
    .to(badge, {
      scale: 1,
      duration: base,
      ease: soft,
    });
  return () => pulse.restart();
}

export function animateLanding(
  root: HTMLElement,
  entrance: 'full' | 'light' | 'none',
  nav: HTMLElement,
) {
  const stage = root.querySelector<HTMLElement>('.docs-switch-stage')!;
  const timing = motionTokens(root);
  const events = new AbortController();
  const context = gsap.context(() => {
    stage.toggleAttribute('data-animated', true);
    const confirmTheme = navigationMotion(
      nav,
      timing,
      events.signal,
      entrance === 'full',
    );
    const animation = choreographSwitch(stage, timing);
    if (entrance === 'full') animation.playIntro();
    else {
      animation.finishIntro();
      if (entrance === 'light') animation.sweep();
    }
    const resetTilt = pointerMotion(
      stage,
      timing,
      animation.followLight,
      events.signal,
    );
    const takeControl = scrollMotion(root, stage, timing, animation, resetTilt);
    const replay = stage.querySelector('button')!;
    replay.addEventListener(
      'click',
      () => {
        takeControl();
        animation.playIntro();
      },
      { signal: events.signal },
    );

    const observer = new MutationObserver((records) => {
      for (const record of records) {
        if (record.attributeName === 'data-expanded') {
          takeControl();
          const timeline = animation.unfold.timeScale(timing.playbackRate);
          if (animation.expanded()) timeline.play();
          else timeline.reverse();
        } else {
          confirmTheme();
          animation.sweep();
        }
      }
    });
    observer.observe(stage, {
      attributes: true,
      attributeFilter: ['data-expanded', 'data-variant'],
    });

    root.querySelector('.docs-landing-hero')!.addEventListener(
      'focusin',
      () => {
        if (!stage.hasAttribute('data-travelling')) animation.finishIntro();
      },
      { signal: events.signal },
    );
    revealSections(root, timing, events.signal);
    return () => observer.disconnect();
  }, root);

  return () => {
    events.abort();
    context.revert();
    // Refresh can re-sample inline values after a resize.
    stage
      .querySelector<HTMLElement>('.docs-switch-travel')!
      .style.removeProperty('transform');
    nav.removeAttribute('data-glide');
    stage.removeAttribute('data-animated');
    stage.removeAttribute('data-travelling');
  };
}
