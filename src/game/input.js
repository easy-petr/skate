import { ACTIONS } from './prototypeState.js';

const KEY_TO_ACTION = Object.freeze({
  ArrowLeft: ACTIONS.left,
  KeyA: ACTIONS.left,
  ArrowRight: ACTIONS.right,
  KeyD: ACTIONS.right,
  Space: ACTIONS.push,
  KeyT: ACTIONS.trick,
});

export function createActionInput({ target, root, onAction }) {
  function emit(action) {
    if (action) {
      onAction(action);
    }
  }

  function handleKeydown(event) {
    const action = KEY_TO_ACTION[event.code];
    if (!action) {
      return;
    }

    event.preventDefault();
    emit(action);
  }

  function handlePointerdown(event) {
    const control = event.target.closest('[data-action]');
    if (!control || !root.contains(control)) {
      return;
    }

    emit(control.dataset.action);
  }

  target.addEventListener('keydown', handleKeydown);
  root.addEventListener('pointerdown', handlePointerdown);

  return {
    dispose() {
      target.removeEventListener('keydown', handleKeydown);
      root.removeEventListener('pointerdown', handlePointerdown);
    },
  };
}
