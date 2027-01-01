/** One scene of a looping animation. Each mark, in milliseconds from the start, advances the scene by one step. */
export interface Scene {
    marks: readonly number[];
    length: number;
}

export interface ScenePosition {
    scene: number;
    step: number;
}

export const FIRST_POSITION: ScenePosition = { scene: 0, step: 0 };

/** The first scene with every step done. This is what the server renders and what a paused animation shows. */
export const FINISHED_POSITION: ScenePosition = { scene: 0, step: Number.POSITIVE_INFINITY };

export function nextPosition(scenes: readonly Scene[], { scene, step }: ScenePosition): { wait: number; position: ScenePosition } {
    const { marks, length } = scenes[scene];
    const reached = Math.min(step, marks.length);
    const elapsed = reached === 0 ? 0 : marks[reached - 1];

    if (reached < marks.length) return { wait: marks[reached] - elapsed, position: { scene, step: reached + 1 } };
    return { wait: length - elapsed, position: { scene: (scene + 1) % scenes.length, step: 0 } };
}

/** Marks at a regular distance: every(3, 500, 100) is 100, 600 and 1100. */
export function every(count: number, interval: number, from = 0): number[] {
    return Array.from({ length: count }, (_, index) => from + index * interval);
}
