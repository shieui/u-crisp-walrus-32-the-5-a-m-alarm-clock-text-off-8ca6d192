// The 5 A.M. Alarm Clock Text-Off — one text from a smug little appliance
// that knows exactly what it is doing to your morning.
import { chmodSync, mkdirSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';

const MAX_CHARS = 140;

// The greeting-card draft had no joke. The brief wants a cheerful, faintly
// smug appliance and explicitly punishes tired snooze-button material, so
// candidates lean on the clock's HR-department energy instead.
const candidates = [
  "It's 5 a.m. Your dreams have been cancelled for operational reasons and I will not be taking questions.",
  "5 a.m. I've reviewed your sleep and, respectfully, the committee has decided you're awake now.",
  "Good morning, it's 5 a.m. — I have done my one job perfectly, and the rest of this is between you and your choices.",
  // Sharper still: the clock grades its own performance, concedes the
  // human half is hopeless, and closes the feedback channel.
  "5 a.m. Rise and shine — 'shine' is aspirational, but I've done my part and will be accepting no feedback.",
];

function smugness(line: string): number {
  let points = 0;
  if (/5 a\.m\./.test(line)) points += 3; // unmistakably the 5 a.m. text
  if (/cancelled|committee|reviewed|operational/i.test(line)) points += 3; // bureaucratic turn
  if (/snooze/i.test(line)) points -= 4; // the worn-out joke the brief warns about
  if (/I (have|will)|I've/.test(line)) points += 1; // the appliance speaks for itself
  // The closer is the joke, so it outweighs the bureaucratic setup alone:
  // at +3 the cancelled-dreams line won on length by a hair, which buried
  // the stronger punchline.
  if (/aspirational|no feedback/i.test(line)) points += 4; // self-satisfied closer
  return points - line.length / 500;
}

const firstTry = [...candidates].sort((a, b) => smugness(b) - smugness(a))[0];

function validate(text: string): string {
  const line = text.trim();
  if (!line.endsWith('.')) throw new Error('alarm text must end with a period');
  if (line.length > MAX_CHARS) throw new Error(`over ${MAX_CHARS} chars: ${line.length}`);
  if (line.includes('\n')) throw new Error('one text, one line');
  return line;
}

const destination = process.env.OUTPUT_PATH ?? '/output/entry.txt';
mkdirSync(dirname(destination), { recursive: true });
writeFileSync(destination, validate(firstTry) + '\n', 'utf8');
chmodSync(destination, 0o644);
