<script lang="ts">
	import { createEventDispatcher } from 'svelte';
	import { Input } from '$lib/components/ui/input';
	import { Badge } from '$lib/components/ui/badge';
	import { fly, scale } from 'svelte/transition';
	import { elasticOut, quintOut } from 'svelte/easing';
	import { playSound } from '$lib/sounds';
	import { vibrateLight, vibrateError } from '$lib/utils/haptics';

	// --- Props ---
	interface Props {
		value: string;
		id?: string;
		placeholder?: string;
	}

	let { value = $bindable(''), id = 'hex-input-' + Math.random().toString(36).substring(2, 9), placeholder = 'RRGGBB' }: Props = $props();

	const dispatch = createEventDispatcher();

	// --- Internal State ---
	let inputElement = $state<HTMLInputElement | null>(null);
	let displayValue = $state(formatDisplayValue(value));
	let isValid = $state(true);
	let showError = $state(false);
	let isShaking = $state(false);

	// Sync display with external value changes
	$effect(() => {
		if (value !== parseDisplayValue(displayValue)) {
			displayValue = formatDisplayValue(value);
		}
	});

	// Format the value for display
	function formatDisplayValue(val: string): string {
		let cleanVal = (val || '').replace(/[^0-9a-fA-F]/g, '').toUpperCase();
		if (cleanVal.length > 6) {
			cleanVal = cleanVal.substring(0, 6);
		}
		return cleanVal;
	}

	// Parse the display value back to the raw hex
	function parseDisplayValue(displayVal: string): string {
		return (displayVal || '').toUpperCase();
	}

	// Validate hex code
	function validateHex(val: string): boolean {
		return /^[0-9a-fA-F]{6}$/.test(val);
	}

	function handleInput(event: Event) {
		const target = event.target as HTMLInputElement;
		let rawValue = target.value.replace(/[^0-9a-fA-F]/g, '').toUpperCase();
		if (rawValue.length > 6) {
			rawValue = rawValue.substring(0, 6);
		}
		displayValue = rawValue;
		value = rawValue;
		
		// Update validation state
		isValid = rawValue.length === 0 || validateHex(rawValue);
		if (isValid) {
			showError = false;
		}
		
		vibrateLight();
		dispatch('input', { value: rawValue });
	}

	function handleFocus() {
		showError = false;
	}

	function handleBlur() {
		if (displayValue.length > 0 && !validateHex(displayValue)) {
			showError = true;
			isValid = false;
		}
	}

	// Public method to trigger shake animation
	export function shake() {
		isShaking = true;
		showError = true;
		isValid = false;
		vibrateError();
		playSound('wrong');
		setTimeout(() => {
			isShaking = false;
		}, 500);
	}

	// Preview color based on current input
	let previewColor = $derived(
		displayValue.length === 6 && validateHex(displayValue) 
			? `#${displayValue}` 
			: null
	);
</script>

<div class="space-y-2">
	<div 
		class="relative"
		class:animate-shake={isShaking}
	>
		<!-- Hash prefix badge -->
		<div class="absolute left-3 top-1/2 -translate-y-1/2 z-10">
			<Badge 
				variant="secondary" 
				class="h-6 px-2 font-mono font-bold text-muted-foreground"
			>
				#
			</Badge>
		</div>

		<!-- Color preview circle -->
		{#if previewColor}
			<div 
				class="absolute right-3 top-1/2 -translate-y-1/2 z-10"
				in:scale={{ duration: 200, easing: elasticOut }}
			>
				<div 
					class="w-8 h-8 rounded-full border-2 border-white shadow-md ring-2 ring-primary/20"
					style:background-color={previewColor}
				></div>
			</div>
		{/if}

		<Input
			bind:ref={inputElement}
			type="text"
			{id}
			class="pl-12 pr-14 py-6 text-2xl font-mono font-bold tracking-[0.2em] uppercase text-center
				   {!isValid ? 'border-destructive ring-destructive/20' : 'focus:ring-primary/20'}
				   transition-all duration-200"
			{placeholder}
			value={displayValue}
			oninput={handleInput}
			onfocus={handleFocus}
			onblur={handleBlur}
			maxlength={6}
			spellcheck="false"
			autocomplete="off"
			aria-label="Hex color code input"
			aria-invalid={!isValid}
		/>
	</div>

	<!-- Error message -->
	{#if showError}
		<div 
			class="flex items-center justify-center gap-2 text-sm text-destructive"
			in:fly={{ y: -10, duration: 300, easing: quintOut }}
		>
			<svg class="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
				<path fill-rule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clip-rule="evenodd" />
			</svg>
			<span>Enter a valid 6-character hex code</span>
		</div>
	{/if}
</div>

<style>
	@keyframes shake {
		0%, 100% { transform: translateX(0); }
		10%, 30%, 50%, 70%, 90% { transform: translateX(-4px); }
		20%, 40%, 60%, 80% { transform: translateX(4px); }
	}
	
	.animate-shake {
		animation: shake 0.5s ease-in-out;
	}
</style>
