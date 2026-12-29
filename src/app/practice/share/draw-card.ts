import { APP_LINKS } from '@core/app-links';

export interface SolvedCard {
  title: string;
  /** "Medium" */
  level: string;
  /** What the app does now: the names of the checks. */
  checks: readonly string[];
}

const WIDTH = 1200;
const HEIGHT = 627; // LinkedIn's size for a picture in a post
const EDGE = 72;
const INK = '#f4f2f7';
const QUIET = '#a9a3b5';
const GREEN = '#4ade80';
const FONT = `'Geist Variable', system-ui, sans-serif`;

/** The picture for a post: "I solved this", with the checks that turned green. */
export async function drawCard(canvas: HTMLCanvasElement, card: SolvedCard): Promise<void> {
  await document.fonts.ready;
  canvas.width = WIDTH;
  canvas.height = HEIGHT;
  const draw = canvas.getContext('2d')!;

  // BACKGROUND, with the site's colours along the top
  draw.fillStyle = '#17141d';
  draw.fillRect(0, 0, WIDTH, HEIGHT);
  const stripe = draw.createLinearGradient(0, 0, WIDTH, 0);
  stripe.addColorStop(0, '#f0165f');
  stripe.addColorStop(0.5, '#c514d6');
  stripe.addColorStop(1, '#6a35ff');
  draw.fillStyle = stripe;
  draw.fillRect(0, 0, WIDTH, 10);

  // WHAT
  draw.textBaseline = 'alphabetic';
  text(draw, 'I solved', EDGE, 118, 34, QUIET);
  const lines = wrap(draw, card.title, WIDTH - 2 * EDGE, 68, 700).slice(0, 2);
  lines.forEach((line, index) => text(draw, line, EDGE, 196 + index * 76, 68, INK, 700));

  // THE CHECKS
  let y = 196 + lines.length * 76 + 8;
  const room = Math.floor((HEIGHT - 110 - y) / 50);
  for (const check of card.checks.slice(0, room)) {
    tick(draw, EDGE + 15, y - 9);
    const [line, ...rest] = wrap(draw, check.replaceAll('`', ''), WIDTH - 2 * EDGE - 52, 29);
    text(draw, rest.length ? `${line}…` : line, EDGE + 48, y, 29, INK);
    y += 50;
  }

  // WHERE
  text(draw, 'NgMastery', EDGE, HEIGHT - 52, 30, INK, 700);
  const site = new URL(APP_LINKS.site).host;
  text(draw, `Real Angular in the browser. ${site}`, EDGE + 172, HEIGHT - 52, 26, QUIET);
  draw.textAlign = 'right';
  text(draw, card.level, WIDTH - EDGE, HEIGHT - 52, 26, QUIET);
  draw.textAlign = 'left';
}

type Pen = CanvasRenderingContext2D;

function text(
  draw: Pen,
  value: string,
  x: number,
  y: number,
  size: number,
  color: string,
  weight = 400,
) {
  draw.font = `${weight} ${size}px ${FONT}`;
  draw.fillStyle = color;
  draw.fillText(value, x, y);
}

/** Splits a text into lines that fit. */
function wrap(draw: Pen, value: string, width: number, size: number, weight = 400): string[] {
  draw.font = `${weight} ${size}px ${FONT}`;
  const lines = [''];
  for (const word of value.split(' ')) {
    const longer = `${lines.at(-1)} ${word}`.trim();
    if (draw.measureText(longer).width <= width) lines[lines.length - 1] = longer;
    else lines.push(word);
  }
  return lines;
}

function tick(draw: Pen, x: number, y: number) {
  draw.fillStyle = GREEN;
  draw.beginPath();
  draw.arc(x, y, 15, 0, 2 * Math.PI);
  draw.fill();
  draw.strokeStyle = '#17141d';
  draw.lineWidth = 3.5;
  draw.lineCap = draw.lineJoin = 'round';
  draw.beginPath();
  draw.moveTo(x - 6.5, y + 0.5);
  draw.lineTo(x - 2, y + 5);
  draw.lineTo(x + 6.5, y - 4.5);
  draw.stroke();
}
