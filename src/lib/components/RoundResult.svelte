<script lang="ts">
	import { gameState } from '$lib/stores/gameStore';
	import { hexToRgb, rgbToHex } from '$lib/utils/colors';
	import { fly, scale } from 'svelte/transition';
	import { elasticOut, backOut, quintOut } from 'svelte/easing';
	import { Spring } from 'svelte/motion';
	import { onMount } from 'svelte';
	import * as Card from '$lib/components/ui/card';
	import { Badge } from '$lib/components/ui/badge';
	import { Progress } from '$lib/components/ui/progress';
	import { playSound } from '$lib/sounds';
	import { vibrateSuccess, vibrateError } from '$lib/utils/haptics';

	// Reactive declarations to get formatted values
	$: targetHex = $gameState.targetColorHex;
	$: guessedHex = $gameState.mode === 'guess-hex'
					 ? ($gameState.playerGuessHex ?? 'N/A')
					 : ($gameState.playerGuessRgb ? rgbToHex($gameState.playerGuessRgb) : 'N/A');
	$: score = $gameState.roundScore ?? 0;

	// Animated score counter
	const animatedScore = Spring.of(() => score, {
		stiffness: 0.08,
		damping: 0.35
	});

	// Score color and emoji based on performance
	$: scoreData = getScoreData(score);

	function getScoreData(s: number): { color: string; emoji: string; label: string } {
		if (s > 900) return { color: 'text-green-500', emoji: '🎯', label: 'Perfect!' };
		if (s > 800) return { color: 'text-green-500', emoji: '🌟', label: 'Excellent!' };
		if (s > 600) return { color: 'text-yellow-500', emoji: '👏', label: 'Great!' };
		if (s > 400) return { color: 'text-orange-500', emoji: '👍', label: 'Good!' };
		if (s > 200) return { color: 'text-orange-500', emoji: '💪', label: 'Keep trying!' };
		return { color: 'text-red-500', emoji: '🎯', label: 'Practice!' };
	}

	onMount(() => {
		// Play sound and haptic based on score
		if (score > 600) {
			playSound('correct');
			vibrateSuccess();
		} else {
			playSound('wrong');
			vibrateError();
		}
	});
</script>

<Card.Root class="w-full max-w-md overflow-hidden bg-background/95 backdrop-blur-sm shadow-xl border">
	<div in:scale={{ duration: 500, easing: elasticOut, start: 0.9 }}>
		<Card.Header class="text-center pb-2">
			<Card.Title class="text-2xl font-bold flex items-center justify-center gap-2">
				<span in:fly={{ x: -20, duration: 400, easing: quintOut }}>
					Round {$gameState.currentRound}
				</span>
				<span 
					class="text-2xl"
					in:scale={{ duration: 600, delay: 200, easing: elasticOut }}
				>
					{scoreData.emoji}
				</span>
			</Card.Title>
		</Card.Header>

		<Card.Content class="space-y-6">
			<!-- Color Comparison -->
			<div 
				class="flex justify-around items-center gap-4"
				in:fly={{ y: 20, duration: 400, delay: 100, easing: quintOut }}
			>
				<!-- Target Color -->
				<div class="flex flex-col items-center gap-2">
					<span class="text-sm font-medium text-muted-foreground">Target</span>
					<div 
						class="w-20 h-20 rounded-xl shadow-lg border-2 border-white/20 ring-2 ring-primary/20"
						style:background-color={targetHex}
						in:scale={{ duration: 400, delay: 200, easing: backOut }}
					></div>
					<Badge variant="outline" class="font-mono text-xs">
						{targetHex.toUpperCase()}
					</Badge>
				</div>

				<!-- VS Divider -->
				<div 
					class="text-2xl font-bold text-muted-foreground"
					in:scale={{ duration: 400, delay: 300, easing: elasticOut }}
				>
					vs
				</div>

				<!-- Guessed Color -->
				<div class="flex flex-col items-center gap-2">
					<span class="text-sm font-medium text-muted-foreground">Your Guess</span>
					{#if guessedHex !== 'N/A'}
						<div 
							class="w-20 h-20 rounded-xl shadow-lg border-2 border-white/20 ring-2 ring-secondary/20"
							style:background-color={guessedHex}
							in:scale={{ duration: 400, delay: 250, easing: backOut }}
						></div>
						<Badge variant="outline" class="font-mono text-xs">
							{guessedHex.toUpperCase()}
						</Badge>
					{:else}
						<div 
							class="w-20 h-20 rounded-xl bg-muted flex items-center justify-center text-muted-foreground text-xs"
							in:scale={{ duration: 400, delay: 250, easing: backOut }}
						>
							Invalid
						</div>
						<Badge variant="destructive" class="font-mono text-xs">N/A</Badge>
					{/if}
				</div>
			</div>

			<!-- Score Display -->
			<div 
				class="text-center space-y-3"
				in:fly={{ y: 20, duration: 400, delay: 300, easing: quintOut }}
			>
				<div class="flex items-center justify-center gap-2">
					<span class="text-4xl font-black tabular-nums {scoreData.color}">
						{Math.round(animatedScore.current)}
					</span>
					<span class="text-lg text-muted-foreground">/ 1000</span>
				</div>
				
				<!-- Score Progress Bar -->
				<div class="px-8">
					<Progress value={animatedScore.current / 10} class="h-2" />
				</div>

				<Badge 
					variant="secondary" 
					class="text-sm {scoreData.color}"
				>
					{scoreData.label}
				</Badge>
			</div>
		</Card.Content>
	</div>
</Card.Root>