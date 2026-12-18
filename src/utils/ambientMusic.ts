import { getAudioContext } from './sound';

export type MusicTrackId =
  | 'forest_lullaby'
  | 'rainy_cabin'
  | 'vanilla_sunset'
  | 'caramel_latte'
  | 'matcha_mochi'
  | 'berry_pastel';

export interface MusicTrackInfo {
  id: MusicTrackId;
  title: string;
  subtitle: string;
}

export const MUSIC_TRACKS: MusicTrackInfo[] = [
  {
    id: 'forest_lullaby',
    title: 'Hutan Teh',
    subtitle: 'Nature cozy · felt piano lembut & angin pagi',
  },
  {
    id: 'rainy_cabin',
    title: 'Kafe Hujan',
    subtitle: 'Nature cozy · rhodes hangat & gerimis tenang',
  },
  {
    id: 'vanilla_sunset',
    title: 'Vanilla Sunset',
    subtitle: 'Cozy warm · velvet keys & pad senja halus',
  },
  {
    id: 'caramel_latte',
    title: 'Caramel Latte',
    subtitle: 'Warm smooth · nylon harp & harmoni malam tenang',
  },
  {
    id: 'matcha_mochi',
    title: 'Matcha Mochi',
    subtitle: 'Kawaii cozy · music box & melodi ceria lembut',
  },
  {
    id: 'berry_pastel',
    title: 'Berry Pastel',
    subtitle: 'Kawaii dreamy · kalimba manis & lonceng pastel',
  },
];

const MUSIC_ENABLED_KEY = 'kerocoo_music_enabled';
const MUSIC_VOLUME_KEY = 'kerocoo_music_volume';
const MUSIC_TRACK_KEY = 'kerocoo_music_track';
const DEFAULT_MUSIC_VOLUME = 0.55;

type LeadTone =
  | 'felt'
  | 'rhodes'
  | 'velvet'
  | 'warmharp'
  | 'musicbox'
  | 'kalimba';
type NatureMode = 'forest' | 'rain' | 'breeze_soft' | 'evening_soft';

interface MelodyNote {
  beat: number; // 0..4 within bar
  freq: number;
  durBeats: number;
  gain?: number;
}

interface BarPattern {
  bass: number;
  chord: number[];
  melody: MelodyNote[];
  bassBeat?: number[];
}

interface TrackComposition {
  bpm: number;
  leadTone: LeadTone;
  natureMode: NatureMode;
  natureLevel: number;
  chordStyle: 'pad' | 'strum' | 'bouncy';
  bars: BarPattern[];
}

