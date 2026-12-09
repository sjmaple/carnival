import { canvasFont, recordScore, theme, type CarnivalGame } from '../../carnival';

const { width: WIDTH, height: HEIGHT } = theme.canvas;

export const ROUND_SECONDS = 30;
export const POINTS_PER_POP = 10;
export const SPAWN_INTERVAL = 0.6;
export const MAX_BALLOONS = 8;
const RADIUS = 30;
const RISE_SPEED = 90;
export const BURST_SECONDS = 0.4;
export const REDUCED_BURST_SECONDS = 0.1;
export const SHAKE_SECONDS = 0.25;
export const SHAKE_PIXELS = 6;
const BURST_RADIUS_GROWTH = 1.2;

export interface Balloon {
  x: number;
  y: number;
  radius: number;
  /** Pixels per second upwards. */
  speed: number;
  colour: 'stripeA' | 'accent' | 'water';
}

export interface BalloonPopState {
  balloons: Balloon[];
  score: number;
  timeLeft: number;
  spawnTimer: number;
  phase: 'playing' | 'over';
}

/** Decorative pop effects. They never feed back into the game state. */
export interface Burst {
  x: number;
  y: number;
  radius: number;
  colour: Balloon['colour'];
  /** Seconds left before the burst disappears. */
  timeLeft: number;
  /** Seconds the burst lasts in total. */
  duration: number;
}

export interface Effects {
  bursts: Burst[];
  shakeLeft: number;
}

const COLOURS: Balloon['colour'][] = ['stripeA', 'accent', 'water'];

export function createState(): BalloonPopState {
  return { balloons: [], score: 0, timeLeft: ROUND_SECONDS, spawnTimer: 0, phase: 'playing' };
}

/** Adds a balloon below the booth floor. `random` returns a number in [0, 1). */
export function spawn(state: BalloonPopState, random: () => number = Math.random): void {
  state.balloons.push({
    x: RADIUS + random() * (WIDTH - 2 * RADIUS),
    y: HEIGHT + RADIUS,
    radius: RADIUS,
    speed: RISE_SPEED * (0.7 + random() * 0.8),
    colour: COLOURS[Math.floor(random() * COLOURS.length)],
  });
}

export function isHit(x: number, y: number, balloon: Balloon): boolean {
  return Math.hypot(x - balloon.x, y - balloon.y) <= balloon.radius;
}

/** Pops the topmost balloon under the click. Scores once per balloon; a miss scores nothing. */
export function pop(state: BalloonPopState, x: number, y: number): boolean {
  return popBalloon(state, x, y) !== null;
}

/** Like `pop`, but returns the balloon that was popped, or null on a miss. */
export function popBalloon(state: BalloonPopState, x: number, y: number): Balloon | null {
  if (state.phase !== 'playing') return null;
  for (let i = state.balloons.length - 1; i >= 0; i--) {
    if (isHit(x, y, state.balloons[i])) {
      const [popped] = state.balloons.splice(i, 1);
      state.score += POINTS_PER_POP;
      return popped;
    }
  }
  return null;
}

export function createEffects(): Effects {
  return { bursts: [], shakeLeft: 0 };
}

