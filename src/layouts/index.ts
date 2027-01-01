import type { KeyboardLayout, LayoutId } from '../types/keyboard';
import { esES } from './es-ES';

export const DEFAULT_LAYOUT: LayoutId = 'es-ES';

export const KEYBOARD_LAYOUTS: Readonly<Record<LayoutId, KeyboardLayout>> = {
  'es-ES': esES,
};

export function getKeyboardLayout(layoutId: LayoutId): KeyboardLayout {
  return KEYBOARD_LAYOUTS[layoutId];
}
