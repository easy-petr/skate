import { describe, expect, it } from 'vitest';
import { ACTIONS, createPrototypeStatus, reducePrototypeState } from '../../src/game/prototypeState.js';

describe('prototype state', () => {
  it('starts as a hello world skate prototype', () => {
    const state = createPrototypeStatus();

    expect(state.title).toBe('Hello Skate World');
    expect(state.score).toBe(0);
    expect(state.lastAction).toBe('ready');
  });

  it('scores push and trick actions through shared actions', () => {
    const pushed = reducePrototypeState(createPrototypeStatus(), ACTIONS.push);
    const tricked = reducePrototypeState(pushed, ACTIONS.trick);

    expect(pushed.score).toBe(10);
    expect(tricked.score).toBe(160);
    expect(tricked.lastAction).toBe(ACTIONS.trick);
  });

  it('ignores unknown actions', () => {
    const state = createPrototypeStatus();

    expect(reducePrototypeState(state, 'unknown')).toBe(state);
  });
});
