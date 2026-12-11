import {test} from 'node:test';
import assert from 'node:assert/strict';
import {median, score, controls, open, save, outliers, speed, keyAccounts} from './lib.mjs';
import {alike, rank} from './ideas.mjs';
const now = 2_000_000_000, DAY = 86400;
const make = (n, views, extra = {}) => Array.from({length: n}, (_, i) => ({platform: 'tiktok', handle: 'a', id: 'p' + i, published: now - (i + 5) * DAY, photo: 0, views, likes: views / 10, comments: 1, shares: views / 100, saves: 1, ...extra}));
test('median', () => { assert.equal(median([3, 1, 2]), 2); assert.equal(median([1, 2, 3, 4]), 2.5); assert.equal(median([]), null); assert.equal(median([null, 4]), 4); });
test('a post is compared with the others, never with itself', () => {
  const posts = [...make(12, 100), {...make(1, 1000)[0], id: 'hit'}];
  assert.equal(score(posts, now).find(p => p.id === 'hit').x, 10);
});
test('fewer than 10 posts to compare with: no score', () => assert.equal(score(make(10, 100), now)[0].x, null));
test('young posts are flagged and left out of the baseline', () => {
  const posts = [...make(11, 100), ...make(5, 9999).map((p, i) => ({...p, id: 'y' + i, published: now - DAY}))];
  const s = score(posts, now);
  assert.equal(s.find(p => p.id === 'p0').x, 1); assert.ok(s.find(p => p.id === 'y0').early);
});
test('photos are only compared with photos', () => {
  const s = score([...make(12, 100), ...make(12, 1000, {photo: 1}).map(p => ({...p, id: 'f' + p.id}))], now);
  assert.ok(s.every(p => p.x === 1));
});
test('the baseline is the closest posts in time, so an account that grew is read by its own era', () => {
  const old = make(25, 100).map(p => ({...p, published: p.published - 300 * DAY, id: 'o' + p.id}));
  const s = score([...make(25, 10000), ...old], now);
  assert.ok(s.every(p => p.x === 1));
});
test('far fewer likes per view than usual: maybe paid', () => {
  const posts = [...make(12, 100), {...make(1, 5000)[0], id: 'ad', likes: 10}];
  assert.equal(score(posts, now).find(p => p.id === 'ad').boost, true);
  assert.equal(score(posts, now).find(p => p.id === 'p1').boost, false);
});
test('ratios are against the account usual', () => {
  const posts = [...make(12, 100), {...make(1, 1000)[0], id: 'sh', shares: 50}];
  assert.equal(Math.round(score(posts, now).find(p => p.id === 'sh').r.shares), 5);
});
test('controls are normal posts of the same account', () => {
  const s = score([...make(12, 100), {...make(1, 1000)[0], id: 'hit'}], now), hit = s.find(p => p.id === 'hit');
  const c = controls(s, hit); assert.equal(c.length, 2); assert.ok(!c.includes(hit));
});
test('saving again keeps what comes empty', () => {
  const db = open(':memory:'); save(db, {platform: 't', id: '1', views: 5, avg_watch: 3.2}); save(db, {platform: 't', id: '1', views: 9, avg_watch: null});
  const p = db.prepare('select * from posts').get(); assert.equal(p.views, 9); assert.equal(p.avg_watch, 3.2);
});
test('outliers need enough views', () => {
  const db = open(':memory:'), t = Math.floor(Date.now() / 1000);
  for (const p of make(12, 100)) save(db, {...p, published: t - 10 * DAY});
  save(db, {...make(1, 900)[0], id: 'small', published: t - 10 * DAY}); save(db, {...make(1, 9000)[0], id: 'big', published: t - 10 * DAY});
  assert.deepEqual(outliers(db).map(p => p.id), ['big']);
});
test('flat shares and saves together: maybe paid', () => {
  const s = score([...make(12, 100), {...make(1, 10000)[0], id: 'ad', shares: 10, saves: 10}], now);
  assert.equal(s.find(p => p.id === 'ad').boost, true);
});

test('speed: measured with two days read, average with one', () => {
  assert.deepEqual(speed([{at: 0, views: 100}, {at: 2 * DAY, views: 500}], {}), {perDay: 200, medido: true});
  assert.deepEqual(speed([{at: 0, views: 900}], {views: 900, seen: 3 * DAY, published: 0}), {perDay: 300, medido: false});
});
test('key accounts: finds count, recent ones triple, old and paid ones not at all', () => {
  const p = (handle, days, x = 5, boost = false) => ({platform: 'tiktok', handle, x, views: 9000, boost, published: now - days * DAY});
  assert.deepEqual(keyAccounts([p('a', 20), p('a', 30), p('b', 5), p('c', 90), p('d', 5, 5, true), p('e', 5, 1)], 30, now), ['tiktok/b', 'tiktok/a']);
});
test('duels: who wins more ranks higher, few duels stay near the middle', () => {
  const r = rank([{a: 'x', b: 'y', gana: 'x'}, {a: 'y', b: 'z', gana: 'y'}, {a: 'x', b: 'z', gana: 'x'}]);
  assert.deepEqual(r.map(i => i.id), ['x', 'y', 'z']); assert.ok(r[0].score < 0.9 && r[2].score > 0.1);
});
test('alike: the same idea said twice rings, two different ones do not', () => {
  assert.ok(alike('dos carpinchos discuten sobre el mate', 'dos carpinchos discuten fuerte sobre el mate') > 0.8);
  assert.ok(alike('dos carpinchos discuten sobre el mate', 'examen de acentos en la calle') < 0.3);
});
