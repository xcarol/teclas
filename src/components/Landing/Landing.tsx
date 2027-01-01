import { useLocale } from '../../hooks/useLocale';
import type { ExerciseGroupId } from '../../types/keyboard';
import styles from './Landing.module.css';

interface LandingProps {
  onSelectGroup: (groupId: ExerciseGroupId) => void;
}

export function Landing({ onSelectGroup }: LandingProps) {
  const { t, layout } = useLocale();

  return (
    <main className={styles.container}>
      <header className={styles.header}>
        <div className={styles.layoutBadge}>
          <span>{t.layoutBadgePrefix}:</span>
          <span>{layout.label}</span>
        </div>
        <h1 className={styles.title}>{t.appTitle}</h1>
        <p className={styles.subtitle}>{t.appSubtitle}</p>
      </header>

      <h2 className={styles.sectionHeading}>{t.groupsHeading}</h2>

      <section className={styles.grid} aria-label={t.groupsHeading}>
        {layout.supportedGroups.map((groupId, index) => {
          const group = t.groups[groupId];
          return (
            <button
              key={groupId}
              type="button"
              className={styles.card}
              onClick={() => onSelectGroup(groupId)}
            >
              <div className={styles.cardHeader}>
                <span className={styles.groupNumber} aria-hidden="true">
                  {index + 1}
                </span>
                <span className={styles.examples} aria-hidden="true">
                  {group.examples}
                </span>
              </div>
              <span className={styles.cardTitle}>{group.title}</span>
              <span className={styles.cardDescription}>{group.description}</span>
            </button>
          );
        })}
      </section>
    </main>
  );
}
