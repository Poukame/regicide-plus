import { Box, Button, Heading, SimpleGrid, Text } from '@chakra-ui/react';
import { availableValues } from '../game/logic';
import { useSettings } from '../settings';
import { SUIT_NAME, SuitGlyph, suitColor } from '../ui/cards';
import { GameHeader } from '../ui/GameHeader';
import { Screen } from '../ui/Screen';
import type { ScreenProps } from './types';

export default function SelectValueScreen({ state, dispatch }: ScreenProps) {
	const { playClick } = useSettings();
	const suit = state.draft.suit!;
	const values = availableValues(state.enemies);

	const footer = (
		<Button w='100%' variant='soft' onClick={() => (playClick('back'), dispatch({ type: 'CANCEL_ATTACK' }))}>
			Cancel
		</Button>
	);

	return (
		<Screen header={<GameHeader state={state} />} footer={footer}>
			<Box>
				<Heading size='md' display='flex' alignItems='center' gap='2'>
					<SuitGlyph suit={suit} fontSize='28px' /> Which card?
				</Heading>
				<Text fontSize='sm' color='textMuted' mt='1'>
					Value of the {SUIT_NAME[suit].toLowerCase().slice(0, -1)} you play.
				</Text>
			</Box>
			<SimpleGrid columns={4} spacing='3'>
				{values.map((value) => (
					<Button
						key={value}
						variant='card'
						h='72px'
						fontSize='28px'
						color={suitColor(suit)}
						onClick={() => (playClick(), dispatch({ type: 'PICK_VALUE', value }))}
					>
						{value}
					</Button>
				))}
			</SimpleGrid>
		</Screen>
	);
}
