// Three soft ribbons of steam that sway, and lean away from a cursor or finger.
const STRANDS = [
  { offset: -16, reach: 0.8, phase: 0 },
  { offset: 0, reach: 1, phase: 2.1 },
  { offset: 16, reach: 0.72, phase: 4.2 },
];
const HEIGHT = 96;
const POINTS = 28;

export function createSteam(canvas) {
  const ctx = canvas.getContext('2d');
  const push = STRANDS.map(() => 0);
  let source = null; // where steam rises from, or null when there is none
  let base = 0;
  let lean = 0; // how far the cup sits from the middle, as a share of the width
  let strength = 0;
  let pointer = null;
  let frame = 0;
  let before = 0;

  const local = (event) => {
    const box = canvas.getBoundingClientRect();
    const unit = box.width / 220;
    return { x: (event.clientX - box.left) / unit, y: (event.clientY - box.top) / unit };
  };
  addEventListener('pointermove', (event) => (pointer = local(event)));
  addEventListener('pointerdown', (event) => (pointer = local(event)));
  addEventListener('pointerup', (event) => event.pointerType !== 'mouse' && (pointer = null));
  addEventListener('pointercancel', () => (pointer = null));

  function tick(now) {
    const step = Math.min((now - before) / 1000, 0.05);
    before = now;
    const { clientWidth, clientHeight } = canvas;
    const scale = devicePixelRatio || 1;
    const pixels = Math.round(clientWidth * scale);
    if (canvas.width !== pixels) {
      canvas.width = pixels;
      canvas.height = Math.round(clientHeight * scale);
    }
    const unit = clientWidth / 220;
    const width = 220;
    const height = clientHeight / unit;
    ctx.setTransform(scale * unit, 0, 0, scale * unit, 0, 0);
    ctx.clearRect(0, 0, width, height);

    // Fade in and out instead of popping.
    strength = Math.max(0, Math.min(1, strength + (source === null ? -step * 3 : step * 0.8)));
    const bottom = height * base - 8;
    const time = now / 1000;
    ctx.strokeStyle = ctx.fillStyle = getComputedStyle(canvas).color;
    ctx.lineCap = 'round';

    STRANDS.forEach((strand, s) => {
      const x = width * (0.5 + lean) + strand.offset;
      const near = pointer && Math.abs(pointer.x - x) < 55 && pointer.y < bottom && pointer.y > bottom - HEIGHT - 30;
      const target = near ? Math.sign(x - pointer.x || 1) * (55 - Math.abs(pointer.x - x)) * 0.8 : 0;
      push[s] += (target - push[s]) * Math.min(1, step * 5);

      const at = (t) => ({
        x: x + Math.sin(t * 7 - time * 1.7 + strand.phase) * (2 + t * 9) + push[s] * t,
        y: bottom - t * HEIGHT * strand.reach,
      });
      for (let i = 0; i < POINTS; i++) {
        const t = (i + 0.5) / POINTS;
        const from = at(i / POINTS);
        const to = at((i + 1) / POINTS);
        // Thickest and brightest in the middle, gone at both ends.
        const body = Math.sin(t * Math.PI);
        for (const [thickness, alpha] of [[10, 0.07], [3.5, 0.55]]) {
          ctx.globalAlpha = alpha * body * body * strength;
          ctx.lineWidth = thickness * (0.4 + body * 0.6);
          ctx.beginPath();
          ctx.moveTo(from.x, from.y);
          ctx.lineTo(to.x, to.y);
          ctx.stroke();
        }
      }
    });
    ctx.globalAlpha = 1;

    frame = source !== null || strength > 0 ? requestAnimationFrame(tick) : 0;
  }

  return {
    // Pass null to stop. The steam fades away.
    from(spot) {
      source = spot;
      if (spot !== null) ({ top: base, shift: lean } = spot);
      if (!frame && spot !== null) {
        before = performance.now();
        frame = requestAnimationFrame(tick);
      }
    },
  };
}
