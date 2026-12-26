// Hand-crafted pixel-art Galactus watcher rendered onto a crisp pixelated canvas
// behind Saturn. Built from a symmetric 64x64 pixel matrix with live eye tracking.

const LEFT_HALF = [
  '................................', // 00
  '........00.................00000', // 01 horn tips + crest peak
  '.......040................034555', // 02
  '.......0430..............0234543', // 03
  '......05430.............02345432', // 04
  '......054320...........023454322', // 05
  '.....0543210..........0234543211', // 06
  '.....043210...........0234432112', // 07
  '....0543210..........02343211234', // 08
  '....043210...........02332123454', // 09
  '...0543210..........023212345432', // 10
  '...043210...........012112344321', // 11
  '..0543210...........011123322111', // 12 brow ridge
  '..043210............011234432100', // 13
  '.0543210...........0112343210000', // 14 eye sockets top
  '.043210............0123321kkkk01', // 15 eyes row 1 (separated by nose bridge)
  '.043210............0123210keee02', // 16 eyes row 2
  '.043210............0122100kkkk01', // 17 eyes bottom
  '..043210...........0121000fff0f0', // 18 nose bridge
  '..043210..........012100ffFFf0FF', // 19 cheek / nose
  '...043210........012100ffFFFFfFF', // 20 cheek
  '...0432100......012100ffFmmmmmFF', // 21 mouthplate
  '....0432110....012100fffFFFFFFFF', // 22 chin
  '....04322100..01220000ffffffffff', // 23 jaw
  '.....043221100122101100000000000', // 24 neck
  '.....043322111232101221111111111', // 25
  '......03322223342101232222222222', // 26 collar
  '......02332234432101234333333333', // 27
  '.......0222345432101234444444444', // 28
  '.......0123455432101234554433333', // 29 solid cosmic shoulders
  '......01234543221001234433222222', // 30
  '.....012344322110012333222222222', // 31
  '....0123322110000123322211111111', // 32
  '...01232211000011233221122233333', // 33
  '..012211000112334554321123455443', // 34 cosmic chest emblem trim
  '.0122100012345543333321123443322', // 35
  '.0121001234543322222211123332211', // 36
  '01200123443322222222111122221111', // 37
  '01101233222222222221111122221111', // 38
  '01001222222222222111101122222222', // 39
  '01012222222222211110001122333333', // 40
  '00012222222221111000001123444444', // 41
  '00122222222111100000001123455443', // 42
  '00122222211110000000001123443322', // 43
  '00122221111000000000001123332211', // 44
  '00112111100000000000001122221111', // 45
  '00101110000000000000001122221111', // 46
  '00001000000000000000001122221111', // 47
  '00000000000000000000001122221111', // 48
  '00000000000000000000001122221111', // 49
  '00000000000000000000000111111111', // 50
  '00000000000000000000000000000000', // 51
  '00000000000000000000000000000000', // 52
  '00000000000000000000000000000000', // 53
];

const PALETTE = {
  '0': '#090410', // deep outline
  '1': '#1f0836', // dark shadow purple
  '2': '#380f5e', // mid-dark purple
  '3': '#57198c', // Galactus royal purple
  '4': '#7c24ba', // bright magenta-purple
  '5': '#a642e0', // rim highlight
  '6': '#d18cff', // cosmic glint
  'k': '#06030a', // eye socket black
  'e': '#ffffff', // eye base white
  'f': '#754e42', // face shadow
  'F': '#a87763', // face warm tone
  'm': '#52342c', // stern mouth
};

const COLS = 64;
const ROWS = LEFT_HALF.length;
const GRID = LEFT_HALF.map((row) => row + [...row].reverse().join(''));

const BODY_PIXELS = [];
const EYE_LEFT = [];
const EYE_RIGHT = [];

for (let y = 0; y < ROWS; y++) {
  const row = GRID[y];
  for (let x = 0; x < COLS; x++) {
    const ch = row[x];
    if (ch === '.') continue;
    if (ch === 'e') {
      if (x < 32) EYE_LEFT.push([x, y]);
      else EYE_RIGHT.push([x, y]);
    } else {
      BODY_PIXELS.push([x, y, PALETTE[ch]]);
    }
  }
}

