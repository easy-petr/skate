import { describe, expect, it } from 'vitest';
import { ACTIONS, createPrototypeStatus, reducePrototypeState } from '../../src/game/prototypeState.js';

function reduceMany(actions, initialState = createPrototypeStatus()) {
  return actions.reduce(reducePrototypeState, initialState);
}

describe('APO SK8 prototype state', () => {
  it('starts with APO SK8 status and no earned sticker', () => {
    const state = createPrototypeStatus();

    expect(state.title).toBe('APO SK8');
    expect(state.score).toBe(0);
    expect(state.lastAction).toBe('ready');
    expect(state.stickerCount).toBe(0);
    expect(state.rewardText).toBe('');
  });

  it('starts a run without changing score or sticker state', () => {
    const state = reducePrototypeState(createPrototypeStatus(), ACTIONS.startRun);

    expect(state.phase).toBe('running');
    expect(state.score).toBe(0);
    expect(state.stickerCount).toBe(0);
    expect(state.lastAction).toBe(ACTIONS.startRun);
    expect(state.nextInstruction).toContain('Podrz skok');
  });

  it('awards score and first sticker for the valid core loop', () => {
    const state = reduceMany([
      ACTIONS.startRun,
      ACTIONS.chargeJump,
      ACTIONS.releaseJump,
      ACTIONS.performTrick,
      ACTIONS.land,
    ]);

    expect(state.score).toBe(250);
    expect(state.stickerCount).toBe(1);
    expect(state.firstStickerEarned).toBe(true);
    expect(state.rewardText).toBe('Nová samolepka v albu!');
    expect(state.lastAction).toBe(ACTIONS.land);
  });

  it('soft-fails early land without score or sticker', () => {
    const state = reduceMany([ACTIONS.startRun, ACTIONS.land]);

    expect(state.score).toBe(0);
    expect(state.stickerCount).toBe(0);
    expect(state.softFailText).toBe('Skoro! Zkus trik dokončit ve vzduchu.');
    expect(state.rewardText).toBe('');
  });

  it('does not reward a trick before the airborne state', () => {
    const state = reduceMany([ACTIONS.startRun, ACTIONS.performTrick, ACTIONS.land]);

    expect(state.score).toBe(0);
    expect(state.stickerCount).toBe(0);
    expect(state.rewardText).toBe('');
    expect(state.lastAction).toBe(ACTIONS.land);
  });

  it('does not duplicate score or sticker on repeated land', () => {
    const awarded = reduceMany([
      ACTIONS.startRun,
      ACTIONS.chargeJump,
      ACTIONS.releaseJump,
      ACTIONS.performTrick,
      ACTIONS.land,
    ]);
    const repeatedLand = reducePrototypeState(awarded, ACTIONS.land);

    expect(repeatedLand.score).toBe(250);
    expect(repeatedLand.stickerCount).toBe(1);
    expect(repeatedLand.rewardText).toBe('');
  });

  it('does not duplicate the first sticker after a repeated valid sequence in the same session', () => {
    const firstAward = reduceMany([
      ACTIONS.startRun,
      ACTIONS.chargeJump,
      ACTIONS.releaseJump,
      ACTIONS.performTrick,
      ACTIONS.land,
    ]);
    const repeatedSequence = reduceMany(
      [
        ACTIONS.startRun,
        ACTIONS.chargeJump,
        ACTIONS.releaseJump,
        ACTIONS.performTrick,
        ACTIONS.land,
      ],
      firstAward,
    );

    expect(repeatedSequence.score).toBe(250);
    expect(repeatedSequence.stickerCount).toBe(1);
    expect(repeatedSequence.rewardText).toBe('');
  });

  it('does not start a run by landing while idle', () => {
    const state = reducePrototypeState(createPrototypeStatus(), ACTIONS.land);

    expect(state.phase).toBe('idle');
    expect(state.score).toBe(0);
    expect(state.stickerCount).toBe(0);
    expect(state.softFailText).toBe('');
    expect(state.nextInstruction).toContain('Jedu');
  });

  it('clears transient soft fail and reward text on startRun', () => {
    const failed = reduceMany([ACTIONS.startRun, ACTIONS.land]);
    const restarted = reducePrototypeState(failed, ACTIONS.startRun);

    expect(restarted.softFailText).toBe('');
    expect(restarted.rewardText).toBe('');
    expect(restarted.phase).toBe('running');
  });

  it('ignores unknown actions', () => {
    const state = createPrototypeStatus();

    expect(reducePrototypeState(state, 'unknown')).toBe(state);
  });
});
