import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type CompositionEvent,
  type FormEvent,
  type RefObject,
} from 'react';
import { createTypingState, processKeyInput, type TypingState } from '../engine/typingEngine';

export interface TypingSession {
  state: TypingState;
  inputRef: RefObject<HTMLInputElement | null>;
  focusInput: () => void;
  handleInput: (event: FormEvent<HTMLInputElement>) => void;
  handleCompositionStart: () => void;
  handleCompositionEnd: (event: CompositionEvent<HTMLInputElement>) => void;
}

function applyText(state: TypingState, text: string): TypingState {
  let next = state;
  for (const char of Array.from(text.normalize('NFC'))) {
    next = processKeyInput(next, char);
  }
  return next;
}

export function useTypingSession(phrase: string): TypingSession {
  const [state, setState] = useState<TypingState>(() => createTypingState(phrase));
  const inputRef = useRef<HTMLInputElement | null>(null);
  const isComposingRef = useRef(false);

  const focusInput = useCallback(() => {
    inputRef.current?.focus({ preventScroll: true });
  }, []);

  useEffect(() => {
    setState(createTypingState(phrase));
    isComposingRef.current = false;
    if (inputRef.current) {
      inputRef.current.value = '';
    }
    focusInput();
  }, [phrase, focusInput]);

  const handleCompositionStart = useCallback(() => {
    isComposingRef.current = true;
    console.log('[teclas] compositionstart');
  }, []);

  const handleCompositionEnd = useCallback((event: CompositionEvent<HTMLInputElement>) => {
    isComposingRef.current = false;
    const text = event.data || event.currentTarget.value;
    event.currentTarget.value = '';

    console.log('[teclas] compositionend:', JSON.stringify({ data: text }));

    if (!text) {
      return;
    }

    setState((prev) => applyText(prev, text));
  }, []);

  const handleInput = useCallback((event: FormEvent<HTMLInputElement>) => {
    const nativeEvent = event.nativeEvent as InputEvent;
    const input = event.currentTarget;

    if (nativeEvent.isComposing || isComposingRef.current) {
      console.log(
        '[teclas] input (composing):',
        JSON.stringify({ value: input.value, inputType: nativeEvent.inputType }),
      );
      return;
    }

    const text = input.value;
    input.value = '';

    console.log(
      '[teclas] input:',
      JSON.stringify({ value: text, inputType: nativeEvent.inputType }),
    );

    if (!text) {
      return;
    }

    setState((prev) => applyText(prev, text));
  }, []);

  return {
    state,
    inputRef,
    focusInput,
    handleInput,
    handleCompositionStart,
    handleCompositionEnd,
  };
}
