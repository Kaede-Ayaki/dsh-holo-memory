import { test } from 'node:test';
import assert from 'node:assert/strict';
import { batchDelay, batchReason, mergeCaptures, newBatchState, shouldBatch } from '../lib/batching.js';
import { normalizeConfig } from '../lib/config.js';

function capture(turn, user, assistant = 'ok') {
  return {
    sessionId: 's-1',
    turn,
    cwd: 'D:\\work\\demo',
    projectKey: 'p-aaaaaaaaaaaa',
    projectLabel: 'demo',
    userTexts: [user],
    assistantTexts: [assistant],
    startedAt: 1000 + turn,
    seqStart: turn * 10,
    seqEnd: turn * 10 + 9,
  };
}

test('mergeCaptures keeps order, turn bounds and project identity', () => {
  const merged = mergeCaptures([capture(1, '第一轮'), capture(2, '第二轮'), capture(3, '第三轮')]);
  assert.equal(merged.turn, 3);
  assert.deepEqual(merged.userTexts, ['第一轮', '第二轮', '第三轮']);
  assert.equal(merged.startedAt, 1001);
  assert.equal(merged.seqStart, 10);
  assert.equal(merged.seqEnd, 39);
  assert.equal(merged.projectKey, 'p-aaaaaaaaaaaa');
});

test('batching policy emits on max turns, quiet window or force', () => {
  const config = normalizeConfig({ extractBatchQuietMs: 1000, extractBatchMaxTurns: 3 });
  const state = newBatchState(capture(1, 'a'), 0);
  assert.equal(batchReason(state, 0, config), null);
  state.captures.push(capture(2, 'b'));
  state.lastAt = 100;
  assert.equal(batchReason(state, 100, config), null);
  assert.equal(batchReason(state, 100, config, true), 'force');
  state.captures.push(capture(3, 'c'));
  assert.equal(batchReason(state, 150, config), 'max-turns');
  state.captures.pop();
  assert.equal(batchReason(state, 1200, config), 'quiet');
});

test('batching can be disabled and reports the configured delay', () => {
  const config = normalizeConfig({ extractBatchMaxTurns: 1, extractBatchQuietMs: 5000 });
  assert.equal(shouldBatch(config), false);
  assert.equal(batchDelay(config), 5000);
});
