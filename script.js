// ===== Triad Decay — shared sigil ===================================
// Every test draws the same primitive: an equilateral triangle built
// from a center point, a radius, and a rotation. Nothing else about
// the sigil is allowed to change between tests — only how it behaves.

function drawTriangle(ctx, cx, cy, r, rotation, alpha, color) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(rotation);
  ctx.globalAlpha = alpha;
  ctx.strokeStyle = color;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  for (let i = 0; i < 3; i++) {
    const angle = (Math.PI * 2 * i) / 3 - Math.PI / 2;
    const x = Math.cos(angle) * r;
    const y = Math.sin(angle) * r;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
  ctx.stroke();
  ctx.restore();
}

const BONE = '#e7e2d8';
const EMBER = '#b5533b';

// ===== Test 1: Sigil Seed ============================================
// Question: is the sigil a reliable, repeatable, transformable shape?
// No input. A grid of triangles, each rotated a fixed 15° further than
// the last, drifting very slowly so the sketch reads as alive without
// becoming a spectacle.

function initTest1() {
  const canvas = document.getElementById('canvas1');
  const ctx = canvas.getContext('2d');
  const cols = 8;
  const rows = 5;
  const cellW = canvas.width / cols;
  const cellH = canvas.height / rows;
  const r = Math.min(cellW, cellH) * 0.32;

  let t = 0;

  function frame() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = '#131315';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    for (let row = 0; row < rows; row++) {
      for (let col = 0; col < cols; col++) {
        const cx = cellW * col + cellW / 2;
        const cy = cellH * row + cellH / 2;
        const index = row * cols + col;
        const baseRotation = (index * 15 * Math.PI) / 180;
        const drift = t * 0.0006;
        drawTriangle(ctx, cx, cy, r, baseRotation + drift, 0.85, BONE);
      }
    }
    t++;
    requestAnimationFrame(frame);
  }
  frame();
}

// ===== Test 2: Behavior Rule — Decay =================================
// Question: is decay legible as a rule, with its force visibly
// increasing across the field? No input. Each column has a fixed
// decay rate that increases left to right. A cell's triangle shrinks
// and fades as its life runs out, then resets to full life.

function initTest2() {
  const canvas = document.getElementById('canvas2');
  const ctx = canvas.getContext('2d');
  const cols = 10;
  const rows = 6;
  const cellW = canvas.width / cols;
  const cellH = canvas.height / rows;
  const maxR = Math.min(cellW, cellH) * 0.36;

  const cells = [];
  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      cells.push({
        col,
        row,
        life: Math.random(), // stagger starting phase so the field doesn't pulse in unison
        decayRate: 0.002 + (col / cols) * 0.012 // force increases left to right
      });
    }
  }

  function frame() {
    ctx.fillStyle = '#131315';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    for (const cell of cells) {
      cell.life -= cell.decayRate;
      if (cell.life <= 0) cell.life = 1;

      const cx = cellW * cell.col + cellW / 2;
      const cy = cellH * cell.row + cellH / 2;
      const r = maxR * cell.life;
      const rotation = (1 - cell.life) * Math.PI * 0.5;
      drawTriangle(ctx, cx, cy, r, rotation, cell.life, EMBER);
    }
    requestAnimationFrame(frame);
  }
  frame();
}

// ===== Test 3: Gesture Language ======================================
// Question: does one input produce one deliberate, felt control?
// Mouse Y controls decay speed on a single triangle. Top of the
// canvas = decay almost frozen. Bottom = decay collapses fast.
// Mapping is eased (squared) so the control feels graduated rather
// than linear and flat.

function initTest3() {
  const canvas = document.getElementById('canvas3');
  const ctx = canvas.getContext('2d');
  const cx = canvas.width / 2;
  const cy = canvas.height / 2;
  const maxR = 140;

  let life = 1;
  let decayRate = 0.003;

  canvas.addEventListener('mousemove', (e) => {
    const rect = canvas.getBoundingClientRect();
    const yFraction = (e.clientY - rect.top) / rect.height; // 0 top → 1 bottom
    const clamped = Math.min(Math.max(yFraction, 0), 1);
    const eased = clamped * clamped; // slow near top, steep near bottom
    decayRate = 0.0005 + eased * 0.02;
  });

  function frame() {
    ctx.fillStyle = '#131315';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    life -= decayRate;
    if (life <= 0) life = 1;

    const r = maxR * life;
    const rotation = (1 - life) * Math.PI * 0.75;
    drawTriangle(ctx, cx, cy, r, rotation, life, EMBER);

    // a thin readout line only — no numbers, no UI chrome, just the
    // current decay rate expressed as a bar so the rule stays visual
    ctx.globalAlpha = 0.5;
    ctx.strokeStyle = BONE;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(20, canvas.height - 20);
    ctx.lineTo(20 + (decayRate / 0.0205) * (canvas.width - 40), canvas.height - 20);
    ctx.stroke();
    ctx.globalAlpha = 1;

    requestAnimationFrame(frame);
  }
  frame();
}

// ===== Test 4: Atmosphere — Trails ===================================
// Question: can atmosphere come from restraint (an under-clear) rather
// than an added effect? Same decaying field as Test 2, but the canvas
// is never fully cleared — a low-opacity black layer is painted over
// the previous frame instead, so each triangle leaves a fading trail
// as it shrinks.

function initTest4() {
  const canvas = document.getElementById('canvas4');
  const ctx = canvas.getContext('2d');
  const cols = 9;
  const rows = 5;
  const cellW = canvas.width / cols;
  const cellH = canvas.height / rows;
  const maxR = Math.min(cellW, cellH) * 0.34;

  const cells = [];
  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      cells.push({
        col,
        row,
        life: Math.random(),
        decayRate: 0.004 + Math.random() * 0.006
      });
    }
  }

  // first frame gets a solid fill so we start from a clean field,
  // every frame after that only partially clears — that gap is the trail
  ctx.fillStyle = '#131315';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  function frame() {
    ctx.fillStyle = 'rgba(19, 19, 21, 0.14)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    for (const cell of cells) {
      cell.life -= cell.decayRate;
      if (cell.life <= 0) cell.life = 1;

      const cx = cellW * cell.col + cellW / 2;
      const cy = cellH * cell.row + cellH / 2;
      const r = maxR * cell.life;
      const rotation = (1 - cell.life) * Math.PI * 0.4;
      drawTriangle(ctx, cx, cy, r, rotation, cell.life * 0.9, BONE);
    }
    requestAnimationFrame(frame);
  }
  frame();
}

initTest1();
initTest2();
initTest3();
initTest4();
