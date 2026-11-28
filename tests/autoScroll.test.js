import test from 'node:test';
import assert from 'node:assert/strict';
import {
  advanceAutoScroll, initialAutoScrollState,
  SCROLL_RESUME_DELAY_MS, SCROLL_SPEED_PX_PER_MS, REWIND_DURATION_MS, START_EASE_DURATION_MS,
} from '../src/lib/autoScroll.js';

test('uses a two-second resume delay and eases into cruising speed', () => {
  assert.equal(SCROLL_RESUME_DELAY_MS, 2000);
  assert.ok(Math.abs(SCROLL_SPEED_PX_PER_MS - 0.019 * (4 / 3)) < 1e-12);
  assert.equal(START_EASE_DURATION_MS, 900);
  let state = initialAutoScrollState();
  assert.equal(state.velocity, 0);
  for (let elapsed = 100; elapsed < START_EASE_DURATION_MS; elapsed += 100) {
    const next = advanceAutoScroll(state, 100, 500);
    assert.equal(next.phase, 'down');
    assert.ok(next.position > state.position);
    assert.ok(next.velocity > state.velocity && next.velocity < SCROLL_SPEED_PX_PER_MS);
    state = next;
  }
  state = advanceAutoScroll(state, 100, 500);
  assert.equal(state.velocity, SCROLL_SPEED_PX_PER_MS);
  const next = advanceAutoScroll(state, 100, 500);
  assert.ok(Math.abs(next.position - state.position - 100 * SCROLL_SPEED_PX_PER_MS) < 1e-9);
});

test('scrolls downward, eases upward over two seconds, then resumes downward', () => {
  let state = { ...initialAutoScrollState(478), startElapsed: START_EASE_DURATION_MS, velocity: SCROLL_SPEED_PX_PER_MS };
  state = advanceAutoScroll(state, 100, 500);
  assert.equal(state.phase, 'brake');
  assert.ok(state.position > 478 && state.position < 500);
  for (let frame = 0; frame < 100 && state.phase === 'brake'; frame++) {
    const next = advanceAutoScroll(state, 100, 500);
    assert.ok(next.position >= state.position && next.position <= 500);
    assert.ok(next.velocity < state.velocity);
    state = next;
  }
  assert.equal(state.position, 500);
  assert.equal(state.phase, 'rewind');
  state = advanceAutoScroll(state, 100, 500);
  assert.ok(state.position < 500 && state.position > 0);
  for (let t = 100; t < REWIND_DURATION_MS; t += 100) state = advanceAutoScroll(state, 100, 500);
  assert.deepEqual(state, initialAutoScrollState());
  state = advanceAutoScroll(state, 40, 500);
  assert.equal(state.phase, 'down');
  assert.ok(state.position > 0);
});

test('never runs backward during the default phase', () => {
  let state = initialAutoScrollState();
  for (let i = 0; i < 1000; i++) {
    const next = advanceAutoScroll(state, 40, 800);
    if (state.phase === 'down' && next.phase === 'down') assert.ok(next.position >= state.position);
    state = next;
  }
});

test('clamps elapsed time, handles short archives and viewport changes', () => {
  let state = advanceAutoScroll(initialAutoScrollState(), 10000, 500);
  assert.deepEqual(state, advanceAutoScroll(initialAutoScrollState(), 100, 500));
  state = advanceAutoScroll({ ...initialAutoScrollState(), position: 600 }, 40, 350);
  assert.equal(state.position, 350);
  for (const maximum of [0, 20, 40]) {
    const paused = advanceAutoScroll(state, 40, maximum);
    assert.equal(paused.phase, 'paused');
    assert.equal(paused.position, maximum);
    assert.equal(paused.velocity, 0);
  }
});


test('rewind uses smooth ease-in-out and takes exactly 2000 ms', () => {
  assert.equal(REWIND_DURATION_MS, 2000);
  const start = { position: 1200, phase: 'rewind', rewindFrom: 1200, rewindElapsed: 0 };
  const first = advanceAutoScroll(start, 100, 1200);
  assert.ok(first.position > 1190, 'starts gently without an abrupt jump');
  let state = start;
  for (let i = 0; i < 10; i++) state = advanceAutoScroll(state, 100, 1200);
  assert.ok(Math.abs(state.position - 600) < 1e-6, 'halfway is halfway up');
  for (let i = 0; i < 9; i++) state = advanceAutoScroll(state, 100, 1200);
  assert.ok(state.position >= 0 && state.position < 10, 'finishes gently');
  state = advanceAutoScroll(state, 100, 1200);
  assert.deepEqual(state, initialAutoScrollState());
});
