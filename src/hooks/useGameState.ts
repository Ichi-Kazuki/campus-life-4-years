import { useGame } from '../stores/gameStore';
import type { GameState } from '../types/game';

/** The current game. Only call inside the game screen, where a game is guaranteed to exist. */
export function useGameState(): GameState {
  const game = useGame((s) => s.game);
  if (!game) throw new Error('useGameState used outside of an active game');
  return game;
}
