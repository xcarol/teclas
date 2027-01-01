import { useEffect, useState } from 'react';
import { createTypingState, processKeyInput, type TypingState } from '../engine/typingEngine';

const PREVENT_DEFAULT_KEYS = new Set([' ', '/', "'"]);

export function useTypingSession(phrase: string): TypingState {
  const [state, setState] = useState<TypingState>(() => createTypingState(phrase));

  useEffect(() => {
    setState(createTypingState(phrase));
  }, [phrase]);

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      // Allow AltGr on Windows/Linux (often reported as ctrlKey + altKey),
      // while ignoring regular browser shortcuts such as Ctrl+R or Cmd+W.
      const isAltGrCombo = event.ctrlKey && event.altKey;
      if ((event.ctrlKey || event.metaKey) && !isAltGrCombo) {
        return;
      }

      if (PREVENT_DEFAULT_KEYS.has(event.key)) {
        event.preventDefault();
      }

      setState((prev) => processKeyInput(prev, event.key));
    }

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  return state;
}
