<script lang="ts">
	import { Button } from '$lib/components/ui/button';
	import * as Card from '$lib/components/ui/card';
	import { Badge } from '$lib/components/ui/badge';
	import { fly, fade, scale } from 'svelte/transition';
	import { quintOut, elasticOut, backOut } from 'svelte/easing';
	import { playSound } from '$lib/sounds';
	import { vibrateLight } from '$lib/utils/haptics';
	import { onMount } from 'svelte';

	// Animated background colors
	let bgColor1 = '#a855f7';
	let bgColor2 = '#6366f1';
	let bgColor3 = '#3b82f6';

	function handleGameClick() {
		playSound('click');
		vibrateLight();
	}

	onMount(() => {
		// Subtle color animation for background
		const colors = [
			['#a855f7', '#6366f1', '#3b82f6'],
			['#ec4899', '#a855f7', '#6366f1'],
			['#f97316', '#ec4899', '#a855f7'],
			['#84cc16', '#22c55e', '#14b8a6'],
		];
		let index = 0;
		
		const interval = setInterval(() => {
			index = (index + 1) % colors.length;
			[bgColor1, bgColor2, bgColor3] = colors[index];
		}, 5000);
		
		return () => clearInterval(interval);
	});
</script>

<svelte:head>
	<title>Hex Guessr - Hex Code Challenge</title>
	<meta
		name="description"
		content="Test your knowledge of hex color codes! Guess the hex from the color, or guess the color from the hex code in this fun online game."
	/>
	<meta property="og:type" content="website" />
</svelte:head>

<div
	class="min-h-screen flex flex-col items-center justify-center p-6 text-center overflow-hidden transition-all duration-[3000ms]"
	style="background: linear-gradient(135deg, {bgColor1}15, {bgColor2}10, {bgColor3}15)"
