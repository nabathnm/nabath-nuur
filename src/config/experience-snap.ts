/* Lenis snap behavior for the experience section */
export const EXPERIENCE_SNAP_CONFIG = {
    // Snap travel duration (seconds). Higher = slower, calmer.
    duration: 1.35,
    // Quartic ease-out: smooth glide without an aggressive start
    easing: (t: number) => 1 - Math.pow(1 - t, 4),
    // Wait (ms) after the user stops scrolling before snapping
    debounce: 110,
    // Proximity snap reach for regular cards
    distanceThreshold: "40%" as const,

    // Specific lighter snap configuration for the last card so user can easily exit to footer
    lastCard: {
        distanceThreshold: "12%" as const, // Jangkauan kecil agar tidak mudah 'tersedot'
        duration: 0.65,                    // Durasi singkat & ringan
        debounce: 250,                     // Debounce lebih santai
    },
};

