import { Box, Flex, Text } from '@chakra-ui/react';
import { Trophy } from 'lucide-react';
import { progress } from '../game/logic';
import type { GameState } from '../game/types';

export function GameHeader({ state }: { state: GameState }) {
	const pct = progress(state.enemies, state.currentId);
	return (
		<Box>
			<Flex justify='space-between' align='center' fontSize='sm' color='textMuted' mb='2'>
				<Text fontFamily='heading' fontWeight='700' letterSpacing='0.08em'>
					Regicide+
				</Text>
				<Flex align='center' gap='1.5' aria-label={`Progress ${pct} percent`}>
					<Trophy size={16} aria-hidden='true' />
					<Text fontWeight='600' color='text'>
						{pct}%
					</Text>
				</Flex>
			</Flex>
			<Box h='4px' bg='surfaceRaised' borderRadius='full' overflow='hidden'>
				<Box h='100%' w={`${pct}%`} bg='accent' borderRadius='full' transition='width 0.6s ease-out' />
			</Box>
		</Box>
	);
}
