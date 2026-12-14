// Wisps of steam on a canvas that drift away from a cursor or finger.
export function createSteam(canvas) {
  const ctx = canvas.getContext('2d');
  let puffs = [];
  let source = null; // where steam rises from, as a share of the canvas height
  let pointer = null;
  let frame = 0;
  let before = 0;

  const local = (event) => {
    const box = canvas.getBoundingClientRect();
    return { x: event.clientX - box.left, y: event.clientY - box.top };
  };
  addEventListener('pointermove', (event) => (pointer = local(event)));
  addEventListener('pointerdown', (event) => (pointer = local(event)));
  addEventListener('pointerup', (event) => event.pointerType !== 'mouse' && (pointer = null));
  addEventListener('pointercancel', () => (pointer = null));

  function tick(now) {
    const step = Math.min((now - before) / 1000, 0.05);
    before = now;
    const { clientWidth: width, clientHeight: height } = canvas;
    const scale = devicePixelRatio || 1;
    if (canvas.width !== Math.round(width * scale)) {
      canvas.width = Math.round(width * scale);
      canvas.height = Math.round(height * scale);
    }
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
    ctx.clearRect(0, 0, width, height);

    if (source !== null && Math.random() < step * 24) {
      const lane = [-0.09, 0, 0.09][Math.floor(Math.random() * 3)];
      puffs.push({ x: width * (0.5 + lane), y: height * source - 6, vx: 0, vy: -26 - Math.random() * 14, age: 0, sway: Math.random() * 6 });
    }

    const color = getComputedStyle(canvas).color;
    puffs = puffs.filter((puff) => (puff.age += step) < 2.6);
    for (const puff of puffs) {
      if (pointer) {
        const dx = puff.x - pointer.x;
        const dy = puff.y - pointer.y;
        const distance = Math.hypot(dx, dy) || 1;
        if (distance < 60) {
          const push = (60 - distance) * 9 * step;
          puff.vx += (dx / distance) * push;
          puff.vy += (dy / distance) * push;
        }
      }
      puff.vx *= 0.97;
      puff.x += (puff.vx + Math.sin(puff.age * 3 + puff.sway) * 12) * step;
      puff.y += puff.vy * step;

      const size = 6 + puff.age * 6;
      const fade = Math.sin((puff.age / 2.6) * Math.PI) * 0.11;
      const soft = ctx.createRadialGradient(0, 0, 0, 0, 0, size);
      soft.addColorStop(0, color);
      soft.addColorStop(1, 'transparent');
      ctx.globalAlpha = fade;
      ctx.fillStyle = soft;
      // Stretched upward, so puffs read as wisps rather than dots.
      ctx.setTransform(scale, 0, 0, scale * 1.8, puff.x * scale, puff.y * scale);
      ctx.fillRect(-size, -size, size * 2, size * 2);
      ctx.setTransform(scale, 0, 0, scale, 0, 0);
    }
    ctx.globalAlpha = 1;

    frame = source !== null || puffs.length ? requestAnimationFrame(tick) : 0;
  }

  return {
    // Pass null to stop. Wisps already in the air finish rising.
    from(share) {
      source = share;
      if (!frame && share !== null) {
        before = performance.now();
        frame = requestAnimationFrame(tick);
      }
    },
  };
}
