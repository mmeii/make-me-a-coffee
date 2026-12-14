// Draws a drink: a cup, its layers and anything on top.
const CUPS = {
  mug: { left: 26, right: 94, top: 42, bottom: 108, handle: true },
  small: { left: 36, right: 84, top: 62, bottom: 108, handle: true },
  glass: { left: 36, right: 84, top: 26, bottom: 110, handle: false },
};

export function drawCup({ cup, layers, ice, scoop }) {
  const { left, right, top, bottom, handle } = CUPS[cup];
  const width = right - left;
  const height = bottom - top;
  const radius = handle ? 18 : 8;
  const body = `M${left} ${top}H${right}V${bottom - radius}q0 ${radius} -${radius} ${radius}H${left + radius}q-${radius} 0 -${radius} -${radius}Z`;

  let level = bottom;
  const liquid = layers
    .map(([color, share]) => {
      level -= height * share;
      return `<rect x="${left}" y="${level}" width="${width}" height="${height * share + 0.5}" fill="${color}"/>`;
    })
    .join('');

  const cubes = ice
    ? [[8, 4, -14], [26, 14, 12], [12, 28, 8]]
        .map(([x, y, turn]) => `<rect x="${left + x}" y="${level + y}" width="14" height="14" rx="3" fill="#fff" opacity="0.55" transform="rotate(${turn} ${left + x + 7} ${level + y + 7})"/>`)
        .join('')
    : '';

  const straw = ice ? `<path d="M66 ${top + 40}L80 4" stroke="#d9a58f" stroke-width="6" stroke-linecap="round"/>` : '';
  const iceCream = scoop ? `<circle cx="60" cy="${top + 6}" r="17" fill="${scoop}" style="stroke:var(--ink)" stroke-width="3"/>` : '';
  const ear = handle
    ? `<path d="M${right} ${top + 10}h4a15 15 0 0 1 0 30h-6" fill="none" style="stroke:var(--ink)" stroke-width="7" stroke-linecap="round"/>`
    : '';
  const steam = ice || scoop
    ? ''
    : [48, 60, 72].map((x) => `<path class="steam" d="M${x} ${top - 8}q-6 -7 0 -14t0 -14" fill="none" stroke-width="3" stroke-linecap="round"/>`).join('');

  return `<svg viewBox="0 0 120 120" aria-hidden="true">
    <clipPath id="inside"><path d="${body}"/></clipPath>
    ${steam}${ear}${straw}
    <path d="${body}" fill="#fffdf8"/>
    <g clip-path="url(#inside)">${liquid}${cubes}</g>
    ${iceCream}
    <path d="${body}" fill="none" style="stroke:var(--ink)" stroke-width="4" stroke-linejoin="round"/>
  </svg>`;
}
