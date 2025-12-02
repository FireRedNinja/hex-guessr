<script lang="ts">
	import { gameState, resetGame } from '$lib/stores/gameStore';
	import { goto } from '$app/navigation';
	import { onMount } from 'svelte';
	import { fly, scale, fade } from 'svelte/transition';
	import { elasticOut, backOut, quintOut } from 'svelte/easing';
	import { Spring } from 'svelte/motion';
	import autoAnimate from '@formkit/auto-animate';
	import * as Card from '$lib/components/ui/card';
	import { Button } from '$lib/components/ui/button';
	import { Badge } from '$lib/components/ui/badge';
	import { Progress } from '$lib/components/ui/progress';
	import { hexToRgb, rgbToHex } from '$lib/utils/colors';
	import { playSound } from '$lib/sounds';
	import { vibrateSuccess } from '$lib/utils/haptics';

	// Redirect if no game has been played
	$: if ($gameState.status !== 'game-over' && $gameState.scores.length === 0) {
		if (typeof window !== 'undefined') goto('/');
	}

	// Animated score counter
	const animatedScore = Spring.of(() => $gameState.totalScore, {
		stiffness: 0.05,
		damping: 0.3
	});

	// Calculate max possible score
	$: maxPossibleScore = $gameState.maxRounds * 1000;
	$: scorePercentage = (animatedScore.current / maxPossibleScore) * 100;

	// Determine performance rating
	$: rating = getPerformanceRating($gameState.totalScore, maxPossibleScore);

	function getPerformanceRating(score: number, max: number): { label: string; emoji: string; color: string } {
		const percentage = (score / max) * 100;
		if (percentage >= 90) return { label: 'Perfect!', emoji: '🏆', color: 'text-yellow-500' };
		if (percentage >= 75) return { label: 'Excellent!', emoji: '🌟', color: 'text-green-500' };
		if (percentage >= 60) return { label: 'Great!', emoji: '👏', color: 'text-blue-500' };
		if (percentage >= 40) return { label: 'Good!', emoji: '👍', color: 'text-cyan-500' };
		if (percentage >= 20) return { label: 'Keep Trying!', emoji: '💪', color: 'text-orange-500' };
		return { label: 'Practice Makes Perfect!', emoji: '🎯', color: 'text-red-500' };
	}

	function handlePlayAgain() {
		resetGame();
		goto('/');
	}

	function handlePlaySameMode() {
		const mode = $gameState.mode;
		resetGame();
		if (mode) {
			goto(`/game/${mode}`);
		} else {
			goto('/');
		}
	}

	// Get guess hex for display
	function getGuessHex(index: number): string {
		// We don't have individual round data stored, so show score only
		return '';
	}

	onMount(() => {
		playSound('gameOver');
		vibrateSuccess();
	});
</script>

<svelte:head>
	<title>Results - Hex Guessr</title>
</svelte:head>

<div class="min-h-screen flex flex-col items-center justify-center p-6 bg-gradient-to-br from-purple-50 via-indigo-50 to-blue-100 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
	<main class="w-full max-w-2xl">
		<!-- Header -->
		<div
			class="text-center mb-8"
			in:fly={{ y: -40, duration: 800, easing: quintOut }}
		>
			<h1 class="text-5xl md:text-6xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 dark:from-indigo-400 dark:via-purple-400 dark:to-pink-400 mb-2">
				Game Over!
			</h1>
			<p class="text-lg text-muted-foreground">
				{$gameState.mode === 'guess-hex' ? 'Guess the Hex' : 'Guess the Color'} Mode
			</p>
		</div>

		<!-- Score Card -->
		<Card.Root
			class="mb-8 overflow-hidden"
		>
			<div in:scale={{ duration: 600, delay: 200, easing: elasticOut, start: 0.8 }}>
				<Card.Header class="text-center pb-2">
					<Card.Title class="text-2xl">Your Score</Card.Title>
				</Card.Header>
				<Card.Content class="text-center space-y-6">
					<!-- Big Score Display -->
					<div class="relative">
						<div
							class="text-7xl md:text-8xl font-black tabular-nums {rating.color}"
							in:scale={{ duration: 800, delay: 400, easing: elasticOut, start: 0.5 }}
						>
							{Math.round(animatedScore.current).toLocaleString()}
						</div>
						<div class="text-xl text-muted-foreground">
							out of {maxPossibleScore.toLocaleString()}
						</div>
					</div>

					<!-- Progress Bar -->
					<div class="px-4">
						<Progress value={scorePercentage} class="h-4" />
					</div>

					<!-- Rating -->
					<div
						class="flex items-center justify-center gap-3"
						in:fly={{ y: 20, duration: 500, delay: 600, easing: backOut }}
					>
						<span class="text-5xl" in:scale={{ duration: 600, delay: 800, easing: elasticOut }}>
							{rating.emoji}
						</span>
						<Badge variant="secondary" class="text-lg px-4 py-2 {rating.color}">
							{rating.label}
						</Badge>
					</div>
				</Card.Content>
			</div>
		</Card.Root>

		<!-- Round Breakdown -->
		<Card.Root class="mb-8">
			<div in:fly={{ y: 30, duration: 600, delay: 400, easing: quintOut }}>
				<Card.Header>
					<Card.Title>Round Breakdown</Card.Title>
				</Card.Header>
				<Card.Content>
					<div class="space-y-3" use:autoAnimate>
						{#each $gameState.scores as score, i}
							<div
								class="flex items-center justify-between p-3 rounded-lg bg-muted/50 hover:bg-muted transition-colors"
								in:fly={{ x: -20, duration: 400, delay: 600 + i * 100, easing: quintOut }}
							>
								<div class="flex items-center gap-3">
									<Badge variant="outline" class="w-10 h-10 rounded-full flex items-center justify-center text-lg font-bold">
										{i + 1}
									</Badge>
									<span class="font-medium">Round {i + 1}</span>
								</div>
								<div class="flex items-center gap-2">
									<span class="text-xl font-bold tabular-nums {
										score > 800 ? 'text-green-500' :
										score > 500 ? 'text-yellow-500' :
										score > 200 ? 'text-orange-500' :
										'text-red-500'
									}">
										{score}
									</span>
									<span class="text-muted-foreground text-sm">/ 1000</span>
								</div>
							</div>
						{/each}
					</div>
				</Card.Content>
			</div>
		</Card.Root>

		<!-- Action Buttons -->
		<div
			class="flex flex-col sm:flex-row gap-4 justify-center"
			in:fade={{ duration: 500, delay: 800 }}
		>
			<Button
				size="lg"
				class="group relative overflow-hidden transition-all duration-300 hover:scale-105 active:scale-95"
				onclick={handlePlaySameMode}
			>
				<span class="relative z-10 flex items-center gap-2">
					🔄 Play Again
				</span>
			</Button>
			<Button
				variant="outline"
				size="lg"
				class="transition-all duration-300 hover:scale-105 active:scale-95"
				onclick={handlePlayAgain}
			>
				<span class="flex items-center gap-2">
					🏠 Back to Home
				</span>
			</Button>
		</div>
	</main>
</div>
