// One illustrative session, shared by every frame that shows it (hero trace,
// the capture chapter, the replayable opening). The numbers are made up for
// illustration and match the sample report and worklist row (client C-002).

export const PROMPT = { level: 'Level C', kind: 'Self-evaluation', text: 'Describe a decision you doubted.' }
export const ANSWER = 'It worked out fine.'
/** index of the key typed after the long gap: the "f" of "fine" */
export const PAUSE_INDEX = 14
/** interval before each key, in ms (key-to-key time) */
export const FLIGHT = [0, 105, 95, 130, 110, 100, 120, 95, 115, 140, 105, 125, 110, 150, 900, 140, 125, 160, 190]
/** how long each key is held down, in ms */
export const DWELL = [62, 70, 58, 66, 74, 64, 60, 68, 72, 80, 66, 70, 64, 76, 124, 102, 98, 110, 104]

const CUM = FLIGHT.reduce<number[]>((acc, f, i) => [...acc, (acc[i - 1] ?? 0) + f], [])
/** each key's position along a strip of width w (padding p), spaced by time */
export const keyX = (w: number, p = 30) => CUM.map((c) => p + (c / CUM[CUM.length - 1]) * (w - 2 * p))

/** a cursor path across a 900-wide strip, with two hesitations */
export const CURSOR_D =
  'M30,128 C110,120 200,78 300,86 C380,92 430,96 470,112 C510,128 540,70 575,74 C610,78 600,124 630,118 C660,112 640,58 700,52 C770,46 820,38 870,26'
export const CURSOR_STOPS: [number, number][] = [
  [470, 112],
  [630, 118],
]

/**
 * The same client's keyboard warm-up (illustrative): the neutral text-copying
 * task that comes before the prompts. Interval before each key, in ms; the 18
 * intervals average 121 ms, against 168 ms in the answer above (+38%).
 */
export const WARMUP_FLIGHT = [0, 118, 124, 112, 130, 121, 109, 127, 119, 133, 116, 122, 125, 111, 128, 120, 117, 126, 120]
export const WARMUP_DWELL = [66, 70, 62, 68, 72, 64, 66, 70, 68, 74, 64, 70, 66, 72, 68, 70, 64, 72, 68]

const cumulative = (f: number[]) => f.reduce<number[]>((acc, v, i) => [...acc, (acc[i - 1] ?? 0) + v], [])
/** elapsed time of every key, in ms from the first key */
export const TASK_T = cumulative(FLIGHT)
export const WARMUP_T = cumulative(WARMUP_FLIGHT)
const mean = (f: number[]) => f.slice(1).reduce((a, b) => a + b, 0) / (f.length - 1)
export const TASK_MEAN = Math.round(mean(FLIGHT))
export const WARMUP_MEAN = Math.round(mean(WARMUP_FLIGHT))
