import './styles.css';
import { createActionInput } from './game/input.js';
import { createPrototypeStatus, reducePrototypeState } from './game/prototypeState.js';
import { createSkateScene } from './game/skateScene.js';

const app = document.querySelector('#app');
const state = createPrototypeStatus();

app.innerHTML = `
  <main class="shell">
    <section class="hero" aria-labelledby="game-title">
      <div class="copy">
        <p class="eyebrow">Three.js skateboarding platformer</p>
        <h1 id="game-title">${state.title}</h1>
        <p class="summary">${state.summary}</p>
        <dl class="stats" aria-label="Prototype status">
          <div>
            <dt>Score</dt>
            <dd data-testid="score">${state.score}</dd>
          </div>
          <div>
            <dt>Last action</dt>
            <dd data-testid="last-action">${state.lastAction}</dd>
          </div>
        </dl>
      </div>
      <div class="scene-card">
        <div class="scene" data-testid="three-scene" aria-label="3D skate prototype scene"></div>
        <p class="hint">Keyboard: arrows/A/D, Space, T. Touch: use the controls below.</p>
      </div>
    </section>
    <nav class="touch-controls" aria-label="Touch controls">
      <button type="button" data-action="left">Left</button>
      <button type="button" data-action="push">Push</button>
      <button type="button" data-action="trick">Trick</button>
      <button type="button" data-action="right">Right</button>
    </nav>
  </main>
`;

const scoreNode = app.querySelector('[data-testid="score"]');
const lastActionNode = app.querySelector('[data-testid="last-action"]');
const sceneNode = app.querySelector('[data-testid="three-scene"]');

let currentState = state;

const scene = createSkateScene(sceneNode);

const input = createActionInput({
  target: window,
  root: app,
  onAction(action) {
    currentState = reducePrototypeState(currentState, action);
    scoreNode.textContent = String(currentState.score);
    lastActionNode.textContent = currentState.lastAction;
    scene.reactToAction(action);
  },
});

window.addEventListener('beforeunload', () => {
  input.dispose();
  scene.dispose();
});