const TRACK_COMPOSITIONS: Record<MusicTrackId, TrackComposition> = {
  // 1. Nature Cozy: Hutan Teh (F major / C major warm felt piano & morning breeze)
  forest_lullaby: {
    bpm: 78,
    leadTone: 'felt',
    natureMode: 'forest',
    natureLevel: 0.05,
    chordStyle: 'strum',
    bars: [
      {
        // Fmaj7
        bass: 174.61,
        chord: [261.63, 329.63, 440.0],
        melody: [
          { beat: 0, freq: 523.25, durBeats: 1.4, gain: 0.135 },
          { beat: 1.5, freq: 587.33, durBeats: 0.45, gain: 0.11 },
          { beat: 2, freq: 659.25, durBeats: 1.15, gain: 0.14 },
          { beat: 3.25, freq: 523.25, durBeats: 0.7, gain: 0.115 },
        ],
      },
      {
        // G6
        bass: 196.0,
        chord: [246.94, 293.66, 392.0],
        melody: [
          { beat: 0, freq: 587.33, durBeats: 1.4, gain: 0.135 },
          { beat: 1.5, freq: 493.88, durBeats: 0.45, gain: 0.11 },
          { beat: 2, freq: 440.0, durBeats: 1.75, gain: 0.13 },
        ],
      },
      {
        // Em7
        bass: 164.81,
        chord: [246.94, 293.66, 392.0],
        melody: [
          { beat: 0, freq: 493.88, durBeats: 0.95, gain: 0.125 },
          { beat: 1, freq: 523.25, durBeats: 0.95, gain: 0.13 },
          { beat: 2, freq: 587.33, durBeats: 0.95, gain: 0.135 },
          { beat: 3, freq: 659.25, durBeats: 0.95, gain: 0.13 },
        ],
      },
      {
        // Am7
        bass: 110.0,
        chord: [220.0, 261.63, 392.0],
        melody: [
          { beat: 0, freq: 523.25, durBeats: 2.1, gain: 0.135 },
          { beat: 2.5, freq: 440.0, durBeats: 0.7, gain: 0.115 },
          { beat: 3.25, freq: 493.88, durBeats: 0.7, gain: 0.115 },
        ],
      },
      {
        // Dm7
        bass: 146.83,
        chord: [220.0, 261.63, 349.23],
        melody: [
          { beat: 0, freq: 523.25, durBeats: 0.95, gain: 0.13 },
          { beat: 1, freq: 587.33, durBeats: 0.95, gain: 0.135 },
          { beat: 2, freq: 698.46, durBeats: 1.2, gain: 0.135 },
          { beat: 3.25, freq: 659.25, durBeats: 0.7, gain: 0.12 },
        ],
      },
      {
        // G7sus4
        bass: 196.0,
        chord: [261.63, 293.66, 349.23],
        melody: [
          { beat: 0, freq: 587.33, durBeats: 1.4, gain: 0.135 },
          { beat: 1.5, freq: 523.25, durBeats: 0.45, gain: 0.115 },
          { beat: 2, freq: 493.88, durBeats: 1.75, gain: 0.125 },
        ],
      },
      {
        // Cmaj7
        bass: 130.81,
        chord: [246.94, 261.63, 329.63],
        melody: [
          { beat: 0, freq: 440.0, durBeats: 0.95, gain: 0.125 },
          { beat: 1, freq: 493.88, durBeats: 0.95, gain: 0.125 },
          { beat: 2, freq: 523.25, durBeats: 1.75, gain: 0.135 },
        ],
      },
      {
        // C6
        bass: 130.81,
        chord: [220.0, 261.63, 329.63],
        melody: [
          { beat: 0, freq: 392.0, durBeats: 1.75, gain: 0.12 },
          { beat: 2.25, freq: 440.0, durBeats: 0.8, gain: 0.115 },
          { beat: 3.1, freq: 493.88, durBeats: 0.85, gain: 0.115 },
        ],
      },
    ],
  },

  // 2. Nature Cozy: Kafe Hujan (Warm Rhodes & Rainy Window Lo-Fi)
  rainy_cabin: {
    bpm: 72,
    leadTone: 'rhodes',
    natureMode: 'rain',
    natureLevel: 0.055,
    chordStyle: 'pad',
    bars: [
      {
        // Dmaj9
        bass: 146.83,
        chord: [220.0, 277.18, 329.63, 369.99],
        melody: [
          { beat: 0.25, freq: 659.25, durBeats: 1.2, gain: 0.12 },
          { beat: 1.5, freq: 587.33, durBeats: 0.7, gain: 0.105 },
          { beat: 2.5, freq: 554.37, durBeats: 1.35, gain: 0.115 },
        ],
      },
      {
        // C#m7
        bass: 138.59,
        chord: [207.65, 246.94, 329.63],
        melody: [
          { beat: 0, freq: 493.88, durBeats: 1.45, gain: 0.115 },
          { beat: 1.75, freq: 554.37, durBeats: 0.7, gain: 0.11 },
          { beat: 2.75, freq: 659.25, durBeats: 1.15, gain: 0.12 },
        ],
      },
      {
        // Bm7
        bass: 123.47,
        chord: [185.0, 220.0, 293.66],
        melody: [
          { beat: 0, freq: 587.33, durBeats: 0.95, gain: 0.12 },
          { beat: 1.25, freq: 554.37, durBeats: 0.7, gain: 0.11 },
          { beat: 2, freq: 440.0, durBeats: 1.75, gain: 0.115 },
        ],
      },
      {
        // E9sus4
        bass: 164.81,
        chord: [220.0, 246.94, 293.66, 369.99],
        melody: [
          { beat: 0.5, freq: 493.88, durBeats: 1.2, gain: 0.11 },
          { beat: 2.0, freq: 554.37, durBeats: 1.5, gain: 0.115 },
        ],
      },
      {
        // Gmaj7
        bass: 98.0,
        chord: [196.0, 246.94, 293.66, 369.99],
        melody: [
          { beat: 0, freq: 587.33, durBeats: 1.2, gain: 0.12 },
          { beat: 1.5, freq: 659.25, durBeats: 0.7, gain: 0.115 },
          { beat: 2.5, freq: 739.99, durBeats: 1.25, gain: 0.12 },
        ],
      },
      {
        // F#m7
        bass: 185.0,
        chord: [220.0, 277.18, 329.63],
        melody: [
          { beat: 0, freq: 659.25, durBeats: 1.45, gain: 0.115 },
          { beat: 1.75, freq: 587.33, durBeats: 0.7, gain: 0.11 },
          { beat: 2.75, freq: 554.37, durBeats: 1.15, gain: 0.115 },
        ],
      },
      {
        // Em7
        bass: 164.81,
        chord: [196.0, 246.94, 293.66],
        melody: [
          { beat: 0, freq: 493.88, durBeats: 0.95, gain: 0.115 },
          { beat: 1.25, freq: 554.37, durBeats: 0.7, gain: 0.11 },
          { beat: 2.25, freq: 587.33, durBeats: 1.45, gain: 0.12 },
        ],
      },
      {
        // A7sus4
        bass: 110.0,
        chord: [196.0, 220.0, 293.66, 329.63],
        melody: [
          { beat: 0, freq: 440.0, durBeats: 1.45, gain: 0.115 },
          { beat: 2.0, freq: 493.88, durBeats: 0.95, gain: 0.11 },
          { beat: 3.0, freq: 554.37, durBeats: 0.95, gain: 0.11 },
        ],
      },
    ],
  },

  // 3. Kawaii Cozy: Matcha Mochi (Cute pastel slice-of-life music box + gentle breeze)
  matcha_mochi: {
    bpm: 100,
    leadTone: 'musicbox',
    natureMode: 'breeze_soft',
    natureLevel: 0.02,
    chordStyle: 'bouncy',
    bars: [
      {
        // Cmaj7
        bass: 130.81,
        bassBeat: [0, 2],
        chord: [261.63, 329.63, 392.0, 493.88],
        melody: [
          { beat: 0, freq: 659.25, durBeats: 0.7, gain: 0.115 },
          { beat: 0.75, freq: 783.99, durBeats: 0.7, gain: 0.115 },
          { beat: 1.5, freq: 880.0, durBeats: 0.9, gain: 0.12 },
          { beat: 2.5, freq: 783.99, durBeats: 0.7, gain: 0.11 },
          { beat: 3.25, freq: 659.25, durBeats: 0.7, gain: 0.11 },
        ],
      },
      {
        // G/B
        bass: 123.47,
        bassBeat: [0, 2],
        chord: [246.94, 293.66, 392.0],
        melody: [
          { beat: 0, freq: 587.33, durBeats: 0.7, gain: 0.115 },
          { beat: 0.75, freq: 659.25, durBeats: 0.7, gain: 0.115 },
          { beat: 1.5, freq: 783.99, durBeats: 1.15, gain: 0.12 },
          { beat: 3.0, freq: 587.33, durBeats: 0.9, gain: 0.105 },
        ],
      },
      {
        // Am7
        bass: 110.0,
        bassBeat: [0, 2],
        chord: [220.0, 261.63, 329.63, 392.0],
        melody: [
          { beat: 0, freq: 523.25, durBeats: 0.7, gain: 0.115 },
          { beat: 0.75, freq: 587.33, durBeats: 0.7, gain: 0.115 },
          { beat: 1.5, freq: 659.25, durBeats: 0.9, gain: 0.12 },
          { beat: 2.5, freq: 783.99, durBeats: 0.7, gain: 0.11 },
          { beat: 3.25, freq: 659.25, durBeats: 0.7, gain: 0.11 },
        ],
      },
      {
        // Em7
        bass: 164.81,
        bassBeat: [0, 2],
        chord: [246.94, 293.66, 392.0],
        melody: [
          { beat: 0, freq: 587.33, durBeats: 1.2, gain: 0.115 },
          { beat: 1.5, freq: 523.25, durBeats: 0.7, gain: 0.11 },
          { beat: 2.5, freq: 493.88, durBeats: 1.35, gain: 0.115 },
        ],
      },
      {
        // Fmaj7
        bass: 174.61,
        bassBeat: [0, 2],
        chord: [261.63, 329.63, 440.0],
        melody: [
          { beat: 0, freq: 440.0, durBeats: 0.7, gain: 0.115 },
          { beat: 0.75, freq: 523.25, durBeats: 0.7, gain: 0.115 },
          { beat: 1.5, freq: 659.25, durBeats: 0.9, gain: 0.12 },
          { beat: 2.5, freq: 587.33, durBeats: 0.7, gain: 0.11 },
          { beat: 3.25, freq: 523.25, durBeats: 0.7, gain: 0.11 },
        ],
      },
      {
        // C/E
        bass: 164.81,
        bassBeat: [0, 2],
        chord: [261.63, 329.63, 392.0],
        melody: [
          { beat: 0, freq: 523.25, durBeats: 0.9, gain: 0.115 },
          { beat: 1.0, freq: 659.25, durBeats: 0.9, gain: 0.115 },
          { beat: 2.0, freq: 783.99, durBeats: 1.65, gain: 0.12 },
        ],
      },
      {
        // Dm7
        bass: 146.83,
        bassBeat: [0, 2],
        chord: [220.0, 261.63, 349.23],
        melody: [
          { beat: 0, freq: 698.46, durBeats: 0.7, gain: 0.115 },
          { beat: 0.75, freq: 659.25, durBeats: 0.7, gain: 0.115 },
          { beat: 1.5, freq: 587.33, durBeats: 0.9, gain: 0.115 },
          { beat: 2.5, freq: 523.25, durBeats: 0.7, gain: 0.11 },
          { beat: 3.25, freq: 587.33, durBeats: 0.7, gain: 0.11 },
        ],
      },
      {
        // G7sus4
        bass: 196.0,
        bassBeat: [0, 2],
        chord: [246.94, 293.66, 349.23],
        melody: [
          { beat: 0, freq: 659.25, durBeats: 1.15, gain: 0.115 },
          { beat: 1.5, freq: 587.33, durBeats: 0.9, gain: 0.11 },
          { beat: 2.75, freq: 523.25, durBeats: 1.15, gain: 0.115 },
        ],
      },
    ],
  },

  // 4. Kawaii Dreamy: Berry Pastel (Sweet cozy kalimba + soft dreamy pastel harmony)
  berry_pastel: {
    bpm: 90,
    leadTone: 'kalimba',
    natureMode: 'evening_soft',
    natureLevel: 0.022,
    chordStyle: 'bouncy',
    bars: [
      {
        // Fmaj7
        bass: 174.61,
        bassBeat: [0, 2],
        chord: [261.63, 329.63, 440.0],
        melody: [
          { beat: 0, freq: 659.25, durBeats: 0.7, gain: 0.125 },
          { beat: 0.75, freq: 587.33, durBeats: 0.7, gain: 0.115 },
          { beat: 1.5, freq: 523.25, durBeats: 0.9, gain: 0.12 },
          { beat: 2.5, freq: 440.0, durBeats: 0.7, gain: 0.115 },
          { beat: 3.25, freq: 523.25, durBeats: 0.7, gain: 0.115 },
        ],
      },
      {
        // Em7
        bass: 164.81,
        bassBeat: [0, 2],
        chord: [246.94, 293.66, 392.0],
        melody: [
          { beat: 0, freq: 587.33, durBeats: 1.4, gain: 0.125 },
          { beat: 1.5, freq: 493.88, durBeats: 0.7, gain: 0.115 },
          { beat: 2.5, freq: 659.25, durBeats: 1.35, gain: 0.125 },
        ],
      },
      {
        // Dm7
        bass: 146.83,
        bassBeat: [0, 2],
        chord: [220.0, 261.63, 349.23],
        melody: [
          { beat: 0, freq: 523.25, durBeats: 0.7, gain: 0.12 },
          { beat: 0.75, freq: 587.33, durBeats: 0.7, gain: 0.12 },
          { beat: 1.5, freq: 698.46, durBeats: 0.9, gain: 0.125 },
          { beat: 2.5, freq: 659.25, durBeats: 0.7, gain: 0.115 },
          { beat: 3.25, freq: 587.33, durBeats: 0.7, gain: 0.115 },
        ],
      },
      {
        // Cmaj7
        bass: 130.81,
        bassBeat: [0, 2],
        chord: [246.94, 261.63, 329.63],
        melody: [
          { beat: 0, freq: 523.25, durBeats: 1.45, gain: 0.125 },
          { beat: 2.0, freq: 659.25, durBeats: 0.9, gain: 0.12 },
          { beat: 3.0, freq: 783.99, durBeats: 0.95, gain: 0.12 },
        ],
      },
      {
        // Bbmaj7
        bass: 116.54,
        bassBeat: [0, 2],
        chord: [233.08, 293.66, 349.23, 440.0],
        melody: [
          { beat: 0, freq: 880.0, durBeats: 0.7, gain: 0.12 },
          { beat: 0.75, freq: 783.99, durBeats: 0.7, gain: 0.115 },
          { beat: 1.5, freq: 698.46, durBeats: 0.9, gain: 0.12 },
          { beat: 2.5, freq: 587.33, durBeats: 1.25, gain: 0.115 },
        ],
      },
      {
        // Am7
        bass: 110.0,
        bassBeat: [0, 2],
        chord: [220.0, 261.63, 329.63, 392.0],
        melody: [
          { beat: 0, freq: 659.25, durBeats: 0.7, gain: 0.12 },
          { beat: 0.75, freq: 587.33, durBeats: 0.7, gain: 0.115 },
          { beat: 1.5, freq: 523.25, durBeats: 0.9, gain: 0.12 },
          { beat: 2.5, freq: 659.25, durBeats: 1.25, gain: 0.12 },
        ],
      },
      {
        // Gm7
        bass: 196.0,
        bassBeat: [0, 2],
        chord: [233.08, 293.66, 349.23],
        melody: [
          { beat: 0, freq: 587.33, durBeats: 0.7, gain: 0.12 },
          { beat: 0.75, freq: 523.25, durBeats: 0.7, gain: 0.115 },
          { beat: 1.5, freq: 466.16, durBeats: 0.9, gain: 0.115 },
          { beat: 2.5, freq: 523.25, durBeats: 0.7, gain: 0.115 },
          { beat: 3.25, freq: 587.33, durBeats: 0.7, gain: 0.115 },
        ],
      },
      {
        // C9sus4
        bass: 130.81,
        bassBeat: [0, 2],
        chord: [233.08, 261.63, 293.66, 392.0],
        melody: [
          { beat: 0, freq: 523.25, durBeats: 1.45, gain: 0.12 },
          { beat: 2.0, freq: 587.33, durBeats: 0.85, gain: 0.115 },
          { beat: 3.0, freq: 659.25, durBeats: 0.95, gain: 0.12 },
        ],
      },
    ],
  },

  // 5. Cozy Warm: Vanilla Sunset (Buttery velvet keys + silky warm sunset pad, zero delay)
  vanilla_sunset: {
    bpm: 68,
    leadTone: 'velvet',
    natureMode: 'evening_soft',
    natureLevel: 0.016,
    chordStyle: 'pad',
    bars: [
      {
        // Fmaj9
        bass: 174.61,
        chord: [220.0, 261.63, 329.63, 392.0],
        melody: [
          { beat: 0, freq: 523.25, durBeats: 1.45, gain: 0.12 },
          { beat: 1.5, freq: 587.33, durBeats: 0.95, gain: 0.11 },
          { beat: 2.5, freq: 659.25, durBeats: 1.45, gain: 0.125 },
        ],
      },
      {
        // Dm9
        bass: 146.83,
        chord: [220.0, 261.63, 329.63, 349.23],
        melody: [
          { beat: 0, freq: 587.33, durBeats: 1.4, gain: 0.115 },
          { beat: 1.75, freq: 523.25, durBeats: 0.7, gain: 0.105 },
          { beat: 2.5, freq: 440.0, durBeats: 1.45, gain: 0.115 },
        ],
      },
      {
        // Bbmaj7
        bass: 116.54,
        chord: [220.0, 233.08, 293.66, 349.23],
        melody: [
          { beat: 0, freq: 466.16, durBeats: 1.0, gain: 0.11 },
          { beat: 1.25, freq: 523.25, durBeats: 0.95, gain: 0.115 },
          { beat: 2.25, freq: 587.33, durBeats: 1.7, gain: 0.12 },
        ],
      },
      {
        // C9sus4 -> C9
        bass: 130.81,
        chord: [233.08, 261.63, 293.66, 392.0],
        melody: [
          { beat: 0, freq: 523.25, durBeats: 1.8, gain: 0.115 },
          { beat: 2.25, freq: 440.0, durBeats: 0.85, gain: 0.105 },
          { beat: 3.1, freq: 493.88, durBeats: 0.85, gain: 0.105 },
        ],
      },
      {
        // Am7
        bass: 110.0,
        chord: [196.0, 220.0, 261.63, 329.63],
        melody: [
          { beat: 0, freq: 523.25, durBeats: 1.2, gain: 0.115 },
          { beat: 1.5, freq: 659.25, durBeats: 1.0, gain: 0.12 },
          { beat: 2.75, freq: 587.33, durBeats: 1.2, gain: 0.115 },
        ],
      },
      {
        // Gm9
        bass: 196.0,
        chord: [220.0, 233.08, 293.66, 349.23],
        melody: [
          { beat: 0, freq: 587.33, durBeats: 1.45, gain: 0.115 },
          { beat: 1.75, freq: 523.25, durBeats: 0.75, gain: 0.105 },
          { beat: 2.6, freq: 466.16, durBeats: 1.35, gain: 0.115 },
        ],
      },
      {
        // Bbmaj7/C
        bass: 130.81,
        chord: [220.0, 233.08, 293.66, 349.23],
        melody: [
          { beat: 0, freq: 440.0, durBeats: 1.0, gain: 0.11 },
          { beat: 1.25, freq: 466.16, durBeats: 0.95, gain: 0.115 },
          { beat: 2.25, freq: 523.25, durBeats: 1.7, gain: 0.12 },
        ],
      },
      {
        // Fmaj7
        bass: 174.61,
        chord: [220.0, 261.63, 329.63, 349.23],
        melody: [
          { beat: 0, freq: 440.0, durBeats: 2.25, gain: 0.115 },
          { beat: 2.5, freq: 523.25, durBeats: 1.4, gain: 0.115 },
        ],
      },
    ],
  },

  // 6. Warm Smooth: Caramel Latte (Smooth evening nylon harp + warm café harmony, zero delay)
  caramel_latte: {
    bpm: 72,
    leadTone: 'warmharp',
    natureMode: 'breeze_soft',
    natureLevel: 0.015,
    chordStyle: 'pad',
    bars: [
      {
        // Cmaj9
        bass: 130.81,
        chord: [246.94, 261.63, 293.66, 329.63],
        melody: [
          { beat: 0, freq: 659.25, durBeats: 1.2, gain: 0.115 },
          { beat: 1.5, freq: 587.33, durBeats: 0.9, gain: 0.105 },
          { beat: 2.5, freq: 523.25, durBeats: 1.45, gain: 0.115 },
        ],
      },
      {
        // Am9
        bass: 110.0,
        chord: [220.0, 246.94, 261.63, 329.63],
        melody: [
          { beat: 0, freq: 493.88, durBeats: 1.2, gain: 0.11 },
          { beat: 1.5, freq: 523.25, durBeats: 0.95, gain: 0.11 },
          { beat: 2.6, freq: 659.25, durBeats: 1.35, gain: 0.115 },
        ],
      },
      {
        // Fmaj9
        bass: 174.61,
        chord: [220.0, 261.63, 329.63, 392.0],
        melody: [
          { beat: 0, freq: 587.33, durBeats: 1.4, gain: 0.115 },
          { beat: 1.75, freq: 523.25, durBeats: 0.7, gain: 0.105 },
          { beat: 2.6, freq: 440.0, durBeats: 1.35, gain: 0.115 },
        ],
      },
      {
        // G6sus4 -> G6
        bass: 196.0,
        chord: [246.94, 261.63, 293.66, 329.63],
        melody: [
          { beat: 0, freq: 440.0, durBeats: 1.45, gain: 0.11 },
          { beat: 1.75, freq: 493.88, durBeats: 0.95, gain: 0.11 },
          { beat: 2.85, freq: 587.33, durBeats: 1.1, gain: 0.115 },
        ],
      },
      {
        // Em7
        bass: 164.81,
        chord: [196.0, 246.94, 293.66, 329.63],
        melody: [
          { beat: 0, freq: 659.25, durBeats: 1.25, gain: 0.115 },
          { beat: 1.5, freq: 587.33, durBeats: 0.95, gain: 0.11 },
          { beat: 2.6, freq: 493.88, durBeats: 1.35, gain: 0.11 },
        ],
      },
      {
        // A7sus4
        bass: 110.0,
        chord: [196.0, 220.0, 293.66, 329.63],
        melody: [
          { beat: 0, freq: 523.25, durBeats: 1.4, gain: 0.11 },
          { beat: 1.75, freq: 493.88, durBeats: 0.85, gain: 0.105 },
          { beat: 2.75, freq: 440.0, durBeats: 1.2, gain: 0.11 },
        ],
      },
      {
        // Dm9
        bass: 146.83,
        chord: [220.0, 261.63, 329.63, 349.23],
        melody: [
          { beat: 0, freq: 523.25, durBeats: 1.0, gain: 0.11 },
          { beat: 1.25, freq: 587.33, durBeats: 1.0, gain: 0.115 },
          { beat: 2.4, freq: 659.25, durBeats: 1.55, gain: 0.115 },
        ],
      },
      {
        // G13sus4
        bass: 196.0,
        chord: [246.94, 261.63, 293.66, 329.63],
        melody: [
          { beat: 0, freq: 587.33, durBeats: 1.75, gain: 0.115 },
          { beat: 2.0, freq: 523.25, durBeats: 0.95, gain: 0.11 },
          { beat: 3.0, freq: 493.88, durBeats: 0.95, gain: 0.11 },
        ],
      },
    ],
  },
};

