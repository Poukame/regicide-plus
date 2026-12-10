import { Box, Button, Flex, Grid, Heading, SimpleGrid, Text } from '@chakra-ui/react';
import { Check } from 'lucide-react';
import { attackTotal, comboChoices, companionChoices, type ComboChoice } from '../game/logic';
import type { Suit } from '../game/types';
import { useSettings } from '../settings';
import { CardLabel, SUIT_NAME } from '../ui/cards';
import { GameHeader } from '../ui/GameHeader';
import { Screen } from '../ui/Screen';
import type { ScreenProps } from './types';

export default function SelectComboScreen({ state, dispatch }: ScreenProps) {
	const { playClick } = useSettings();
	const { draft, options } = state;
	const combos = comboChoices(draft, options);
	const companions = companionChoices(draft, options);
	const total = attackTotal(draft);
	const played: { value: string; suit: Suit }[] = [
		{ value: draft.value!, suit: draft.suit! },
		...draft.combo.map((suit) => ({ value: draft.value!, suit })),
		...draft.companions.map((suit) => ({ value: 'A', suit })),
	];

	const footer = (
		<Grid templateColumns='2fr 1fr' gap='3'>
			<Button leftIcon={<Check size={20} />} onClick={() => (playClick(), dispatch({ type: 'ATTACK' }))}>
				Attack for {total}
			</Button>
			<Button variant='soft' onClick={() => (playClick('back'), dispatch({ type: 'CANCEL_ATTACK' }))}>
				Cancel
			</Button>
		</Grid>
	);

	return (
		<Screen header={<GameHeader state={state} />} footer={footer}>
			<Box bg='surface' borderRadius='18px' p='4'>
				<Text fontSize='sm' color='textMuted' mb='2'>
					Cards played
				</Text>
				<Flex gap='2' wrap='wrap' fontSize='24px'>
					{played.map((c) => (
						<Box key={`${c.value}${c.suit}`} bg='cardFace' border='1px solid' borderColor='border' borderRadius='10px' px='3' py='2'>
							<CardLabel value={c.value} suit={c.suit} />
						</Box>
					))}
				</Flex>
			</Box>

			{companions.length > 0 && (
				<Section title='Animal companion' hint='Add an ace to your card.'>
					<ChoiceGrid choices={companions} value='A' onToggle={(suit) => (playClick(), dispatch({ type: 'TOGGLE_COMPANION', suit }))} />
				</Section>
			)}

			{combos.length > 0 && (
				<Section title='Combo' hint={`Same-value cards, up to ${options.maxComboLimit} in total.`}>
					<ChoiceGrid choices={combos} value={draft.value!} onToggle={(suit) => (playClick(), dispatch({ type: 'TOGGLE_COMBO', suit }))} />
				</Section>
			)}

			{companions.length === 0 && combos.length === 0 && (
				<Text fontSize='sm' color='textMuted'>
					No companion or combo possible with this card.
				</Text>
			)}
		</Screen>
	);
}

function Section({ title, hint, children }: { title: string; hint: string; children: React.ReactNode }) {
	return (
		<Box>
			<Heading size='sm' mb='1'>
				{title}
			</Heading>
			<Text fontSize='sm' color='textMuted' mb='3'>
				{hint}
			</Text>
			{children}
		</Box>
	);
}

function ChoiceGrid({ choices, value, onToggle }: { choices: ComboChoice[]; value: string; onToggle: (suit: Suit) => void }) {
	return (
		<SimpleGrid columns={4} spacing='3'>
			{choices.map((c) => (
				<Button
					key={c.suit}
					variant='card'
					h='64px'
					fontSize='24px'
					aria-pressed={c.selected}
					aria-label={`${value} of ${SUIT_NAME[c.suit]}`}
					isDisabled={!c.enabled}
					onClick={() => onToggle(c.suit)}
					sx={{ '&[aria-pressed=true] span': { color: 'onAccent' } }}
				>
					<CardLabel value={value} suit={c.suit} />
				</Button>
			))}
		</SimpleGrid>
	);
}
