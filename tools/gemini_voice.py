#!/usr/bin/env python3
"""Super Ace's boy voice with Gemini text-to-speech.

assets/voice/pack.mp3 is many small MP3 clips joined end to end; assets/voice/index.json maps each line's key
to [byte start, byte length]. This makes a clip for every line in tools/lines.json that has none yet and adds
it to the END of pack.mp3, so clips already there are never touched. Resumable; standard library + ffmpeg.

  GEMINI_API_KEY=... python3 tools/gemini_voice.py --mode samples              # audition voices
  GEMINI_API_KEY=... python3 tools/gemini_voice.py --mode full --voice Puck --pitch 1.2
"""
import argparse, base64, json, os, re, subprocess, sys, time, urllib.error, urllib.request

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
VOICE = os.path.join(ROOT, 'assets', 'voice')
DEFAULT_STYLE = ("Say this as a happy, excited little superhero boy talking to a three-year-old friend: "
                 "bright, friendly and clear, a little slow, with big happy energy")
MODELS = ['gemini-3.1-flash-tts-preview', 'gemini-2.5-flash-preview-tts', 'gemini-2.5-pro-preview-tts']
SAMPLE_VOICES = ['Puck', 'Fenrir', 'Zephyr', 'Leda', 'Orus', 'Laomedeia']
# lines Ace already has, so a new voice can be compared with the old one
SAMPLE_TEXTS = ['Ace can fly! Up he goes!', 'Ace has a hero idea. What can he say?']
key_of = lambda t: re.sub(r' +', ' ', re.sub(r'[^a-z0-9 ]', '', str(t).lower())).strip()


class Empty(Exception):
    """Gemini answered without audio (it happens now and then): retry, then skip the line."""


def tts(key, model, voice, style, text):
    url = f'https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent'
    body = {"contents": [{"parts": [{"text": f"{style}:\n{text}"}]}],
            "generationConfig": {"responseModalities": ["AUDIO"],
                                 "speechConfig": {"voiceConfig": {"prebuiltVoiceConfig": {"voiceName": voice}}}}}
    req = urllib.request.Request(url, data=json.dumps(body).encode(), headers={'Content-Type': 'application/json', 'x-goog-api-key': key})
    with urllib.request.urlopen(req, timeout=120) as r:
        data = json.load(r)
    for cand in data.get('candidates') or []:
        for part in (cand.get('content') or {}).get('parts') or []:
            if 'inlineData' in part:
                return base64.b64decode(part['inlineData']['data']), part['inlineData'].get('mimeType', '')
    reason = ((data.get('candidates') or [{}])[0]).get('finishReason') or data.get('promptFeedback') or 'no audio'
    raise Empty(str(reason))


TEMPO = 1.0   # set by --tempo: speed up (>1) or slow down the finished clip


def to_mp3(pcm, mime, pitch):
    """One clip -> MP3 bytes (24 kHz mono 48 kbps, the same as the rest of pack.mp3)."""
    rate = 24000
    if 'rate=' in mime:
        try: rate = int(mime.split('rate=')[1].split(';')[0])
        except ValueError: pass
    fmt = ['-f', 's16le', '-ar', str(rate), '-ac', '1'] if 'wav' not in mime else []
    trim = 'silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse'
    shift = f'asetrate={int(rate * pitch)},aresample=24000,atempo={1 / pitch:.4f},' if abs(pitch - 1) > 0.001 else 'aresample=24000,'
    if abs(TEMPO - 1) > 0.001: shift += f'atempo={TEMPO:.4f},'
    return subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', *fmt, '-i', 'pipe:0', '-af', shift + trim, '-ac', '1', '-ar', '24000', '-b:a', '48k', '-f', 'mp3', 'pipe:1'],
                          input=pcm, check=True, capture_output=True).stdout


