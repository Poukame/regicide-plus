import { Box, Image, Text, type BoxProps } from '@chakra-ui/react';
import { RED_SUITS } from '../game/constants';
import type { Enemy, Rank, Suit } from '../game/types';
import JC from '../assets/images/JC.svg';
import JD from '../assets/images/JD.svg';
import JH from '../assets/images/JH.svg';
import JS from '../assets/images/JS.svg';
import QC from '../assets/images/QC.svg';
import QD from '../assets/images/QD.svg';
import QH from '../assets/images/QH.svg';
import QS from '../assets/images/QS.svg';
import KC from '../assets/images/KC.svg';
import KD from '../assets/images/KD.svg';
import KH from '../assets/images/KH.svg';
import KS from '../assets/images/KS.svg';

const IMAGES: Record<string, string> = {
	'jack-club': JC, 'jack-diamond': JD, 'jack-heart': JH, 'jack-spade': JS,
	'queen-club': QC, 'queen-diamond': QD, 'queen-heart': QH, 'queen-spade': QS,
	'king-club': KC, 'king-diamond': KD, 'king-heart': KH, 'king-spade': KS,
};

export const SUIT_GLYPH: Record<Suit, string> = { heart: '♥', diamond: '♦', club: '♣', spade: '♠' };
export const SUIT_NAME: Record<Suit, string> = { heart: 'Hearts', diamond: 'Diamonds', club: 'Clubs', spade: 'Spades' };
const RANK_NAME: Record<Rank, string> = { jack: 'Jack', queen: 'Queen', king: 'King' };

export const suitColor = (suit: Suit) => (RED_SUITS.includes(suit) ? 'suitRed' : 'suitBlack');
export const enemyName = (e: Enemy) => `${RANK_NAME[e.rank]} of ${SUIT_NAME[e.suit]}`;

export function SuitGlyph({ suit, ...props }: { suit: Suit } & BoxProps) {
	return (
		<Box as='span' color={suitColor(suit)} aria-hidden='true' lineHeight='1' {...props}>
			{SUIT_GLYPH[suit]}
		</Box>
	);
}

/** Card value + suit, as printed in the corner of a playing card */
export function CardLabel({ value, suit }: { value: string; suit: Suit | null }) {
	return (
		<Text as='span' fontFamily='heading' fontWeight='700' color={suit ? suitColor(suit) : 'text'} lineHeight='1'>
			{value}
			{suit && <Box as='span' ml='0.1em'>{SUIT_GLYPH[suit]}</Box>}
		</Text>
	);
}

export function EnemyImage({ enemy, ...props }: { enemy: Enemy } & BoxProps) {
	return (
		<Box borderRadius='10px' overflow='hidden' bg='white' lineHeight='0' {...props}>
			<Image src={IMAGES[enemy.id]} alt={enemyName(enemy)} w='100%' h='100%' objectFit='contain' draggable={false} />
		</Box>
	);
}