let masterGain: GainNode | null = null;
let activeSongBus: { dry: GainNode; roomSend: GainNode; out: GainNode } | null =
  null;
let natureGainNode: GainNode | null = null;
let natureSource: AudioBufferSourceNode | null = null;
let natureFilter: BiquadFilterNode | null = null;
let natureLfo: OscillatorNode | null = null;
let musicTimer: number | null = null;
let animalTimer: number | null = null;
let isRunning = false;
let barIndex = 0;
let nextBarTime = 0;
let playSessionId = 0;
let startPromisePending = false;

export function isMusicEnabled(): boolean {
  if (typeof window === 'undefined') return true;
  try {
    const saved = window.localStorage.getItem(MUSIC_ENABLED_KEY);
    return saved === null ? true : saved === 'true';
  } catch {
    return true;
  }
}

export function getMusicVolume(): number {
  if (typeof window === 'undefined') return DEFAULT_MUSIC_VOLUME;
  try {
    const saved = window.localStorage.getItem(MUSIC_VOLUME_KEY);
    if (saved === null) return DEFAULT_MUSIC_VOLUME;
    const num = Number(saved);
    if (!Number.isFinite(num)) return DEFAULT_MUSIC_VOLUME;
    return Math.min(1, Math.max(0, num));
  } catch {
    return DEFAULT_MUSIC_VOLUME;
  }
}

