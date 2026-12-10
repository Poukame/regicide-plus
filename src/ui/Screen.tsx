import { Flex, Box, type FlexProps } from '@chakra-ui/react';
import type { ReactNode } from 'react';

/** Full-height mobile screen with a body and an action area pinned to the bottom (thumb zone) */
export function Screen({ header, footer, children, ...props }: { header?: ReactNode; footer?: ReactNode; children: ReactNode } & FlexProps) {
	return (
		<Flex
			direction='column'
			minH='100dvh'
			maxW='560px'
			mx='auto'
			px='4'
			pt='calc(env(safe-area-inset-top) + 12px)'
			pb={footer ? '0' : 'calc(env(safe-area-inset-bottom) + 12px)'}
			gap='4'
			{...props}
		>
			{header}
			<Flex direction='column' flex='1' gap='4'>
				{children}
			</Flex>
			{footer && (
				<Box position='sticky' bottom='0' pt='2' pb='calc(env(safe-area-inset-bottom) + 12px)' bg='bg' zIndex='1'>
					{footer}
				</Box>
			)}
		</Flex>
	);
}
