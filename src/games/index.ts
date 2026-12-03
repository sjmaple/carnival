import { createRegistry } from '../carnival';
import { balloonPop } from './balloon-pop/game';
import { coconutShy } from './coconut-shy/game';
import { patternMatch } from './pattern-match/game';
import { ringToss } from './ring-toss/game';
import { waterCannon } from './water-cannon/game';

/** Every game on the midway. A new game is added to this list. */
export const registry = createRegistry([
  waterCannon,
  coconutShy,
  ringToss,
  balloonPop,
  patternMatch,
]);
