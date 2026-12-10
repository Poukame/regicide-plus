import { describe, expect, it } from 'vitest';
import { gameReducer, initialState, type GameAction } from './reducer';
import { availableValues, comboChoices, companionChoices, enemyAttack, enemyHealth, progress } from './logic';
import type { GameState } from './types';

const run = (state: GameState, ...actions: GameAction[]) => actions.reduce(gameReducer, state);
const current = (s: GameState) => s.enemies.find((e) => e.id === s.currentId)!;
const fight = (id = 'jack-heart') => run(initialState(), { type: 'START' }, { type: 'SELECT_ENEMY', id });
const attack = (s: GameState, suit: any, value: any, extra: GameAction[] = []) =>
	run(s, { type: 'PICK_SUIT', suit }, { type: 'PICK_VALUE', value }, ...extra, { type: 'ATTACK' });

describe('attaque', () => {
	it('inflige la valeur de la carte', () => {
		const s = attack(fight(), 'diamond', '7');
		expect(enemyHealth(current(s))).toBe(13);
		expect(s.reminders.draw).toBe(7);
	});

	it('double les dégâts avec un trèfle', () => {
		const s = attack(fight(), 'club', '5');
		expect(enemyHealth(current(s))).toBe(10);
	});

	it("le pique réduit l'attaque ennemie", () => {
		const s = attack(fight(), 'spade', '4');
		expect(enemyAttack(current(s), s.jokerActive)).toBe(6);
	});

	it("l'immunité bloque le pouvoir de la couleur de l'ennemi", () => {
		const s = attack(fight('jack-club'), 'club', '5');
		expect(enemyHealth(current(s))).toBe(15);
	});

	it('le joker lève l’immunité et applique les piques bloqués', () => {
		let s = attack(fight('jack-spade'), 'spade', '6');
		expect(enemyAttack(current(s), s.jokerActive)).toBe(10);
		s = run(s, { type: 'TOGGLE_JOKER' });
		expect(enemyAttack(current(s), s.jokerActive)).toBe(4);
		s = run(s, { type: 'TOGGLE_JOKER' });
		expect(enemyAttack(current(s), s.jokerActive)).toBe(10);
	});

	it('combo : additionne les cartes', () => {
		const s = attack(fight(), 'diamond', '3', [{ type: 'TOGGLE_COMBO', suit: 'spade' }]);
		expect(enemyHealth(current(s))).toBe(14);
		expect(enemyAttack(current(s), false)).toBe(4);
	});

	it('compagnon : ajoute 1 et son pouvoir', () => {
		const s = attack(fight(), 'diamond', '8', [{ type: 'TOGGLE_COMPANION', suit: 'club' }]);
		expect(enemyHealth(current(s))).toBe(2);
	});
});

describe('mort et progression', () => {
	it('perfect kill à 0 PV puis ennemi suivant', () => {
		let s = attack(fight(), 'spade', '10');
		s = attack(s, 'diamond', '10');
		expect(current(s).isDead).toBe(true);
		expect(s.reminders.perfectKill).toBe(true);
		s = run(s, { type: 'NEXT_ENEMY' });
		expect(s.screen).toBe('selectEnemy');
		expect(s.reminders.perfectKill).toBe(true);
	});

	it('victoire après 12 ennemis', () => {
		let s = run(initialState(), { type: 'START' });
		for (const e of [...s.enemies]) s = run(s, { type: 'SELECT_ENEMY', id: e.id }, { type: 'INSTA_KILL' }, { type: 'NEXT_ENEMY' });
		expect(s.screen).toBe('victory');
		expect(progress(s.enemies, null)).toBe(100);
	});

	it('progression sans double comptage', () => {
		const s = attack(fight(), 'diamond', '10');
		expect(progress(s.enemies, s.currentId)).toBe(Math.round((100 * 10) / 360));
	});

	it('cartes disponibles selon les figures vaincues', () => {
		let s = fight();
		expect(availableValues(s.enemies)).not.toContain('J');
		s = run(s, { type: 'INSTA_KILL' });
		expect(availableValues(s.enemies)).toContain('J');
		expect(availableValues(s.enemies)).not.toContain('Q');
	});
});

describe('limites', () => {
	it('limite de combo', () => {
		let s = run(fight(), { type: 'PICK_SUIT', suit: 'heart' }, { type: 'PICK_VALUE', value: '4' });
		expect(comboChoices(s.draft, s.options).every((c) => c.enabled)).toBe(true);
		s = run(s, { type: 'TOGGLE_COMBO', suit: 'club' });
		expect(comboChoices(s.draft, s.options).filter((c) => c.enabled).map((c) => c.suit)).toEqual(['club']);
		const six = run(fight(), { type: 'PICK_SUIT', suit: 'heart' }, { type: 'PICK_VALUE', value: '6' });
		expect(comboChoices(six.draft, six.options)).toEqual([]);
	});

	it('pas de combo si option désactivée', () => {
		const s = run(fight(), { type: 'SET_OPTIONS', options: { maxComboLimit: null } }, { type: 'PICK_SUIT', suit: 'heart' }, { type: 'PICK_VALUE', value: '2' });
		expect(comboChoices(s.draft, s.options)).toEqual([]);
	});

	it('un seul compagnon, désélectionnable', () => {
		let s = run(fight(), { type: 'PICK_SUIT', suit: 'heart' }, { type: 'PICK_VALUE', value: '9' }, { type: 'TOGGLE_COMPANION', suit: 'club' });
		const choices = companionChoices(s.draft, s.options);
		expect(choices.filter((c) => c.enabled).map((c) => c.suit)).toEqual(['club']);
		s = run(s, { type: 'TOGGLE_COMPANION', suit: 'club' });
		expect(companionChoices(s.draft, s.options).every((c) => c.enabled)).toBe(true);
	});

	it('limite de compagnon', () => {
		const s = run(fight(), { type: 'SET_OPTIONS', options: { maxCompanionCard: '5' } }, { type: 'PICK_SUIT', suit: 'heart' }, { type: 'PICK_VALUE', value: '7' });
		expect(companionChoices(s.draft, s.options)).toEqual([]);
	});

	it('boosts de vie et d’attaque', () => {
		const s = run(initialState(), { type: 'SET_OPTIONS', options: { enemyHealthBoost: 5, enemyAttackBoost: -2 } });
		expect(s.enemies[0].maxHealth).toBe(25);
		expect(s.enemies[11].baseAttack).toBe(18);
	});
});

describe('annuler', () => {
	it('restaure l’état avant l’attaque, même après un kill', () => {
		let s = attack(fight(), 'diamond', '10');
		s = attack(s, 'club', '9');
		s = run(s, { type: 'NEXT_ENEMY' });
		expect(s.screen).toBe('selectEnemy');
		s = run(s, { type: 'UNDO' });
		expect(s.screen).toBe('fight');
		expect(enemyHealth(current(s))).toBe(10);
		s = run(s, { type: 'UNDO' });
		expect(enemyHealth(current(s))).toBe(20);
		expect(s.history).toHaveLength(0);
	});
});
