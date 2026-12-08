export const METATRON_STAGES = [
  "Punto",
  "Tetraedro",
  "Cubo",
  "Octaedro",
  "Icosaedro",
  "Dodecaedro",
] as const;

export const METATRON_SEGMENTS = [
  { m: 1.6, h: 0.6 },
  { m: 1.4, h: 0.8 },
  { m: 1.4, h: 0.8 },
  { m: 1.5, h: 0.8 },
  { m: 1.5, h: 1.9 },
  { m: 1.6, h: 0.3 },
] as const;

export const METATRON_STARTS: number[] = [];
let duration = 0;
for (const segment of METATRON_SEGMENTS) {
  METATRON_STARTS.push(duration);
  duration += segment.m + segment.h;
}

export const METATRON_DURATION = duration;
export const DODECA_FINAL_AT = METATRON_STARTS[METATRON_STAGES.length - 1];

export function getTimelineTime(time: number, loop: boolean): number {
  return loop ? time % METATRON_DURATION : Math.min(time, DODECA_FINAL_AT);
}

export function getTimelineStage(time: number): number {
  for (let index = 0; index < METATRON_SEGMENTS.length; index++) {
    const segment = METATRON_SEGMENTS[index];
    const localTime = time - METATRON_STARTS[index];
    if (localTime < segment.m / 2) return index;
    if (localTime < segment.m + segment.h) {
      return (index + 1) % METATRON_STAGES.length;
    }
  }
  return 0;
}

export function getSpinAtTime(time: number): {
  rotationX: number;
  rotationY: number;
} {
  return {
    rotationX: 0.38 + 0.12 * Math.sin(time * 0.35),
    rotationY: time * 0.55,
  };
}

export function getStaticTime(staticAt: number | undefined): number | undefined {
  return staticAt;
}
