import { Button, Flex, Heading, Image, Text, VStack } from '@chakra-ui/react';
import trollface from '../assets/images/trollface.webp';
import { useSettings } from '../settings';
import { Screen } from '../ui/Screen';
import type { ScreenProps } from './types';

export default function VictoryScreen({ dispatch }: ScreenProps) {
	const { playClick } = useSettings();

	const footer = (
		<VStack spacing='3'>
			<Button w='100%' onClick={() => (playClick(), dispatch({ type: 'RESTART', to: 'selectEnemy' }))}>
				Play again with the same options
			</Button>
			<Button w='100%' variant='soft' onClick={() => (playClick('back'), dispatch({ type: 'RESTART', to: 'options' }))}>
				Change options
			</Button>
		</VStack>
	);

	return (
		<Screen footer={footer}>
			<Flex direction='column' align='center' justify='center' flex='1' gap='4' textAlign='center'>
				<Heading size='2xl' color='accent'>
					Victory
				</Heading>
				<Text color='textMuted'>All twelve rulers have fallen.</Text>
				<Image src={trollface} alt='' h='200px' objectFit='contain' borderRadius='16px' />
			</Flex>
		</Screen>
	);
}
