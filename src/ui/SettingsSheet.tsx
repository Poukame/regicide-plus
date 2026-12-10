import {
	Box,
	Button,
	Divider,
	Drawer,
	DrawerBody,
	DrawerContent,
	DrawerOverlay,
	Flex,
	Heading,
	IconButton,
	Link,
	Modal,
	ModalBody,
	ModalCloseButton,
	ModalContent,
	ModalHeader,
	ModalOverlay,
	Switch,
	Text,
	useColorMode,
	useDisclosure,
	VStack,
	type IconButtonProps,
} from '@chakra-ui/react';
import { Bell, Download, ExternalLink, Info, Moon, Music, RotateCcw, Settings, SlidersHorizontal, Sun, Volume2 } from 'lucide-react';
import type { ReactNode } from 'react';
import { useSettings, type Settings as SettingsValues } from '../settings';

interface Props extends Omit<IconButtonProps, 'aria-label'> {
	onRestart?: () => void;
	onNewOptions?: () => void;
}

export function SettingsButton({ onRestart, onNewOptions, ...buttonProps }: Props) {
	const sheet = useDisclosure();
	const credits = useDisclosure();
	const { colorMode, setColorMode } = useColorMode();
	const { settings, toggleSetting, playClick, canInstall, installApp } = useSettings();

	const close = () => {
		sheet.onClose();
		playClick('back');
	};

	const toggles: { key: keyof SettingsValues; label: string; icon: ReactNode }[] = [
		{ key: 'showReminders', label: 'Action reminders', icon: <Bell size={20} /> },
		{ key: 'music', label: 'Music', icon: <Music size={20} /> },
		{ key: 'soundFx', label: 'Sound effects', icon: <Volume2 size={20} /> },
	];

	return (
		<>
			<IconButton
				aria-label='Settings'
				variant='soft'
				icon={<Settings size={22} />}
				onClick={() => {
					sheet.onOpen();
					playClick();
				}}
				{...buttonProps}
			/>

			<Drawer isOpen={sheet.isOpen} placement='bottom' onClose={close}>
				<DrawerOverlay />
				<DrawerContent maxW='560px' mx='auto'>
					<Box w='40px' h='4px' bg='border' borderRadius='full' mx='auto' mt='3' />
					<DrawerBody px='5' pt='4' pb='6'>
						<Heading size='md' mb='4'>
							Settings
						</Heading>

						<Text fontSize='sm' color='textMuted' mb='2'>
							Theme
						</Text>
						<Flex gap='2' mb='5' role='group' aria-label='Theme'>
							{(['dark', 'light'] as const).map((mode) => (
								<Button
									key={mode}
									flex='1'
									variant='chip'
									aria-pressed={colorMode === mode}
									leftIcon={mode === 'dark' ? <Moon size={18} /> : <Sun size={18} />}
									onClick={() => {
										setColorMode(mode);
										playClick();
									}}
								>
									{mode === 'dark' ? 'Dark table' : 'Light parchment'}
								</Button>
							))}
						</Flex>

						<VStack align='stretch' spacing='1' mb='5'>
							{toggles.map(({ key, label, icon }) => (
								<Flex as='label' key={key} align='center' gap='3' minH='52px' cursor='pointer'>
									<Box color='textMuted'>{icon}</Box>
									<Text flex='1'>{label}</Text>
									<Switch
										isChecked={settings[key]}
										onChange={() => {
											toggleSetting(key);
											playClick();
										}}
									/>
								</Flex>
							))}
						</VStack>

						<Divider borderColor='border' mb='5' />

						<VStack align='stretch' spacing='3'>
							{onRestart && (
								<Button variant='soft' leftIcon={<RotateCcw size={20} />} onClick={() => (onRestart(), sheet.onClose(), playClick())}>
									Restart with the same options
								</Button>
							)}
							{onNewOptions && (
								<Button variant='soft' leftIcon={<SlidersHorizontal size={20} />} onClick={() => (onNewOptions(), sheet.onClose(), playClick('back'))}>
									Change difficulty options
								</Button>
							)}
							{canInstall && (
								<Button variant='soft' leftIcon={<Download size={20} />} onClick={() => (installApp(), playClick())}>
									Install the app
								</Button>
							)}
							<Button variant='soft' leftIcon={<Info size={20} />} onClick={credits.onOpen}>
								About and credits
							</Button>
						</VStack>
					</DrawerBody>
				</DrawerContent>
			</Drawer>

			<Modal isOpen={credits.isOpen} onClose={credits.onClose} scrollBehavior='inside' isCentered>
				<ModalOverlay />
				<ModalContent>
					<ModalHeader fontFamily='heading'>About</ModalHeader>
					<ModalCloseButton />
					<ModalBody pb='6'>
						<VStack align='start' spacing='5' fontSize='sm'>
							<Credit title='The app'>
								<Text>Made by Poukame.</Text>
								<Ext href='https://github.com/Poukame/regicide-plus'>Source code on GitHub</Ext>
							</Credit>
							<Credit title='The game'>
								<Text>
									Regicide by <Ext href='https://www.badgersfrommars.com/regicide'>Badgers From Mars</Ext>, an awesome game.
								</Text>
								<Ext href='https://www.badgersfrommars.com/assets/RegicideRulesA4.pdf'>Read the rulebook</Ext>
							</Credit>
							<Credit title='Music'>
								<Text>
									“Celtic Ambiance” by Alexander Nakarada (<Ext href='https://www.serpentsoundstudios.com/'>serpentsoundstudios.com</Ext>), licensed{' '}
									<Ext href='https://creativecommons.org/licenses/by/4.0/'>CC BY 4.0</Ext>.
								</Text>
							</Credit>
							<Credit title='Sound effects'>
								<Ext href='https://www.zapsplat.com'>zapsplat.com</Ext>
							</Credit>
							<Credit title='Playing cards'>
								<Ext href='https://www.me.uk/cards/makeadeck.cgi'>me.uk/cards</Ext>
							</Credit>
							<Credit title='Fonts and icons'>
								<Text>Cinzel and Inter (SIL Open Font License), Lucide icons (ISC).</Text>
							</Credit>
						</VStack>
					</ModalBody>
				</ModalContent>
			</Modal>
		</>
	);
}

function Credit({ title, children }: { title: string; children: ReactNode }) {
	return (
		<Box>
			<Text fontWeight='600' mb='1'>
				{title}
			</Text>
			{children}
		</Box>
	);
}

function Ext({ href, children }: { href: string; children: ReactNode }) {
	return (
		<Link href={href} isExternal color='accent' textDecoration='underline' display='inline-flex' alignItems='center' gap='1'>
			{children}
			<ExternalLink size={14} aria-hidden='true' />
		</Link>
	);
}
