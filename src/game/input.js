import { ACTIONS } from './prototypeState.js';

export const POINTER_SWIPE_THRESHOLD = 20;

const POINTER_TAP_TOLERANCE = 6;
const HOLD_TO_JUMP_MS = 180;

const KEY_DOWN_TO_ACTION = Object.freeze({
  Enter: ACTIONS.startRun,
  Space: ACTIONS.chargeJump,
  KeyT: ACTIONS.performTrick,
  KeyL: ACTIONS.land,
});

const KEY_UP_TO_ACTION = Object.freeze({
  Space: ACTIONS.releaseJump,
});

export function createActionInput({ target, root, onAction }) {
  let pointerStart = null;
  let holdTimer = 0;
  const pressedKeys = new Set();

  function emit(action) {
    if (action) {
      onAction(action);
    }
  }

  function handleKeydown(event) {
    if (event.target instanceof HTMLElement && event.target.closest('[data-action]')) {
      return;
    }

    const action = KEY_DOWN_TO_ACTION[event.code];
    if (!action || pressedKeys.has(event.code)) {
      return;
    }

    pressedKeys.add(event.code);
    event.preventDefault();
    emit(action);
  }

  function handleKeyup(event) {
    if (event.target instanceof HTMLElement && event.target.closest('[data-action]')) {
      pressedKeys.delete(event.code);
      return;
    }

    const action = KEY_UP_TO_ACTION[event.code];
    pressedKeys.delete(event.code);
    if (!action) {
      return;
    }

    event.preventDefault();
    emit(action);
  }

  function handlePointerdown(event) {
    const control = event.target.closest('[data-action]');
    if (control && root.contains(control)) {
      event.preventDefault();
      emit(control.dataset.action);
      return;
    }

    const playArea = event.target.closest('[data-play-area]');
    if (!playArea || !root.contains(playArea)) {
      return;
    }

    if (pointerStart) {
      return;
    }

    pointerStart = {
      id: event.pointerId,
      x: event.clientX,
      y: event.clientY,
      jumpCharged: false,
    };
    playArea.setPointerCapture?.(event.pointerId);
    holdTimer = window.setTimeout(() => {
      if (!pointerStart || pointerStart.id !== event.pointerId) {
        return;
      }

      pointerStart.jumpCharged = true;
      emit(ACTIONS.chargeJump);
    }, HOLD_TO_JUMP_MS);
  }

  function handlePointerup(event) {
    if (!pointerStart || pointerStart.id !== event.pointerId) {
      return;
    }

    window.clearTimeout(holdTimer);
    const deltaX = event.clientX - pointerStart.x;
    const deltaY = event.clientY - pointerStart.y;
    const distance = Math.hypot(deltaX, deltaY);
    const wasJumpCharged = pointerStart.jumpCharged;
    pointerStart = null;

    if (distance >= POINTER_SWIPE_THRESHOLD) {
      emit(ACTIONS.performTrick);
      return;
    }

    if (distance > POINTER_TAP_TOLERANCE) {
      return;
    }

    emit(wasJumpCharged ? ACTIONS.releaseJump : ACTIONS.land);
  }

  function handlePointercancel(event) {
    if (!pointerStart || pointerStart.id !== event.pointerId) {
      return;
    }

    window.clearTimeout(holdTimer);
    pointerStart = null;
  }

  function handleClick(event) {
    const control = event.target.closest('[data-action]');
    if (!control || !root.contains(control) || event.detail !== 0) {
      return;
    }

    emit(control.dataset.action);
  }

  function handleBlur() {
    pressedKeys.clear();
  }

  target.addEventListener('keydown', handleKeydown);
  target.addEventListener('keyup', handleKeyup);
  target.addEventListener('blur', handleBlur);
  root.addEventListener('pointerdown', handlePointerdown);
  root.addEventListener('pointerup', handlePointerup);
  root.addEventListener('pointercancel', handlePointercancel);
  root.addEventListener('click', handleClick);

  return {
    dispose() {
      window.clearTimeout(holdTimer);
      target.removeEventListener('keydown', handleKeydown);
      target.removeEventListener('keyup', handleKeyup);
      target.removeEventListener('blur', handleBlur);
      root.removeEventListener('pointerdown', handlePointerdown);
      root.removeEventListener('pointerup', handlePointerup);
      root.removeEventListener('pointercancel', handlePointercancel);
      root.removeEventListener('click', handleClick);
    },
  };
}