/** True when the browser asks for less motion. */
export function prefersReducedMotion(): boolean {
  return typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/** Starts the burst and shake for a popped balloon. Reduced motion shortens the burst and skips the shake. */
export function addPopEffects(effects: Effects, balloon: Balloon, reducedMotion: boolean): void {
  const duration = reducedMotion ? REDUCED_BURST_SECONDS : BURST_SECONDS;
  effects.bursts.push({
    x: balloon.x,
    y: balloon.y,
    radius: balloon.radius,
    colour: balloon.colour,
    timeLeft: duration,
    duration,
  });
  effects.shakeLeft = reducedMotion ? 0 : SHAKE_SECONDS;
}

export function stepEffects(effects: Effects, dt: number): void {
  for (const burst of effects.bursts) burst.timeLeft -= dt;
  effects.bursts = effects.bursts.filter((b) => b.timeLeft > 0);
  effects.shakeLeft = Math.max(0, effects.shakeLeft - dt);
}

/** How far to nudge the picture while the shake lasts. Always zero under reduced motion. */
export function shakeOffset(effects: Effects, reducedMotion: boolean): { x: number; y: number } {
  if (reducedMotion || effects.shakeLeft <= 0) return { x: 0, y: 0 };
  const strength = (effects.shakeLeft / SHAKE_SECONDS) * SHAKE_PIXELS;
  const phase = effects.shakeLeft * 80;
  return { x: Math.sin(phase) * strength, y: Math.cos(phase * 1.3) * strength };
}

/** Advances the round by `dt` seconds. The round ends when the timer reaches zero. */
export function step(state: BalloonPopState, dt: number, random: () => number = Math.random): void {
  if (state.phase !== 'playing') return;

  state.timeLeft = Math.max(0, state.timeLeft - dt);

  for (const balloon of state.balloons) balloon.y -= balloon.speed * dt;
  // Balloons that float away are simply lost.
  state.balloons = state.balloons.filter((b) => b.y > -b.radius);

  state.spawnTimer += dt;
  while (state.spawnTimer >= SPAWN_INTERVAL) {
    state.spawnTimer -= SPAWN_INTERVAL;
    if (state.balloons.length < MAX_BALLOONS) spawn(state, random);
  }

  if (state.timeLeft === 0) state.phase = 'over';
}

function draw(
  ctx: CanvasRenderingContext2D,
  state: BalloonPopState,
  effects: Effects,
  reducedMotion: boolean,
) {
  const { colors } = theme;
  const shake = shakeOffset(effects, reducedMotion);
  ctx.save();
  ctx.translate(shake.x, shake.y);

  ctx.fillStyle = colors.background;
  ctx.fillRect(0, 0, WIDTH, HEIGHT);

  const stripe = WIDTH / 16;
  for (let i = 0; i < 16; i++) {
    ctx.fillStyle = i % 2 === 0 ? colors.stripeA : colors.stripeB;
    ctx.fillRect(i * stripe, 0, stripe, 40);
  }

  for (const balloon of state.balloons) {
    ctx.fillStyle = colors[balloon.colour];
    ctx.beginPath();
    ctx.ellipse(balloon.x, balloon.y, balloon.radius * 0.85, balloon.radius, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = colors.muted;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(balloon.x, balloon.y + balloon.radius);
    ctx.lineTo(balloon.x, balloon.y + balloon.radius + 20);
    ctx.stroke();
  }

  for (const burst of effects.bursts) {
    const progress = 1 - burst.timeLeft / burst.duration;
    ctx.strokeStyle = colors[burst.colour];
    ctx.lineWidth = 4;
    ctx.globalAlpha = 1 - progress;
    ctx.beginPath();
    // Reduced motion keeps the ring still and just lets it fade quickly.
    const growth = reducedMotion ? 0 : progress * BURST_RADIUS_GROWTH;
    ctx.arc(burst.x, burst.y, burst.radius * (1 + growth), 0, Math.PI * 2);
    ctx.stroke();
    ctx.globalAlpha = 1;
  }

  ctx.fillStyle = colors.text;
  ctx.font = canvasFont('body', 'bold');
  ctx.textAlign = 'left';
  ctx.fillText(`Score ${state.score}`, 16, HEIGHT - 20);
  ctx.textAlign = 'right';
  ctx.fillText(`Time ${Math.ceil(state.timeLeft)}`, WIDTH - 16, HEIGHT - 20);

  if (state.phase === 'over') {
    ctx.fillStyle = colors.background;
    ctx.globalAlpha = 0.8;
    ctx.fillRect(0, 0, WIDTH, HEIGHT);
    ctx.globalAlpha = 1;
    ctx.textAlign = 'center';
    ctx.fillStyle = colors.accent;
    ctx.font = canvasFont('title', 'bold');
    ctx.fillText(`Time's up! You scored ${state.score}`, WIDTH / 2, HEIGHT / 2);
    ctx.fillStyle = colors.text;
    ctx.font = canvasFont('body');
    ctx.fillText('Click to play again', WIDTH / 2, HEIGHT / 2 + 40);
  }
  ctx.restore();
}

export const balloonPop: CarnivalGame = {
  id: 'balloon-pop',
  name: 'Balloon Pop',
  description: 'Pop as many balloons as you can in 30 seconds.',

  start(canvas) {
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Canvas 2D is not available');
    canvas.width = WIDTH;
    canvas.height = HEIGHT;

    let state = createState();
    let scoreRecorded = false;
    let effects = createEffects();
    const motionQuery =
      typeof matchMedia === 'function' ? matchMedia('(prefers-reduced-motion: reduce)') : null;
    let reducedMotion = prefersReducedMotion();
    const onMotionChange = () => {
      reducedMotion = prefersReducedMotion();
    };
    motionQuery?.addEventListener('change', onMotionChange);

    const onDown = (event: PointerEvent) => {
      if (state.phase === 'over') {
        state = createState();
        scoreRecorded = false;
        effects = createEffects();
        return;
      }
      const rect = canvas.getBoundingClientRect();
      const popped = popBalloon(
        state,
        ((event.clientX - rect.left) / rect.width) * WIDTH,
        ((event.clientY - rect.top) / rect.height) * HEIGHT,
      );
      if (popped) addPopEffects(effects, popped, reducedMotion);
    };
    canvas.addEventListener('pointerdown', onDown);

    let frame = 0;
    let last = performance.now();
    const loop = (time: number) => {
      // Cap the step so a background tab doesn't skip the round.
      const dt = Math.min((time - last) / 1000, 0.05);
      last = time;
      step(state, dt);
      stepEffects(effects, dt);
      if (state.phase === 'over' && !scoreRecorded) {
        recordScore(balloonPop.id, state.score);
        scoreRecorded = true;
      }
      draw(ctx, state, effects, reducedMotion);
      frame = requestAnimationFrame(loop);
    };
    frame = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(frame);
      canvas.removeEventListener('pointerdown', onDown);
      motionQuery?.removeEventListener('change', onMotionChange);
    };
  },
};
