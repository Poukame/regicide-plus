import { useEffect, useRef, useState } from 'react';

const prefersReducedMotion = () =>
	typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Counts from the previous value to the new one, for display only */
export function useAnimatedNumber(value: number, duration = 700): number {
	const [display, setDisplay] = useState(value);
	const from = useRef(value);

	useEffect(() => {
		const start = from.current;
		if (start === value || prefersReducedMotion()) {
			from.current = value;
			setDisplay(value);
			return;
		}
		let frame = 0;
		const t0 = performance.now();
		const tick = (now: number) => {
			const t = Math.min(1, (now - t0) / duration);
			const eased = 1 - Math.pow(1 - t, 3);
			const current = Math.round(start + (value - start) * eased);
			from.current = current;
			setDisplay(current);
			if (t < 1) frame = requestAnimationFrame(tick);
		};
		frame = requestAnimationFrame(tick);
		return () => cancelAnimationFrame(frame);
	}, [value, duration]);

	return display;
}
