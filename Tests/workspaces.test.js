import assert from 'node:assert/strict';
import test from 'node:test';
import {
  canonicalDemoID, catalog, findCatalogEntry, findCatalogReference, getWebDisposition,
  legacyDemoRedirects, searchCatalog, searchCatalogGroups, swiftCatalog, translateCatalogText,
} from '@jobs-vue/catalog';
import { demoRoutes, supportsDemo } from '@jobs-vue/demos';
import { matchLocale, restorePreferences } from '@jobs-vue/shell';

const flatten = (items) => items.flatMap((item) => [item, ...flatten(item.children ?? [])]);
const entries = flatten(catalog.flatMap((group) => group.children));
const referenceEntries = flatten(swiftCatalog.flatMap((group) => group.children));
const retiredDatabaseIDs = ['JobsCoreDataDemoVC', 'FMDBDemoVC', 'JobsRealmDemoVC', 'WCDBDemoVC', 'ObjectBoxDemoVC'];

test('every runnable route has exactly one catalog leaf and every folder has entries', () => {
  assert.equal(new Set(entries.map((entry) => entry.id)).size, entries.length);
  assert.equal(catalog[0].id, 'micro-apps');
  assert.equal(catalog.at(-1).id, 'other');
  assert.ok(catalog.every((group) => group.children.length > 0));
  assert.ok(entries.every((entry) => !entry.children || entry.children.length > 0));
  const leaves = entries.filter((entry) => !entry.children);
  assert.deepEqual(leaves.map(({ id }) => id).sort(), Object.keys(demoRoutes).sort());
  assert.equal(demoRoutes.JobsCountdownDemoVC, 'timers');
  assert.equal(demoRoutes.JobsContactIndexDemoVC, 'contacts');
});

test('all Swift reference routes have a visible implementation, a compatible target, or an explicit boundary', () => {
  assert.equal(referenceEntries.length, 169);
  assert.equal(new Set(referenceEntries.map(({ id }) => id)).size, referenceEntries.length);
  for (const { id } of referenceEntries) {
    const disposition = getWebDisposition(id);
    assert.equal(Boolean(findCatalogEntry(id)), disposition === 'available', id);
    assert.ok(findCatalogReference(id), id);
  }
  for (const [id, target] of Object.entries(legacyDemoRedirects)) {
    assert.ok(findCatalogReference(id), id);
    assert.ok(findCatalogEntry(target), id);
    assert.equal(canonicalDemoID(target), target, id);
  }
  assert.equal(getWebDisposition('JobsARKitDemoVC'), 'native');
  assert.equal(getWebDisposition('JobsBluetoothDemoVC'), 'limited');
  assert.equal(getWebDisposition('JobsRustOCRDemoVC'), 'unpublished');
  assert.equal(getWebDisposition('YTKNetworkDemoVC.CONNECT'), 'forbidden');
  assert.equal(getWebDisposition('YTKNetworkDemoVC.TRACE'), 'forbidden');
  assert.equal(supportsDemo('YTKNetworkDemoVC.TRACE'), false);
});

test('the database runs IndexedDB and old database IDs are compatibility links only', () => {
  assert.deepEqual(findCatalogEntry('database').children.map(({ id, title }) => [id, title]), [
    ['IndexedDBDemo', 'IndexedDB'], ['JobsMobileDBDemo', 'JobsMobileDB'],
  ]);
  assert.equal(demoRoutes.JobsMobileDBDemo, 'mobileDB');
  assert.equal(demoRoutes.IndexedDBDemo, 'indexedDB');
  for (const id of retiredDatabaseIDs) {
    assert.equal(findCatalogEntry(id), undefined);
    assert.equal(canonicalDemoID(id), 'IndexedDBDemo');
    assert.deepEqual(searchCatalog(id, 'en'), []);
  }
  for (const query of ['Core Data', 'FMDB', 'Realm', 'WCDB', 'ObjectBox', '原生数据库', '第三方数据库']) {
    assert.deepEqual(searchCatalogGroups(query, 'zh-Hans'), [], query);
  }
});

test('search ranks an active exact ID and can use localized Web titles', () => {
  assert.equal(searchCatalog('  jobscountdowndemovc ', 'zh-Hans')[0].id, 'JobsCountdownDemoVC');
  const route = findCatalogEntry('JobsCountdownDemoVC');
  const label = translateCatalogText(route.title, 'en');
  assert.notEqual(label, route.title);
  assert.ok(searchCatalog(label, 'en').some(({ id }) => id === route.id));
  assert.deepEqual(searchCatalog(' ', 'en'), []);
});

test('grouped search preserves order, matches browser technologies and avoids archived entries', () => {
  const database = findCatalogEntry('database');
  const networking = findCatalogEntry('networking');
  assert.deepEqual(searchCatalogGroups('数据库', 'zh-Hans')[0].children, database.children);
  const results = searchCatalogGroups('requestAPI', 'en', [networking, database]);
  assert.equal(results[0].id, networking.id);
  assert.deepEqual(results[0].children.map(({ id }) => id), ['JobsNetworkingListDemoVC.requestAPI']);
  assert.equal(searchCatalogGroups('Contacts A–Z', 'en')[0].children[0].id, 'JobsContactIndexDemoVC');
  assert.deepEqual(searchCatalogGroups('ARKit', 'en'), []);
  assert.deepEqual(searchCatalogGroups(' ', 'en'), []);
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

test('JobsMobileDB ships its worker and compiled database ABI', async () => {
  const root = new URL('./Assets/', import.meta.resolve('@jobs/mobile-db'));
  const { openDatabase, loadDemo } = await import('@jobs/mobile-db');
  assert.equal(typeof openDatabase, 'function');
  assert.equal(typeof loadDemo, 'function');
  const { readFile } = await import('node:fs/promises');
  const demo = await import(new URL('Demo.mjs', root));
  assert.equal(typeof demo.mount, 'function');
  assert.equal(typeof demo.runDemo, 'function');
  for (const file of ['Worker.mjs', 'Mobile.mjs']) {
    assert.ok((await readFile(new URL(file, root))).length > 0, file);
  }
  const wasm = new WebAssembly.Module(await readFile(new URL('Mobile.wasm', root)));
  const names = WebAssembly.Module.exports(wasm).map(item => item.name);
  for (const symbol of ['mount_db', 'call_db', 'release_db']) assert.ok(names.includes(symbol), symbol);
});