export function getMusicTrack(): MusicTrackId {
  if (typeof window === 'undefined') return 'forest_lullaby';
  try {
    const saved = window.localStorage.getItem(MUSIC_TRACK_KEY);
    if (
      saved === 'forest_lullaby' ||
      saved === 'rainy_cabin' ||
      saved === 'vanilla_sunset' ||
      saved === 'caramel_latte' ||
      saved === 'matcha_mochi' ||
      saved === 'berry_pastel'
    ) {
      return saved;
    }
    return 'forest_lullaby';
  } catch {
    return 'forest_lullaby';
  }
}

function getEffectiveGainValue(): number {
  if (!isMusicEnabled()) return 0;
  const v = getMusicVolume();
  return Math.pow(v, 1.3) * 0.78;
}

function ensureMasterBus(ctx: AudioContext): GainNode {
  if (masterGain) return masterGain;

  const master = ctx.createGain();
  master.gain.setValueAtTime(0.0001, ctx.currentTime);

  // Soft studio compressor + warm master lowpass so every note feels buttery smooth
  const compressor = ctx.createDynamicsCompressor();
  compressor.threshold.setValueAtTime(-18, ctx.currentTime);
  compressor.knee.setValueAtTime(24, ctx.currentTime);
  compressor.ratio.setValueAtTime(3, ctx.currentTime);
  compressor.attack.setValueAtTime(0.03, ctx.currentTime);
  compressor.release.setValueAtTime(0.25, ctx.currentTime);

  const warmthFilter = ctx.createBiquadFilter();
  warmthFilter.type = 'lowpass';
  warmthFilter.frequency.setValueAtTime(3400, ctx.currentTime);
  warmthFilter.Q.setValueAtTime(0.45, ctx.currentTime);

  master.connect(compressor);
  compressor.connect(warmthFilter);
  warmthFilter.connect(ctx.destination);

  masterGain = master;
  return master;
}

