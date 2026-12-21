import type { VoiceReceiver } from '@discordjs/voice';
import OpusScript from 'opusscript';

const rate = 16_000;
const bytesPerSecond = rate * 2; // mono signed 16-bit PCM
const silence = Buffer.from([0xf8, 0xff, 0xfe]);

function wav(pcm: Buffer) {
  const file = Buffer.alloc(44 + pcm.length);
  file.write('RIFF');
  file.writeUInt32LE(36 + pcm.length, 4);
  file.write('WAVEfmt ', 8);
  file.writeUInt32LE(16, 16);
  file.writeUInt16LE(1, 20);
  file.writeUInt16LE(1, 22);
  file.writeUInt32LE(rate, 24);
  file.writeUInt32LE(bytesPerSecond, 28);
  file.writeUInt16LE(2, 32);
  file.writeUInt16LE(16, 34);
  file.write('data', 36);
  file.writeUInt32LE(pcm.length, 40);
  pcm.copy(file, 44);
  return file;
}

type Turn = { id: string; name: string; text: string };

export function capture(
  receiver: VoiceReceiver,
  allowed: Map<string, string>,
  transcribe: (wav: Buffer) => Promise<string>,
) {
  const active = new Map<string, (discard: boolean) => void>();
  let workers = 0;
  let onIdle: (() => void) | undefined;
  let queue: { turn: Turn; audio: Buffer }[] = [];
  let turns: Turn[] = [];
  let incomplete = false;
  let stopped: Promise<string> | undefined;

  async function drain() {
    workers++;
    for (let job = queue.shift(); job; job = queue.shift()) {
      const { turn, audio } = job;
      try {
        const text = (await transcribe(audio)).trim();
        if (text.length > 2048) incomplete = true;
        turn.text = text.slice(0, 2048);
      } catch {
        turn.text = '[transcription failed]';
      }
    }
    if (--workers === 0) onIdle?.();
  }

  function start(id: string) {
    const name = allowed.get(id);
    if (name === undefined || active.has(id)) return;
    if (active.size >= 12) {
      incomplete = true;
      return;
    }

    const stream = receiver.subscribe(id);
    const decoder = new OpusScript(rate, 1);
    const pcm = Buffer.alloc(20 * bytesPerSecond);
    let used = 0;
    let quiet = 0;
    let turn: Turn | undefined;

    function flush() {
      if (!turn) return;
      if (queue.length >= 12) {
        turn.text = '[audio dropped: transcription backlog]';
      } else {
        queue.push({ turn, audio: wav(pcm.subarray(0, used)) });
        if (workers < 2) void drain();
      }
      turn = undefined;
      used = quiet = 0;
    }

    function finish(discard: boolean) {
      if (active.get(id) !== finish) return;
      active.delete(id);
      clearTimeout(idle);
      stream.off('data', packet);
      stream.destroy();
      decoder.delete();
      if (!discard && allowed.has(id)) flush();
    }

    function packet(opus: Buffer) {
      if (!allowed.has(id)) return finish(true);
      idle.refresh();
      let frame: Buffer;
      try {
        frame = decoder.decode(opus);
      } catch {
        incomplete = true;
        return;
      }
      const silent = opus.equals(silence) || !frame.some(byte => byte !== 0);
      if (used + frame.length > pcm.length) flush();
      if (!turn) {
        if (silent) return;
        if (turns.length >= 4096) {
          incomplete = true;
          return finish(true);
        }
        // Reserve transcript order before overlapping speakers finish or requests resolve.
        turn = { id, name: name ?? id, text: '' };
        turns.push(turn);
      }
      used += frame.copy(pcm, used);
      quiet = silent ? quiet + frame.length : 0;
      if (quiet >= bytesPerSecond || used === pcm.length) flush();
    }

    const idle = setTimeout(() => finish(false), 1000);
    active.set(id, finish);
    stream.once('error', () => {
      incomplete = true;
      finish(false);
    });
    stream.once('close', () => finish(false));
    stream.on('data', packet);
    stream.read(0);
  }

  receiver.speaking.on('start', start);
  for (const id of receiver.speaking.users.keys()) start(id);

  // The caller removes consent immediately after this flush. Only revoke erases history.
  function leave(id: string) {
    active.get(id)?.(false);
  }

  function revoke(id: string) {
    active.get(id)?.(true);
    queue = queue.filter(job => job.turn.id !== id);
    // In-flight requests can't be recalled, but their turns are no longer published.
    turns = turns.filter(turn => turn.id !== id);
  }

  function stop() {
    if (stopped) return stopped;
    receiver.speaking.off('start', start);
    for (const finish of active.values()) finish(false);
    stopped = new Promise<void>(resolve => {
      if (workers === 0) resolve();
      else onIdle = resolve;
    }).then(() => {
      const lines = turns.filter(t => t.text).map(t => `${t.name}: ${t.text}`);
      if (incomplete) lines.push('[Transcript incomplete: audio or text lost]');
      return lines.join('\n');
    });
    return stopped;
  }

  return { stop, leave, revoke };
}
