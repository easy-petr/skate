export const ACTIONS = Object.freeze({
  left: 'left',
  push: 'push',
  right: 'right',
  trick: 'trick',
});

const SCORE_BY_ACTION = Object.freeze({
  [ACTIONS.left]: 0,
  [ACTIONS.push]: 10,
  [ACTIONS.right]: 0,
  [ACTIONS.trick]: 150,
});

export function createPrototypeStatus() {
  return {
    title: 'Hello Skate World',
    summary:
      'A responsive first slice for a skateboarding platformer: shared keyboard/touch actions, a Three.js scene, and testable scoring logic.',
    score: 0,
    lastAction: 'ready',
  };
}

export function reducePrototypeState(state, action) {
  if (!Object.hasOwn(SCORE_BY_ACTION, action)) {
    return state;
  }

  return {
    ...state,
    score: state.score + SCORE_BY_ACTION[action],
    lastAction: action,
  };
}
