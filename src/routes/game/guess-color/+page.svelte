<script lang="ts">
	import { gameState, submitGuess, nextRound, startGame, type Difficulty } from '$lib/stores/gameStore';
	import ScoreDisplay from '$lib/components/ScoreDisplay.svelte';
	import RoundResult from '$lib/components/RoundResult.svelte';
	import ColorPickerInput from '$lib/components/ColorPickerInput.svelte';
	import { Button } from '$lib/components/ui/button';
	import { Progress } from '$lib/components/ui/progress';
	import * as Card from '$lib/components/ui/card';
	import { Badge } from '$lib/components/ui/badge';
	import type { RGBColor } from '$lib/utils/colors';
	import { goto } from '$app/navigation';
	import { fade, fly, scale } from 'svelte/transition';
	import { elasticOut, quintOut, backOut } from 'svelte/easing';
	import { playSound } from '$lib/sounds';
	import { vibrateLight } from '$lib/utils/haptics';

	let currentGuessRgb: RGBColor | null = null;
	let pickerComponent: ColorPickerInput;
	let selectedDifficulty: Difficulty = 'medium';
	let showDifficultySelect = $gameState.status === 'idle' || $gameState.mode !== 'guess-color';

	function handleColorChange(event: CustomEvent<RGBColor>) {
		currentGuessRgb = event.detail;
	}

	function handleSubmit() {
		if (currentGuessRgb) {
			playSound('click');
			vibrateLight();
			submitGuess(currentGuessRgb);
		}
	}

	function handleNext() {
		playSound('roundStart');
		vibrateLight();
		currentGuessRgb = null;
		pickerComponent?.resetPicker();
		nextRound();
	}

	function handleStartGame() {
		playSound('roundStart');
		vibrateLight();
		startGame('guess-color', selectedDifficulty);
		showDifficultySelect = false;
	}

	// Navigation logic based on game state
	$: if ($gameState.status === 'idle' && !showDifficultySelect) {
		showDifficultySelect = true;
	}
	$: if ($gameState.status === 'game-over') {
		if (typeof window !== 'undefined') goto('/results');
	}
</script>

<svelte:head>
	<title>Guess the Color - Hex Guessr</title>
</svelte:head>