function retireActiveSongBus(ctx: AudioContext): void {
  if (!activeSongBus) return;
  const old = activeSongBus;
  activeSongBus = null;

  const now = ctx.currentTime;
  old.out.gain.cancelScheduledValues(now);
  old.out.gain.setValueAtTime(Math.max(0.0001, old.out.gain.value), now);
  old.out.gain.linearRampToValueAtTime(0.0001, now + 0.09);

  window.setTimeout(() => {
    try {
      old.out.disconnect();
      old.dry.disconnect();
      old.roomSend.disconnect();
    } catch {
      // Ignore already disconnected node
    }
  }, 150);
}

function createFreshSongBus(
  ctx: AudioContext,
  master: GainNode
): { dry: GainNode; roomSend: GainNode; out: GainNode } {
  retireActiveSongBus(ctx);

  const out = ctx.createGain();
  out.gain.setValueAtTime(1.0, ctx.currentTime);
  out.connect(master);

  // Pure direct warm bus with ZERO delay/echo so notes never repeat or sound double
  const dry = ctx.createGain();
  dry.gain.setValueAtTime(1.0, ctx.currentTime);
  dry.connect(out);

  const roomSend = ctx.createGain();
  roomSend.gain.setValueAtTime(1.0, ctx.currentTime);
  roomSend.connect(dry);

  activeSongBus = { dry, roomSend, out };
  return activeSongBus;
}

