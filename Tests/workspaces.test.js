import assert from 'node:assert/strict';
import test from 'node:test';
import { catalog, findCatalogEntry, searchCatalog, translateCatalogText } from '@jobs-vue/catalog';
import { demoRoutes, partialDemoRoutes, supportsDemo } from '@jobs-vue/demos';
import { matchLocale, restorePreferences } from '@jobs-vue/shell';

const flatten = (items) => items.flatMap((item) => [item, ...flatten(item.children ?? [])]);
const entries = flatten(catalog.flatMap((group) => group.children));

test('the UIKit catalog preserves groups, IDs and database order', () => {
  assert.equal(catalog.length, 18);
  assert.equal(catalog.flatMap((group) => group.children).length, 143);
  assert.equal(entries.length, 168);
  assert.equal(new Set(entries.map((entry) => entry.id)).size, 168);
  assert.equal(catalog[0].id, 'micro-apps');
  assert.equal(catalog.at(-1).id, 'other');
  assert.deepEqual(findCatalogEntry('database').children.map(({ id }) => id), [
    'JobsCoreDataDemoVC', 'FMDBDemoVC', 'JobsRealmDemoVC', 'WCDBDemoVC', 'ObjectBoxDemoVC',
  ]);
});

test('ported routes are available leaves and known browser omissions stay explicit', () => {
  const leafIds = new Set(entries.filter((entry) => !entry.children).map(({ id }) => id));
  assert.equal(Object.keys(demoRoutes).length, 118);
  for (const id of Object.keys(demoRoutes)) assert.ok(leafIds.has(id), id);
  assert.deepEqual(partialDemoRoutes, ['YTKNetworkDemoVC.CONNECT', 'YTKNetworkDemoVC.TRACE']);
  assert.equal(demoRoutes.JobsCountdownDemoVC, 'timers');
  assert.equal(demoRoutes.ObjectBoxDemoVC, 'storage');
  assert.equal(supportsDemo('JobsARKitDemoVC'), false);
});

test('search ranks an exact controller ID and can use localized titles', () => {
  assert.equal(searchCatalog('  jobscountdowndemovc ', 'zh-Hans')[0].id, 'JobsCountdownDemoVC');
  const route = findCatalogEntry('JobsCountdownDemoVC');
  const label = translateCatalogText(route.title, 'en');
  assert.notEqual(label, route.title);
  assert.ok(searchCatalog(label, 'en').some(({ id }) => id === route.id));
  assert.deepEqual(searchCatalog(' ', 'en'), []);
});

test('system language matching uses ordered locale preferences', () => {
  assert.equal(matchLocale(['nl-NL', 'zh-TW', 'en-US']), 'zh-Hant');
  assert.equal(matchLocale(['bo-CN']), 'bo');
  assert.equal(matchLocale(['unknown']), 'en');
});

test('preferences restore known values and ignore invalid or unreadable entries', () => {
  const raw = { theme: 'dark', language: 'en', showClock: false, showSplash: 'false',
    order: ['database', 'database', null], pinned: ['JobsCountdownDemoVC', 2] };
  const prefs = restorePreferences({ getItem: () => JSON.stringify(raw) });
  assert.equal(prefs.theme, 'dark');
  assert.equal(prefs.language, 'en');
  assert.equal(prefs.showClock, false);
  assert.equal(prefs.showSplash, true);
  assert.deepEqual(prefs.order, ['database']);
  assert.deepEqual(prefs.pinned, ['JobsCountdownDemoVC']);
  assert.equal(restorePreferences({ getItem() { throw new Error('storage blocked'); } }).theme, 'system');
});
