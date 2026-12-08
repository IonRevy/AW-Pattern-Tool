// The app's own alert sounds (public/sounds): a friend request, a message that names us,
// someone calling, and someone joining or leaving the voice chat we are in.
//
// Each file was brought to the level voices are evened out to (-23 dB, measured as
// leveler.js does), and all are played 10 dB under it: half as loud as a voice in a call.
// They play on the speakers chosen for calls. Settings, System, Audio turns them up or
// down: all of them together, and each kind by itself (100% is that level).
import { loadVoiceSettings } from './rtc';

export type Alert = 'friend-alert' | 'mention' | 'ringer' | 'voice-chat-join' | 'voice-chat-leave';

/** Half as loud as a voice: 10 dB down. */
const LEVEL = Math.pow(10, -10 / 20);
/** One sound is not started again sooner than this (ms): a run of messages is one alert. */
const AGAIN_MS = 1000;
/** How long an unanswered call rings (ms). The banner stays. */
const RING_MS = 30_000;

/** What has a volume of its own: joining and leaving a voice chat share one. */
export type AlertKind = 'friend' | 'mention' | 'ringer' | 'voice';
/** The volumes chosen, 1 being as the app sets them: all of them, and each kind. */
export type AlertVolumes = { all: number } & Record<AlertKind, number>;

const KIND: Record<Alert, AlertKind> = { 'friend-alert': 'friend', mention: 'mention', ringer: 'ringer', 'voice-chat-join': 'voice', 'voice-chat-leave': 'voice' };
/** The sound a kind is tried with in Settings. */
const SAMPLE: Record<AlertKind | 'all', Alert> = { all: 'mention', friend: 'friend-alert', mention: 'mention', ringer: 'ringer', voice: 'voice-chat-join' };
const KEPT = 'aw-alert-volumes';
/** As far up as a slider goes. */
export const ALERT_MAX = 2;

function kept(): AlertVolumes {
  const v: AlertVolumes = { all: 1, friend: 1, mention: 1, ringer: 1, voice: 1 };
  try {
    const was = JSON.parse(localStorage.getItem(KEPT) ?? '{}') as Record<string, unknown>;
    for (const k of Object.keys(v) as (keyof AlertVolumes)[]) {
      const n = was[k];
      if (typeof n === 'number' && n >= 0 && n <= ALERT_MAX) v[k] = n;
    }
  } catch {
    // Unreadable: as the app sets them.
  }
  return v;
}

let volumes = kept();

export const alertVolumes = (): AlertVolumes => ({ ...volumes });

/** Changes one volume (kept), for what plays now too. */
export function setAlertVolume(which: keyof AlertVolumes, value: number) {
  volumes = { ...volumes, [which]: Math.min(ALERT_MAX, Math.max(0, value)) };
  localStorage.setItem(KEPT, JSON.stringify(volumes));
  for (const [name, a] of players) a.volume = volumeOf(name);
}

/** Plays a kind's sound once, as loud as it is set: heard in Settings when a slider is let go. */
export function tryAlert(which: keyof AlertVolumes) {
  if (ringing && SAMPLE[which] === 'ringer') return;
  void start(SAMPLE[which], false);
}

/** What a sound plays at: an element's volume ends at 1, which is as loud as a voice (two sliders near the top reach it). */
const volumeOf = (name: Alert) => Math.min(1, LEVEL * volumes.all * volumes[KIND[name]]);

type Sinkable = HTMLAudioElement & { setSinkId?: (id: string) => Promise<void> };

const players = new Map<Alert, Sinkable>();
const last = new Map<Alert, number>();

function player(name: Alert): Sinkable {
  let a = players.get(name);
  if (!a) {
    a = new Audio(`/sounds/${name}.wav`) as Sinkable;
    a.volume = volumeOf(name);
    players.set(name, a);
  }
  return a;
}

async function start(name: Alert, loop: boolean) {
  const a = player(name);
  a.loop = loop;
  a.currentTime = 0;
  if (a.setSinkId) await a.setSinkId(loadVoiceSettings().output ?? '').catch(() => {});
  // Not allowed to sound yet (nothing in the window was clicked since it opened): no alert.
  await a.play().catch(() => {});
}

