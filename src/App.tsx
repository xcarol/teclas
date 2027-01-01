import { useCallback, useState } from 'react';
import { Landing } from './components/Landing/Landing';
import { Practice } from './components/Practice/Practice';
import { getPhrasesForGroup } from './data/exercises';
import { pickRandomPhrase } from './engine/typingEngine';
import { LocaleProvider, useLocale } from './hooks/useLocale';
import type { ExerciseGroupId } from './types/keyboard';

interface ActiveSession {
  groupId: ExerciseGroupId;
  phrase: string;
}

function TeclasApp() {
  const { locale, layoutId } = useLocale();
  const [session, setSession] = useState<ActiveSession | null>(null);

  const handleSelectGroup = useCallback(
    (groupId: ExerciseGroupId) => {
      const phrases = getPhrasesForGroup(locale, layoutId, groupId);
      const phrase = pickRandomPhrase(phrases);
      setSession({ groupId, phrase });
    },
    [locale, layoutId],
  );

  const handleBack = useCallback(() => {
    setSession(null);
  }, []);

  if (session) {
    return <Practice groupId={session.groupId} phrase={session.phrase} onBack={handleBack} />;
  }

  return <Landing onSelectGroup={handleSelectGroup} />;
}

export function App() {
  return (
    <LocaleProvider>
      <TeclasApp />
    </LocaleProvider>
  );
}

export default App;
