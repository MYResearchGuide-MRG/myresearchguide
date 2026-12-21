import assert from 'node:assert/strict';
import { test, type TestContext } from 'node:test';
import { setImmediate } from 'node:timers/promises';
import { joinVoiceChannel } from '@discordjs/voice';
import OpusScript from 'opusscript';
import { capture } from './audio.ts';

const encoder = new OpusScript(48_000, 2);
const samples = Buffer.alloc(960 * 4);
for (let i = 0; i < 960; i++) {
  const value = Math.round(12000 * Math.sin(i * Math.PI / 48));
  samples.writeInt16LE(value, i * 4);
  samples.writeInt16LE(value, i * 4 + 2);
}
const voice = encoder.encode(samples, 960);
encoder.delete();
const silence = Buffer.from([0xf8, 0xff, 0xfe]);

function meeting(t: TestContext, transcribe: (wav: Buffer) => Promise<string>) {
  const connection = joinVoiceChannel({
    guildId: '1', channelId: '2', selfDeaf: false,
    adapterCreator: () => ({ sendPayload: () => true, destroy() {} }),
  });
  const { receiver } = connection;
  const allowed = new Map([['a', 'Ada'], ['b', 'Ben']]);
  const session = capture(receiver, allowed, transcribe);
  t.after(() => connection.destroy());
  function send(id: string, frame = voice, count = 1) {
    receiver.speaking.emit('start', id);
    const stream = receiver.subscriptions.get(id);
    assert.ok(stream);
    for (let i = 0; i < count; i++) stream.push(frame);
  }
  return { ...session, allowed, receiver, send };
}

test('only opted-in speakers produce mono PCM WAV, ordered by onset even if Ben finishes first', async t => {
  const files: Buffer[] = [];
  const { receiver, send, stop } = meeting(t, async file => {
    files.push(file);
    return files.length === 1 ? 'reply' : 'hello';
  });
  receiver.speaking.emit('start', 'guest');
  assert.equal(receiver.subscriptions.has('guest'), false);
  send('a');
  send('b');
  send('b', silence, 60);
  assert.equal(files.length, 1);
  assert.equal(await stop(), 'Ada: hello\nBen: reply');
  assert.equal(await stop(), 'Ada: hello\nBen: reply');
  assert.equal(files.length, 2);
  const file = files[1];
  assert.ok(file);
  assert.equal(file.toString('ascii', 0, 4), 'RIFF');
  assert.equal(file.toString('ascii', 8, 16), 'WAVEfmt ');
  assert.equal(file.readUInt16LE(22), 1);
  assert.equal(file.readUInt32LE(24), 16000);
  assert.equal(file.readUInt16LE(34), 16);
  assert.equal(file.readUInt32LE(40), 640);
  assert.equal(file.length, 684);
  assert.ok(file.subarray(44).some(byte => byte !== 0));
  await setImmediate();
  receiver.speaking.emit('start', 'a');
  assert.equal(receiver.subscriptions.size, 0);
});

test('leave preserves completed, queued and final speech but rejoining requires consent', async t => {
  let calls = 0;
  const { allowed, receiver, send, leave, stop } = meeting(t, async () => `turn ${++calls}`);
  send('a');
  send('a', silence, 50);
  await setImmediate();
  for (let i = 0; i < 3; i++) {
    send('a');
    send('a', silence, 50);
  }
  send('a');
  leave('a');
  allowed.delete('a');
  await setImmediate();
  receiver.speaking.emit('start', 'a');
  assert.equal(receiver.subscriptions.has('a'), false);
  assert.equal(calls, 5);
  allowed.set('a', 'Ada again');
  send('a');
  leave('a');
  allowed.delete('a');
  assert.equal(await stop(), 'Ada: turn 1\nAda: turn 2\nAda: turn 3\nAda: turn 4\nAda: turn 5\nAda again: turn 6');
});

test('revoke discards buffered, queued and in-flight turns even across renewed consent', async t => {
  let calls = 0;
  const { allowed, send, revoke, stop } = meeting(t, async () => `turn ${++calls}`);
  for (let i = 0; i < 3; i++) {
    send('a');
    send('a', silence, 50);
  }
  send('a');
  allowed.delete('a');
  revoke('a');
  await setImmediate();
  allowed.set('a', 'Ada');
  send('a');
  assert.equal(await stop(), 'Ada: turn 3');
});

test('continuous speech splits without dropping the tail, silence alone produces no request', async t => {
  const sizes: number[] = [];
  const { send, stop } = meeting(t, async file => {
    sizes.push(file.length - 44);
    return 'speech';
  });
  send('a', voice, 1001);
  send('b', silence, 100);
  assert.equal(await stop(), 'Ada: speech\nAda: speech');
  assert.deepEqual(sizes, [640000, 640]);
});

test('slow transcription has bounded concurrency and backlog, with visible failures', async t => {
  let calls = 0;
  const { send, stop } = meeting(t, async () => {
    const n = ++calls;
    await setImmediate();
    if (n === 1) throw new Error('private service details');
    return `turn ${n}`;
  });
  for (let i = 0; i < 20; i++) {
    send('a');
    send('a', silence, 50);
  }
  assert.equal(calls, 2);
  const result = await stop();
  assert.equal(calls, 14);
  assert.match(result, /transcription failed/);
  assert.match(result, /turn 14/);
  assert.match(result, /audio dropped/);
  assert.doesNotMatch(result, /private/);
});
