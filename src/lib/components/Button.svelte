<script lang="ts">
	import type { Snippet } from 'svelte';
	import type { HTMLButtonAttributes } from 'svelte/elements';

	interface $$Props extends HTMLButtonAttributes {
		children: Snippet;
		variant?: 'primary' | 'secondary'; // Optional variant prop for different styling
	}

	// Default props
	export let children: $$Props['children'];
	let variant: $$Props['variant'] = 'primary';
	let disabled: $$Props['disabled'] = false; // Ensure disabled is reactive
	let type: $$Props['type'] = 'button'; // Default type

	// Combine base classes with variant-specific classes
	$: buttonClasses = `
        inline-flex items-center justify-center px-6 py-2 border border-transparent
        text-base font-medium rounded-md shadow-sm focus:outline-none focus:ring-2
        focus:ring-offset-2 dark:focus:ring-offset-gray-800 transition duration-150 ease-in-out
        ${
					variant === 'primary'
						? 'text-white bg-indigo-600 hover:bg-indigo-700 focus:ring-indigo-500'
						: 'text-indigo-700 bg-indigo-100 hover:bg-indigo-200 focus:ring-indigo-500 dark:text-indigo-300 dark:bg-indigo-900 dark:hover:bg-indigo-800'
				}
        ${
					disabled
						? 'opacity-50 cursor-not-allowed'
						: 'hover:scale-[1.02] active:scale-[0.98]'
				}
        ${$$props.class || ''} // Allow additional classes to be passed
    `;
</script>

<button
	{type}
	{disabled}
	class={buttonClasses}
	on:click
	{...$$restProps}
	aria-disabled={disabled}
>
	{@render children()}
</button>