function ensureNatureBed(
  ctx: AudioContext,
  master: GainNode,
  track: MusicTrackId
): void {
  const cfg = TRACK_COMPOSITIONS[track];
  const mode = cfg.natureMode;

  if (!natureSource) {
    const durationSec = 6;
    const sampleRate = ctx.sampleRate;
    const frameCount = sampleRate * durationSec;
    const buffer = ctx.createBuffer(1, frameCount, sampleRate);
    const data = buffer.getChannelData(0);

    let b0 = 0;
    let b1 = 0;
    let b2 = 0;
    for (let i = 0; i < frameCount; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.996 * b0 + white * 0.04;
      b1 = 0.985 * b1 + white * 0.06;
      b2 = 0.94 * b2 + white * 0.09;
      data[i] = (b0 + b1 * 0.5 + b2 * 0.2) * 1.1;
    }

    const fadeSamples = Math.min(4800, Math.floor(frameCount * 0.1));
    for (let i = 0; i < fadeSamples; i++) {
      const t = i / fadeSamples;
      data[i] = data[i] * t + data[frameCount - fadeSamples + i] * (1 - t);
    }

    const src = ctx.createBufferSource();
    src.buffer = buffer;
    src.loop = true;

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(520, ctx.currentTime);
    filter.Q.setValueAtTime(0.6, ctx.currentTime);

    const nGain = ctx.createGain();
    nGain.gain.setValueAtTime(0.04, ctx.currentTime);

    const lfo = ctx.createOscillator();
    lfo.type = 'sine';
    lfo.frequency.setValueAtTime(0.08, ctx.currentTime);

    const lfoFilterGain = ctx.createGain();
    lfoFilterGain.gain.setValueAtTime(120, ctx.currentTime);
    lfo.connect(lfoFilterGain);
    lfoFilterGain.connect(filter.frequency);

    src.connect(filter);
    filter.connect(nGain);
    nGain.connect(master);

    src.start();
    lfo.start();
    natureSource = src;
    natureFilter = filter;
    natureGainNode = nGain;
    natureLfo = lfo;
  }

  if (natureFilter && natureGainNode && natureLfo) {
    const now = ctx.currentTime;
    if (mode === 'rain') {
      natureFilter.type = 'bandpass';
      natureFilter.frequency.setTargetAtTime(800, now, 0.45);
      natureFilter.Q.setTargetAtTime(0.42, now, 0.45);
      natureGainNode.gain.setTargetAtTime(cfg.natureLevel, now, 0.45);
      natureLfo.frequency.setTargetAtTime(0.11, now, 0.45);
    } else if (mode === 'forest') {
      natureFilter.type = 'lowpass';
      natureFilter.frequency.setTargetAtTime(500, now, 0.45);
      natureFilter.Q.setTargetAtTime(0.6, now, 0.45);
      natureGainNode.gain.setTargetAtTime(cfg.natureLevel, now, 0.45);
      natureLfo.frequency.setTargetAtTime(0.08, now, 0.45);
    } else {
      natureFilter.type = 'lowpass';
      natureFilter.frequency.setTargetAtTime(380, now, 0.45);
      natureFilter.Q.setTargetAtTime(0.5, now, 0.45);
      natureGainNode.gain.setTargetAtTime(cfg.natureLevel, now, 0.45);
      natureLfo.frequency.setTargetAtTime(0.07, now, 0.45);
    }
  }
}

function playLeadNote(
  ctx: AudioContext,
  dest: GainNode,
  freq: number,
  startTime: number,
  durationSec: number,
  peakGain: number,
  tone: LeadTone
): void {
  const oscMain = ctx.createOscillator();
  const oscOver = ctx.createOscillator();
  const overGain = ctx.createGain();
  const filter = ctx.createBiquadFilter();
  const gain = ctx.createGain();

  const noteLen = Math.max(0.24, durationSec);

  if (tone === 'velvet') {
    // Silky smooth lo-fi velvet keys with soft attack and warm body
    oscMain.type = 'sine';
    oscMain.frequency.setValueAtTime(freq, startTime);

    oscOver.type = 'triangle';
    oscOver.frequency.setValueAtTime(freq * 0.5, startTime);
    overGain.gain.setValueAtTime(0.14, startTime);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(920, startTime);
    filter.frequency.exponentialRampToValueAtTime(380, startTime + noteLen);

    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.linearRampToValueAtTime(peakGain, startTime + 0.036);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + Math.max(0.65, noteLen * 1.25));
  } else if (tone === 'warmharp') {
    // Warm nylon acoustic harp with buttery pluck and long smooth decay
    oscMain.type = 'sine';
    oscMain.frequency.setValueAtTime(freq, startTime);

    oscOver.type = 'sine';
    oscOver.frequency.setValueAtTime(freq * 2, startTime);
    overGain.gain.setValueAtTime(0.07, startTime);
    overGain.gain.exponentialRampToValueAtTime(0.01, startTime + 0.22);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(1400, startTime);
    filter.frequency.exponentialRampToValueAtTime(500, startTime + noteLen);

    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.linearRampToValueAtTime(peakGain, startTime + 0.024);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + Math.max(0.6, noteLen * 1.22));
  } else if (tone === 'musicbox') {
    oscMain.type = 'sine';
    oscMain.frequency.setValueAtTime(freq, startTime);

    oscOver.type = 'triangle';
    oscOver.frequency.setValueAtTime(freq * 2, startTime);
    overGain.gain.setValueAtTime(0.08, startTime);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(2000, startTime);
    filter.frequency.exponentialRampToValueAtTime(900, startTime + noteLen);

    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.linearRampToValueAtTime(peakGain, startTime + 0.016);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + Math.max(0.32, noteLen * 1.1));
  } else if (tone === 'kalimba') {
    oscMain.type = 'sine';
    oscMain.frequency.setValueAtTime(freq, startTime);

    oscOver.type = 'triangle';
    oscOver.frequency.setValueAtTime(freq * 2, startTime);
    overGain.gain.setValueAtTime(0.1, startTime);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(1650, startTime);
    filter.frequency.exponentialRampToValueAtTime(640, startTime + noteLen);

    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.linearRampToValueAtTime(peakGain, startTime + 0.018);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + Math.max(0.4, noteLen * 1.12));
  } else if (tone === 'rhodes') {
    oscMain.type = 'sine';
    oscMain.frequency.setValueAtTime(freq, startTime);

    oscOver.type = 'sine';
    oscOver.frequency.setValueAtTime(freq * 2, startTime);
    overGain.gain.setValueAtTime(0.12, startTime);
    overGain.gain.exponentialRampToValueAtTime(0.02, startTime + 0.28);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(1400, startTime);
    filter.frequency.exponentialRampToValueAtTime(560, startTime + noteLen);

    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.linearRampToValueAtTime(peakGain, startTime + 0.025);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + Math.max(0.5, noteLen * 1.15));
  } else {
    // 'felt' — intimate soft felt piano
    oscMain.type = 'triangle';
    oscMain.frequency.setValueAtTime(freq, startTime);

    oscOver.type = 'sine';
    oscOver.frequency.setValueAtTime(freq * 0.5, startTime);
    overGain.gain.setValueAtTime(0.18, startTime);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(980, startTime);
    filter.frequency.exponentialRampToValueAtTime(420, startTime + noteLen);

    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.linearRampToValueAtTime(peakGain, startTime + 0.028);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + Math.max(0.55, noteLen * 1.15));
  }

  oscMain.connect(filter);
  oscOver.connect(overGain);
  overGain.connect(filter);
  filter.connect(gain);
  gain.connect(dest);

  oscMain.start(startTime);
  oscOver.start(startTime);
  const stopAt = startTime + Math.max(0.68, noteLen * 1.28) + 0.04;
  oscMain.stop(stopAt);
  oscOver.stop(stopAt);
}

