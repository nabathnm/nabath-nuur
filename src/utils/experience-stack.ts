/* Pure scroll-stack configuration and interpolation points */
const ENTER_Y = 1000;
// Vertical peek (px) of cards buried under the active one, by depth
const STACK_OFFSETS = [0, 14, 26, 36];

export function getCardConfig(index: number, total: number) {
    const zIndex = (index + 1) * 10;

    if (total <= 1) {
        return { input: [0, 1], y: [0, 0], zIndex };
    }

    const step = 1 / (total - 1);
    const half = step * 0.22;
    const clamp = (v: number) => Math.min(1, Math.max(0, v));

    // [progress, translateY] pairs — building them together guarantees
    // input/output arrays always have the same length and stay ascending.
    const points: Array<[number, number]> = [];

    if (index === 0) {
        points.push([0, 0]);
    } else {
        const center = (index - 0.5) * step;
        points.push(
            [0, ENTER_Y],
            [clamp(center - half), ENTER_Y],
            [clamp(center + half), 0]
        );
    }

    let currentY = 0;
    for (let j = index + 1; j < total; j++) {
        const center = (j - 0.5) * step;
        const depth = Math.min(j - index, STACK_OFFSETS.length - 1);
        const targetY = -STACK_OFFSETS[depth];

        points.push([clamp(center - half), currentY], [clamp(center + half), targetY]);
        currentY = targetY;
    }

    points.push([1, currentY]);

    return {
        input: points.map(([x]) => x),
        y: points.map(([, v]) => v),
        zIndex,
    };
}

