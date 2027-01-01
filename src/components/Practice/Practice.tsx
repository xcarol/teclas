import type { MouseEvent } from 'react';
import { useLocale } from '../../hooks/useLocale';
import { useTypingSession } from '../../hooks/useTypingSession';
import type { CharacterState } from '../../engine/typingEngine';
import type { ExerciseGroupId } from '../../types/keyboard';
import styles from './Practice.module.css';

interface PracticeProps {
  groupId: ExerciseGroupId;
  phrase: string;
  onBack: () => void;
}

interface CharToken {
  item: CharacterState;
  index: number;
}

interface PhraseChunk {
  isSpace: boolean;
  tokens: CharToken[];
}

function groupCharsIntoWords(chars: CharacterState[]): PhraseChunk[] {
  const chunks: PhraseChunk[] = [];
  let currentWord: CharToken[] = [];

  chars.forEach((item, index) => {
    if (item.char === ' ') {
      if (currentWord.length > 0) {
        chunks.push({ isSpace: false, tokens: currentWord });
        currentWord = [];
      }
      chunks.push({ isSpace: true, tokens: [{ item, index }] });
    } else {
      currentWord.push({ item, index });
    }
  });

  if (currentWord.length > 0) {
    chunks.push({ isSpace: false, tokens: currentWord });
  }

  return chunks;
}

export function Practice({ groupId, phrase, onBack }: PracticeProps) {
  const { t } = useLocale();
  const { state, inputRef, focusInput, handleInput, handleCompositionStart, handleCompositionEnd } =
    useTypingSession(phrase);
  const group = t.groups[groupId];
  const chunks = groupCharsIntoWords(state.chars);

  const handleContainerClick = (event: MouseEvent<HTMLElement>) => {
    if (event.target instanceof Element && event.target.closest('button')) {
      return;
    }
    focusInput();
  };

  const renderChar = ({ item, index }: CharToken) => {
    const isCurrent = !state.isCompleted && index === state.cursor;
    const isSpace = item.char === ' ';

    const classNames = [
      styles.char,
      styles[item.status],
      isCurrent ? styles.current : '',
      isSpace ? styles.space : '',
      isCurrent && item.status === 'error' ? styles.shake : '',
    ]
      .filter(Boolean)
      .join(' ');

    const key =
      isCurrent && item.status === 'error' && state.errorPulse > 0
        ? `${index}-${state.errorPulse}`
        : `${index}`;

    return (
      <span
        key={key}
        className={classNames}
        data-status={item.status}
        data-current={isCurrent ? 'true' : 'false'}
        aria-label={isSpace ? t.practice.spaceLabel : undefined}
      >
        {isSpace ? '\u00A0' : item.char}
      </span>
    );
  };

  return (
    <main className={styles.container} onClick={handleContainerClick}>
      <input
        ref={inputRef}
        type="text"
        className={styles.hiddenInput}
        defaultValue=""
        autoComplete="off"
        autoCorrect="off"
        autoCapitalize="off"
        spellCheck={false}
        tabIndex={-1}
        aria-label={t.practice.inputLabel}
        onInput={handleInput}
        onCompositionStart={handleCompositionStart}
        onCompositionEnd={handleCompositionEnd}
      />

      <header className={styles.topBar}>
        <button type="button" className={styles.backButton} onClick={onBack}>
          <span aria-hidden="true">←</span>
          <span>{t.practice.backButton}</span>
        </button>

        <div className={styles.groupLabel}>
          <span>{group.title}</span>
          <span className={styles.groupExamples} aria-hidden="true">
            {group.examples}
          </span>
        </div>
      </header>

      <section className={styles.stage} aria-label={t.practice.phraseLabel}>
        <p className={styles.instruction}>{t.practice.instruction}</p>

        <div className={styles.phraseCard}>
          <p className={styles.phrase} aria-label={state.targetText}>
            {chunks.map((chunk) =>
              chunk.isSpace ? (
                renderChar(chunk.tokens[0])
              ) : (
                <span key={`word-${chunk.tokens[0].index}`} className={styles.word}>
                  {chunk.tokens.map(renderChar)}
                </span>
              ),
            )}
          </p>
        </div>

        <div className={styles.legend} aria-hidden="true">
          <span className={styles.legendItem}>
            <span className={`${styles.swatch} ${styles.swatchPending}`} />
            {t.practice.legendPending}
          </span>
          <span className={styles.legendItem}>
            <span className={`${styles.swatch} ${styles.swatchCorrect}`} />
            {t.practice.legendCorrect}
          </span>
          <span className={styles.legendItem}>
            <span className={`${styles.swatch} ${styles.swatchError}`} />
            {t.practice.legendError}
          </span>
        </div>
      </section>
    </main>
  );
}
