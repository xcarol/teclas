import type { LocaleId } from '../../types/i18n';
import type { ExerciseBank, ExerciseGroupId, LayoutId } from '../../types/keyboard';
import { esEsExercises } from './es/es-ES';

const EXERCISE_BANKS: Partial<Record<LocaleId, Partial<Record<LayoutId, ExerciseBank>>>> = {
  es: {
    'es-ES': esEsExercises,
  },
};

export function getExerciseBank(locale: LocaleId, layout: LayoutId): ExerciseBank {
  const bank = EXERCISE_BANKS[locale]?.[layout];
  if (!bank) {
    throw new Error(`No exercise bank registered for locale "${locale}" and layout "${layout}".`);
  }
  return bank;
}

export function getPhrasesForGroup(
  locale: LocaleId,
  layout: LayoutId,
  groupId: ExerciseGroupId,
): readonly string[] {
  return getExerciseBank(locale, layout)[groupId];
}
