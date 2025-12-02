export interface RGBColor {
  r: number;
  g: number;
  b: number;
}

/**
* Converts a HEX color string to an RGB object.
* Handles both #RGB and #RRGGBB formats.
* Returns null if the format is invalid.
*/
export function hexToRgb(hex: string): RGBColor | null {
  const shorthandRegex = /^#?([a-f\d])([a-f\d])([a-f\d])$/i;
  hex = hex.replace(shorthandRegex, (m, r, g, b) => r + r + g + g + b + b);

  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  return result
      ? {
            r: parseInt(result[1], 16),
            g: parseInt(result[2], 16),
            b: parseInt(result[3], 16),
        }
      : null;
}

/**
* Converts an RGB color object to a HEX string.
*/
export function rgbToHex({ r, g, b }: RGBColor): string {
  const toHex = (c: number) => {
      const hex = Math.max(0, Math.min(255, Math.round(c))).toString(16);
      return hex.length === 1 ? '0' + hex : hex;
  };
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
}

/**
* Generates a random HEX color string.
*/
export function generateRandomHex(): string {
  const r = Math.floor(Math.random() * 256);
  const g = Math.floor(Math.random() * 256);
  const b = Math.floor(Math.random() * 256);
  return rgbToHex({ r, g, b });
}

/**
* Calculates the Euclidean distance between two RGB colors.
*/
export function colorDistance(rgb1: RGBColor, rgb2: RGBColor): number {
   return Math.sqrt(
      Math.pow(rgb1.r - rgb2.r, 2) +
      Math.pow(rgb1.g - rgb2.g, 2) +
      Math.pow(rgb1.b - rgb2.b, 2)
  );
}

/**
* Calculates a score based on color distance. Lower distance = higher score.
* @param target The target color.
* @param guess The guessed color.
* @param maxScore The maximum possible score (e.g., 1000).
* @returns A score between 0 and maxScore.
*/
export function calculateScoreFromDistance(target: RGBColor, guess: RGBColor, maxScore: number = 1000): number {
  const distance = colorDistance(target, guess);
  const maxDistance = Math.sqrt(3 * Math.pow(255, 2)); // Approx 441.67
  const normalizedDistance = Math.min(1, distance / maxDistance); // Clamp to 0-1

  // Example: Linear scoring
  // const score = Math.round(maxScore * (1 - normalizedDistance));

  // Example: Exponential scoring (rewards closeness more)
  const score = Math.round(maxScore * Math.pow(1 - normalizedDistance, 2));

  return Math.max(0, score); // Ensure score isn't negative
}
