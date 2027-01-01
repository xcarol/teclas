import type { ExerciseGroupId } from './keyboard';

export type LocaleId = 'es';

export interface GroupTranslation {
  title: string;
  description: string;
  examples: string;
}

export interface TranslationDictionary {
  appTitle: string;
  appSubtitle: string;
  htmlLang: string;
  pageTitle: string;
  layoutBadgePrefix: string;
  groupsHeading: string;
  groups: Record<ExerciseGroupId, GroupTranslation>;
  practice: {
    backButton: string;
    instruction: string;
    phraseLabel: string;
    inputLabel: string;
    spaceLabel: string;
    legendPending: string;
    legendCorrect: string;
    legendError: string;
  };
}
