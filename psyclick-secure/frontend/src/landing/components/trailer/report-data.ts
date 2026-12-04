/*
 * Illustrative report data for the four results. Wording follows the shipped
 * PsyClick app (lib/status.jsx, report/text.js): the status headlines, the
 * panel titles and the suggested next steps are the app's own. The numbers are
 * made up for the page and say so on screen. Client C-002 (Follow up) matches
 * the rest of the page: the 0.90 s pause before "fine" in prompt 9.
 */

export const TOPICS = ['Self-image', 'Time & workload', 'Relationships', 'Performance'] as const
export const LEVELS = ['Mild', 'Moderate', 'Strong'] as const
export const FEATURES = ['Flight', 'Dwell', 'Velocity', 'Errors', 'Cursor', 'Jerk', 'Entropy', 'Pauses'] as const

// healthy-adult reference lines (single prompt, whole session, indices)
export const PROMPT_P95 = 24
export const T2_P95 = 59
export const T2_P99 = 76
export const PSI = { p95: 30.1, max: 60 }
export const PAI = { p95: 48.1, max: 80 }

// the prompt on screen in prompt 9, with how long the cursor rested on each word (ms)
export const ATTENTION: [string, number][] = [
  ['Describe', 140],
  ['a', 0],
  ['decision', 900],
  ['you', 60],
  ['doubted.', 1900],
  ['What', 220],
  ['made', 0],
  ['it', 0],
  ['hard?', 3400],
]

type Step = { tone: 'coral' | 'amber' | 'teal'; title: string; desc: string }

export type Flag = {
  id: 'clear' | 'follow' | 'review' | 'repeat'
  label: string
  client: string
  session: number
  headline: string
  meaning: string
  t2: number | null
  phq: number
  gad: number
  item9: boolean
  above: string[]
  prompts: number[] | null
  psi: number | null
  pai: number | null
  profile: number[] | null
  steps: Step[]
}

export const FLAGS: Flag[] = [
  {
    id: 'clear',
    label: 'No concerns',
    client: 'C-011',
    session: 2,
    headline: 'No marked change in behaviour',
    meaning: 'During the emotional prompts, typing and mouse behaviour changed no more from the client’s own warm-up than it does in healthy adults.',
    t2: 38,
    phq: 3,
    gad: 2,
    item9: false,
    above: [],
    prompts: [6, 5, 7, 8, 7, 6, 9, 8, 10, 7, 8, 9],
    psi: 5.2,
    pai: 7.4,
    profile: [44, 38, 52, 30, 41, 36, 47, 40],
    steps: [{ tone: 'teal', title: 'Continue routine care', desc: 'Behaviour stayed within the healthy range during the emotional prompts.' }],
  },
  {
    id: 'follow',
    label: 'Follow up',
    client: 'C-002',
    session: 3,
    headline: 'Some changes are worth discussing',
    meaning: 'The client’s behaviour moved further from their own baseline than most healthy adults do.',
    t2: 70,
    phq: 6,
    gad: 4,
    item9: false,
    above: ['Self-image', 'Performance'],
    prompts: [9, 7, 8, 11, 15, 10, 9, 17, 33, 14, 12, 26],
    psi: 34.6,
    pai: 9.8,
    profile: [96, 88, 40, 35, 30, 28, 33, 97],
    steps: [
      { tone: 'amber', title: 'Follow up within 48–72 hours', desc: 'Behaviour changed more than in most healthy adults. Use the topic map to choose what to explore first.' },
      { tone: 'teal', title: 'Ask about slowing and energy', desc: 'Slowing dominated the change. Consider exploring energy, fatigue and slowed thinking.' },
      { tone: 'teal', title: 'Start with “Self-image”', desc: 'Prompts about self-image produced the largest change.' },
    ],
  },
  {
    id: 'review',
    label: 'Review now',
    client: 'C-007',
    session: 1,
    headline: 'Marked changes in behaviour',
    meaning: 'The change from the client’s own baseline is larger than in almost all healthy adults.',
    t2: 91,
    phq: 14,
    gad: 11,
    item9: true,
    above: ['Self-image', 'Performance', 'Time & workload'],
    prompts: [14, 12, 10, 18, 22, 16, 13, 27, 38, 24, 19, 34],
    psi: 52.0,
    pai: 31.5,
    profile: [99, 95, 62, 70, 58, 66, 72, 99],
    steps: [
      { tone: 'coral', title: 'Suicide-risk assessment in this session', desc: 'PHQ-9 question 9 was answered “Several days”. Use a structured tool and follow your safety-planning protocol.' },
      { tone: 'coral', title: 'Review today', desc: 'Behaviour changed far more than in healthy adults. Discuss the result with the client in this session.' },
      { tone: 'amber', title: 'Moderate anxiety symptoms reported', desc: 'GAD-7 11/21. Consider a fuller anxiety assessment.' },
    ],
  },
  {
    id: 'repeat',
    label: 'Repeat session',
    client: 'C-019',
    session: 1,
    headline: 'Not enough typing to assess behaviour',
    meaning: 'Too little keyboard activity was captured to compare against the warm-up.',
    t2: null,
    phq: 5,
    gad: 6,
    item9: false,
    above: [],
    prompts: null,
    psi: null,
    pai: null,
    profile: null,
    steps: [{ tone: 'amber', title: 'Repeat the behavioural part', desc: 'Too little typing was captured to compare with the warm-up. The questionnaire scores are still valid.' }],
  },
]

// the report, read panel by panel: what the page says beside each one
export const CHAPTERS = [
  { title: 'The result, in plain words', line: 'One of four results and what it means. A self-harm answer always comes first.', key: 'Green, amber, red or blue, always with a word and an icon.' },
  { title: 'Four numbers, most urgent first', line: 'Behaviour change beside the PHQ-9 and GAD-7 the client filled in.', key: 'Healthy limit: where 95 of 100 healthy adults fall.' },
  { title: 'When in the session it rose', line: 'Each dot is one written answer, in the order the client gave them.', key: 'Dots above the band changed more than in 95% of healthy adults.' },
  { title: 'Which topic, which words', line: 'Topics by emotional strength, and the words the cursor rested on.', key: 'Darker means a larger change, or a longer rest.' },
  { title: 'Slowing or restlessness', line: 'Which way behaviour moved, and the eight timing features behind it.', key: 'The dashed ring is the healthy 95th percentile.' },
  { title: 'What to do next', line: 'Suggestions from the result. The clinician decides.', key: 'Listed most urgent first' },
] as const

export function phqLabel(s: number) {
  return s <= 4 ? 'Minimal' : s <= 9 ? 'Mild' : s <= 14 ? 'Moderate' : s <= 19 ? 'Moderately severe' : 'Severe'
}
export function gadLabel(s: number) {
  return s <= 4 ? 'Minimal' : s <= 9 ? 'Mild' : s <= 14 ? 'Moderate' : 'Severe'
}
