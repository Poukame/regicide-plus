import { useColorMode } from '@chakra-ui/react';
import { useEffect, useReducer } from 'react';
import { gameReducer, initialState } from './game/reducer';
import type { GameState } from './game/types';
import { load, save } from './storage';
import { THEME_COLOR } from './theme';
import OptionsScreen from './screens/OptionsScreen';
import SelectEnemyScreen from './screens/SelectEnemyScreen';
import FightScreen from './screens/FightScreen';
import SelectValueScreen from './screens/SelectValueScreen';
import SelectComboScreen from './screens/SelectComboScreen';
import VictoryScreen from './screens/VictoryScreen';

const STORAGE_KEY = 'regicide.game.v2';

function restore(): GameState {
	const fresh = initialState();
	const saved = load<GameState>(STORAGE_KEY, fresh);
	return saved.enemies?.length === 12 ? saved : fresh;
}

export default function App() {
	const [state, dispatch] = useReducer(gameReducer, undefined, restore);
	const { colorMode } = useColorMode();

	useEffect(() => {
		save(STORAGE_KEY, state);
	}, [state]);

	useEffect(() => {
		document.querySelector('meta[name="theme-color"]')?.setAttribute('content', THEME_COLOR[colorMode]);
	}, [colorMode]);

	useEffect(() => {
		window.scrollTo(0, 0);
	}, [state.screen]);

	const props = { state, dispatch };

	switch (state.screen) {
		case 'options':
			return <OptionsScreen {...props} />;
		case 'selectEnemy':
			return <SelectEnemyScreen {...props} />;
		case 'fight':
			return <FightScreen {...props} />;
		case 'selectValue':
			return <SelectValueScreen {...props} />;
		case 'selectCombo':
			return <SelectComboScreen {...props} />;
		case 'victory':
			return <VictoryScreen {...props} />;
	}
}
