<script lang="ts">
	import { gameState, submitGuess, nextRound, startGame, type Difficulty } from '$lib/stores/gameStore';
	import ColorDisplay from '$lib/components/ColorDisplay.svelte';
	import HexInput from '$lib/components/HexInput.svelte';
	import ScoreDisplay from '$lib/components/ScoreDisplay.svelte';
	import RoundResult from '$lib/components/RoundResult.svelte';
	import { Button } from '$lib/components/ui/button';
	import { Progress } from '$lib/components/ui/progress';
	import * as Card from '$lib/components/ui/card';
	import { Badge } from '$lib/components/ui/badge';
	import { goto } from '$app/navigation';
	import { fade, fly, scale } from 'svelte/transition';
	import { elasticOut, quintOut, backOut } from 'svelte/easing';
	import { playSound } from '$lib/sounds';
	import { vibrateLight, vibrateError } from '$lib/utils/haptics';

	let currentGuess = '';
	let hexInputComponent: HexInput;
	let selectedDifficulty: Difficulty = 'medium';
	let showDifficultySelect = $gameState.status === 'idle';

	function handleSubmit() {
		// Basic validation
		if (/^#?([a-fA-F0-9]{6}|[a-fA-F0-9]{3})$/.test(currentGuess)) {
			playSound('click');
			vibrateLight();
			submitGuess(currentGuess.toLowerCase());
		} else {
			hexInputComponent?.shake();
		}
	}

	function handleNext() {
		playSound('roundStart');
		vibrateLight();
		currentGuess = '';
		nextRound();
	}

	function handleStartGame() {
		playSound('roundStart');
		vibrateLight();
		startGame('guess-hex', selectedDifficulty);
		showDifficultySelect = false;
	}

	// Navigate away if game state is wrong (e.g., page refresh)
	$: if ($gameState.status === 'idle' && !showDifficultySelect) {
		showDifficultySelect = true;
	}
	$: if ($gameState.mode !== 'guess-hex' && $gameState.status === 'playing') {
		startGame('guess-hex', selectedDifficulty);
	}
	$: if ($gameState.status === 'game-over') {
		goto('/results');
	}
</script>

<svelte:head>
	<title>Guess the Hex - Hex Guessr</title>
</svelte:head>

{#if showDifficultySelect}
	<!-- Difficulty Selection Screen -->
	<div class="min-h-screen flex flex-col items-center justify-center p-6 bg-gradient-to-br from-purple-50 via-indigo-50 to-blue-100 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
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
	<ColorDisplay hexCode={$gameState.targetColorHex}>
		{#if $gameState.status === 'playing' || $gameState.status === 'round-over'}
			<div class="min-h-screen flex flex-col items-center justify-center p-4 gap-6">
				<!-- Score Display -->
				<div in:fly={{ y: -20, duration: 400, easing: quintOut }}>
					<ScoreDisplay />
				</div>

				<!-- Timer (if enabled) -->
				{#if $gameState.timerEnabled && $gameState.status === 'playing'}
					<div 
						class="w-full max-w-md"
						in:fly={{ y: -20, duration: 400, delay: 100, easing: quintOut }}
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
									class="h-2 {$gameState.timeRemaining <= 10 ? 'bg-red-200' : ''}"
								/>
							</Card.Content>
						</Card.Root>
					</div>
				{/if}

				{#if $gameState.status === 'playing'}
					<Card.Root 
						class="w-full max-w-md bg-background/95 backdrop-blur-sm shadow-xl"
					>
						<div in:fly={{ y: 30, duration: 500, easing: backOut }}>
							<Card.Header class="text-center pb-2">
								<Card.Title class="text-xl">What's the Hex Code?</Card.Title>
								<Card.Description>Enter the 6-character hex code for this color</Card.Description>
							</Card.Header>
							<Card.Content>
								<form
									onsubmit={(e) => { e.preventDefault(); handleSubmit(); }}
									class="flex flex-col items-center gap-4"
								>
									<HexInput bind:value={currentGuess} bind:this={hexInputComponent} />
									<Button 
										type="submit" 
										disabled={!currentGuess || currentGuess.length < 6}
										class="w-full transition-all duration-200 hover:scale-[1.02] active:scale-[0.98]"
										size="lg"
									>
										Submit Guess
									</Button>
								</form>
							</Card.Content>
						</div>
					</Card.Root>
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
			</div>
		{/if}
	</ColorDisplay>
{/if}
