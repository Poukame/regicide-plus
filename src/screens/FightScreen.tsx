import { Box, Button, Flex, Grid, IconButton, SimpleGrid, Text, Wrap } from '@chakra-ui/react';
import { Flag, Hand, Layers, PawPrint, Skull, Undo2 } from 'lucide-react';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { SUITS } from '../game/constants';
import { currentTier, enemyAttack, enemyHealth } from '../game/logic';
import { useSettings } from '../settings';
import { EnemyImage, enemyName, SUIT_NAME, SuitGlyph } from '../ui/cards';
import { GameHeader } from '../ui/GameHeader';
import { Screen } from '../ui/Screen';
import { SettingsButton } from '../ui/SettingsSheet';
import { useAnimatedNumber } from '../ui/useAnimatedNumber';
import type { ScreenProps } from './types';

const LANDSCAPE = '@media (orientation: landscape) and (max-height: 540px)';

export default function FightScreen({ state, dispatch }: ScreenProps) {
	const { settings, playClick } = useSettings();
	const enemy = state.enemies.find((e) => e.id === state.currentId);
	const health = useAnimatedNumber(enemy ? Math.max(0, enemyHealth(enemy)) : 0);
	const attack = useAnimatedNumber(enemy ? enemyAttack(enemy, state.jokerActive) : 0);
	const [killArmed, setKillArmed] = useState(false);
	const disarmTimer = useRef<number>();

	const isDead = enemy?.isDead ?? false;

	useEffect(() => {
		if (!isDead) return;
		const t = window.setTimeout(() => dispatch({ type: 'NEXT_ENEMY' }), 1300);
		return () => window.clearTimeout(t);
	}, [isDead, dispatch]);

	useEffect(() => () => window.clearTimeout(disarmTimer.current), []);

	if (!enemy) return null;

	const queue = currentTier(state.enemies).filter((e) => !e.isDead && e.id !== enemy.id);
	const { options, reminders } = state;
	const jokerAvailable = options.removeJesters < 2;
	const hasReminders = settings.showReminders && (reminders.heal > 0 || reminders.draw > 0 || reminders.perfectKill);

	const onKill = () => {
		if (!killArmed) {
			setKillArmed(true);
			disarmTimer.current = window.setTimeout(() => setKillArmed(false), 3000);
			return;
		}
		window.clearTimeout(disarmTimer.current);
		setKillArmed(false);
		playClick();
		dispatch({ type: 'INSTA_KILL' });
	};

	const footer = (
		<Flex direction='column' gap='3'>
			<SimpleGrid columns={4} spacing='3'>
				{SUITS.map((suit) => (
					<Button
						key={suit}
						variant='card'
						h='68px'
						fontSize='34px'
						aria-label={`Attack with ${SUIT_NAME[suit]}`}
						isDisabled={isDead}
						onClick={() => (playClick(), dispatch({ type: 'PICK_SUIT', suit }))}
					>
						<SuitGlyph suit={suit} />
					</Button>
				))}
			</SimpleGrid>
			<Grid templateColumns={jokerAvailable ? '2fr 1fr 1fr' : '1fr 1fr'} gap='3'>
				{jokerAvailable && (
					<Button
						variant={state.jokerActive ? 'solid' : 'soft'}
						aria-pressed={state.jokerActive}
						isDisabled={isDead}
						onClick={() => (playClick(), dispatch({ type: 'TOGGLE_JOKER' }))}
					>
						{state.jokerActive ? 'Jester played' : 'Play jester'}
					</Button>
				)}
				<IconButton
					aria-label='Undo last action'
					variant='soft'
					icon={<Undo2 size={22} />}
					isDisabled={state.history.length === 0}
					onClick={() => (playClick('back'), dispatch({ type: 'UNDO' }))}
				/>
				<SettingsButton
					onRestart={() => dispatch({ type: 'RESTART', to: 'selectEnemy' })}
					onNewOptions={() => dispatch({ type: 'RESTART', to: 'options' })}
				/>
			</Grid>
		</Flex>
	);

	return (
		<Screen header={<GameHeader state={state} />} footer={footer}>
			<Grid
				gap='4'
				templateAreas={`'enemy' 'stats' 'info'`}
				sx={{ [LANDSCAPE]: { gridTemplateAreas: `'enemy stats' 'enemy info'`, gridTemplateColumns: 'auto 1fr', alignItems: 'start' } }}
			>
				<Flex gridArea='enemy' direction='column' align='center' gap='2'>
					<Flex align='center' justify='center' gap='3' w='100%'>
						<Flex direction='column' gap='2' w='34px' aria-label='Next enemies'>
							{queue.map((e) => (
								<EnemyImage key={e.id} enemy={e} w='34px' h='48px' borderRadius='5px' opacity='0.45' />
							))}
						</Flex>
						<Box position='relative'>
							<EnemyImage
								enemy={enemy}
								w={{ base: '132px', sm: '150px' }}
								h={{ base: '188px', sm: '214px' }}
								sx={{ [LANDSCAPE]: { w: '120px', h: '170px' } }}
								border='3px solid'
								borderColor={state.jokerActive ? 'accent' : 'transparent'}
								filter={isDead ? 'grayscale(1)' : undefined}
								opacity={isDead ? 0.5 : 1}
								transition='opacity 0.4s, filter 0.4s'
							/>
							{isDead && (
								<Flex position='absolute' inset='0' align='center' justify='center'>
									<Text bg='accent' color='onAccent' px='3' py='1' borderRadius='full' fontFamily='heading' fontWeight='700' fontSize='sm'>
										Defeated
									</Text>
								</Flex>
							)}
						</Box>
						<Box w='34px' />
					</Flex>
					<Text fontFamily='heading' fontWeight='700' letterSpacing='0.06em' color='accent' textAlign='center'>
						{enemyName(enemy)}
					</Text>
					<Text fontSize='xs' color='textMuted' minH='18px'>
						{state.jokerActive ? `Immunity cancelled` : `Immune to ${SUIT_NAME[enemy.suit].toLowerCase()}`}
					</Text>
					<Button
						size='md'
						h='40px'
						variant={killArmed ? 'solid' : 'ghost'}
						color={killArmed ? 'onAccent' : 'textMuted'}
						bg={killArmed ? 'danger' : undefined}
						leftIcon={<Skull size={18} />}
						isDisabled={isDead}
						onClick={onKill}
					>
						{killArmed ? 'Tap again to defeat' : 'Defeat instantly'}
					</Button>
				</Flex>

				<SimpleGrid gridArea='stats' columns={2} spacing='3'>
					<StatTile label='Health' value={health} color='health' />
					<StatTile label='Attack' value={attack} color='text' />
				</SimpleGrid>

				<Flex gridArea='info' direction='column' gap='3'>
					{hasReminders && (
						<Wrap spacing='2' aria-live='polite'>
							{reminders.perfectKill && <Chip bg='surfaceRaised' color='text'>Perfect kill: put the enemy on top of the Tavern deck</Chip>}
							{reminders.draw > 0 && <Chip bg='chipDrawBg' color='chipDrawText'>♦ Draw {reminders.draw} cards</Chip>}
							{reminders.heal > 0 && <Chip bg='chipHealBg' color='chipHealText'>♥ Heal {reminders.heal} cards</Chip>}
						</Wrap>
					)}
					<Wrap spacing='3' fontSize='xs' color='textMuted'>
						<Rule icon={<Hand size={14} />} label={`Hand ${options.maxHandSize > 0 ? '+' : ''}${options.maxHandSize === 0 ? 'default' : options.maxHandSize}`} />
						<Rule icon={<Flag size={14} />} label={options.yieldAllowed ? 'Yield allowed' : 'No yield'} />
						<Rule icon={<PawPrint size={14} />} label={options.maxCompanionCard ? `Companion up to ${options.maxCompanionCard}` : 'No companion'} />
						<Rule icon={<Layers size={14} />} label={options.maxComboLimit ? `Combo up to ${options.maxComboLimit}` : 'No combo'} />
					</Wrap>
				</Flex>
			</Grid>
		</Screen>
	);
}

function StatTile({ label, value, color }: { label: string; value: number; color: string }) {
	return (
		<Box bg='surface' borderRadius='16px' py='3' textAlign='center'>
			<Text fontSize='xs' fontWeight='600' letterSpacing='0.12em' textTransform='uppercase' color='textMuted'>
				{label}
			</Text>
			<Text fontFamily='heading' fontWeight='700' fontSize='52px' lineHeight='1.1' color={color}>
				{value}
			</Text>
		</Box>
	);
}

function Chip({ children, bg, color }: { children: ReactNode; bg: string; color: string }) {
	return (
		<Text as='span' bg={bg} color={color} fontSize='sm' fontWeight='500' px='3' py='1.5' borderRadius='12px'>
			{children}
		</Text>
	);
}

function Rule({ icon, label }: { icon: ReactNode; label: string }) {
	return (
		<Flex as='span' align='center' gap='1'>
			<Box as='span' aria-hidden='true'>
				{icon}
			</Box>
			{label}
		</Flex>
	);
}