/** Plays an alert once. */
export function alert(name: Alert) {
  const now = Date.now();
  if (now - (last.get(name) ?? 0) < AGAIN_MS) return;
  last.set(name, now);
  void start(name, false);
}

// ---- Someone joined the voice chat we are in: their intro, or the join sound.

/** How long an intro that was said to come is waited for before the join sound plays after all (ms). */
const INTRO_WAIT_MS = 3000;
/** An intro heard this long before its player was seen to join still counts as theirs (ms). */
const INTRO_KEPT_MS = 4000;
const INTROS_OFF = 'aw-intros-off';

function readOff(): string[] {
  try {
    const was: unknown = JSON.parse(localStorage.getItem(INTROS_OFF) ?? '[]');
    return Array.isArray(was) ? was.filter((x): x is string => typeof x === 'string') : [];
  } catch {
    return [];
  }
}

let introsOff = readOff();
/** When each person's intro was last heard here. */
const introAt = new Map<string, number>();
/** The join sounds that wait, by who joined. */
const waiting = new Map<string, ReturnType<typeof setTimeout>>();

/** Whether this person's intro is not heard here (the join sound plays for them instead). */
export const introOff = (id: string) => introsOff.includes(id);

export function setIntroOff(id: string, off: boolean) {
  introsOff = off ? [...introsOff.filter((x) => x !== id), id] : introsOff.filter((x) => x !== id);
  localStorage.setItem(INTROS_OFF, JSON.stringify(introsOff));
}

/**
 * Someone came into the voice chat we are in. `intro`: they said, with joining, that
 * their intro will play. Without one, or with theirs switched off here, the join sound
 * plays at once. With one, nothing plays until the intro does; the join sound only if it
 * never comes.
 */
export function joinedVoice(id: string, intro: boolean) {
  if (!intro || introOff(id)) return alert('voice-chat-join');
  if (Date.now() - (introAt.get(id) ?? 0) < INTRO_KEPT_MS || waiting.has(id)) return;
  waiting.set(
    id,
    setTimeout(() => {
      waiting.delete(id);
      alert('voice-chat-join');
    }, INTRO_WAIT_MS),
  );
}

/** This person's intro starts playing here: it stands in for the join sound. */
export function introHeard(id: string) {
  introAt.set(id, Date.now());
  clearTimeout(waiting.get(id));
  waiting.delete(id);
}

/** Their intro did not play after all (muted here, or it could not be fetched): the join sound, if one was held back for it. */
export function introMissed(id: string, held: boolean) {
  introAt.delete(id);
  if (held) alert('voice-chat-join');
}

/** Whether a join sound waits for this person's intro. */
export const joinWaits = (id: string) => waiting.has(id);

let ringing = false;
let ringEnd: ReturnType<typeof setTimeout> | undefined;

/** Rings while someone calls, over and over, and stops when no one does (or after `RING_MS`). */
export function ring(on: boolean) {
  if (on === ringing) return;
  ringing = on;
  clearTimeout(ringEnd);
  const a = player('ringer');
  if (!on) return a.pause();
  void start('ringer', true);
  // `ringing` stays set: this call is not rung for again.
  ringEnd = setTimeout(() => a.pause(), RING_MS);
}

/**
 * Whether `text` names someone with an `@` before their name ("@Sam", in any case): the
 * `@` starts a word, and the name is not the start of a longer one.
 */
export function mentions(text: string, name: string): boolean {
  const want = name.trim().toLowerCase();
  if (!want) return false;
  const low = text.toLowerCase();
  const edge = /[\p{L}\p{N}_]/u;
  for (let at = low.indexOf(`@${want}`); at >= 0; at = low.indexOf(`@${want}`, at + 1)) {
    const before = at > 0 ? low[at - 1] : ' ';
    const after = low[at + 1 + want.length] ?? ' ';
    if (!edge.test(before) && !edge.test(after)) return true;
  }
  return false;
}
