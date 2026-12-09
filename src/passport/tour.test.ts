import { describe, expect, it } from 'vitest';
import { createScoreBoard, type CarnivalGame } from '../carnival';
import { registry } from '../games';
import { TOUR_STOPS, tourFor } from './tour';

function memoryStorage(initial: Record<string, string> = {}) {
  const data = new Map(Object.entries(initial));
  return {
    data,
    getItem: (key: string) => data.get(key) ?? null,
    setItem: (key: string, value: string) => void data.set(key, value),
  };
}

function game(id: string): CarnivalGame {
  return { id, name: id, description: `${id} booth`, start: () => () => {} };
}

const games = ['balloon-pop', 'ring-toss', 'coconut-shy', 'water-cannon'].map(game);
const stops = ['water-cannon', 'coconut-shy', 'ring-toss'];

function visited(tour: ReturnType<typeof tourFor>) {
  return tour.stops.filter((s) => s.visited).map((s) => s.game.id);
}

describe('carnival tour', () => {
  it('visits three booths that are on the midway', () => {
    expect(TOUR_STOPS).toHaveLength(3);
    for (const id of TOUR_STOPS) expect(registry.get(id), id).toBeDefined();
  });

  it('starts at the first stop in a fresh browser', () => {
    const tour = tourFor(games, createScoreBoard(memoryStorage()).best, stops);
    expect(tour.stops.map((s) => s.game.id)).toEqual(stops);
    expect(tour.next?.game.id).toBe('water-cannon');
    expect(tour.visitedCount).toBe(0);
    expect(tour.complete).toBe(false);
  });

  it('moves to the next stop in tour order after a finished round', () => {
    const board = createScoreBoard(memoryStorage());
    board.record('water-cannon', 10);
    expect(tourFor(games, board.best, stops).next?.game.id).toBe('coconut-shy');
    board.record('coconut-shy', 0);
    expect(tourFor(games, board.best, stops).next?.game.id).toBe('ring-toss');
  });

  it('sends the player to the earliest unvisited stop when they play out of order', () => {
    const board = createScoreBoard(memoryStorage());
    board.record('ring-toss', 10);
    const tour = tourFor(games, board.best, stops);
    expect(visited(tour)).toEqual(['ring-toss']);
    expect(tour.next?.game.id).toBe('water-cannon');
  });

  it('does not count booths off the tour', () => {
    const board = createScoreBoard(memoryStorage());
    board.record('balloon-pop', 50);
    const tour = tourFor(games, board.best, stops);
    expect(tour.visitedCount).toBe(0);
    expect(tour.next?.game.id).toBe('water-cannon');
  });

  it('picks up a returning player from scores already stored, without rewriting them', () => {
    const stored = JSON.stringify([
      { gameId: 'water-cannon', score: 120, at: 1 },
      { gameId: 'coconut-shy', score: 30, at: 2 },
    ]);
    const storage = memoryStorage({ 'tessl-carnival:scores': stored });
    const tour = tourFor(games, createScoreBoard(storage).best, stops);
    expect(visited(tour)).toEqual(['water-cannon', 'coconut-shy']);
    expect(tour.next?.game.id).toBe('ring-toss');
    expect(storage.data.get('tessl-carnival:scores')).toBe(stored);
  });

  it('keeps progress across a reload of the same storage', () => {
    const storage = memoryStorage();
    createScoreBoard(storage).record('water-cannon', 10);
    createScoreBoard(storage).record('coconut-shy', 10);
    const tour = tourFor(games, createScoreBoard(storage).best, stops);
    expect(tour.visitedCount).toBe(2);
    expect(tour.next?.game.id).toBe('ring-toss');
  });

  it('is complete once every stop has a finished round', () => {
    const board = createScoreBoard(memoryStorage());
    for (const id of stops) board.record(id, 5);
    const tour = tourFor(games, board.best, stops);
    expect(tour.complete).toBe(true);
    expect(tour.next).toBeUndefined();
    expect(tour.visitedCount).toBe(3);
  });

  it('skips stops whose booth is not registered', () => {
    const board = createScoreBoard(memoryStorage());
    const tour = tourFor(games, board.best, ['retired-booth', 'ring-toss']);
    expect(tour.stops.map((s) => s.game.id)).toEqual(['ring-toss']);
    board.record('ring-toss', 1);
    expect(tourFor(games, board.best, ['retired-booth', 'ring-toss']).complete).toBe(true);
  });

  it('is never complete with no stops on the midway', () => {
    const tour = tourFor([], createScoreBoard(memoryStorage()).best, stops);
    expect(tour.complete).toBe(false);
    expect(tour.next).toBeUndefined();
  });
});
