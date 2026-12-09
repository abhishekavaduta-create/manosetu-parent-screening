import { useEffect, useState } from 'react';

/**
 * Detects when an on-screen mobile virtual keyboard is open on Chrome Android or Safari iOS.
 * Combines VisualViewport shrink detection with input/textarea focus tracking so fixed
 * bottom navigation hides automatically without covering inputs or submit actions.
 */
export function useMobileKeyboard(): boolean {
  const [isKeyboardOpen, setIsKeyboardOpen] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined' || typeof document === 'undefined') {
      return;
    }

    const isTextField = (el: EventTarget | null): boolean => {
      if (!(el instanceof HTMLElement)) return false;
      const tag = el.tagName.toLowerCase();
      if (tag === 'textarea') return true;
      if (tag === 'input') {
        const type = (el as HTMLInputElement).type.toLowerCase();
        return !['checkbox', 'radio', 'button', 'submit', 'reset', 'range'].includes(type);
      }
      return el.isContentEditable;
    };

    const handleFocusIn = (event: FocusEvent) => {
      if (isTextField(event.target)) {
        setIsKeyboardOpen(true);
      }
    };

    const handleFocusOut = () => {
      window.setTimeout(() => {
        if (!isTextField(document.activeElement)) {
          setIsKeyboardOpen(false);
        }
      }, 120);
    };

    const vv = window.visualViewport;
    let baselineHeight = window.innerHeight;

    const handleViewportResize = () => {
      if (!vv) return;
      if (vv.height > baselineHeight) {
        baselineHeight = vv.height;
      }
      const shrinkPx = baselineHeight - vv.height;
      if (shrinkPx > 140) {
        setIsKeyboardOpen(true);
      } else if (!isTextField(document.activeElement)) {
        setIsKeyboardOpen(false);
      }
    };

    document.addEventListener('focusin', handleFocusIn);
    document.addEventListener('focusout', handleFocusOut);
    vv?.addEventListener('resize', handleViewportResize);

    return () => {
      document.removeEventListener('focusin', handleFocusIn);
      document.removeEventListener('focusout', handleFocusOut);
      vv?.removeEventListener('resize', handleViewportResize);
    };
  }, []);

  return isKeyboardOpen;
}
