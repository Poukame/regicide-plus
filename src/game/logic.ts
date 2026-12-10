import { CARD_DAMAGE, CARD_VALUES, ENEMY_STATS, RANKS, SUITS } from './constants';
import type { AttackDraft, CardValue, Enemy, GameOptions, Suit } from './types';

export function createEnemies(options: GameOptions): Enemy[] {
	return RANKS.flatMap((rank) =>
		SUITS.map((suit) => ({
			id: `${rank}-${suit}`,
			rank,
			suit,
			maxHealth: ENEMY_STATS[rank].health + options.enemyHealthBoost,
			baseAttack: ENEMY_STATS[rank].attack + options.enemyAttackBoost,
			damage: 0,
			shield: 0,
			blockedShield: 0,
			isDead: false,
		}))
	);
}

export const enemyHealth = (e: Enemy) => e.maxHealth - e.damage;

export const enemyAttack = (e: Enemy, jokerActive: boolean) =>
	Math.max(0, e.baseAttack - e.shield - (jokerActive ? e.blockedShield : 0));

export const deadCount = (enemies: Enemy[]) => enemies.filter((e) => e.isDead).length;

/** The 4 enemies of the current castle tier (jacks, then queens, then kings) */
export function currentTier(enemies: Enemy[]): Enemy[] {
	const tier = Math.min(2, Math.floor(deadCount(enemies) / 4));
	return enemies.slice(tier * 4, tier * 4 + 4);
}

/** Card values the player can hold: defeated face cards join the Tavern deck */
export function availableValues(enemies: Enemy[]): CardValue[] {
	const dead = (rank: Enemy['rank']) => enemies.some((e) => e.rank === rank && e.isDead);
	const excluded: CardValue[] = dead('king') ? [] : dead('queen') ? ['K'] : dead('jack') ? ['Q', 'K'] : ['J', 'Q', 'K'];
	return CARD_VALUES.filter((v) => !excluded.includes(v));
}

/** Whether a value can be played as a combo (sets of the same number) */
export function canCombo(value: CardValue | null, options: GameOptions): boolean {
	if (!value || options.maxComboLimit === null) return false;
	if (value === 'A' || value === 'J' || value === 'Q' || value === 'K') return false;
	return CARD_DAMAGE[value] * 2 <= options.maxComboLimit;
}

export function canPlayCompanion(value: CardValue | null, options: GameOptions): boolean {
	if (!value || options.maxCompanionCard === null) return false;
	return CARD_VALUES.indexOf(value) <= CARD_VALUES.indexOf(options.maxCompanionCard);
}

export function attackTotal(draft: AttackDraft): number {
	if (!draft.value) return 0;
	const base = CARD_DAMAGE[draft.value];
	return base + draft.combo.length * base + draft.companions.length;
}

export interface ComboChoice {
	suit: Suit;
	selected: boolean;
	enabled: boolean;
}

export function comboChoices(draft: AttackDraft, options: GameOptions): ComboChoice[] {
	if (!canCombo(draft.value, options) || draft.companions.length > 0) return [];
	const base = CARD_DAMAGE[draft.value!];
	const limit = options.maxComboLimit!;
	return SUITS.filter((s) => s !== draft.suit).map((suit) => {
		const selected = draft.combo.includes(suit);
		return { suit, selected, enabled: selected || base * (draft.combo.length + 2) <= limit };
	});
}

export function companionChoices(draft: AttackDraft, options: GameOptions): ComboChoice[] {
	if (!canPlayCompanion(draft.value, options) || draft.combo.length > 0) return [];
	const baseIsAce = draft.value === 'A';
	return SUITS.filter((s) => !(baseIsAce && s === draft.suit)).map((suit) => {
		const selected = draft.companions.includes(suit);
		const full = !baseIsAce && draft.companions.length >= 1;
		return { suit, selected, enabled: selected || !full };
	});
}

export interface AttackResult {
	damage: number;
	shield: number;
	blockedShield: number;
	heal: number;
	draw: number;
}

export function resolveAttack(enemy: Enemy, draft: AttackDraft, jokerActive: boolean): AttackResult {
	const total = attackTotal(draft);
	const played = [draft.suit, ...draft.combo, ...draft.companions].filter((s): s is Suit => s !== null);
	const active = played.filter((s) => jokerActive || s !== enemy.suit);
	const has = (s: Suit) => active.includes(s);
	const blocked = enemy.suit === 'spade' && !jokerActive && played.includes('spade');

	return {
		damage: has('club') ? total * 2 : total,
		shield: has('spade') ? total : 0,
		blockedShield: blocked ? total : 0,
		heal: has('heart') ? total : 0,
		draw: has('diamond') ? total : 0,
	};
}

/** Progress towards victory, in % of the total enemy health */
export function progress(enemies: Enemy[], currentId: string | null): number {
	const total = enemies.reduce((acc, e) => acc + e.maxHealth, 0);
	const done = enemies.reduce((acc, e) => {
		if (e.isDead) return acc + e.maxHealth;
		if (e.id === currentId) return acc + Math.min(e.maxHealth, Math.max(0, e.damage));
		return acc;
	}, 0);
	return total > 0 ? Math.round((100 * done) / total) : 0;
}
