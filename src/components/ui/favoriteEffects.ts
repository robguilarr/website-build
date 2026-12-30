import artwork from './favoriteEffects.svg?raw';

// Parse the local sheet once. Only the active sprite enters the page.
const sheet = document.createElement('template');
sheet.innerHTML = artwork;
const sprites = new Map(
  Array.from(sheet.content.querySelectorAll<SVGSVGElement>('svg[data-name]'), (sprite) =>
    [sprite.dataset.name, sprite] as const
  ),
);

export async function getSprite(name: string | undefined) {
  const sprite = sprites.get(name);
  if (!sprite) return;

  // Decode only the selected sprite before starting its short playback timer.
  const image = sprite.querySelector('image');
  if (image) {
    const preload = new Image();
    preload.src = image.getAttribute('href')!;
    try {
      await preload.decode();
    } catch {
      return;
    }
  }
  return sprite.cloneNode(true) as SVGSVGElement;
}

export function play(art: SVGSVGElement, button: HTMLButtonElement, stage: HTMLElement) {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const chain = art.id === 'chain';
  const corner = art.id === 'rayquaza';
  const duration = reduced ? 850 : chain ? 620 : 760;
  const rect = button.getBoundingClientRect();
  const center = rect.left + rect.width / 2;
  const width = chain && !reduced ? stage.clientWidth - 12 : Number(art.getAttribute('width'));
  const height = Number(art.getAttribute('height'));
  const above = rect.top - height - 4;
  const top = above >= 0 ? above : rect.bottom + 4;
  const left = Math.max(6, Math.min(center - width / 2, stage.clientWidth - width - 6));

  art.setAttribute('width', String(width));
  Object.assign(art.style, {
    position: 'absolute',
    ...(corner
      ? { bottom: '0px', left: '0px' }
      : { top: `${Math.min(top, stage.clientHeight - height)}px`, left: `${chain && !reduced ? 0 : left}px` }),
    filter: 'drop-shadow(0 2px 2px #06101e66)',
  });
  stage.replaceChildren(art);
  const effect = { description: art.querySelector('title')!.textContent, duration };
  if (reduced) return effect;

  const animate = (part: string, frames: Keyframe[], easing = 'linear') => {
    const target = part ? art.querySelector(part)! : art;
    target.animate(frames, { duration, easing, fill: 'both' });
  };

  if (chain) {
    // A fast cast, short pause at full extension, then a sharp recoil.
    const withdrawn = `translateX(-${width}px)`;
    animate('.links', [
      { transform: withdrawn, easing: 'cubic-bezier(.12,.6,.45,1)' },
      { transform: 'translateX(0)', offset: 0.31 },
      { transform: 'translateX(-8px)', offset: 0.63, easing: 'ease-in' },
      { transform: withdrawn },
    ]);
    // Keep the callout over the name, independent of the moving chain.
    const quote = art.querySelector('text')!;
    quote.setAttribute('x', String(Math.max(80, Math.min(center, width - 80))));
    animate('text', [
      { opacity: 0, transform: 'translateX(-12px)' },
      { opacity: 1, transform: 'translateX(0)', offset: 0.2 },
      { opacity: 1, offset: 0.76 },
      { opacity: 0, transform: 'translateX(6px)' },
    ]);
    animate('.sparks', [
      { opacity: 0 },
      { opacity: 0, transform: 'translateX(0)', offset: 0.27 },
      { opacity: 1, offset: 0.33 },
      { opacity: 0, transform: 'translateX(-18px)', offset: 0.62 },
      { opacity: 0 },
    ]);
  } else if (corner) {
    animate('', [
      { transform: 'translateY(100%)', easing: 'ease-out' },
      { transform: 'translateY(0)', offset: 0.22 },
      { transform: 'translateY(0)', offset: 0.78, easing: 'ease-in' },
      { transform: 'translateY(100%)' },
    ]);
  } else if (art.id === 'victory') {
    // Preserve the GIF's 100 ms frame intervals, then hold the fourth pose until fade-out.
    art.querySelector('image')!.animate(
      [{ transform: 'translateX(0)' }, { transform: `translateX(-${3 * width}px)` }],
      { duration: 300, easing: 'steps(3, end)', fill: 'forwards' },
    );
    animate('', [
      { opacity: 0 },
      { opacity: 1, offset: 0.1 },
      { opacity: 1, offset: 0.8 },
      { opacity: 0 },
    ]);
  } else if (art.id === 'runner') {
    // Two strides, each made of ten square frames. Reduced motion shows frame one.
    art.querySelector('image')!.animate(
      [{ transform: 'translateX(0)' }, { transform: `translateX(-${10 * width}px)` }],
      { duration: duration / 2, iterations: 2, easing: 'steps(10, end)' },
    );
    const start = Math.min(72, left);
    const end = Math.min(72, stage.clientWidth - left - width);
    animate('', [
      { opacity: 0, transform: `translateX(-${start}px)` },
      { opacity: 1, offset: 0.1 },
      { opacity: 1, offset: 0.85 },
      { opacity: 0, transform: `translateX(${end}px)` },
    ]);
  } else {
    animate('', [
      { opacity: 0, transform: 'translateY(7px) scale(.72)' },
      { opacity: 1, transform: 'translateY(0) scale(1.04)', offset: 0.2 },
      { opacity: 1, transform: 'scale(1)', offset: 0.72 },
      { opacity: 0, transform: 'translateY(-6px) scale(.92)' },
    ], 'ease-out');

    if (art.id === 'sleep') {
      animate('.snooze', [
        { opacity: 0, transform: 'translate(-4px, 8px)' },
        { opacity: 1, transform: 'translate(2px, -2px)' },
      ], 'ease-out');
    } else {
      animate('.glint', [{ opacity: 0 }, { opacity: 1 }, { opacity: 0.4 }], 'ease-out');
    }
  }
  return effect;
}
