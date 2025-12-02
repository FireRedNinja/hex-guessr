<script lang="ts">
	import { onMount, createEventDispatcher } from 'svelte';
	import iro from '@jaames/iro';
	import type { IroColorPicker } from '@jaames/iro/dist/ColorPicker';
	import type { RGBColor } from '$lib/utils/colors';
	import { Slider } from '$lib/components/ui/slider';
	import * as Card from '$lib/components/ui/card';
	import { Badge } from '$lib/components/ui/badge';
	import { fly, scale } from 'svelte/transition';
	import { quintOut, elasticOut } from 'svelte/easing';
	import { vibrateLight } from '$lib/utils/haptics';

	const dispatch = createEventDispatcher<{ colorChange: RGBColor }>();

	let pickerContainer: HTMLElement;
	let colorPicker: IroColorPicker | null = null;

	// RGB state for sliders
	let r = $state(255);
	let g = $state(255);
	let b = $state(255);

	// Track if update is from picker or sliders to avoid loops
	let updatingFromPicker = false;
	let updatingFromSliders = false;

	// Derived hex preview
	let hexPreview = $derived(`#${r.toString(16).padStart(2, '0')}${g.toString(16).padStart(2, '0')}${b.toString(16).padStart(2, '0')}`.toUpperCase());

	onMount(() => {
		if (pickerContainer && !colorPicker) {
			colorPicker = new (iro.ColorPicker as any)(pickerContainer, {
				width: 220,
				color: '#ffffff',
				layout: [
					{ component: iro.ui.Wheel },
					{ component: iro.ui.Box },
				],
				layoutDirection: 'vertical',
				borderWidth: 2,
				borderColor: 'rgba(255,255,255,0.2)',
				handleRadius: 10,
				wheelLightness: true,
			});

			colorPicker?.on('color:change', (color: iro.Color) => {
				if (updatingFromSliders) return;
				
				updatingFromPicker = true;
				r = color.rgb.r;
				g = color.rgb.g;
				b = color.rgb.b;
				dispatch('colorChange', { r: color.rgb.r, g: color.rgb.g, b: color.rgb.b });
				updatingFromPicker = false;
			});

			// Dispatch initial color
			setTimeout(() => {
				if (colorPicker) {
					dispatch('colorChange', { 
						r: colorPicker.color.rgb.r, 
						g: colorPicker.color.rgb.g, 
						b: colorPicker.color.rgb.b 
					});
				}
			}, 0);
		}

		return () => {
			colorPicker = null;
		};
	});

	// Update picker when sliders change
	function updateFromSliders() {
		if (updatingFromPicker || !colorPicker) return;
		
		updatingFromSliders = true;
		colorPicker.color.set({ r, g, b });
		dispatch('colorChange', { r, g, b });
		vibrateLight();
		updatingFromSliders = false;
	}

	function handleSliderChange(channel: 'r' | 'g' | 'b', value: number[]) {
		if (channel === 'r') r = value[0];
		else if (channel === 'g') g = value[0];
		else b = value[0];
		updateFromSliders();
	}

	function handleRChange(value: number) {
		r = value;
		updateFromSliders();
	}

	function handleGChange(value: number) {
		g = value;
		updateFromSliders();
	}

	function handleBChange(value: number) {
		b = value;
		updateFromSliders();
	}

	export function resetPicker(resetColor: string | RGBColor = '#ffffff') {
		if (colorPicker) {
			colorPicker.color.set(resetColor);
			if (typeof resetColor === 'object') {
				r = resetColor.r;
				g = resetColor.g;
				b = resetColor.b;
			} else {
				r = 255;
				g = 255;
				b = 255;
			}
		}
	}
</script>

<div class="space-y-6" in:fly={{ y: 20, duration: 400, easing: quintOut }}>
	<!-- Color Picker Wheel -->
	<Card.Root class="bg-background/80 backdrop-blur-sm overflow-hidden">
		<Card.Content class="p-4 flex justify-center">
			<div bind:this={pickerContainer} class="color-picker-container"></div>
		</Card.Content>
	</Card.Root>

	<!-- RGB Sliders -->
	<div in:fly={{ y: 20, duration: 400, delay: 100, easing: quintOut }}>
		<Card.Root class="bg-background/80 backdrop-blur-sm">
			<Card.Header class="pb-2">
				<Card.Title class="text-sm font-medium text-muted-foreground flex items-center justify-between">
					<span>Fine-tune with Sliders</span>
					<Badge variant="outline" class="font-mono text-xs">
						{hexPreview}
					</Badge>
				</Card.Title>
			</Card.Header>
			<Card.Content class="space-y-4">
				<!-- Red Slider -->
				<div class="space-y-2">
					<div class="flex items-center justify-between">
						<span class="text-sm font-medium flex items-center gap-2">
							<span class="w-3 h-3 rounded-full bg-red-500"></span>
							Red
						</span>
						<Badge variant="secondary" class="font-mono text-xs w-12 justify-center">
							{r}
						</Badge>
					</div>
					<div class="slider-red">
						<Slider 
							type="single"
							value={r} 
							max={255} 
							step={1}
							onValueChange={handleRChange}
						/>
					</div>
				</div>

				<!-- Green Slider -->
				<div class="space-y-2">
					<div class="flex items-center justify-between">
						<span class="text-sm font-medium flex items-center gap-2">
							<span class="w-3 h-3 rounded-full bg-green-500"></span>
							Green
						</span>
						<Badge variant="secondary" class="font-mono text-xs w-12 justify-center">
							{g}
						</Badge>
					</div>
					<div class="slider-green">
						<Slider 
							type="single"
							value={g} 
							max={255} 
							step={1}
							onValueChange={handleGChange}
						/>
					</div>
				</div>

				<!-- Blue Slider -->
				<div class="space-y-2">
					<div class="flex items-center justify-between">
						<span class="text-sm font-medium flex items-center gap-2">
							<span class="w-3 h-3 rounded-full bg-blue-500"></span>
							Blue
						</span>
						<Badge variant="secondary" class="font-mono text-xs w-12 justify-center">
							{b}
						</Badge>
					</div>
					<div class="slider-blue">
						<Slider 
							type="single"
							value={b} 
							max={255} 
							step={1}
							onValueChange={handleBChange}
						/>
					</div>
				</div>
			</Card.Content>
		</Card.Root>
	</div>

	<!-- Color Preview -->
	<div 
		class="w-full h-20 rounded-xl shadow-lg border-2 border-white/20 ring-4 ring-primary/10 transition-colors duration-200"
		style:background-color={hexPreview}
		in:scale={{ duration: 400, delay: 200, easing: elasticOut }}
	></div>
</div>

<style>
	.color-picker-container {
		min-width: 220px;
		min-height: 280px;
		display: inline-block;
	}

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
