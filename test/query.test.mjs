import { test } from 'node:test';
import assert from 'node:assert/strict';
import { expandQuery, shouldExpandQuery } from '../lib/query.js';

test('short and referential queries are expanded', () => {
  for (const query of ['继续', '接着做', '按上次那样改', '那个', '再来一次']) {
    assert.equal(shouldExpandQuery(query), true, query);
  }
  assert.equal(shouldExpandQuery('把工作台四个视图的间距再统一一下，并补充移动端布局'), false);
  assert.equal(shouldExpandQuery('明天会下雨吗？'), false, 'a standalone short question is not a follow-up');
});

test('expandQuery appends context without exceeding the cap', () => {
  const expanded = expandQuery('继续', {
    summary: '全息记忆工作台统一四个视图，用户画像命名完成。',
    lastUser: '把卡片间距再收紧一点。',
  });
  assert.match(expanded, /^继续 /);
  assert.match(expanded, /四个视图/);
  assert.match(expanded, /卡片间距/);
  const capped = expandQuery('继续', { summary: 'x'.repeat(500) }, 80);
  assert.ok(capped.length <= 80, `length ${capped.length}`);
});

test('expandQuery deduplicates repeated context and tolerates empty context', () => {
  assert.equal(expandQuery('继续', {}), '继续');
  const repeated = expandQuery('继续', { summary: '同一个摘要', lastUser: '同一个摘要' });
  assert.equal(repeated, '继续 同一个摘要');
});
