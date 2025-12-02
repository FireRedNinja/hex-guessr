<script lang="ts">
	import type { Snippet } from 'svelte';
	import { fade, scale } from 'svelte/transition';
	import { quintOut } from 'svelte/easing';
	import * as Card from '$lib/components/ui/card';

	interface Props {
		hexCode: string;
		children: Snippet;
		showHexBadge?: boolean;
	}

	let { hexCode, children, showHexBadge = false }: Props = $props();
</script>

<div
	class="min-h-screen w-full relative overflow-hidden"
	style:background-color={hexCode}
	in:fade={{ duration: 400, easing: quintOut }}
>
	<!-- Subtle gradient overlay for better readability -->
	<div class="absolute inset-0 bg-gradient-to-b from-black/5 via-transparent to-black/10 pointer-events-none"></div>
	
	<!-- Optional hex code badge -->
	{#if showHexBadge}
		<div 
			class="absolute top-4 right-4 z-10"
			in:scale={{ duration: 400, delay: 200, easing: quintOut }}
		>
			<Card.Root class="bg-black/20 backdrop-blur-sm border-white/20">
				<Card.Content class="p-3">
					<span class="font-mono text-white text-sm font-bold tracking-wider">{hexCode}</span>
				</Card.Content>
			</Card.Root>
		</div>
	{/if}
	
	<!-- Content -->
	<div class="relative z-10">
		{@render children()}
	</div>
</div>
