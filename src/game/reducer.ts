import { DEFAULT_OPTIONS } from './constants';
import { createEnemies, deadCount, enemyHealth, resolveAttack } from './logic';
import type { AttackDraft, CardValue, GameOptions, GameState, Reminders, Suit } from './types';

const EMPTY_DRAFT: AttackDraft = { suit: null, value: null, combo: [], companions: [] };
const NO_REMINDERS: Reminders = { heal: 0, draw: 0, perfectKill: false };
const MAX_HISTORY = 50;

export type GameAction =
	| { type: 'SET_OPTIONS'; options: Partial<GameOptions> }
	| { type: 'START' }
	| { type: 'SELECT_ENEMY'; id: string }
	| { type: 'PICK_SUIT'; suit: Suit }
	| { type: 'PICK_VALUE'; value: CardValue }
	| { type: 'TOGGLE_COMBO'; suit: Suit }
	| { type: 'TOGGLE_COMPANION'; suit: Suit }
	| { type: 'CANCEL_ATTACK' }
	| { type: 'ATTACK' }
	| { type: 'TOGGLE_JOKER' }
	| { type: 'INSTA_KILL' }
	| { type: 'NEXT_ENEMY' }
	| { type: 'UNDO' }
	| { type: 'RESTART'; to: 'selectEnemy' | 'options' };

export function initialState(options: GameOptions = DEFAULT_OPTIONS): GameState {
	return {
		screen: 'options',
		options,
		enemies: createEnemies(options),
		currentId: null,
		jokerActive: false,
		draft: EMPTY_DRAFT,
		reminders: NO_REMINDERS,
		history: [],
	};
}

/** Saves the state as it was on the fight screen, before the action */
function snapshot(state: GameState): GameState {
	const { history, ...rest } = state;
	const saved = { ...rest, screen: 'fight' as const, draft: EMPTY_DRAFT };
	return { ...state, history: [...history, saved].slice(-MAX_HISTORY) };
}

const toggle = (list: Suit[], suit: Suit) => (list.includes(suit) ? list.filter((s) => s !== suit) : [...list, suit]);

export function gameReducer(state: GameState, action: GameAction): GameState {
	switch (action.type) {
		case 'SET_OPTIONS': {
			const options = { ...state.options, ...action.options };
			return { ...state, options, enemies: createEnemies(options) };
		}

		case 'START':
		case 'RESTART': {
			const fresh = initialState(state.options);
			return { ...fresh, screen: action.type === 'START' ? 'selectEnemy' : action.to };
		}

		case 'SELECT_ENEMY':
			return { ...state, currentId: action.id, jokerActive: false, draft: EMPTY_DRAFT, screen: 'fight' };

		case 'PICK_SUIT':
			return { ...state, draft: { ...EMPTY_DRAFT, suit: action.suit }, reminders: NO_REMINDERS, screen: 'selectValue' };

		case 'PICK_VALUE':
			return { ...state, draft: { ...state.draft, value: action.value }, screen: 'selectCombo' };

		case 'TOGGLE_COMBO':
			return { ...state, draft: { ...state.draft, combo: toggle(state.draft.combo, action.suit) } };

		case 'TOGGLE_COMPANION':
			return { ...state, draft: { ...state.draft, companions: toggle(state.draft.companions, action.suit) } };

		case 'CANCEL_ATTACK':
			return { ...state, draft: EMPTY_DRAFT, screen: 'fight' };

		case 'ATTACK': {
			const enemy = state.enemies.find((e) => e.id === state.currentId);
			if (!enemy || !state.draft.value) return state;
			const saved = snapshot(state);
			const r = resolveAttack(enemy, state.draft, state.jokerActive);
			const hit = {
				...enemy,
				damage: enemy.damage + r.damage,
				shield: enemy.shield + r.shield,
				blockedShield: enemy.blockedShield + r.blockedShield,
			};
			const health = enemyHealth(hit);
			hit.isDead = health <= 0;
			return {
				...saved,
				enemies: state.enemies.map((e) => (e.id === hit.id ? hit : e)),
				draft: EMPTY_DRAFT,
				reminders: { heal: r.heal, draw: r.draw, perfectKill: health === 0 },
				screen: 'fight',
			};
		}

		case 'TOGGLE_JOKER':
			return { ...state, jokerActive: !state.jokerActive, draft: EMPTY_DRAFT, reminders: NO_REMINDERS };

		case 'INSTA_KILL': {
			if (!state.currentId) return state;
			const saved = snapshot(state);
			return {
				...saved,
				enemies: state.enemies.map((e) => (e.id === state.currentId ? { ...e, isDead: true } : e)),
				reminders: NO_REMINDERS,
			};
		}

		case 'NEXT_ENEMY': {
			const done = deadCount(state.enemies) === state.enemies.length;
			return { ...state, currentId: null, jokerActive: false, screen: done ? 'victory' : 'selectEnemy' };
		}

		case 'UNDO': {
			const previous = state.history[state.history.length - 1];
			if (!previous) return state;
			return { ...previous, history: state.history.slice(0, -1) };
		}
	}
}
