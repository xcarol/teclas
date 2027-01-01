export type LayoutId = 'es-ES';

export type ExerciseGroupId =
  | 'uppercase-lowercase'
  | 'punctuation-accents'
  | 'exclamation-question'
  | 'special-characters';

export const EXERCISE_GROUP_ORDER: readonly ExerciseGroupId[] = [
  'uppercase-lowercase',
  'punctuation-accents',
  'exclamation-question',
  'special-characters',
];

export interface KeyHint {
  /** Human-readable combination for future on-screen hints (e.g. "AltGr + 2"). */
  combination: string;
  /** Optional OS scope for layout variants (e.g. "windows-linux" | "macos"). */
  platform?: 'windows-linux' | 'macos';
}

export interface KeyboardLayout {
  id: LayoutId;
  /** Display name localized per UI locale key or fallback label. */
  label: string;
  /** Default locale paired with this keyboard layout. */
  defaultLocale: string;
  /** Exercise groups supported by this keyboard layout. */
  supportedGroups: readonly ExerciseGroupId[];
  /** Optional metadata map reserved for future key-combination hints. */
  keyHints?: Readonly<Record<string, KeyHint[]>>;
}

export type ExerciseBank = Readonly<Record<ExerciseGroupId, readonly string[]>>;
