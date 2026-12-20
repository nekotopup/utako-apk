import assert from 'node:assert';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const download = require('./api/download.js');

const releases = [
  { draft: true, assets: [{ name: 'Utako-9.9.9-android.apk', browser_download_url: 'https://example/draft.apk' }] },
  { prerelease: true, assets: [{ name: 'Utako-9.9.8-android.apk', browser_download_url: 'https://example/pre.apk' }] },
  { assets: [
    { name: 'Utako-1.6.4-windows-x64.msi', browser_download_url: 'https://example/win.msi' },
    { name: 'Utako-1.6.4-android.apk', browser_download_url: 'https://example/android.apk' },
    { name: 'Utako-1.6.4-macos-arm64.dmg', browser_download_url: 'https://example/mac.dmg' },
  ] },
];
assert.equal(download.pickAsset(releases, 'android'), 'https://example/android.apk');
assert.equal(download.pickAsset(releases, 'windows'), 'https://example/win.msi');
assert.equal(download.pickAsset(releases, 'macos'), 'https://example/mac.dmg');
assert.equal(download.pickAsset(releases, 'linux'), null);
assert.equal(download.pickAsset(releases, 'unknown'), null);

function fakeRes() {
  return { headers: {}, setHeader(k, v) { this.headers[k] = v; }, end(body) { this.body = body; } };
}

globalThis.fetch = async () => ({ ok: true, json: async () => releases });
const ok = fakeRes();
await download({ url: '/v1/update/download?pkg=com.utako.app&os=android' }, ok);
assert.equal(ok.statusCode, 302);
assert.equal(ok.headers.Location, 'https://example/android.apk');

const badPkg = fakeRes();
await download({ url: '/v1/update/download?pkg=other&os=android' }, badPkg);
assert.equal(badPkg.statusCode, 404);

const badOs = fakeRes();
await download({ url: '/v1/update/download?pkg=com.utako.app&os=beos' }, badOs);
assert.equal(badOs.statusCode, 400);

globalThis.fetch = async () => ({ ok: false, status: 500 });
const failed = fakeRes();
await download({ url: '/v1/update/download?pkg=com.utako.app&os=android' }, failed);
assert.equal(failed.statusCode, 502);

console.log('download api ok');