>
	<!-- Decorative background elements -->
	<div class="fixed inset-0 overflow-hidden pointer-events-none">
		<div 
			class="absolute -top-40 -right-40 w-80 h-80 rounded-full blur-3xl opacity-30 transition-all duration-[3000ms]"
			style="background: {bgColor1}"
		></div>
		<div 
			class="absolute -bottom-40 -left-40 w-80 h-80 rounded-full blur-3xl opacity-30 transition-all duration-[3000ms]"
			style="background: {bgColor3}"
		></div>
	</div>

	<main class="w-full max-w-4xl relative z-10">
		<!-- Header -->
		<div
			class="mb-10 md:mb-12"
			in:fly={{ y: -30, duration: 600, easing: quintOut, delay: 100 }}
		>
			<h1
				class="text-5xl sm:text-6xl md:text-7xl font-black text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 dark:from-indigo-400 dark:via-purple-400 dark:to-pink-400 mb-4 tracking-tight"
				in:scale={{ duration: 800, easing: elasticOut, start: 0.8 }}
			>
				Hex Guessr
			</h1>
			<p
				class="text-lg sm:text-xl text-muted-foreground max-w-2xl mx-auto leading-relaxed"
				in:fade={{ duration: 500, delay: 300 }}
			>
				How well do you know your colors and hex codes? Put your skills to the test in this
				challenging game. Complete rounds and aim for the highest score!
			</p>
		</div>

		<!-- Game Mode Cards -->
		<div class="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-8 w-full max-w-3xl mx-auto mb-10">
			<!-- Guess Hex Mode -->
			<a 
				href="/game/guess-hex" 
				class="block group"
				onclick={handleGameClick}
			>
				<div in:fly={{ x: -50, duration: 500, easing: quintOut, delay: 300 }}>
					<Card.Root class="h-full transition-all duration-300 hover:shadow-2xl hover:scale-[1.02] hover:-translate-y-1 border-2 border-transparent hover:border-indigo-500/30 bg-background/80 backdrop-blur-sm">
						<Card.Header>
							<div class="flex items-center justify-between mb-2">
								<Badge class="bg-indigo-100 text-indigo-700 dark:bg-indigo-900 dark:text-indigo-300">
									🎨 Visual
								</Badge>
								<span class="text-3xl group-hover:scale-125 transition-transform">🖌️</span>
							</div>
							<Card.Title class="text-2xl font-bold text-indigo-700 dark:text-indigo-300">
								Guess the Hex Code
							</Card.Title>
							<Card.Description class="min-h-[3rem]">
								A color is displayed. Your mission: enter the 6-digit hex code that matches it exactly.
							</Card.Description>
						</Card.Header>
						<Card.Footer>
							<Button 
								variant="default" 
								class="w-full bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 group-hover:shadow-lg transition-all"
								size="lg"
							>
								Play: Guess Hex
								<svg
									xmlns="http://www.w3.org/2000/svg"
									class="h-5 w-5 ml-2 group-hover:translate-x-1 transition-transform"
									viewBox="0 0 20 20"
									fill="currentColor"
								>
									<path
										fill-rule="evenodd"
										d="M10.293 3.293a1 1 0 011.414 0l6 6a1 1 0 010 1.414l-6 6a1 1 0 01-1.414-1.414L14.586 11H3a1 1 0 110-2h11.586l-4.293-4.293a1 1 0 010-1.414z"
										clip-rule="evenodd"
									/>
								</svg>
							</Button>
						</Card.Footer>
					</Card.Root>
				</div>
			</a>

			<!-- Guess Color Mode -->
			<a 
				href="/game/guess-color" 
				class="block group"
				onclick={handleGameClick}
			>
				<div in:fly={{ x: 50, duration: 500, easing: quintOut, delay: 400 }}>
					<Card.Root class="h-full transition-all duration-300 hover:shadow-2xl hover:scale-[1.02] hover:-translate-y-1 border-2 border-transparent hover:border-cyan-500/30 bg-background/80 backdrop-blur-sm">
						<Card.Header>
							<div class="flex items-center justify-between mb-2">
								<Badge class="bg-cyan-100 text-cyan-700 dark:bg-cyan-900 dark:text-cyan-300">
									🔢 Technical
								</Badge>
								<span class="text-3xl group-hover:scale-125 transition-transform">🎯</span>
							</div>
							<Card.Title class="text-2xl font-bold text-cyan-700 dark:text-cyan-300">
								Guess the Color
							</Card.Title>
							<Card.Description class="min-h-[3rem]">
								You're given a hex code. Use the color picker to find the exact shade it represents.
							</Card.Description>
						</Card.Header>
						<Card.Footer>
							<Button 
								variant="default"
								class="w-full bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-700 hover:to-blue-700 group-hover:shadow-lg transition-all"
								size="lg"
							>
								Play: Guess Color
								<svg
									xmlns="http://www.w3.org/2000/svg"
									class="h-5 w-5 ml-2 group-hover:translate-x-1 transition-transform"
									viewBox="0 0 20 20"
									fill="currentColor"
								>
									<path
										fill-rule="evenodd"
										d="M10.293 3.293a1 1 0 011.414 0l6 6a1 1 0 010 1.414l-6 6a1 1 0 01-1.414-1.414L14.586 11H3a1 1 0 110-2h11.586l-4.293-4.293a1 1 0 010-1.414z"
										clip-rule="evenodd"
									/>
								</svg>
							</Button>
						</Card.Footer>
					</Card.Root>
				</div>
			</a>
		</div>

		<!-- Help Link -->
		<div in:fade={{ delay: 600, duration: 500 }}>
			<a
				href="/how-to-hex"
				class="inline-flex items-center gap-2 text-muted-foreground hover:text-primary font-medium transition-colors duration-200 group"
			>
				<span class="group-hover:underline">Need help with Hex Codes? Learn how they work here</span>
				<svg 
					class="w-4 h-4 group-hover:translate-x-1 transition-transform" 
					fill="none" 
					stroke="currentColor" 
					viewBox="0 0 24 24"
				>
					<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7" />
				</svg>
			</a>
		</div>
	</main>
</div>
