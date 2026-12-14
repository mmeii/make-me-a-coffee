// An optional barista that runs on Chrome's built-in model (the Prompt API).
// Nothing typed here leaves the device. Browsers without it never see the form.
import { DRINKS } from './drinks.js';

const LANGUAGE = {
  expectedInputs: [{ type: 'text', languages: ['en'] }],
  expectedOutputs: [{ type: 'text', languages: ['en'] }],
};

const SCHEMA = {
  type: 'object',
  properties: {
    drink: { type: 'string', enum: DRINKS.map((drink) => drink.name) },
    line: { type: 'string', maxLength: 90 },
  },
  required: ['drink', 'line'],
  additionalProperties: false,
};

const SYSTEM = `You are a relaxed, friendly barista. Someone tells you how their day is going.
Pick one drink from the menu and say one short, warm sentence about why. No health advice.
Menu: ${DRINKS.map((drink) => drink.name).join(', ')}.`;

export async function baristaStatus() {
  if (!('LanguageModel' in globalThis)) return 'unavailable';
  try {
    return await LanguageModel.availability(LANGUAGE);
  } catch {
    return 'unavailable';
  }
}

let session;

// Call straight from a click or key press: Chrome needs that to download the model.
export async function askBarista(mood, onProgress) {
  session ??= LanguageModel.create({
    ...LANGUAGE,
    initialPrompts: [{ role: 'system', content: SYSTEM }],
    monitor: (m) => m.addEventListener('downloadprogress', (event) => onProgress(event.loaded)),
  }).catch((error) => {
    session = undefined;
    throw error;
  });

  // A clone per question, so one morning's mood doesn't color the next.
  const chat = await (await session).clone();
  try {
    const reply = JSON.parse(await chat.prompt(mood, { responseConstraint: SCHEMA }));
    const drink = DRINKS.find((item) => item.name === reply.drink);
    if (!drink) throw new Error('Not on the menu');
    return { drink, line: reply.line };
  } finally {
    chat.destroy();
  }
}
