import type { CardValue, GameOptions, Rank, Suit } from './types';

export const SUITS: Suit[] = ['heart', 'diamond', 'club', 'spade'];
export const RANKS: Rank[] = ['jack', 'queen', 'king'];
export const CARD_VALUES: CardValue[] = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];

export const CARD_DAMAGE: Record<CardValue, number> = {
	A: 1, '2': 2, '3': 3, '4': 4, '5': 5, '6': 6, '7': 7, '8': 8, '9': 9, '10': 10, J: 10, Q: 15, K: 20,
};

export const ENEMY_STATS: Record<Rank, { health: number; attack: number }> = {
	jack: { health: 20, attack: 10 },
	queen: { health: 30, attack: 15 },
	king: { health: 40, attack: 20 },
};

export const RED_SUITS: Suit[] = ['heart', 'diamond'];

export const DEFAULT_OPTIONS: GameOptions = {
	maxHandSize: 0,
	removeJesters: 0,
	enemyHealthBoost: 0,
	enemyAttackBoost: 0,
	yieldAllowed: true,
	maxComboLimit: 10,
	maxCompanionCard: 'K',
};