export function initGalactus(canvas) {
  if (!canvas) return () => {};
  const ctx = canvas.getContext('2d');
  if (!ctx) return () => {};

  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  let lookX = 0;
  let lookY = 0;
  let targetX = 0;
  let targetY = 0.35;
  let raf = 0;
  let width = 0;
  let height = 0;
  let dpr = 1;

  function resize() {
    const rect = canvas.parentElement?.getBoundingClientRect();
    if (!rect || !rect.width || !rect.height) return;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = Math.round(rect.width);
    height = Math.round(rect.height);
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
  }

  function draw(t) {
    if (!width || !height) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, width, height);

    const targetH = Math.min(height * 0.9, width * 0.72);
    const px = Math.max(3, Math.floor(targetH / ROWS));
    const spriteW = COLS * px;
    const spriteH = ROWS * px;
    const floatY = reduce.matches ? 0 : Math.sin(t * 0.0011) * (px * 0.6);
    const ox = Math.round((width - spriteW) / 2);
    const oy = Math.round(Math.max(2, height * 0.02) + floatY);

    const grad = ctx.createRadialGradient(
      ox + spriteW * 0.5,
      oy + spriteH * 0.38,
      spriteW * 0.08,
      ox + spriteW * 0.5,
      oy + spriteH * 0.42,
      spriteW * 0.62,
    );
    grad.addColorStop(0, 'rgba(166, 66, 224, 0.24)');
    grad.addColorStop(0.55, 'rgba(87, 25, 140, 0.10)');
    grad.addColorStop(1, 'rgba(7, 7, 10, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, width, height);

    ctx.globalAlpha = 0.76;
    for (let i = 0; i < BODY_PIXELS.length; i++) {
      const [x, y, col] = BODY_PIXELS[i];
      ctx.fillStyle = col;
      ctx.fillRect(ox + x * px, oy + y * px, px, px);
    }

    const dx = Math.round(lookX * 1.1);
    const dy = Math.round(lookY * 0.7);
    const pulse = reduce.matches ? 1 : 0.88 + 0.12 * Math.sin(t * 0.0028);

    ctx.globalAlpha = 0.95 * pulse;
    ctx.fillStyle = '#9ef6ff';
    for (const [x, y] of EYE_LEFT) {
      ctx.fillRect(ox + (x + dx) * px, oy + (y + dy) * px, px, px);
    }
    for (const [x, y] of EYE_RIGHT) {
      ctx.fillRect(ox + (x + dx) * px, oy + (y + dy) * px, px, px);
    }

    ctx.globalAlpha = pulse;
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(ox + (27 + dx) * px, oy + (16 + dy) * px, px * 2, px);
    ctx.fillRect(ox + (35 + dx) * px, oy + (16 + dy) * px, px * 2, px);

    ctx.globalAlpha = 1;
  }

  function loop(t) {
    if (!reduce.matches) {
      lookX += (targetX - lookX) * 0.08;
      lookY += (targetY - lookY) * 0.08;
    } else {
      lookX = 0;
      lookY = 0;
    }
    draw(t);
    if (!reduce.matches) {
      raf = requestAnimationFrame(loop);
    }
  }

  const onMove = (e) => {
    if (!width || !height || reduce.matches) return;
    const rect = canvas.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    const ny = ((e.clientY - rect.top) / rect.height) * 2 - 1;
    targetX = Math.max(-1, Math.min(1, nx));
    targetY = Math.max(-1, Math.min(1, ny));
  };

  const onResize = () => {
    resize();
    draw(performance.now());
  };

  const onMotion = () => {
    cancelAnimationFrame(raf);
    if (reduce.matches) {
      lookX = 0;
      lookY = 0;
      draw(0);
    } else {
      raf = requestAnimationFrame(loop);
    }
  };

  resize();
  window.addEventListener('resize', onResize);
  window.addEventListener('pointermove', onMove, { passive: true });
  reduce.addEventListener('change', onMotion);

  if (reduce.matches) {
    draw(0);
  } else {
    raf = requestAnimationFrame(loop);
  }

  return () => {
    cancelAnimationFrame(raf);
    window.removeEventListener('resize', onResize);
    window.removeEventListener('pointermove', onMove);
    reduce.removeEventListener('change', onMotion);
  };
}
