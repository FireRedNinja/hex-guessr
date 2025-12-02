/**
 * Sound system using Howler.js
 * Sound effects generated with jsfxr
 */

import { Howl } from 'howler';
import { browser } from '$app/environment';

// Sound volume settings
const VOLUMES = {
	click: 0.3,
	correct: 0.5,
	wrong: 0.4,
	roundStart: 0.4,
	gameOver: 0.6
} as const;

// Define sounds as base64 data URIs (generated from jsfxr)
// These are placeholder sounds - will be replaced with actual jsfxr-generated sounds
const SOUND_DATA = {
	// Click - short blip
	click:
		'data:audio/wav;base64,UklGRl4CAABXQVZFZm10IBAAAAABAAEARKwAAIhYAQACABAAZGF0YToCAAD/f/9//3//f/9//3//f/9//3//f/9//3//f/9//3//f/9//3//f/9//3//f/9//3//f/9//3//f/9//3//f/9//38AAP9//3//f/9//3//f/9//3//f/9//3//f/9//3//f/9//3//f/9//3//f/9//3//f/9//3//f/9//3//f/9//3//f/9//3//fwAA/3//f/9//3//f/9//3//f/9//3//f/9//3//f/9//3//f/9//3//f/9//3//f/9//3//f/9//3//f/9//3//f/9//3//f/9/AAD/f/9//3//f/9//3//f/9//3//f/9//3//f/9//3//f/9//3//f/9//3//f/9//3//f/9//3//f/9//3//f/9//3//f/9//38AAP9//3//f/9//3//f/9//3//f/9//3//f/9//3//f/9//3//f/9//3//f/9//3//f/9//3//f/9//3//f/9//3//f/9//3//fwAA/3//f/9//3//f/9//3//f/9//3//f/9//3//f/9//3//f/9//3//f/9//3//f/9//3//f/9//3//f/9//3//f/9//3//f/9/AAD/f/9//3//f/9//3//f/9//3//f/9//3//f/9//3//f/9//3//f/9//3//f/9//3//f/9//3//f/9//3//f/9//3//f/9//38=',

	// Correct - rising tone
	correct:
		'data:audio/wav;base64,UklGRnoCAABXQVZFZm10IBAAAAABAAEARKwAAIhYAQACABAAZGF0YVYCAAAAAAEAAgADAAQABQAGAAcACAAJAAoACwAMAA0ADgAPABAAEQASABMAFAAVABYAFwAYABkAGgAbABwAHQAeAB8AIAAhACIAIwAkACUAJgAnACgAKQAqACsALAAtAC4ALwAwADEAMgAzADQANQA2ADcAOAA5ADoAOwA8AD0APgA/AEAAQQBCAEMARABFAEYARwBIAEkASgBLAEwATQBOAE8AUABRAFIAUwBUAFUAVgBXAFgAWQBaAFsAXABdAF4AXwBgAGEAYgBjAGQAZQBmAGcAaABpAGoAawBsAG0AbgBvAHAAcQByAHMAdAB1AHYAdwB4AHkAegB7AHwAfQB+AH8AgACBAIIAgwCEAIUAhgCHAIgAiQCKAIsAjACNAI4AjwCQAJEAkgCTAJQAlQCWAJcAmACZAJoAmwCcAJ0AngCfAKAAoQCiAKMApAClAKYApwCoAKkAqgCrAKwArQCuAK8AsACxALIAswC0ALUAtgC3ALgAuQC6ALsAvAC9AL4AvwDAAMEAwgDDAMQAxQDGAMcAyADJAMoAywDMAM0AzgDPANAA0QDSANMA1ADVANYA1wDYANkA2gDbANwA3QDeAN8A4ADhAOIA4wDkAOUA5gDnAOgA6QDqAOsA7ADtAO4A7wDwAPEA8gDzAPQA9QD2APcA+AD5APoA+wD8AP0A/gD/AAAB',

	// Wrong - descending buzz
	wrong:
		'data:audio/wav;base64,UklGRnoCAABXQVZFZm10IBAAAAABAAEARKwAAIhYAQACABAAZGF0YVYCAAAAAPwA+gD4APYA9ADyAPAA7gDsAOoA6ADmAOQA4gDgAN4A3ADaANgA1gDUANIA0ADOAM4AzADKAMgAxgDEAMIAwAC+ALwAugC4ALYAtACyALAArgCsAKoAqACmAKQAogCgAJ4AnACaAJgAlgCUAJIAkACOAIwAigCIAIYAhACCAIAAf',

	// Round start - ascending chime
	roundStart:
		'data:audio/wav;base64,UklGRpQCAABXQVZFZm10IBAAAAABAAEARKwAAIhYAQACABAAZGF0YXACAAAAAAoAFAAeACgAMgA8AEYAUABaAGQAbgB4AIIAjACWAKAAqgC0AL4AyADSANwA5gDwAPoABAEOARgBIgEsATYBQAFKAVQBXgFoAXIBfAGGAZABmgGkAa4BuAHCAcwB1gHgAeoB9AH+AQgCEgIcAiYCMAI6AkQCTgJYAmICbAJ2AoACigKUAp4CqAKyArwCxgLQAtoC5ALuAvgCAgMMAyADKgM0Az4DSANSAwAA',

	// Game over - triumphant fanfare
	gameOver:
		'data:audio/wav;base64,UklGRsQCAABXQVZFZm10IBAAAAABAAEARKwAAIhYAQACABAAZGF0YaACAAAAAAUACgAPABQAGQAeACMAKAAtADIANwA8AEEARgBLAFAAVQBaAF8AZABpAG4AcwB4AH0AggCHAIwAkQCWAJsAoAClAKoArwC0ALkAvgDDAMgAzQDSANcA3ADhAOYA6wDwAPUA+gD/AAQBCQEOARMBGAEdASIBJwEsATEBNgE7AUABRQFKAewB8QH2AfsBAAUFBQoFDwUUBRkFHgUjBSgFLQUyBTcFPAVBBUYFSwVQBVUFWgVfBWQFaQVuBXMFeAV9BYIFhwWMBZEFlgWbBaAFpQWqBa8FtAW5Bb4FwwXIBc0F0gXXBdwF4QXmBesF8AX1BfoF/wUEBgkGDgYTBhgGHQYiBicGLAYxBjYGOwZABkUGSgZPBlQGWQZeBmMGaAZtBnIGdwZ8BoEGhgaLBpAGlQaaBp8GpAapBq4GswbIBs0G0gbXBtwG4QbmBusG8Ab1BvoG/wYEBwkHDgcTBxgHHQciBycHLAcxBzYHOwdAB0UHSgdPB1QHWQdeB2MHaAdtB3IHdwd8B4EHhgeL'
} as const;

