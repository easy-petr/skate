import './styles.css';
import { createActionInput } from './game/input.js';
import { ACTIONS, createPrototypeStatus, reducePrototypeState } from './game/prototypeState.js';
import { createSkateScene } from './game/skateScene.js';

const app = document.querySelector('#app');
const state = createPrototypeStatus();

app.innerHTML = `
  <main class="shell">
    <section class="hero" aria-labelledby="game-title">
      <div class="copy">
        <p class="eyebrow">Skolni skate run</p>
        <h1 id="game-title">${state.title}</h1>
        <p class="summary">Klepni na <strong>Jedu!</strong>, podrz a pust skok, swipni trik a tapni dopad pro prvni samolepku.</p>
        <button class="start-button" type="button" data-action="${ACTIONS.startRun}">Jedu!</button>
        <dl class="stats" aria-label="APO SK8 stav">
          <div>
            <dt>Skore</dt>
            <dd data-testid="score">${state.score}</dd>
          </div>
          <div>
            <dt>Posledni akce</dt>
            <dd data-testid="last-action">${state.lastAction}</dd>
          </div>
          <div>
            <dt>Samolepky</dt>
            <dd data-testid="sticker-count">${state.stickerCount}</dd>
          </div>
          <div>
            <dt>Album</dt>
            <dd data-testid="album-state">${state.albumState}</dd>
          </div>
        </dl>
        <div class="feedback" aria-live="polite">
          <p><strong>Dalsi krok:</strong> <span data-testid="next-instruction">${state.nextInstruction}</span></p>
          <p><strong>Kombo:</strong> <span data-testid="combo-feedback">${state.comboFeedback}</span></p>
          <p><strong>Status:</strong> <span data-testid="status-feedback">${state.statusFeedback}</span></p>
          <p class="soft-fail" data-testid="soft-fail">${state.softFailText}</p>
          <p class="reward" data-testid="reward-text">${state.rewardText}</p>
        </div>
      </div>
      <div class="scene-card">
        <div class="scene" data-play-area data-testid="three-scene" aria-label="APO SK8 herni plocha"></div>
        <p class="hint">Klavesnice: Enter = Jedu!, podrz/pust Space = skok, T = trik, L = dopad. Dotyk: podrz/pust, swipe, tap.</p>
      </div>
    </section>
    <nav class="touch-controls" aria-label="Dotykove ovladani">
      <button type="button" data-action="${ACTIONS.chargeJump}">Podrz skok</button>
      <button type="button" data-action="${ACTIONS.releaseJump}">Pust skok</button>
      <button type="button" data-action="${ACTIONS.performTrick}">Trik</button>
      <button type="button" data-action="${ACTIONS.land}">Dopad</button>
    </nav>
  </main>
`;

const nodes = {
  score: app.querySelector('[data-testid="score"]'),
  lastAction: app.querySelector('[data-testid="last-action"]'),
  stickerCount: app.querySelector('[data-testid="sticker-count"]'),
  albumState: app.querySelector('[data-testid="album-state"]'),
  nextInstruction: app.querySelector('[data-testid="next-instruction"]'),
  comboFeedback: app.querySelector('[data-testid="combo-feedback"]'),
  statusFeedback: app.querySelector('[data-testid="status-feedback"]'),
  softFail: app.querySelector('[data-testid="soft-fail"]'),
  rewardText: app.querySelector('[data-testid="reward-text"]'),
};
const sceneNode = app.querySelector('[data-testid="three-scene"]');

let currentState = state;

const scene = createSkateScene(sceneNode);

const input = createActionInput({
  target: window,
  root: app,
  onAction(action) {
    currentState = reducePrototypeState(currentState, action);
    render(currentState);
    scene.reactToAction(action, currentState);
  },
});

render(currentState);

window.addEventListener('beforeunload', () => {
  input.dispose();
  scene.dispose();
});

function render(nextState) {
  nodes.score.textContent = String(nextState.score);
  nodes.lastAction.textContent = nextState.lastAction;
  nodes.stickerCount.textContent = String(nextState.stickerCount);
  nodes.albumState.textContent = nextState.albumState;
  nodes.nextInstruction.textContent = nextState.nextInstruction;
  nodes.comboFeedback.textContent = nextState.comboFeedback;
  nodes.statusFeedback.textContent = nextState.statusFeedback;
  nodes.softFail.textContent = nextState.softFailText;
  nodes.rewardText.textContent = nextState.rewardText;
}