function playBassNote(
  ctx: AudioContext,
  dest: GainNode,
  freq: number,
  startTime: number,
  durationSec: number,
  peakGain: number
): void {
  const osc = ctx.createOscillator();
  const filter = ctx.createBiquadFilter();
  const gain = ctx.createGain();

  osc.type = 'triangle';
  osc.frequency.setValueAtTime(freq, startTime);

  filter.type = 'lowpass';
  filter.frequency.setValueAtTime(320, startTime);

  gain.gain.setValueAtTime(0.0001, startTime);
  gain.gain.linearRampToValueAtTime(peakGain, startTime + 0.03);
  gain.gain.exponentialRampToValueAtTime(0.0001, startTime + durationSec);

  osc.connect(filter);
  filter.connect(gain);
  gain.connect(dest);

  osc.start(startTime);
  osc.stop(startTime + durationSec + 0.04);
}

function playChordAccompaniment(
  ctx: AudioContext,
  dryDest: GainNode,
  roomDest: GainNode,
  freqs: number[],
  barStart: number,
  barDuration: number,
  chordStyle: 'pad' | 'strum' | 'bouncy',
  beatSec: number
): void {
  if (chordStyle === 'bouncy') {
    // Clean, light pastel chord pulses on beats 1 and 3
    const hitBeats = [0, 2];
    for (const b of hitBeats) {
      const t = barStart + b * beatSec;
      const dur = beatSec * 0.65;
      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(980, t);

      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(0.024, t + 0.015);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);

      filter.connect(g);
      g.connect(roomDest);

      for (const f of freqs) {
        const osc = ctx.createOscillator();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(f, t);
        osc.connect(filter);
        osc.start(t);
        osc.stop(t + dur + 0.03);
      }
    }
    return;
  }

  if (chordStyle === 'strum') {
    freqs.forEach((f, idx) => {
      const t = barStart + idx * 0.055;
      const dur = Math.max(0.5, barDuration - idx * 0.055 - 0.12);
      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(820, t);

      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(0.024, t + 0.028);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);

      const osc = ctx.createOscillator();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(f, t);
      osc.connect(filter);
      filter.connect(g);
      g.connect(roomDest);
      osc.start(t);
      osc.stop(t + dur + 0.04);
    });
    return;
  }

  // Smooth warm Rhodes pad enclosed strictly within the bar
  const padFilter = ctx.createBiquadFilter();
  padFilter.type = 'lowpass';
  padFilter.frequency.setValueAtTime(600, barStart);

  const padEnd = barStart + barDuration - 0.05;
  const padGain = ctx.createGain();
  padGain.gain.setValueAtTime(0.0001, barStart);
  padGain.gain.linearRampToValueAtTime(0.036, barStart + 0.35);
  padGain.gain.setValueAtTime(0.036, Math.max(barStart + 0.4, padEnd - 0.45));
  padGain.gain.exponentialRampToValueAtTime(0.0001, padEnd);

  padFilter.connect(padGain);
  padGain.connect(dryDest);

  for (const f of freqs) {
    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(f, barStart);
    osc.connect(padFilter);
    osc.start(barStart);
    osc.stop(padEnd + 0.03);
  }
}

function playSubtleNatureDetail(
  ctx: AudioContext,
  roomDest: GainNode,
  mode: NatureMode
): void {
  if (!isRunning || !isMusicEnabled()) return;

  // Kawaii tracks keep nature ultra clean so nothing clashes with the cute melody
  if (mode === 'breeze_soft' || mode === 'evening_soft') {
    return;
  }

  const now = ctx.currentTime + 0.04;

  if (mode === 'rain') {
    const dropFreqs = [740, 880, 987.77];
    const f = dropFreqs[Math.floor(Math.random() * dropFreqs.length)];
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(f, now);
    osc.frequency.exponentialRampToValueAtTime(f * 1.28, now + 0.08);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.011, now + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.18);
    osc.connect(gain);
    gain.connect(roomDest);
    osc.start(now);
    osc.stop(now + 0.22);
    return;
  }

  // 'forest': soft distant morning songbird
  const phrases = [
    [
      { t: 0, f1: 1960, f2: 2400, d: 0.11, g: 0.012 },
      { t: 0.18, f1: 2220, f2: 2620, d: 0.13, g: 0.013 },
    ],
    [
      { t: 0, f1: 2150, f2: 2540, d: 0.1, g: 0.011 },
      { t: 0.16, f1: 2360, f2: 2040, d: 0.14, g: 0.011 },
    ],
  ];
  const notes = phrases[Math.floor(Math.random() * phrases.length)];
  for (const n of notes) {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(n.f1, now + n.t);
    osc.frequency.exponentialRampToValueAtTime(n.f2, now + n.t + n.d);

    gain.gain.setValueAtTime(0.0001, now + n.t);
    gain.gain.linearRampToValueAtTime(n.g, now + n.t + 0.022);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + n.t + n.d);

    osc.connect(gain);
    gain.connect(roomDest);
    osc.start(now + n.t);
    osc.stop(now + n.t + n.d + 0.03);
  }
}