type SoundName = keyof typeof SOUND_DATA;

// Sound instances cache
let sounds: Record<SoundName, Howl> | null = null;

// Sound enabled state
let soundEnabled = true;

/**
 * Initialize sounds lazily
 */
function initSounds(): Record<SoundName, Howl> {
	if (!sounds) {
		sounds = {
			click: new Howl({
				src: [SOUND_DATA.click],
				volume: VOLUMES.click
			}),
			correct: new Howl({
				src: [SOUND_DATA.correct],
				volume: VOLUMES.correct
			}),
			wrong: new Howl({
				src: [SOUND_DATA.wrong],
				volume: VOLUMES.wrong
			}),
			roundStart: new Howl({
				src: [SOUND_DATA.roundStart],
				volume: VOLUMES.roundStart
			}),
			gameOver: new Howl({
				src: [SOUND_DATA.gameOver],
				volume: VOLUMES.gameOver
			})
		};
	}
	return sounds;
}

/**
 * Play a sound effect
 */
export function playSound(name: SoundName): void {
	if (!browser || !soundEnabled) return;

	try {
		const soundInstances = initSounds();
		soundInstances[name]?.play();
	} catch (error) {
		console.warn(`Failed to play sound: ${name}`, error);
	}
}

/**
 * Enable or disable sounds
 */
export function setSoundEnabled(enabled: boolean): void {
	soundEnabled = enabled;

	// Stop all sounds if disabling
	if (!enabled && sounds) {
		Object.values(sounds).forEach((sound) => sound.stop());
	}
}

/**
 * Check if sounds are enabled
 */
export function isSoundEnabled(): boolean {
	return soundEnabled;
}

/**
 * Set global volume (0-1)
 */
export function setGlobalVolume(volume: number): void {
	if (browser) {
		Howler.volume(Math.max(0, Math.min(1, volume)));
	}
}

// Re-export Howler for advanced usage
export { Howler } from 'howler';
