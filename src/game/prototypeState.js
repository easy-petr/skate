export const ACTIONS = Object.freeze({
  startRun: 'startRun',
  chargeJump: 'chargeJump',
  releaseJump: 'releaseJump',
  performTrick: 'performTrick',
  land: 'land',
});

const FIRST_SUCCESS_SCORE = 250;
const SOFT_FAIL_COPY = 'Skoro! Zkus trik dokončit ve vzduchu.';

export function createPrototypeStatus() {
  return {
    title: 'APO SK8',
    score: 0,
    lastAction: 'ready',
    phase: 'idle',
    nextInstruction: 'Klepni na Jedu! a rozjed skolni dvur.',
    comboFeedback: 'Album ceka na prvni samolepku.',
    statusFeedback: 'Priprav skateboard a jedem.',
    softFailText: '',
    rewardText: '',
    stickerCount: 0,
    albumState: 'Zatim zadna samolepka',
    firstStickerEarned: false,
    jumpCharged: false,
    airborne: false,
    trickPerformed: false,
    successAwarded: false,
  };
}

export function reducePrototypeState(state, action) {
  if (!Object.values(ACTIONS).includes(action)) {
    return state;
  }

  if (action === ACTIONS.startRun) {
    return {
      ...state,
      lastAction: action,
      phase: 'running',
      nextInstruction: 'Podrz skok, potom pust pro odraz.',
      comboFeedback: 'Jedes skolnim dvorem.',
      statusFeedback: 'Run zacal.',
      softFailText: '',
      rewardText: '',
      jumpCharged: false,
      airborne: false,
      trickPerformed: false,
    };
  }

  if (state.phase !== 'running') {
    return applyInactiveGuidance(state, action);
  }

  if (action === ACTIONS.chargeJump) {
    return {
      ...state,
      lastAction: action,
      nextInstruction: 'Pust skok a vyletis nahoru.',
      comboFeedback: 'Skok se nabiji.',
      statusFeedback: 'Drzis odraz.',
      softFailText: '',
      rewardText: '',
      jumpCharged: true,
    };
  }

  if (action === ACTIONS.releaseJump) {
    if (!state.jumpCharged) {
      return applyGuidance(state, action, 'Nejdriv skok podrz.', 'Podrz skok, potom pust pro odraz.');
    }

    return {
      ...state,
      lastAction: action,
      nextInstruction: 'Swipni pres hraci plochu pro trik.',
      comboFeedback: 'Jsi ve vzduchu.',
      statusFeedback: 'Odraz vysel.',
      softFailText: '',
      rewardText: '',
      jumpCharged: false,
      airborne: true,
    };
  }

  if (action === ACTIONS.performTrick) {
    if (!state.airborne) {
      return applyGuidance(state, action, 'Trik prijde az ve vzduchu.', 'Podrz a pust skok, potom swipni trik.');
    }

    return {
      ...state,
      lastAction: action,
      nextInstruction: 'Tapni Dopad pro ciste pristani.',
      comboFeedback: 'Parada, trik leti.',
      statusFeedback: 'Trik je hotovy.',
      softFailText: '',
      rewardText: '',
      trickPerformed: true,
    };
  }

  if (action === ACTIONS.land) {
    if (!state.airborne || !state.trickPerformed) {
      return applySoftFail(state, action);
    }

    if (state.successAwarded) {
      return {
        ...state,
        lastAction: action,
        phase: 'finished',
        nextInstruction: 'Zkus dalsi run tlacitkem Jedu!.',
        comboFeedback: 'Cisty dopad. Prvni samolepka uz je v albu.',
        statusFeedback: 'Dopad hotovy.',
        softFailText: '',
        rewardText: '',
        jumpCharged: false,
        airborne: false,
        trickPerformed: false,
      };
    }

    return {
      ...state,
      lastAction: action,
      phase: 'finished',
      score: state.score + FIRST_SUCCESS_SCORE,
      nextInstruction: 'Samolepka je v albu. Dej si dalsi Jedu!.',
      comboFeedback: 'Kombo: skok + trik + cisty dopad!',
      statusFeedback: 'Prvni loop dokoncen.',
      softFailText: '',
      rewardText: 'Nová samolepka v albu!',
      stickerCount: 1,
      albumState: 'Skolni kickflip nalepen',
      firstStickerEarned: true,
      successAwarded: true,
      jumpCharged: false,
      airborne: false,
      trickPerformed: false,
    };
  }

  return state;
}

function applySoftFail(state, action) {
  return {
    ...state,
    lastAction: action,
    phase: 'running',
    nextInstruction: 'Podrz skok, pust, swipni trik a az potom tapni dopad.',
    comboFeedback: 'Zkusime to znovu v klidu.',
    statusFeedback: SOFT_FAIL_COPY,
    softFailText: SOFT_FAIL_COPY,
    rewardText: '',
    jumpCharged: false,
    airborne: false,
    trickPerformed: false,
  };
}

function applyGuidance(state, action, statusFeedback, nextInstruction) {
  return {
    ...state,
    lastAction: action,
    nextInstruction,
    comboFeedback: 'Sekvence jeste neni pripravena.',
    statusFeedback,
    softFailText: '',
    rewardText: '',
  };
}

function applyInactiveGuidance(state, action) {
  return {
    ...state,
    lastAction: action,
    nextInstruction: 'Klepni na Jedu! pro další run.',
    comboFeedback: 'Nejdřív spusť run.',
    statusFeedback: 'Jízda čeká na Jedu!.',
    softFailText: '',
    rewardText: '',
    jumpCharged: false,
    airborne: false,
    trickPerformed: false,
  };
}
