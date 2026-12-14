// Draws a drink, and pours it when asked. Times are in seconds.
const CUPS = {
  mug: { left: 26, right: 94, top: 42, bottom: 108, handle: true },
  small: { left: 36, right: 84, top: 62, bottom: 108, handle: true },
  glass: { left: 36, right: 84, top: 26, bottom: 110, handle: false },
};
const POUR = 2.8;

// When each part of the pour happens. The sounds follow the same clock.
export function timing({ layers, ice, scoop }) {
  const full = layers.reduce((sum, [, share]) => sum + share, 0);
  // A small drink pours for a little less time than a full mug.
  const poured = layers.length ? POUR * (0.6 + 0.4 * full) : 0;
  const total = poured + (ice || scoop ? 0.9 : 0.3);
  return { poured, total, ice: ice ? poured : null, scoop: scoop ? poured : null };
}

// How long each layer pours for, and when it starts.
function schedule(layers, poured) {
  const full = layers.reduce((sum, [, share]) => sum + share, 0);
  let start = 0;
  return layers.map(([, share]) => {
    const length = (poured * share) / full;
    const step = { start, length };
    start += length;
    return step;
  });
}

// Where steam starts, as a share of the drawing's height. Cold drinks have none.
export function steamFrom({ cup, ice, scoop }) {
  return ice || scoop ? null : { top: (CUPS[cup].top - (CUPS[cup].handle ? 8 : 0)) / 120, shift: CUPS[cup].handle ? -7 / 120 : 0 };
}

export function drawCup({ cup, layers, ice, scoop }, { pour = false } = {}) {
  const { left, right, top, bottom, handle } = CUPS[cup];
  const width = right - left;
  const height = bottom - top;
  const radius = handle ? 18 : 8;
  const body = `M${left} ${top}H${right}V${bottom - radius}q0 ${radius} -${radius} ${radius}H${left + radius}q-${radius} 0 -${radius} -${radius}Z`;
  const { poured } = timing({ layers, ice, scoop });
  const steps = schedule(layers, poured);

  let level = bottom;
  let streams = '';
  const liquid = layers
    .map(([color, share], i) => {
      const clock = `--delay:${steps[i].start}s;--length:${steps[i].length}s`;
      if (pour) streams += `<rect class="stream" x="57.5" y="0" width="5" height="${level}" rx="2.5" fill="${color}" style="${clock}"/>`;
      level -= height * share;
      return `<rect class="layer" x="${left}" y="${level}" width="${width}" height="${height * share + 0.5}" fill="${color}" style="${clock}"/>`;
    })
    .join('');

  const cubes = ice
    ? [[8, 4, -14], [26, 14, 12], [12, 28, 8]]
        .map(([x, y, turn], i) => `<g class="drop" style="--delay:${poured + i * 0.22}s"><rect x="${left + x}" y="${level + y}" width="14" height="14" rx="3" fill="#fff" opacity="0.55" transform="rotate(${turn} ${left + x + 7} ${level + y + 7})"/></g>`)
        .join('')
    : '';

  const straw = ice ? `<path d="M66 ${top + 40}L80 4" stroke="#d9a58f" stroke-width="6" stroke-linecap="round"/>` : '';
  const iceCream = scoop
    ? `<g class="drop" style="--delay:${poured}s"><circle cx="60" cy="${top + 6}" r="17" fill="${scoop}" style="stroke:var(--ink)" stroke-width="3"/></g>`
    : '';
  const ear = handle
    ? `<path d="M${right} ${top + 10}h4a15 15 0 0 1 0 30h-6" fill="none" style="stroke:var(--ink)" stroke-width="7" stroke-linecap="round"/>`
    : '';

  return `<svg class="${pour ? 'pour' : ''}" viewBox="${handle ? '7 8' : '0 0'} 120 120" aria-hidden="true">
    <clipPath id="inside"><path d="${body}"/></clipPath>
    ${ear}${straw}
    <path d="${body}" fill="#fffdf8"/>
    ${streams}
    <g clip-path="url(#inside)">${liquid}${cubes}</g>
    ${iceCream}
    <path d="${body}" fill="none" style="stroke:var(--ink)" stroke-width="4" stroke-linejoin="round"/>
  </svg>`;
}
