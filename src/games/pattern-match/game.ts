import { canvasFont, recordScore, theme, type CarnivalGame } from '../../carnival';

const { width: WIDTH, height: HEIGHT } = theme.canvas;

/** Seconds of quiet before the lights start playing a sequence. */
export const LEAD_IN = 0.6;
/** Seconds each light stays on during playback. */
export const LIGHT_ON = 0.5;
/** Seconds between two lights during playback. */
export const LIGHT_GAP = 0.25;
/** Seconds a pad stays lit after the player presses it. */
export const PRESS_FLASH = 0.2;

export interface Pad {
  /** Shown on the pad, and the key that presses it. */
  key: string;
  shape: 'triangle' | 'circle' | 'square' | 'diamond';
  colour: 'stripeA' | 'accent' | 'water' | 'muted';
  x: number;
  y: number;
  size: number;
}

const PAD_SIZE = 150;
const PAD_GAP = 20;
const GRID_LEFT = (WIDTH - 2 * PAD_SIZE - PAD_GAP) / 2;
const GRID_TOP = 64;

export const PADS: readonly Pad[] = (
  [
    { key: '1', shape: 'triangle', colour: 'stripeA' },
    { key: '2', shape: 'circle', colour: 'accent' },
    { key: '3', shape: 'square', colour: 'water' },
    { key: '4', shape: 'diamond', colour: 'muted' },
  ] as const
).map((pad, i) => ({
  ...pad,
  x: GRID_LEFT + (i % 2) * (PAD_SIZE + PAD_GAP),
  y: GRID_TOP + Math.floor(i / 2) * (PAD_SIZE + PAD_GAP),
  size: PAD_SIZE,
}));

export interface Button {
  action: 'replay' | 'midway';
  label: string;
  x: number;
  y: number;
  width: number;
  height: number;
}

/** The buttons on the game over screen. */
export const BUTTONS: readonly Button[] = [
  { action: 'replay', label: 'Play again', x: WIDTH / 2 - 220, y: 300, width: 200, height: 50 },
  { action: 'midway', label: 'Back to midway', x: WIDTH / 2 + 20, y: 300, width: 200, height: 50 },
];

export interface PatternMatchState {
  /** The pads to repeat, by index into PADS. */
  sequence: number[];
  /** `playback` shows the sequence; `input` waits for the player to repeat it. */
  phase: 'playback' | 'input' | 'over';
  /** Seconds since the current playback began. */
  playbackClock: number;
  /** How many pads of the sequence the player has repeated this turn. */
  inputIndex: number;
  /** The pad the player last pressed, and how long it stays lit. */
  pressed: { pad: number; timeLeft: number } | null;
  /** One point per completed sequence. */
  score: number;
  /** Whether the final score has been saved. */
  recorded: boolean;
}

function randomPad(random: () => number): number {
  return Math.floor(random() * PADS.length);
}

/** A fresh round: one pad to repeat, about to play. `random` returns a number in [0, 1). */
export function createState(random: () => number = Math.random): PatternMatchState {
  return {
    sequence: [randomPad(random)],
    phase: 'playback',
    playbackClock: 0,
    inputIndex: 0,
    pressed: null,
    score: 0,
    recorded: false,
  };
}

/** How long playback of the current sequence lasts, lead-in included. */
export function playbackLength(state: PatternMatchState): number {
  return LEAD_IN + state.sequence.length * (LIGHT_ON + LIGHT_GAP);
}

/** The pad that is lit right now, or null. */
export function litPad(state: PatternMatchState): number | null {
  if (state.phase === 'playback') {
    const t = state.playbackClock - LEAD_IN;
    if (t < 0) return null;
    const index = Math.floor(t / (LIGHT_ON + LIGHT_GAP));
    const into = t - index * (LIGHT_ON + LIGHT_GAP);
    return index < state.sequence.length && into < LIGHT_ON ? state.sequence[index] : null;
  }
  return state.pressed?.pad ?? null;
}

/** Advances playback and the press flash by `dt` seconds. */
export function step(state: PatternMatchState, dt: number): void {
  if (state.pressed) {
    state.pressed.timeLeft -= dt;
    if (state.pressed.timeLeft <= 0) state.pressed = null;
  }
  if (state.phase !== 'playback') return;
  state.playbackClock += dt;
  if (state.playbackClock >= playbackLength(state)) {
    state.phase = 'input';
    state.inputIndex = 0;
  }
}

