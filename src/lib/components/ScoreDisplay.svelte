<script lang="ts">
	import { gameState } from '$lib/stores/gameStore';
	import { scale, fly } from 'svelte/transition';
	import { elasticOut, quintOut } from 'svelte/easing';
	import { Spring } from 'svelte/motion';
	import { Badge } from '$lib/components/ui/badge';
	import { Progress } from '$lib/components/ui/progress';
	import * as Card from '$lib/components/ui/card';

	// Reactive declarations based on the store
	$: currentRound = $gameState.currentRound;
	$: maxRounds = $gameState.maxRounds;
	$: totalScore = $gameState.totalScore;
	$: roundProgress = (currentRound / maxRounds) * 100;

	// Animated score counter using Spring
	const animatedScore = Spring.of(() => totalScore, {
		stiffness: 0.1,
		damping: 0.4
	});
</script>

<Card.Root class="w-full max-w-md bg-background/80 backdrop-blur-sm border shadow-lg">
	<Card.Content class="p-4">
		<div class="flex items-center justify-between gap-4">
			<!-- Round Counter -->
			<div class="flex flex-col items-center gap-1">
				<span class="text-xs font-medium uppercase tracking-wider text-muted-foreground">
					Round
				</span>
				{#key currentRound}
					<div in:scale={{ duration: 400, easing: elasticOut, start: 0.8 }}>
						<Badge 
							variant="secondary" 
							class="text-lg px-3 py-1 font-bold"
						>
							{#if currentRound > 0 && maxRounds > 0}
								{currentRound} / {maxRounds}
							{:else}
								-
							{/if}
						</Badge>
					</div>
				{/key}
			</div>

			<!-- Progress Bar -->
			<div class="flex-1 px-2">
				<Progress value={roundProgress} class="h-2" />
			</div>

			<!-- Score Counter -->
			<div class="flex flex-col items-center gap-1">
				<span class="text-xs font-medium uppercase tracking-wider text-muted-foreground">
					Score
				</span>
				<div
					class="text-2xl font-bold tabular-nums text-primary"
					in:fly={{ y: -10, duration: 300, easing: quintOut }}
				>
					{Math.round(animatedScore.current).toLocaleString()}
				</div>
			</div>
		</div>
	</Card.Content>
</Card.Root>
