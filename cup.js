// Draws a drink, and pours it when asked. Times are in seconds.
const CUPS = {
  mug: { left: 26, right: 94, top: 42, bottom: 108, handle: true },
  small: { left: 36, right: 84, top: 62, bottom: 108, handle: true },
  glass: { left: 36, right: 84, top: 26, bottom: 110, handle: false },
};
const LAYER = 0.55;

// When each part of the pour happens. The sounds follow the same clock.
export function timing({ layers, ice, scoop }) {
  const poured = layers.length * LAYER;
  const total = poured + (ice || scoop ? 0.6 : 0.15);
  return { poured, total, ice: ice ? poured : null, scoop: scoop ? poured : null };
}

// Where steam starts, as a share of the drawing's height. Cold drinks have none.
export function steamFrom({ cup, ice, scoop }) {
  return ice || scoop ? null : CUPS[cup].top / 120;
}

export function drawCup({ cup, layers, ice, scoop }, { pour = false } = {}) {
  const { left, right, top, bottom, handle } = CUPS[cup];
  const width = right - left;
  const height = bottom - top;
  const radius = handle ? 18 : 8;
  const body = `M${left} ${top}H${right}V${bottom - radius}q0 ${radius} -${radius} ${radius}H${left + radius}q-${radius} 0 -${radius} -${radius}Z`;
  const { poured } = timing({ layers, ice, scoop });

  let level = bottom;
  let streams = '';
  const liquid = layers
    .map(([color, share], i) => {
      if (pour) streams += `<rect class="stream" x="57" y="0" width="6" height="${level}" rx="3" fill="${color}" style="--delay:${i * LAYER}s"/>`;
      level -= height * share;
      return `<rect class="layer" x="${left}" y="${level}" width="${width}" height="${height * share + 0.5}" fill="${color}" style="--delay:${i * LAYER}s"/>`;
    })
    .join('');

  const cubes = ice
    ? [[8, 4, -14], [26, 14, 12], [12, 28, 8]]
        .map(([x, y, turn], i) => `<g class="drop" style="--delay:${poured + i * 0.14}s"><rect x="${left + x}" y="${level + y}" width="14" height="14" rx="3" fill="#fff" opacity="0.55" transform="rotate(${turn} ${left + x + 7} ${level + y + 7})"/></g>`)
        .join('')
    : '';

  const straw = ice ? `<path d="M66 ${top + 40}L80 4" stroke="#d9a58f" stroke-width="6" stroke-linecap="round"/>` : '';
  const iceCream = scoop
    ? `<g class="drop" style="--delay:${poured}s"><circle cx="60" cy="${top + 6}" r="17" fill="${scoop}" style="stroke:var(--ink)" stroke-width="3"/></g>`
    : '';
  const ear = handle
    ? `<path d="M${right} ${top + 10}h4a15 15 0 0 1 0 30h-6" fill="none" style="stroke:var(--ink)" stroke-width="7" stroke-linecap="round"/>`
    : '';

  return `<svg class="${pour ? 'pour' : ''}" viewBox="0 0 120 120" aria-hidden="true">
    <clipPath id="inside"><path d="${body}"/></clipPath>
    ${ear}${straw}
    <path d="${body}" fill="#fffdf8"/>
    ${streams}
    <g clip-path="url(#inside)">${liquid}${cubes}</g>
    ${iceCream}
    <path d="${body}" fill="none" style="stroke:var(--ink)" stroke-width="4" stroke-linejoin="round"/>
  </svg>`;
}