def call(key, models, voice, style, text):
    """Try models in order until one works; back off on rate limits."""
    last = None; empties = 0
    for attempt in range(6):
        for m in list(models):
            try:
                return tts(key, m, voice, style, text), m
            except Empty as e:
                empties += 1; last = f'empty response ({e})'
                if empties >= 3: raise
                time.sleep(3); break
            except urllib.error.HTTPError as e:
                msg = e.read().decode(errors='ignore')[:300]
                if e.code == 404 or (e.code == 400 and 'model' in msg.lower()):
                    models.remove(m); last = f'{m}: {e.code} {msg}'; continue
                if e.code == 429 or e.code >= 500:
                    # each model has its own quota: try the next model before waiting
                    last = f'{e.code} {msg}'; print(f'  {m}: {e.code}, trying next model / waiting... {msg[:120]}', flush=True); continue
                raise RuntimeError(f'{e.code} {msg}')
        if not models: raise RuntimeError('no TTS model available. Last error: ' + str(last))
        time.sleep(min(90, 10 * (attempt + 1)))
    raise RuntimeError('rate limited: ' + str(last))


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--mode', choices=['samples', 'full'], default='samples')
    ap.add_argument('--voice', default='Puck')
    ap.add_argument('--style', default='')
    ap.add_argument('--pitch', type=float, default=1.2)
    ap.add_argument('--tempo', type=float, default=1.0, help='speed of the finished clip (1.0 = as made)')
    ap.add_argument('--limit', type=int, default=0, help='stop after this many new clips (0 = no limit)')
    ap.add_argument('--max-minutes', type=float, default=0)
    ap.add_argument('--delay', type=float, default=1.5)
    a = ap.parse_args()
    key = os.environ.get('GEMINI_API_KEY')
    if not key: sys.exit('Set the GEMINI_API_KEY repository secret (Settings > Secrets and variables > Actions).')
    global TEMPO; TEMPO = a.tempo
    models = MODELS[:]; style = a.style.strip() or DEFAULT_STYLE

    if a.mode == 'samples':
        d = os.path.join(VOICE, 'samples'); os.makedirs(d, exist_ok=True); made = []
        for v in SAMPLE_VOICES:
            for i, t in enumerate(SAMPLE_TEXTS):
                try: (pcm, mime), m = call(key, models, v, style, t)
                except (Empty, RuntimeError) as e: print('skipped', v, i, e, flush=True); continue
                f = f'{v}_{i + 1}.mp3'; open(os.path.join(d, f), 'wb').write(to_mp3(pcm, mime, 1.0)); made.append({'voice': v, 'file': f, 'text': t})
                print('sample', v, i + 1, 'via', m, flush=True); time.sleep(a.delay)
        json.dump({'style': style, 'pitch': 1.0, 'samples': made}, open(os.path.join(d, 'index.json'), 'w'), indent=1)
        return

    lines = json.load(open(os.path.join(ROOT, 'tools', 'lines.json')))
    idx_p, pack_p = os.path.join(VOICE, 'index.json'), os.path.join(VOICE, 'pack.mp3')
    idx = json.load(open(idx_p)); size = os.path.getsize(pack_p)
    # most-heard first: words and the guide's phrases, then letters, then stories
    todo, seen = [], set(idx)
    for g in ['phrases', 'words', 'letters', 'stories']:
        for t in lines.get(g, []):
            k = key_of(t)
            if k and k not in seen: seen.add(k); todo.append((k, t))
    print(f'{len(todo)} lines to make ({len(idx)} already have a clip), voice {a.voice} pitch {a.pitch}', flush=True)
    made, t0 = 0, time.time()
    with open(pack_p, 'ab') as pack:
        for k, t in todo:
            if a.max_minutes and time.time() - t0 > a.max_minutes * 60: print('time limit, saving', flush=True); break
            try: (pcm, mime), m = call(key, models, a.voice, style, t)
            except Empty as e: print('skipped (next run):', t[:50], e, flush=True); continue
            except RuntimeError as e: print('stopping:', e, flush=True); break
            mp3 = to_mp3(pcm, mime, a.pitch)
            pack.write(mp3); pack.flush(); idx[k] = [size, len(mp3)]; size += len(mp3); made += 1
            json.dump(idx, open(idx_p, 'w'), separators=(',', ':'))
            if made <= 5 or made % 10 == 0: print(f'made {made} via {m}', flush=True)
            if a.limit and made >= a.limit: break
            time.sleep(a.delay)
    print(f'done: {made} new clips; {len(idx)} clips in the pack', flush=True)


if __name__ == '__main__':
    main()
