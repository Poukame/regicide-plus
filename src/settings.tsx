import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import clickReturnSrc from './assets/sounds/click_return.mp3';
import clickValidateSrc from './assets/sounds/click_validate.mp3';
import ambianceSrc from './assets/sounds/celtic_ambiance.mp3';
import { load, save } from './storage';

export interface Settings {
	showReminders: boolean;
	music: boolean;
	soundFx: boolean;
}

const DEFAULT_SETTINGS: Settings = { showReminders: true, music: false, soundFx: false };
const STORAGE_KEY = 'regicide.settings';

let sounds: { validate: HTMLAudioElement; back: HTMLAudioElement; ambiance: HTMLAudioElement } | null = null;
function getSounds() {
	if (!sounds) {
		sounds = { validate: new Audio(clickValidateSrc), back: new Audio(clickReturnSrc), ambiance: new Audio(ambianceSrc) };
		sounds.validate.volume = 0.5;
		sounds.back.volume = 0.5;
		sounds.ambiance.volume = 0.3;
		sounds.ambiance.loop = true;
	}
	return sounds;
}

interface BeforeInstallPromptEvent extends Event {
	prompt: () => Promise<void>;
	userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

interface SettingsValue {
	settings: Settings;
	toggleSetting: (key: keyof Settings) => void;
	playClick: (kind?: 'validate' | 'back') => void;
	canInstall: boolean;
	installApp: () => void;
}

const SettingsContext = createContext<SettingsValue | null>(null);

export function SettingsProvider({ children }: { children: ReactNode }) {
	const [settings, setSettings] = useState<Settings>(() => load(STORAGE_KEY, DEFAULT_SETTINGS));
	const [installEvent, setInstallEvent] = useState<BeforeInstallPromptEvent | null>(null);

	useEffect(() => {
		save(STORAGE_KEY, settings);
	}, [settings]);

	useEffect(() => {
		const onPrompt = (e: Event) => {
			e.preventDefault();
			setInstallEvent(e as BeforeInstallPromptEvent);
		};
		const onInstalled = () => setInstallEvent(null);
		window.addEventListener('beforeinstallprompt', onPrompt);
		window.addEventListener('appinstalled', onInstalled);
		return () => {
			window.removeEventListener('beforeinstallprompt', onPrompt);
			window.removeEventListener('appinstalled', onInstalled);
		};
	}, []);

	useEffect(() => {
		const { ambiance } = getSounds();
		if (settings.music) {
			ambiance.play().catch(() => {
				/* autoplay blocked until the next user gesture */
			});
		} else {
			ambiance.pause();
		}
	}, [settings.music]);

	const toggleSetting = useCallback((key: keyof Settings) => setSettings((s) => ({ ...s, [key]: !s[key] })), []);

	const playClick = useCallback(
		(kind: 'validate' | 'back' = 'validate') => {
			if (!settings.soundFx) return;
			const sound = kind === 'back' ? getSounds().back : getSounds().validate;
			sound.currentTime = 0;
			sound.play().catch(() => undefined);
		},
		[settings.soundFx]
	);

	const installApp = useCallback(async () => {
		if (!installEvent) return;
		await installEvent.prompt();
		const { outcome } = await installEvent.userChoice;
		if (outcome === 'accepted') setInstallEvent(null);
	}, [installEvent]);

	const value = useMemo(
		() => ({ settings, toggleSetting, playClick, canInstall: installEvent !== null, installApp }),
		[settings, toggleSetting, playClick, installEvent, installApp]
	);

	return <SettingsContext.Provider value={value}>{children}</SettingsContext.Provider>;
}

export function useSettings() {
	const ctx = useContext(SettingsContext);
	if (!ctx) throw new Error('useSettings must be used inside SettingsProvider');
	return ctx;
}
