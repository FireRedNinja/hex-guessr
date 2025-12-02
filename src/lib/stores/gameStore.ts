import { writable } from 'svelte/store';
import {
	generateRandomHex,
	hexToRgb,
	rgbToHex,
	calculateScoreFromDistance,
	type RGBColor
} from '$lib/utils/colors';

export type GameMode = 'guess-hex' | 'guess-color' | null;
export type GameStatus = 'idle' | 'playing' | 'round-over' | 'game-over';
export type Difficulty = 'easy' | 'medium' | 'hard';

export interface GameState {
	status: GameStatus;
	mode: GameMode;
	difficulty: Difficulty;
	currentRound: number;
	maxRounds: number;
	targetColorHex: string; // The correct hex code for the current round
	targetColorRgb: RGBColor; // The RGB version for calculations/display
	playerGuessHex: string | null; // Player's hex guess (guess-hex mode)
	playerGuessRgb: RGBColor | null; // Player's color guess (guess-color mode)
	roundScore: number | null;
	scores: number[]; // Scores for each completed round
	totalScore: number;
	// Timer state
	timerEnabled: boolean;
	timePerRound: number; // seconds
	timeRemaining: number; // seconds
}

// Difficulty settings
const DIFFICULTY_SETTINGS: Record<
	Difficulty,
	{ maxRounds: number; timerEnabled: boolean; timePerRound: number }
> = {
	easy: { maxRounds: 3, timerEnabled: false, timePerRound: 0 },
	medium: { maxRounds: 5, timerEnabled: false, timePerRound: 0 },
	hard: { maxRounds: 5, timerEnabled: true, timePerRound: 30 }
};

const initialState: GameState = {
	status: 'idle',
	mode: null,
	difficulty: 'medium',
	currentRound: 0,
	maxRounds: 5,
	targetColorHex: '#FFFFFF',
	targetColorRgb: { r: 255, g: 255, b: 255 },
	playerGuessHex: null,
	playerGuessRgb: null,
	roundScore: null,
	scores: [],
	totalScore: 0,
	timerEnabled: false,
	timePerRound: 0,
	timeRemaining: 0
};

export const gameState = writable<GameState>({ ...initialState });

// Timer interval reference
let timerInterval: ReturnType<typeof setInterval> | null = null;

// --- Action Functions ---

export function startGame(mode: GameMode, difficulty: Difficulty = 'medium') {
	// Clear any existing timer
	if (timerInterval) {
		clearInterval(timerInterval);
		timerInterval = null;
	}

	const settings = DIFFICULTY_SETTINGS[difficulty];

	gameState.update((state) => ({
		...initialState,
		status: 'playing',
		mode: mode,
		difficulty: difficulty,
		currentRound: 1,
		maxRounds: settings.maxRounds,
		timerEnabled: settings.timerEnabled,
		timePerRound: settings.timePerRound,
		timeRemaining: settings.timePerRound,
		...generateNewRoundColors()
	}));

	// Start timer if enabled
	if (settings.timerEnabled) {
		startTimer();
	}
}

function startTimer() {
	if (timerInterval) {
		clearInterval(timerInterval);
	}

	timerInterval = setInterval(() => {
		gameState.update((state) => {
			if (state.status !== 'playing' || !state.timerEnabled) {
				if (timerInterval) clearInterval(timerInterval);
				return state;
			}

			const newTime = state.timeRemaining - 1;

			if (newTime <= 0) {
				// Time's up - auto-submit with current guess or penalty
				if (timerInterval) clearInterval(timerInterval);
				return {
					...state,
					timeRemaining: 0,
					status: 'round-over',
					roundScore: 0, // No points for timeout
					scores: [...state.scores, 0]
				};
			}

			return { ...state, timeRemaining: newTime };
		});
	}, 1000);
}

export function submitGuess(guess: string | RGBColor) {
	// Stop timer on submission
	if (timerInterval) {
		clearInterval(timerInterval);
		timerInterval = null;
	}

	gameState.update((state) => {
		if (state.status !== 'playing') return state;

		let playerGuessHex: string | null = null;
		let playerGuessRgb: RGBColor | null = null;
		let score = 0;

		if (state.mode === 'guess-hex' && typeof guess === 'string') {
			playerGuessHex = guess;
			playerGuessRgb = hexToRgb(guess);
			if (playerGuessRgb) {
				score = calculateScoreFromDistance(state.targetColorRgb, playerGuessRgb);
			}
		} else if (state.mode === 'guess-color' && typeof guess === 'object' && guess !== null) {
			playerGuessRgb = guess;
			playerGuessHex = rgbToHex(guess);
			score = calculateScoreFromDistance(state.targetColorRgb, playerGuessRgb);
		} else {
			console.error('Invalid guess type for mode:', state.mode);
			return state;
		}

		// Apply time bonus for hard mode (faster = more points)
		if (state.timerEnabled && state.timeRemaining > 0) {
			const timeBonus = Math.round((state.timeRemaining / state.timePerRound) * 100);
			score = Math.min(1000, score + timeBonus);
		}

		const newScores = [...state.scores, score];
		const newTotalScore = newScores.reduce((sum, s) => sum + s, 0);

		return {
			...state,
			status: 'round-over',
			playerGuessHex,
			playerGuessRgb,
			roundScore: score,
			scores: newScores,
			totalScore: newTotalScore
		};
	});
}

export function nextRound() {
	gameState.update((state) => {
		if (state.currentRound >= state.maxRounds) {
			return {
				...state,
				status: 'game-over'
			};
		} else {
			const newState = {
				...state,
				status: 'playing' as GameStatus,
				currentRound: state.currentRound + 1,
				...generateNewRoundColors(),
				playerGuessHex: null,
				playerGuessRgb: null,
				roundScore: null,
				timeRemaining: state.timePerRound
			};

			// Restart timer for new round
			if (state.timerEnabled) {
				setTimeout(() => startTimer(), 0);
			}

			return newState;
		}
	});
}

export function resetGame() {
	if (timerInterval) {
		clearInterval(timerInterval);
		timerInterval = null;
	}
	gameState.set({ ...initialState });
}

// --- Helper Functions ---

function generateNewRoundColors(): { targetColorHex: string; targetColorRgb: RGBColor } {
	const hex = generateRandomHex();
	const rgb = hexToRgb(hex);
	if (!rgb) {
		console.error('Failed to convert generated hex to RGB:', hex);
		return { targetColorHex: '#FFFFFF', targetColorRgb: { r: 255, g: 255, b: 255 } };
	}
	return { targetColorHex: hex, targetColorRgb: rgb };
}
