<script lang="ts">
	import { rgbToHex } from '$lib/utils/colors';
	import { Slider } from '$lib/components/ui/slider';
	import { Button } from '$lib/components/ui/button';
	import * as Card from '$lib/components/ui/card';
	import { Badge } from '$lib/components/ui/badge';
	import { fly, scale, fade } from 'svelte/transition';
	import { quintOut, elasticOut } from 'svelte/easing';
	import { vibrateLight } from '$lib/utils/haptics';
	
	let r = $state(100);
	let g = $state(150);
	let b = $state(200);
	
	let hexCode = $derived(rgbToHex({ r, g, b }));
	let bgColorStyle = $derived(`background-color: ${hexCode};`);

	function handleSliderChange(channel: 'r' | 'g' | 'b', value: number) {
		vibrateLight();
		if (channel === 'r') r = value;
		else if (channel === 'g') g = value;
		else b = value;
	}
</script>

<svelte:head>
	<title>How Hex Codes Work - Hex Guessr</title>
	<meta name="description" content="Learn how hex color codes represent colors in web design using Red, Green, and Blue values." />
</svelte:head>

<div class="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
	<div class="container mx-auto px-4 py-12 max-w-4xl">
		<!-- Header -->
		<div class="text-center mb-12" in:fly={{ y: -30, duration: 600, easing: quintOut }}>
			<h1 class="text-4xl md:text-5xl font-black text-transparent bg-clip-text bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 dark:from-blue-400 dark:via-indigo-400 dark:to-purple-400 mb-4">
				Understanding Hex Colors
			</h1>
			<p class="text-lg text-muted-foreground max-w-2xl mx-auto">
				Learn how hexadecimal color codes work to represent any color on screen
			</p>
		</div>

		<div class="space-y-8">
			<!-- Format Explanation Card -->
			<div in:fly={{ y: 30, duration: 500, delay: 100, easing: quintOut }}>
				<Card.Root class="bg-background/80 backdrop-blur-sm">
					<Card.Header>
						<Card.Title class="flex items-center gap-2">
							<span class="text-2xl">🎨</span>
							The #RRGGBB Format
						</Card.Title>
					</Card.Header>
					<Card.Content class="space-y-4">
						<p class="text-muted-foreground">
							Hex codes are six-digit codes preceded by a hash symbol (#). Each pair of digits represents a color channel:
						</p>
						<div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
							<div class="p-4 rounded-lg bg-red-100 dark:bg-red-950 border-2 border-red-300 dark:border-red-800">
								<Badge class="bg-red-500 text-white mb-2">RR</Badge>
								<p class="text-sm font-medium text-red-700 dark:text-red-300">Red light (00-FF)</p>
							</div>
							<div class="p-4 rounded-lg bg-green-100 dark:bg-green-950 border-2 border-green-300 dark:border-green-800">
								<Badge class="bg-green-500 text-white mb-2">GG</Badge>
								<p class="text-sm font-medium text-green-700 dark:text-green-300">Green light (00-FF)</p>
							</div>
							<div class="p-4 rounded-lg bg-blue-100 dark:bg-blue-950 border-2 border-blue-300 dark:border-blue-800">
								<Badge class="bg-blue-500 text-white mb-2">BB</Badge>
								<p class="text-sm font-medium text-blue-700 dark:text-blue-300">Blue light (00-FF)</p>
							</div>
						</div>
						<p class="text-sm text-muted-foreground">
							Each pair ranges from <code class="px-1 py-0.5 rounded bg-muted">00</code> (0 in decimal) to 
							<code class="px-1 py-0.5 rounded bg-muted">FF</code> (255 in decimal), 
							creating <strong>16,777,216</strong> possible colors!
						</p>
					</Card.Content>
				</Card.Root>
			</div>

			<!-- Examples Card -->
			<div in:fly={{ y: 30, duration: 500, delay: 200, easing: quintOut }}>
				<Card.Root class="bg-background/80 backdrop-blur-sm">
					<Card.Header>
						<Card.Title class="flex items-center gap-2">
							<span class="text-2xl">✨</span>
							Common Examples
						</Card.Title>
					</Card.Header>
					<Card.Content>
						<div class="grid grid-cols-2 sm:grid-cols-4 gap-3">
							{#each [
								{ hex: '#FF0000', name: 'Red' },
								{ hex: '#00FF00', name: 'Green' },
								{ hex: '#0000FF', name: 'Blue' },
								{ hex: '#FFFF00', name: 'Yellow' },
								{ hex: '#FF00FF', name: 'Magenta' },
								{ hex: '#00FFFF', name: 'Cyan' },
								{ hex: '#FFFFFF', name: 'White' },
								{ hex: '#000000', name: 'Black' },
							] as color, i}
								<div 
									class="p-3 rounded-lg border text-center transition-transform hover:scale-105"
									in:scale={{ duration: 400, delay: 300 + i * 50, easing: elasticOut }}
								>
									<div 
										class="w-full h-12 rounded-md mb-2 border"
										style="background-color: {color.hex}"
									></div>
									<code class="text-xs font-mono font-medium">{color.hex}</code>
									<p class="text-xs text-muted-foreground mt-1">{color.name}</p>
								</div>
							{/each}
						</div>
					</Card.Content>
				</Card.Root>
			</div>

			<!-- Interactive Example Card -->
			<div in:fly={{ y: 30, duration: 500, delay: 300, easing: quintOut }}>
				<Card.Root class="bg-background/80 backdrop-blur-sm border-2 border-primary/20">
					<Card.Header>
						<Card.Title class="flex items-center gap-2">
							<span class="text-2xl">🎮</span>
							Try It Yourself!
						</Card.Title>
						<Card.Description>
							Adjust the sliders to see how RGB values create different colors
						</Card.Description>
					</Card.Header>
					<Card.Content>
						<div class="flex flex-col md:flex-row gap-8 items-center">
							<!-- Color Preview -->
							<div class="flex flex-col items-center gap-4">
								<div 
									class="w-40 h-40 rounded-2xl shadow-2xl border-4 border-white ring-4 ring-primary/10 transition-all duration-300"
									style={bgColorStyle}
									in:scale={{ duration: 500, delay: 400, easing: elasticOut }}
								></div>
								<Badge 
									variant="outline" 
									class="text-xl font-mono font-bold px-4 py-2"
								>
									{hexCode}
								</Badge>
							</div>

							<!-- Sliders -->
							<div class="flex-1 space-y-6 w-full max-w-md">
								<!-- Red -->
								<div class="space-y-2">
									<div class="flex items-center justify-between">
										<span class="text-sm font-medium flex items-center gap-2">
											<span class="w-4 h-4 rounded-full bg-red-500"></span>
											Red
										</span>
										<Badge variant="secondary" class="font-mono w-14 justify-center">
											{r} <span class="text-xs text-muted-foreground ml-1">({r.toString(16).padStart(2, '0').toUpperCase()})</span>
										</Badge>
									</div>
									<div class="slider-red">
										<Slider 
											type="single"
											value={r} 
											max={255} 
											step={1}
											onValueChange={(v) => handleSliderChange('r', v)}
										/>
									</div>
								</div>

								<!-- Green -->
								<div class="space-y-2">
									<div class="flex items-center justify-between">
										<span class="text-sm font-medium flex items-center gap-2">
											<span class="w-4 h-4 rounded-full bg-green-500"></span>
											Green
										</span>
										<Badge variant="secondary" class="font-mono w-14 justify-center">
											{g} <span class="text-xs text-muted-foreground ml-1">({g.toString(16).padStart(2, '0').toUpperCase()})</span>
										</Badge>
									</div>
									<div class="slider-green">
										<Slider 
											type="single"
											value={g} 
											max={255} 
											step={1}
											onValueChange={(v) => handleSliderChange('g', v)}
										/>
									</div>
								</div>

								<!-- Blue -->
								<div class="space-y-2">
									<div class="flex items-center justify-between">
										<span class="text-sm font-medium flex items-center gap-2">
											<span class="w-4 h-4 rounded-full bg-blue-500"></span>
											Blue
										</span>
										<Badge variant="secondary" class="font-mono w-14 justify-center">
											{b} <span class="text-xs text-muted-foreground ml-1">({b.toString(16).padStart(2, '0').toUpperCase()})</span>
										</Badge>
									</div>
									<div class="slider-blue">
										<Slider 
											type="single"
											value={b} 
											max={255} 
											step={1}
											onValueChange={(v) => handleSliderChange('b', v)}
										/>
									</div>
								</div>
							</div>
						</div>
					</Card.Content>
				</Card.Root>
			</div>

			<!-- Back to Game -->
			<div class="text-center pt-4" in:fade={{ duration: 500, delay: 500 }}>
				<a href="/">
					<Button size="lg" class="gap-2">
						<svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
							<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
						</svg>
						Back to Game
					</Button>
				</a>
			</div>
		</div>
	</div>
</div>

<style>
	/* Custom slider colors */
	:global(.slider-red [data-slot="slider-range"]) {
		background: linear-gradient(to right, #000, #ef4444);
	}
	:global(.slider-red [data-slot="slider-thumb"]) {
		border-color: #ef4444;
	}

	:global(.slider-green [data-slot="slider-range"]) {
		background: linear-gradient(to right, #000, #22c55e);
	}
	:global(.slider-green [data-slot="slider-thumb"]) {
		border-color: #22c55e;
	}

	:global(.slider-blue [data-slot="slider-range"]) {
		background: linear-gradient(to right, #000, #3b82f6);
	}
	:global(.slider-blue [data-slot="slider-thumb"]) {
		border-color: #3b82f6;
	}
</style>