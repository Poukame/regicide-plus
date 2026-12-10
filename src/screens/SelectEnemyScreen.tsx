import { Box, Button, Flex, Heading, SimpleGrid, Text } from '@chakra-ui/react';
import { Undo2 } from 'lucide-react';
import { currentTier, enemyAttack, enemyHealth } from '../game/logic';
import { useSettings } from '../settings';
import { EnemyImage, enemyName } from '../ui/cards';
import { GameHeader } from '../ui/GameHeader';
import { Screen } from '../ui/Screen';
import { SettingsButton } from '../ui/SettingsSheet';
import type { ScreenProps } from './types';

export default function SelectEnemyScreen({ state, dispatch }: ScreenProps) {
	const { playClick } = useSettings();
	const tier = currentTier(state.enemies);
	const { reminders } = state;

	const footer = (
		<Flex gap='3'>
			<Button
				flex='1'
				variant='soft'
				leftIcon={<Undo2 size={20} />}
				isDisabled={state.history.length === 0}
				onClick={() => (playClick('back'), dispatch({ type: 'UNDO' }))}
			>
				Undo last action
			</Button>
			<SettingsButton
				onRestart={() => dispatch({ type: 'RESTART', to: 'selectEnemy' })}
				onNewOptions={() => dispatch({ type: 'RESTART', to: 'options' })}
			/>
		</Flex>
	);

	return (
		<Screen header={<GameHeader state={state} />} footer={footer}>
			<Box>
				<Heading size='md'>Draw the next enemy</Heading>
				<Text fontSize='sm' color='textMuted' mt='1'>
					Tap the card revealed from the Castle deck.
				</Text>
			</Box>
			{reminders.perfectKill && (
				<Text bg='surfaceRaised' px='4' py='3' borderRadius='14px' fontSize='sm'>
					Perfect kill: put the last enemy on top of the Tavern deck.
				</Text>
			)}
			<SimpleGrid columns={2} spacing='4'>
				{tier.map((enemy) => (
					<Box
						as='button'
						key={enemy.id}
						disabled={enemy.isDead}
						aria-label={enemyName(enemy)}
						onClick={() => (playClick(), dispatch({ type: 'SELECT_ENEMY', id: enemy.id }))}
						bg='surface'
						borderRadius='18px'
						p='3'
						textAlign='center'
						transition='transform 0.1s'
						_active={{ transform: 'scale(0.97)' }}
						_disabled={{ opacity: 0.35, filter: 'grayscale(1)', cursor: 'not-allowed' }}
						_focusVisible={{ outline: '3px solid', outlineColor: 'accent' }}
					>
						<EnemyImage enemy={enemy} w='100%' maxW='120px' mx='auto' aspectRatio='5 / 7' />
						<Text fontSize='sm' fontWeight='600' mt='2'>
							{enemyName(enemy)}
						</Text>
						<Text fontSize='xs' color='textMuted'>
							{enemy.isDead ? 'Defeated' : `${enemyHealth(enemy)} health · ${enemyAttack(enemy, false)} attack`}
						</Text>
					</Box>
				))}
			</SimpleGrid>
		</Screen>
	);
}
