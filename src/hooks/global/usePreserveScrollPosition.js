import { useCallback, useEffect, useRef } from 'react';

/**
 * Keep the window at the user's scroll position across a refetch that follows a
 * mutation.
 *
 * Call `capture()` right before triggering the refetch. The saved position is
 * restored once the refetch cycle has started (`isBusy` true) and settled
 * (`isBusy` false again), so the viewport never jumps to the bottom when the
 * list re-renders with the server response.
 *
 * Example: const captureScroll = usePreserveScrollPosition(isBusy);
 */
export const usePreserveScrollPosition = (isBusy) => {
  const pendingPositionRef = useRef(null);
  const sawBusyRef = useRef(false);

  const capture = useCallback(() => {
    if (typeof window === 'undefined') return;

    pendingPositionRef.current = window.scrollY;
    sawBusyRef.current = false;
  }, []);

  useEffect(() => {
    if (pendingPositionRef.current === null) return;

    // WAIT FOR THE REFETCH TO ACTUALLY START BEFORE RESTORING
    if (isBusy) {
      sawBusyRef.current = true;

      return;
    }

    if (!sawBusyRef.current) return;

    const target = pendingPositionRef.current;
    pendingPositionRef.current = null;
    sawBusyRef.current = false;

    // ONLY RESTORE WHEN THE BROWSER ACTUALLY MOVED THE VIEWPORT
    if (Math.abs(window.scrollY - target) > 1) {
      window.scrollTo({ top: target, left: 0, behavior: 'instant' });
    }
  }, [isBusy]);

  return capture;
};
