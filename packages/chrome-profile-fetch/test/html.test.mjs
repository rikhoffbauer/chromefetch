import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { inspectHtml } from '../dist/esm/index.js';

const fixturePath = new URL('./fixtures/app.html', import.meta.url);

test('inspectHtml extracts framework data payloads', async () => {
  const html = await readFile(fixturePath, 'utf8');
  const result = inspectHtml(html);

  assert.equal(result.title, 'Fixture App');
  assert.equal(result.detections.next.data.buildId, 'build-123');
  assert.equal(result.detections.remix.data.state.loaderData.root.user, 'rik');
  assert.equal(result.detections['react-router'][0].data.loaderData['routes/dashboard'].ok, true);
  assert.equal(result.detections.redux[0].data.auth.loggedIn, true);
  assert.equal(result.detections.apollo.data.ROOT_QUERY.viewer.id, '1');
  assert.equal(result.detections.nuxt.data.state.locale, 'en');
  assert.equal(result.detections.mobx.data.version, 6);
  assert.equal(result.jsonLd[0].data['@type'], 'WebSite');
});
