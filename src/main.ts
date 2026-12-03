import './style.css';
import { applyTheme, bestScore, type CarnivalGame } from './carnival';
import { registry } from './games';
import { startMidway } from './midway/midway';
import type { BoothSlot } from './midway/world';
import {
  PASSPORT_FILTERS,
  emptyFilterMessage,
  filterStamps,
  passportFor,
  type PassportFilter,
} from './passport/passport';

applyTheme();

const app = document.querySelector<HTMLElement>('#app')!;
let stop: (() => void) | undefined;

function bestText(game: CarnivalGame): string {
  const best = bestScore(game.id);
  return best === undefined ? 'No scores yet' : `Best: ${best}`;
}

function renderMidway() {
  document.body.dataset.view = 'midway';
  app.innerHTML = `
    <section class="midway">
      <canvas class="midway-map" aria-label="The carnival midway. Walk up to a booth to play its game."></canvas>
      <p class="midway-help">
        <kbd>WASD</kbd> or <kbd>arrows</kbd> to walk, or click where you want to go.
        <kbd>E</kbd> to play.
      </p>
      <p class="midway-credit">
        Built with
        <a href="https://tessl.io/?utm_source=carnival&amp;utm_medium=midway-credit&amp;utm_campaign=tessl-carnival" target="_blank" rel="noopener">Tessl</a>
        at
        <a href="https://tessl.io/devcon?utm_source=carnival&amp;utm_medium=midway-credit&amp;utm_campaign=tessl-carnival" target="_blank" rel="noopener">AI DevCon NYC</a>
      </p>
      <nav class="midway-guide" aria-label="Booths">
        <h2>Booths</h2>
        <ul></ul>
        <a class="passport-link" href="#/passport">Your Carnival Passport</a>
      </nav>
      <div class="booth-card" aria-live="polite" hidden>
        <h2></h2>
        <p class="description"></p>
        <p class="best"></p>
        <a class="play">Play</a>
      </div>
    </section>`;

  const guide = app.querySelector('.midway-guide ul')!;
  for (const game of registry.all()) {
    const item = document.createElement('li');
    item.innerHTML = `<a href="#/play/${game.id}"><span class="name"></span> <span class="best"></span></a>`;
    item.querySelector('.name')!.textContent = game.name;
    item.querySelector('.best')!.textContent = bestText(game);
    guide.append(item);
  }

  const card = app.querySelector<HTMLElement>('.booth-card')!;
  const showBooth = (booth: BoothSlot | undefined) => {
    const game = booth?.gameId ? registry.get(booth.gameId) : undefined;
    card.hidden = booth === undefined;
    card.classList.toggle('closed', booth !== undefined && !game);
    card.querySelector('h2')!.textContent = game?.name ?? 'Coming soon';
    card.querySelector('.description')!.textContent =
      game?.description ?? 'This booth is waiting for a game. Build one and it opens here.';
    card.querySelector('.best')!.textContent = game ? bestText(game) : '';
    const link = card.querySelector<HTMLAnchorElement>('.play')!;
    link.hidden = !game;
    if (game) link.href = `#/play/${game.id}`;
  };

  const midway = startMidway(app.querySelector('canvas')!, {
    games: registry.all(),
    onPlay: (gameId) => (location.hash = `#/play/${gameId}`),
    onReach: showBooth,
  });
  stop = midway.stop;
}

function renderGame(game: CarnivalGame) {
  document.body.dataset.view = 'game';
  app.innerHTML = `
    <section class="game">
      <div class="game-header">
        <a href="#/">← Back to the midway</a>
        <h1></h1>
      </div>
      <canvas></canvas>
    </section>`;
  app.querySelector('h1')!.textContent = game.name;
  stop = game.start(app.querySelector('canvas')!);
}

function renderPassport(filter: PassportFilter = 'all') {
  document.body.dataset.view = 'passport';
  const passport = passportFor(registry.all(), bestScore);
  app.innerHTML = `
    <section class="passport">
      <div class="game-header">
        <a href="#/">← Back to the midway</a>
        <h1>Carnival Passport</h1>
      </div>
      <p class="passport-summary"></p>
      <h2>Milestones</h2>
      <ul class="milestones"></ul>
      <h2>Booths</h2>
      <div class="passport-filters" role="group" aria-label="Filter booths"></div>
      <p class="stamps-empty" hidden></p>
      <ul class="stamps"></ul>
    </section>`;

  const total = passport.stamps.length;
  app.querySelector('.passport-summary')!.textContent =
    `You've played ${passport.playedCount} of ${total} ${total === 1 ? 'booth' : 'booths'}.`;

  const milestones = app.querySelector('.milestones')!;
  for (const milestone of passport.milestones) {
    const item = document.createElement('li');
    item.classList.toggle('earned', milestone.earned);
    item.innerHTML = `<span class="name"></span> <span class="status"></span><p class="description"></p>`;
    item.querySelector('.name')!.textContent = milestone.name;
    item.querySelector('.status')!.textContent = milestone.earned ? 'Earned' : 'Not yet';
    item.querySelector('.description')!.textContent = milestone.description;
    milestones.append(item);
  }

  const filters = app.querySelector('.passport-filters')!;
  for (const option of PASSPORT_FILTERS) {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = option[0].toUpperCase() + option.slice(1);
    button.setAttribute('aria-pressed', String(option === filter));
    button.addEventListener('click', () => renderPassport(option));
    filters.append(button);
  }

  const visible = filterStamps(passport.stamps, filter);
  const empty = app.querySelector<HTMLElement>('.stamps-empty')!;
  empty.hidden = visible.length > 0;
  empty.textContent = emptyFilterMessage(filter);

  const stamps = app.querySelector('.stamps')!;
  for (const stamp of visible) {
    const item = document.createElement('li');
    item.classList.toggle('played', stamp.played);
    item.innerHTML = `<span class="name"></span> <span class="status"></span> <span class="best"></span> <a class="play">Play</a>`;
    item.querySelector('.name')!.textContent = stamp.game.name;
    item.querySelector('.status')!.textContent = stamp.played ? 'Played' : 'Not played';
    item.querySelector('.best')!.textContent =
      stamp.best === undefined ? '' : `Best: ${stamp.best}`;
    item.querySelector<HTMLAnchorElement>('.play')!.href = `#/play/${stamp.game.id}`;
    stamps.append(item);
  }
}

function route() {
  stop?.();
  stop = undefined;

  const match = location.hash.match(/^#\/play\/([\w-]+)$/);
  const game = match ? registry.get(match[1]) : undefined;
  if (game) renderGame(game);
  else if (location.hash === '#/passport') renderPassport();
  else renderMidway();
}

window.addEventListener('hashchange', route);
route();
