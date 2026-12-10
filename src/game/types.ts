export type Suit = 'heart' | 'diamond' | 'club' | 'spade';
export type Rank = 'jack' | 'queen' | 'king';
export type CardValue = 'A' | '2' | '3' | '4' | '5' | '6' | '7' | '8' | '9' | '10' | 'J' | 'Q' | 'K';

export interface Enemy {
	id: string;
	rank: Rank;
	suit: Suit;
	maxHealth: number;
	baseAttack: number;
	/** Damage dealt so far */
	damage: number;
	/** Spade shield applied to the enemy attack */
	shield: number;
	/** Spade shield blocked by the enemy immunity, unlocked by the jester */
	blockedShield: number;
	isDead: boolean;
}

export interface GameOptions {
	maxHandSize: number;
	removeJesters: 0 | 1 | 2;
	enemyHealthBoost: number;
	enemyAttackBoost: number;
	yieldAllowed: boolean;
	/** null = no combo allowed */
	maxComboLimit: number | null;
	/** null = no animal companion allowed */
	maxCompanionCard: CardValue | null;
}

export interface AttackDraft {
	suit: Suit | null;
	value: CardValue | null;
	combo: Suit[];
	companions: Suit[];
}

export interface Reminders {
	heal: number;
	draw: number;
	perfectKill: boolean;
}

export type Screen = 'options' | 'selectEnemy' | 'fight' | 'selectValue' | 'selectCombo' | 'victory';

export interface GameState {
	screen: Screen;
	options: GameOptions;
	enemies: Enemy[];
	currentId: string | null;
	jokerActive: boolean;
	draft: AttackDraft;
	reminders: Reminders;
	history: Omit<GameState, 'history'>[];
}
