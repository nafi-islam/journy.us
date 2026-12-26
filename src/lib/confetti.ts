// confetti when the player wins (same burst as v1, loaded only when needed), plus a short buzz on
// phones that can vibrate from a web page (android; iphones don't support it and just skip it)

type Confetti = (options: Record<string, unknown>) => void;

let cachedConfetti: Confetti | null = null;

// Function to trigger confetti when the user wins
export async function celebrate() {
	if (typeof window === 'undefined') return;
	navigator.vibrate?.([40, 60, 40]);

	if (!cachedConfetti) {
		cachedConfetti = (await import('canvas-confetti')).default as Confetti;
	}

	cachedConfetti({
		particleCount: 100,
		spread: 70,
		origin: { y: 0.8 },
		disableForReducedMotion: true
	});
}