{#if showDifficultySelect}
	<!-- Difficulty Selection Screen -->
	<div class="min-h-screen flex flex-col items-center justify-center p-6 bg-gradient-to-br from-cyan-50 via-blue-50 to-indigo-100 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
		<div class="w-full max-w-md" in:scale={{ duration: 500, easing: elasticOut }}>
			<Card.Root class="shadow-xl">
				<Card.Header class="text-center">
					<Card.Title class="text-2xl font-bold">Select Difficulty</Card.Title>
					<Card.Description>Choose your challenge level</Card.Description>
				</Card.Header>
				<Card.Content class="space-y-4">
					<!-- Easy -->
					<button
						class="w-full p-4 rounded-lg border-2 transition-all duration-200 {selectedDifficulty === 'easy' ? 'border-green-500 bg-green-50 dark:bg-green-950' : 'border-border hover:border-green-300'}"
						onclick={() => selectedDifficulty = 'easy'}
					>
						<div class="flex items-center justify-between">
							<div class="text-left">
								<div class="font-semibold text-green-600">Easy</div>
								<div class="text-sm text-muted-foreground">3 rounds, no timer</div>
							</div>
							<Badge variant="secondary" class="bg-green-100 text-green-700">🌱</Badge>
						</div>
					</button>

					<!-- Medium -->
					<button
						class="w-full p-4 rounded-lg border-2 transition-all duration-200 {selectedDifficulty === 'medium' ? 'border-yellow-500 bg-yellow-50 dark:bg-yellow-950' : 'border-border hover:border-yellow-300'}"
						onclick={() => selectedDifficulty = 'medium'}
					>
						<div class="flex items-center justify-between">
							<div class="text-left">
								<div class="font-semibold text-yellow-600">Medium</div>
								<div class="text-sm text-muted-foreground">5 rounds, no timer</div>
							</div>
							<Badge variant="secondary" class="bg-yellow-100 text-yellow-700">⚡</Badge>
						</div>
					</button>

					<!-- Hard -->
					<button
						class="w-full p-4 rounded-lg border-2 transition-all duration-200 {selectedDifficulty === 'hard' ? 'border-red-500 bg-red-50 dark:bg-red-950' : 'border-border hover:border-red-300'}"
						onclick={() => selectedDifficulty = 'hard'}
					>
						<div class="flex items-center justify-between">
							<div class="text-left">
								<div class="font-semibold text-red-600">Hard</div>
								<div class="text-sm text-muted-foreground">5 rounds, 30s timer</div>
							</div>
							<Badge variant="secondary" class="bg-red-100 text-red-700">🔥</Badge>
						</div>
					</button>
				</Card.Content>
				<Card.Footer>
					<Button class="w-full" size="lg" onclick={handleStartGame}>
						Start Game
					</Button>
				</Card.Footer>
			</Card.Root>
		</div>
	</div>
{:else}
	<div class="min-h-screen flex flex-col items-center p-4 pt-8 gap-6 bg-gradient-to-br from-cyan-50 via-blue-50 to-indigo-100 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
		{#if $gameState.status === 'playing' || $gameState.status === 'round-over'}
			<!-- Score Display -->
			<div in:fly={{ y: -20, duration: 400, easing: quintOut }}>
				<ScoreDisplay />
			</div>

			<!-- Target Hex Code Display -->
			<div in:scale={{ duration: 500, delay: 100, easing: elasticOut }}>
				<Card.Root class="bg-gradient-to-br from-gray-800 to-gray-900 text-white shadow-xl">
					<Card.Content class="p-6 text-center">
						<p class="text-sm text-gray-400 uppercase tracking-wider mb-1">Target Hex Code</p>
						<p class="text-4xl md:text-5xl font-mono font-black tracking-[0.15em]">
							{$gameState.targetColorHex}
						</p>
					</Card.Content>
				</Card.Root>
			</div>

			<!-- Timer (if enabled) -->
			{#if $gameState.timerEnabled && $gameState.status === 'playing'}
				<div 
					class="w-full max-w-sm"
					in:fly={{ y: -20, duration: 400, delay: 150, easing: quintOut }}
				>
					<Card.Root class="bg-background/80 backdrop-blur-sm">
						<Card.Content class="p-3">
							<div class="flex items-center justify-between mb-2">
								<span class="text-sm font-medium">Time Remaining</span>
								<Badge 
									variant={$gameState.timeRemaining <= 10 ? 'destructive' : 'secondary'}
									class="font-mono"
								>
									{$gameState.timeRemaining}s
								</Badge>
							</div>
							<Progress 
								value={($gameState.timeRemaining / $gameState.timePerRound) * 100} 
								class="h-2"
							/>
						</Card.Content>
					</Card.Root>
				</div>
			{/if}

			{#if $gameState.status === 'playing'}
				<div 
					class="flex flex-col items-center gap-4 w-full max-w-sm"
					in:fly={{ y: 30, duration: 500, delay: 200, easing: backOut }}
				>
					<p class="text-lg font-semibold text-gray-700 dark:text-gray-300">
						Select the Matching Color:
					</p>
					<ColorPickerInput on:colorChange={handleColorChange} bind:this={pickerComponent} />
					<Button 
						onclick={handleSubmit} 
						disabled={!currentGuessRgb} 
						class="w-full transition-all duration-200 hover:scale-[1.02] active:scale-[0.98]"
						size="lg"
					>
						Submit Guess
					</Button>
				</div>
			{/if}

			{#if $gameState.status === 'round-over'}
				<div 
					class="w-full max-w-md space-y-4"
					in:scale={{ duration: 500, easing: elasticOut, start: 0.9 }}
				>
					<RoundResult />
					<Button 
						onclick={handleNext}
						class="w-full transition-all duration-200 hover:scale-[1.02] active:scale-[0.98]"
						size="lg"
					>
						{$gameState.currentRound < $gameState.maxRounds ? '➡️ Next Round' : '🏆 Show Final Score'}
					</Button>
				</div>
			{/if}
		{/if}
	</div>
{/if}
