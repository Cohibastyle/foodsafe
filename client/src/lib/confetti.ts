import confetti from 'canvas-confetti';

export function celebrate(): void {
  const colors = ['#58cc02', '#1cb0f6', '#ffc800', '#ce82ff'];
  confetti({ particleCount: 80, spread: 70, origin: { y: 0.6 }, colors });
  setTimeout(() => confetti({ particleCount: 60, angle: 60, spread: 55, origin: { x: 0 }, colors }), 150);
  setTimeout(() => confetti({ particleCount: 60, angle: 120, spread: 55, origin: { x: 1 }, colors }), 250);
}