/**
 * The player presses a pad. Ignored outside the input phase, so presses during
 * playback do nothing. A wrong pad ends the round; repeating the whole sequence
 * scores a point and plays it again with one more pad.
 */
export function press(
  state: PatternMatchState,
  pad: number,
  random: () => number = Math.random,
): 'ignored' | 'correct' | 'complete' | 'wrong' {
  if (state.phase !== 'input') return 'ignored';
  state.pressed = { pad, timeLeft: PRESS_FLASH };
  if (pad !== state.sequence[state.inputIndex]) {
    state.phase = 'over';
    return 'wrong';
  }
  state.inputIndex += 1;
  if (state.inputIndex < state.sequence.length) return 'correct';
  state.score += 1;
  state.sequence.push(randomPad(random));
  state.phase = 'playback';
  state.playbackClock = 0;
  state.inputIndex = 0;
  return 'complete';
}

/** Saves the final score once the round is over. Calls `record` at most once per round. */
export function recordFinalScore(state: PatternMatchState, record: (score: number) => void): void {
  if (state.phase !== 'over' || state.recorded) return;
  state.recorded = true;
  record(state.score);
}

function inside(
  x: number,
  y: number,
  box: { x: number; y: number; width: number; height: number },
) {
  return x >= box.x && x <= box.x + box.width && y >= box.y && y <= box.y + box.height;
}

/** The pad at a point on the canvas, or null. */
export function padAt(x: number, y: number): number | null {
  const index = PADS.findIndex((p) => inside(x, y, { ...p, width: p.size, height: p.size }));
  return index === -1 ? null : index;
}

/** The game over button at a point on the canvas, or null. */
export function buttonAt(x: number, y: number): Button['action'] | null {
  return BUTTONS.find((b) => inside(x, y, b))?.action ?? null;
}

/** The pad a key presses, or null. */
export function padForKey(key: string): number | null {
  const index = PADS.findIndex((p) => p.key === key);
  return index === -1 ? null : index;
}

function drawShape(ctx: CanvasRenderingContext2D, shape: Pad['shape'], cx: number, cy: number) {
  const r = 30;
  ctx.beginPath();
  if (shape === 'circle') {
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
  } else if (shape === 'square') {
    ctx.rect(cx - r * 0.85, cy - r * 0.85, r * 1.7, r * 1.7);
  } else if (shape === 'triangle') {
    ctx.moveTo(cx, cy - r);
    ctx.lineTo(cx + r, cy + r * 0.8);
    ctx.lineTo(cx - r, cy + r * 0.8);
    ctx.closePath();
  } else {
    ctx.moveTo(cx, cy - r);
    ctx.lineTo(cx + r, cy);
    ctx.lineTo(cx, cy + r);
    ctx.lineTo(cx - r, cy);
    ctx.closePath();
  }
  ctx.fill();
}

