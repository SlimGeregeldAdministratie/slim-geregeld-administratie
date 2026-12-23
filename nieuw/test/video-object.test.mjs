// Google Search Console keurt een VideoObject zonder thumbnailUrl af (kritiek
// probleem, 23-12-2026). Deze test zorgt dat er altijd een thumbnail is.
// Draai: npm --prefix nieuw test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { videoObject, datumTijd } from '../src/lib/blog.mjs';

const B = 'https://slim-geregeld.nl';
const post = (media, extra = {}) => ({ titel: 'Test', tekst: 'Eerste alinea.', datum: '2026-12-22', media: { type: 'video', transcript: 'Tekst.', ...media }, ...extra });

test('eigen mp4 met poster: poster als thumbnail', () => {
  const v = videoObject(post({ src: '/nieuws/media/x/video.mp4', poster: '/nieuws/media/x/poster.jpg' }), B);
  assert.equal(v.thumbnailUrl, B + '/nieuws/media/x/poster.jpg');
  assert.equal(v.contentUrl, B + '/nieuws/media/x/video.mp4');
});

test('YouTube zonder poster: plaatje van YouTube', () => {
  const v = videoObject(post({ src: 'https://www.youtube.com/watch?v=aqz-KE-bpKQ' }), B);
  assert.equal(v.thumbnailUrl, 'https://i.ytimg.com/vi/aqz-KE-bpKQ/hqdefault.jpg');
});

test('eigen mp4 zonder poster, met afbeelding: de afbeelding', () => {
  const v = videoObject(post({ src: '/nieuws/media/x/video.mp4' }, { afbeelding: '/nieuws/media/x/beeld.jpg' }), B);
  assert.equal(v.thumbnailUrl, B + '/nieuws/media/x/beeld.jpg');
});

test('eigen mp4 zonder poster en zonder afbeelding: standaard deelbeeld, nooit null', () => {
  for (const afbeelding of [undefined, null, '']) {
    const v = videoObject(post({ src: '/nieuws/media/x/video.mp4' }, { afbeelding }), B);
    assert.equal(v.thumbnailUrl, B + '/slim-geregeld-preview.jpg');
  }
});

test('uploadDate met tijd en Amsterdamse tijdzone (winter +01:00, zomer +02:00)', () => {
  assert.equal(videoObject(post({ src: '/nieuws/media/x/video.mp4' }), B).uploadDate, '2026-12-22T11:00:00+01:00');
  assert.equal(datumTijd('2026-07-01'), '2026-07-01T11:00:00+02:00');
  assert.equal(datumTijd('2026-12-22T09:30:00+01:00'), '2026-12-22T09:30:00+01:00');
});
