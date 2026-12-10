import { Box, Button, Flex, Heading, SimpleGrid, Text } from '@chakra-ui/react';
import { CARD_VALUES, DEFAULT_OPTIONS } from '../game/constants';
import type { GameOptions } from '../game/types';
import { useSettings } from '../settings';
import { Screen } from '../ui/Screen';
import { SettingsButton } from '../ui/SettingsSheet';
import type { ScreenProps } from './types';

type Choice<T> = { value: T; label: string };

const signed = (n: number) => (n > 0 ? `+${n}` : `${n}`);
const range = (values: number[]): Choice<number>[] => values.map((v) => ({ value: v, label: v === 0 ? '0' : signed(v) }));

interface Group<K extends keyof GameOptions> {
	key: K;
	title: string;
	hint: string;
	choices: Choice<GameOptions[K]>[];
	columns: number;
}

const GROUPS = [
	{ key: 'maxHandSize', title: 'Hand size', hint: 'Change to the maximum number of cards in hand', choices: range([-2, -1, 0, 1, 2]), columns: 5 },
	{ key: 'removeJesters', title: 'Jesters removed', hint: 'Fewer jesters makes the game harder', choices: [{ value: 0, label: 'None' }, { value: 1, label: '1' }, { value: 2, label: '2' }], columns: 3 },
	{ key: 'enemyHealthBoost', title: 'Enemy health', hint: 'Added to every enemy', choices: range([-10, -5, 0, 5, 10]), columns: 5 },
	{ key: 'enemyAttackBoost', title: 'Enemy attack', hint: 'Added to every enemy', choices: range([-5, -2, 0, 2, 5]), columns: 5 },
	{ key: 'yieldAllowed', title: 'Yield', hint: 'Whether a player can pass their turn', choices: [{ value: true, label: 'Allowed' }, { value: false, label: 'Not allowed' }], columns: 2 },
	{
		key: 'maxComboLimit',
		title: 'Combo limit',
		hint: 'Highest total for a set of same-value cards',
		choices: [{ value: null, label: 'None' }, ...[4, 6, 8, 9, 10, 12, 15, 18].map((v) => ({ value: v, label: `${v}` }))],
		columns: 5,
	},
	{
		key: 'maxCompanionCard',
		title: 'Animal companion',
		hint: 'Highest card an ace can be played with',
		choices: [{ value: null, label: 'None' }, ...CARD_VALUES.map((v) => ({ value: v, label: v }))],
		columns: 7,
	},
] as Group<keyof GameOptions>[];

const defaultLabel = (g: Group<keyof GameOptions>) => g.choices.find((c) => c.value === DEFAULT_OPTIONS[g.key])?.label;

export default function OptionsScreen({ state, dispatch }: ScreenProps) {
	const { playClick } = useSettings();
	const isDefault = GROUPS.every((g) => state.options[g.key] === DEFAULT_OPTIONS[g.key]);

	const footer = (
		<Flex gap='3'>
			<Button flex='1' onClick={() => (playClick(), dispatch({ type: 'START' }))}>
				Start the game
			</Button>
			<SettingsButton />
		</Flex>
	);

	return (
		<Screen footer={footer}>
			<Flex justify='space-between' align='end' pt='2'>
				<Box>
					<Text fontSize='sm' color='textMuted'>
						Regicide companion
					</Text>
					<Heading size='lg'>Game options</Heading>
				</Box>
				{!isDefault && (
					<Button size='md' h='40px' variant='ghost' color='accent' onClick={() => dispatch({ type: 'SET_OPTIONS', options: DEFAULT_OPTIONS })}>
						Reset
					</Button>
				)}
			</Flex>

			{GROUPS.map((group) => (
				<Box key={group.key} bg='surface' borderRadius='18px' p='4' role='group' aria-labelledby={`option-${group.key}`}>
					<Flex justify='space-between' align='baseline' gap='2' mb='1'>
						<Text fontWeight='600' id={`option-${group.key}`}>
							{group.title}
						</Text>
						<Text fontSize='xs' color='textMuted' whiteSpace='nowrap'>
							Default {defaultLabel(group)}
						</Text>
					</Flex>
					<Text fontSize='sm' color='textMuted' mb='3'>
						{group.hint}
					</Text>
					<SimpleGrid columns={group.columns} spacing='2'>
						{group.choices.map((choice) => (
							<Button
								key={String(choice.value)}
								variant='chip'
								px='1'
								fontSize={group.columns > 5 ? 'sm' : 'md'}
								aria-pressed={state.options[group.key] === choice.value}
								onClick={() => {
									playClick();
									dispatch({ type: 'SET_OPTIONS', options: { [group.key]: choice.value } });
								}}
							>
								{choice.label}
							</Button>
						))}
					</SimpleGrid>
				</Box>
			))}
		</Screen>
	);
}
