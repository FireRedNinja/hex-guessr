/**
 * Haptic feedback utilities for mobile devices
 * Uses the Vibration API where supported
 */

/**
 * Check if vibration is supported
 */
export function isVibrationSupported(): boolean {
	return typeof navigator !== 'undefined' && 'vibrate' in navigator;
}

/**
 * Light vibration for button presses and minor interactions
 * Duration: 10ms
 */
export function vibrateLight(): void {
	if (isVibrationSupported()) {
		navigator.vibrate(10);
	}
}

/**
 * Medium vibration for confirmations
 * Duration: 30ms
 */
export function vibrateMedium(): void {
	if (isVibrationSupported()) {
		navigator.vibrate(30);
	}
}

/**
 * Success vibration pattern - two short pulses
 * Pattern: 50ms vibrate, 50ms pause, 50ms vibrate
 */
export function vibrateSuccess(): void {
	if (isVibrationSupported()) {
		navigator.vibrate([50, 50, 50]);
	}
}

/**
 * Error vibration pattern - three quick pulses
 * Pattern: 30ms vibrate, 30ms pause, 30ms vibrate, 30ms pause, 30ms vibrate
 */
export function vibrateError(): void {
	if (isVibrationSupported()) {
		navigator.vibrate([30, 30, 30, 30, 30]);
	}
}

/**
 * Heavy vibration for significant events (game over, high score)
 * Duration: 100ms
 */
export function vibrateHeavy(): void {
	if (isVibrationSupported()) {
		navigator.vibrate(100);
	}
}

/**
 * Cancel any ongoing vibration
 */
export function cancelVibration(): void {
	if (isVibrationSupported()) {
		navigator.vibrate(0);
	}
}