function scheduleLoop(sessionId: number): void {
  if (!isRunning || sessionId !== playSessionId) return;
  const ctx = getAudioContext();
  if (!ctx || !activeSongBus) return;

  const track = getMusicTrack();
  const cfg = TRACK_COMPOSITIONS[track];
  const beatSec = 60 / cfg.bpm;
  const barDuration = beatSec * 4;

  // Guard against stalled tabs or drift
  if (nextBarTime < ctx.currentTime + 0.02) {
    nextBarTime = ctx.currentTime + 0.05;
  }

  // Schedule exactly one bar ahead with sample-accurate AudioContext time
  while (nextBarTime < ctx.currentTime + barDuration * 0.65) {
    const bar = cfg.bars[barIndex % cfg.bars.length];
    const barStart = nextBarTime;
    barIndex += 1;
    nextBarTime += barDuration;

    if (bar.bassBeat && bar.bassBeat.length > 0) {
      bar.bassBeat.forEach((b, idx) => {
        const dur = idx === 0 ? beatSec * 1.85 : beatSec * 1.4;
        playBassNote(
          ctx,
          activeSongBus!.dry,
          bar.bass,
          barStart + b * beatSec,
          dur,
          0.075
        );
      });
    } else {
      playBassNote(
        ctx,
        activeSongBus.dry,
        bar.bass,
        barStart,
        barDuration * 0.9,
        0.08
      );
    }

    playChordAccompaniment(
      ctx,
      activeSongBus.dry,
      activeSongBus.roomSend,
      bar.chord,
      barStart,
      barDuration,
      cfg.chordStyle,
      beatSec
    );

    for (const n of bar.melody) {
      playLeadNote(
        ctx,
        activeSongBus.roomSend,
        n.freq,
        barStart + n.beat * beatSec,
        n.durBeats * beatSec,
        n.gain ?? 0.115,
        cfg.leadTone
      );
    }
  }

  const msUntilNext = Math.max(
    180,
    Math.round((nextBarTime - ctx.currentTime - barDuration * 0.4) * 1000)
  );
  musicTimer = window.setTimeout(() => scheduleLoop(sessionId), msUntilNext);
}

function scheduleNextNatureDetail(sessionId: number): void {
  if (!isRunning || sessionId !== playSessionId) return;
  const ctx = getAudioContext();
  const track = getMusicTrack();
  const cfg = TRACK_COMPOSITIONS[track];

  if (ctx && activeSongBus && ctx.state === 'running') {
    playSubtleNatureDetail(ctx, activeSongBus.roomSend, cfg.natureMode);
  }
  const nextDelayMs = 4800 + Math.random() * 5200;
  animalTimer = window.setTimeout(
    () => scheduleNextNatureDetail(sessionId),
    nextDelayMs
  );
}

function clearTimers(): void {
  if (musicTimer !== null) {
    window.clearTimeout(musicTimer);
    musicTimer = null;
  }
  if (animalTimer !== null) {
    window.clearTimeout(animalTimer);
    animalTimer = null;
  }
}

function beginPlayback(trackId: MusicTrackId): void {
  if (!isMusicEnabled()) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  playSessionId += 1;
  const mySession = playSessionId;

  clearTimers();
  const master = ensureMasterBus(ctx);
  ensureNatureBed(ctx, master, trackId);
  createFreshSongBus(ctx, master);

  barIndex = 0;
  nextBarTime = ctx.currentTime + 0.08;
  isRunning = true;

  const targetGain = getEffectiveGainValue();
  master.gain.cancelScheduledValues(ctx.currentTime);
  master.gain.setValueAtTime(
    Math.max(0.0001, master.gain.value),
    ctx.currentTime
  );
  master.gain.linearRampToValueAtTime(
    Math.max(0.0001, targetGain),
    ctx.currentTime + 0.35
  );

  scheduleLoop(mySession);
  animalTimer = window.setTimeout(
    () => scheduleNextNatureDetail(mySession),
    2200
  );
}

export function startAmbientMusic(): void {
  if (!isMusicEnabled()) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  if (isRunning) {
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    return;
  }

  const track = getMusicTrack();

  if (ctx.state === 'suspended') {
    if (startPromisePending) return;
    startPromisePending = true;
    ctx
      .resume()
      .then(() => {
        startPromisePending = false;
        if (!isRunning && isMusicEnabled()) {
          beginPlayback(getMusicTrack());
        }
      })
      .catch(() => {
        startPromisePending = false;
      });
    return;
  }

  beginPlayback(track);
}

export function setMusicTrack(
  trackId: MusicTrackId,
  autoEnable = false
): void {
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(MUSIC_TRACK_KEY, trackId);
      if (autoEnable) {
        window.localStorage.setItem(MUSIC_ENABLED_KEY, 'true');
      }
    } catch {
      // Ignore storage error
    }
  }

  const ctx = getAudioContext();
  if (!ctx || !isMusicEnabled()) return;

  if (ctx.state === 'suspended') {
    ctx
      .resume()
      .then(() => {
        if (isMusicEnabled()) {
          beginPlayback(trackId);
        }
      })
      .catch(() => {});
    return;
  }

  beginPlayback(trackId);
}

export function setMusicEnabled(enabled: boolean): void {
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(MUSIC_ENABLED_KEY, String(enabled));
    } catch {
      // Ignore storage error
    }
  }

  const ctx = getAudioContext();
  if (!ctx) return;

  if (enabled) {
    startAmbientMusic();
  } else {
    playSessionId += 1;
    clearTimers();
    isRunning = false;
    retireActiveSongBus(ctx);

    if (masterGain) {
      masterGain.gain.cancelScheduledValues(ctx.currentTime);
      masterGain.gain.setValueAtTime(
        Math.max(0.0001, masterGain.gain.value),
        ctx.currentTime
      );
      masterGain.gain.linearRampToValueAtTime(0.0001, ctx.currentTime + 0.25);
    }
  }
}

export function setMusicVolume(volume: number): void {
  const clamped = Math.min(1, Math.max(0, volume));
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(MUSIC_VOLUME_KEY, String(clamped));
    } catch {
      // Ignore storage error
    }
  }

  const ctx = getAudioContext();
  if (!ctx) return;

  if (clamped > 0 && isMusicEnabled() && !isRunning) {
    startAmbientMusic();
    return;
  }

  if (masterGain) {
    const target = isMusicEnabled() ? Math.pow(clamped, 1.3) * 0.78 : 0;
    masterGain.gain.cancelScheduledValues(ctx.currentTime);
    masterGain.gain.setTargetAtTime(
      Math.max(0.0001, target),
      ctx.currentTime,
      0.08
    );
  }
}