function draw(ctx: CanvasRenderingContext2D, state: PatternMatchState) {
  const { colors } = theme;

  ctx.fillStyle = colors.background;
  ctx.fillRect(0, 0, WIDTH, HEIGHT);

  // Booth awning.
  const stripe = WIDTH / 16;
  for (let i = 0; i < 16; i++) {
    ctx.fillStyle = i % 2 === 0 ? colors.stripeA : colors.stripeB;
    ctx.fillRect(i * stripe, 0, stripe, 40);
  }

  const lit = litPad(state);
  PADS.forEach((pad, i) => {
    const on = lit === i;
    ctx.globalAlpha = on ? 1 : 0.35;
    ctx.fillStyle = colors[pad.colour];
    ctx.beginPath();
    ctx.roundRect(pad.x, pad.y, pad.size, pad.size, theme.radius);
    ctx.fill();
    ctx.globalAlpha = 1;
    if (on) {
      ctx.strokeStyle = colors.text;
      ctx.lineWidth = 6;
      ctx.stroke();
    }
    // Shape and key, so a pad never depends on its colour alone.
    ctx.fillStyle = on ? colors.background : colors.text;
    drawShape(ctx, pad.shape, pad.x + pad.size / 2, pad.y + pad.size / 2 - 10);
    ctx.font = canvasFont('body', 'bold');
    ctx.textAlign = 'center';
    ctx.fillText(pad.key, pad.x + pad.size / 2, pad.y + pad.size - 16);
  });

  ctx.fillStyle = colors.text;
  ctx.font = canvasFont('body', 'bold');
  ctx.textAlign = 'left';
  ctx.fillText(`Score ${state.score}`, 16, HEIGHT - 20);
  ctx.textAlign = 'right';
  ctx.fillText(`Length ${state.sequence.length}`, WIDTH - 16, HEIGHT - 20);
  ctx.textAlign = 'center';
  ctx.fillStyle = colors.muted;
  ctx.font = canvasFont('body');
  if (state.phase === 'playback') ctx.fillText('Watch…', WIDTH / 2, HEIGHT - 20);
  if (state.phase === 'input') ctx.fillText('Your turn', WIDTH / 2, HEIGHT - 20);

  if (state.phase === 'over') {
    ctx.fillStyle = colors.background;
    ctx.globalAlpha = 0.85;
    ctx.fillRect(0, 0, WIDTH, HEIGHT);
    ctx.globalAlpha = 1;
    ctx.textAlign = 'center';
    ctx.fillStyle = colors.accent;
    ctx.font = canvasFont('title', 'bold');
    ctx.fillText(`Wrong pad! You scored ${state.score}`, WIDTH / 2, HEIGHT / 2 - 40);
    ctx.fillStyle = colors.muted;
    ctx.font = canvasFont('small');
    ctx.fillText('Enter to play again, Escape for the midway', WIDTH / 2, HEIGHT / 2);
    for (const button of BUTTONS) {
      ctx.fillStyle = button.action === 'replay' ? colors.accent : colors.surface;
      ctx.beginPath();
      ctx.roundRect(button.x, button.y, button.width, button.height, theme.radius);
      ctx.fill();
      ctx.fillStyle = button.action === 'replay' ? colors.background : colors.text;
      ctx.font = canvasFont('body', 'bold');
      ctx.fillText(button.label, button.x + button.width / 2, button.y + button.height / 2 + 6);
    }
  }
}

export const patternMatch: CarnivalGame = {
  id: 'pattern-match',
  name: 'Pattern Match',
  description: 'Watch the lights, then repeat the pattern. Every match adds one more step.',

  start(canvas) {
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Canvas 2D is not available');
    canvas.width = WIDTH;
    canvas.height = HEIGHT;
    // Taps press pads instead of scrolling or zooming the page.
    const touchAction = canvas.style.touchAction;
    canvas.style.touchAction = 'none';

    let state = createState();
    const replay = () => (state = createState());
    const backToMidway = () => (window.location.hash = '#/');

    const onDown = (event: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      const x = ((event.clientX - rect.left) / rect.width) * WIDTH;
      const y = ((event.clientY - rect.top) / rect.height) * HEIGHT;
      if (state.phase === 'over') {
        const action = buttonAt(x, y);
        if (action === 'replay') replay();
        if (action === 'midway') backToMidway();
        return;
      }
      const pad = padAt(x, y);
      if (pad !== null) press(state, pad);
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        backToMidway();
      } else if (state.phase === 'over') {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          replay();
        }
      } else {
        const pad = padForKey(event.key);
        if (pad !== null) press(state, pad);
      }
    };
    canvas.addEventListener('pointerdown', onDown);
    window.addEventListener('keydown', onKey);

    let frame = 0;
    let last = performance.now();
    const loop = (time: number) => {
      // Cap the step so a background tab doesn't skip the playback.
      const dt = Math.min((time - last) / 1000, 0.05);
      last = time;
      step(state, dt);
      recordFinalScore(state, (score) => recordScore(patternMatch.id, score));
      draw(ctx, state);
      frame = requestAnimationFrame(loop);
    };
    frame = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(frame);
      canvas.removeEventListener('pointerdown', onDown);
      window.removeEventListener('keydown', onKey);
      canvas.style.touchAction = touchAction;
    };
  },
};
