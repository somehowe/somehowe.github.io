// A snapshot of the public results. Render each sculpture at a fixed pose
// so an export is independent of scroll position, animation and device scale.
import {cloud} from './cloud.js';
import {revenue} from './revenue.js';
import {bench} from './bench.js?v=4';
import {run} from './runner.js';
import {handstand} from './handstand.js?v=5';
import {books, contests, probability, projects, zetamac} from './objects.js';

const blue = [65, 149, 255], amber = [255, 159, 68];
const poses = {
  // model, seconds, yaw, pitch, field height, exposure, light
  bench:       [bench,       2.1,   -.86, .22, 2.28, .94, amber],
  run:         [run,           0,   .18, .04, 2.30, 1.25, blue],
  handstand:   [handstand, 0,    -1.38, .085, 2.46, 1.38, amber],
  zetamac:     [zetamac,     .64,   .04,   0, 2.07, 1.94, blue],
  probability: [probability, .46,     0,   0, 2.19, 2.02, amber],
  contests:    [contests,    .15,  -.08, .02, 2.37, 2.16, blue],
  books:       [books,       .13,    .2,   0, 2.14, 2.20, amber],
  projects:    [projects,    .15,   .06, .02, 2.13, 2.26, blue],
  revenue:     [revenue,        0,    0,   0, 2.15, 2.05, amber]
};

function canvas(width, height) {
  const node = document.createElement('canvas');
  node.width = width;
  node.height = height;
  return node.getContext('2d');
}

function sculptures(ctx, weight) {
  const render = cloud(), source = canvas(480, 320), glow = canvas(60, 40);
  const frame = source.createImageData(480, 320);
  glow.imageSmoothingQuality = 'high';
  return (id, x, y) => {
    const [model, seconds, yaw, pitch, height, power, color] = poses[id];
    render((g,t)=>model(g,t,weight), seconds, frame, {yaw, pitch, height, width: 2.7, power, color});
    source.putImageData(frame, 0, 0);
    glow.clearRect(0, 0, 60, 40);
    glow.drawImage(source.canvas, 0, 0, 60, 40);
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.drawImage(source.canvas, x-98, y-65, 196, 130);
    ctx.globalAlpha = .65;
    ctx.drawImage(glow.canvas, x-98, y-65, 196, 130);
    ctx.restore();
  };
}

async function background(ctx) {
  const night = '#060910';
  ctx.fillStyle = night;
  ctx.fillRect(0, 0, 1200, 1500);
  const sun = new Image();
  sun.src = new URL('sunrise.webp', import.meta.url).href;
  try {
    await sun.decode();
    ctx.drawImage(sun, 0, -28, 1296, 432);
    const fade = ctx.createLinearGradient(0, 195, 0, 340);
    fade.addColorStop(0, night + '00');
    fade.addColorStop(1, night);
    ctx.fillStyle = fade;
    ctx.fillRect(0, 195, 1200, 225);
  } catch { /* The snapshot still works offline without the photo. */ }

  const halo = ctx.createRadialGradient(140, 780, 0, 140, 780, 680);
  halo.addColorStop(0, '#398af014');
  halo.addColorStop(1, '#398af000');
  ctx.fillStyle = halo;
  ctx.fillRect(0, 0, 1200, 1500);
}

export async function makePoster({date, goals, firsts}) {
  const ctx = canvas(1200, 1500);
  await Promise.all([
    background(ctx),
    ...['44px Manrope', 'italic 148px Instrument', '26px Mono'].map(font =>
      document.fonts.load(font).catch(() => []))
  ]);
  const paper = '#fbf8f1', gold = '#ffdbab', mist = '#bfc7d4';
  const drawModel = sculptures(ctx, parseInt(goals[0].current, 10));
  function label(text, x, y, font, color, width, tracking = 0, align = 'left') {
    ctx.fillStyle = color;
    ctx.font = font;
    ctx.textAlign = align;
    ctx.letterSpacing = tracking + 'px';
    ctx.fillText(text, x, y, width);
    return Math.min(width, ctx.measureText(text).width);
  }
  const mono = '26px Mono, monospace';
  const year = label('2027', 64, 202, '140px Manrope, sans-serif', paper, 360, -9);
  label('Goals', 98 + year, 202, 'italic 157px Instrument, serif', gold, 325, -4);
  label('RYAN HOWE', 71, 58, mono, gold, 420, 3);
  label(date.toUpperCase(), 1130, 58, mono, paper, 565, 2, 'right');
  label('CURRENT', 842, 298, mono, mist, 205, 2, 'right');
  label('TARGET', 1130, 298, mono, mist, 230, 2, 'right');
  function rule(y) {
    ctx.fillStyle = '#cfe2ff28';
    ctx.fillRect(70, y, 1060, 2);
  }
  const rowHeight=(1378-322)/goals.length;
  goals.forEach(({id, title, current, target}, i) => {
    const y = 322+rowHeight*(i+.5);
    rule(y-rowHeight/2);
    drawModel(id, 151, id === 'bench' ? y-5 : y);
    label(title, 274, y+15, '43px Manrope, sans-serif', paper, 380, -1.5);
    label(current, 842, y+17, '55px Manrope, sans-serif', paper, 181, -2, 'right');
    label(target, 1130, y+15, '45px Manrope, sans-serif', mist, 245, -1, 'right');
  });
  rule(1378);
  label('ryanahowe.com/goals', 70, 1454, '31px Mono, monospace', gold, 920);
  if(Number.isInteger(firsts)){
    label('Firsts  '+firsts+' / 12', 1130, 1454, '30px Mono, monospace', gold, 330, 0, 'right');
    for(let n=0;n<12;n++){
      ctx.fillStyle=n<firsts?gold:'#d8dbe247';
      ctx.fillRect(580+n*21,1436,14,14);
    }
  }
  return new Promise((resolve, reject) => ctx.canvas.toBlob(blob =>
    blob ? resolve(blob) : reject(new Error('Cannot create PNG')), 'image/png'));
}
