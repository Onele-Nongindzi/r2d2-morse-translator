// Morse code dictionary (ITU letters, digits and punctuation, plus the common '!')
const morseCodeMap = {
    'A': '.-', 'B': '-...', 'C': '-.-.', 'D': '-..', 'E': '.', 'F': '..-.',
    'G': '--.', 'H': '....', 'I': '..', 'J': '.---', 'K': '-.-', 'L': '.-..',
    'M': '--', 'N': '-.', 'O': '---', 'P': '.--.', 'Q': '--.-', 'R': '.-.',
    'S': '...', 'T': '-', 'U': '..-', 'V': '...-', 'W': '.--', 'X': '-..-',
    'Y': '-.--', 'Z': '--..',
    '0': '-----', '1': '.----', '2': '..---', '3': '...--', '4': '....-',
    '5': '.....', '6': '-....', '7': '--...', '8': '---..', '9': '----.',
    '.': '.-.-.-', ',': '--..--', '?': '..--..', '!': '-.-.--', "'": '.----.',
    '"': '.-..-.', '/': '-..-.', '-': '-....-', '(': '-.--.', ')': '-.--.-',
    ':': '---...', ';': '-.-.-.', '=': '-...-', '+': '.-.-.', '@': '.--.-.',
    '&': '.-...', '_': '..--.-', '$': '...-..-'
};

const reverseMorseMap = Object.fromEntries(
    Object.entries(morseCodeMap).map(([char, code]) => [code, char])
);

const WORD_SEPARATOR = '/';
const UNIT = 0.15;       // seconds; length of one dot
const TONE_HZ = 700;

// Morse timing, in units
const DOT = 1, DASH = 3, SYMBOL_GAP = 1, LETTER_GAP = 3, WORD_GAP = 7;

// ---------- Conversion ----------

// Text -> { morse, skipped }. Any run of whitespace (spaces, tabs, line breaks) is one word break.
function textToMorse(text) {
    const skipped = new Set();
    const words = text.trim().split(/\s+/).filter(Boolean).map(word =>
        [...word.toUpperCase()].map(char => {
            const code = morseCodeMap[char];
            if (!code) skipped.add(char);
            return code;
        }).filter(Boolean).join(' ')
    ).filter(Boolean);
    return { morse: words.join(` ${WORD_SEPARATOR} `), skipped: [...skipped] };
}

// Morse string -> array of words, each an array of letter codes.
// Accepts '/' with or without spaces around it, and line breaks as word breaks.
function parseMorse(code) {
    return code
        .replace(/\r?\n/g, ` ${WORD_SEPARATOR} `)
        .split(WORD_SEPARATOR)
        .map(word => word.trim().split(/\s+/).filter(Boolean))
        .filter(word => word.length);
}

// Morse -> { text, invalid }
function morseToText(code) {
    const invalid = new Set();
    const text = parseMorse(code).map(word =>
        word.map(letter => {
            const char = reverseMorseMap[letter];
            if (!char) invalid.add(letter);
            return char || '';
        }).join('')
    ).filter(Boolean).join(' ');
    return { text, invalid: [...invalid] };
}

function looksLikeMorse(input) {
    return /^[.\-\/\s]+$/.test(input) && /[.\-]/.test(input);
}

// ---------- DOM ----------

const inputEl = document.getElementById('inputText');
const outputEl = document.getElementById('output');
const statusEl = document.getElementById('status');
const buttons = {
    encode: document.getElementById('encodeBtn'),
    decode: document.getElementById('decodeBtn'),
    play: document.getElementById('playBtn'),
    clear: document.getElementById('clearBtn')
};

function setControlsDisabled(disabled) {
    Object.values(buttons).forEach(button => { button.disabled = disabled; });
}

function show(output, status = '') {
    outputEl.textContent = output;
    statusEl.textContent = status;
}

function listChars(chars) {
    return chars.map(c => `"${c}"`).join(', ');
}

// ---------- Audio ----------

let audioCtx = null;

function getAudioContext() {
    if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    return audioCtx;
}

function playBeep(ctx, startTime, duration) {
    const oscillator = ctx.createOscillator();
    const gain = ctx.createGain();
    const ramp = 0.01; // short fade in/out to avoid clicks

    oscillator.type = 'sine';
    oscillator.frequency.setValueAtTime(TONE_HZ, startTime);

    gain.gain.setValueAtTime(0, startTime);
    gain.gain.linearRampToValueAtTime(0.8, startTime + ramp);
    gain.gain.setValueAtTime(0.8, startTime + duration - ramp);
    gain.gain.linearRampToValueAtTime(0, startTime + duration);

    oscillator.connect(gain);
    gain.connect(ctx.destination);
    oscillator.start(startTime);
    oscillator.stop(startTime + duration + 0.02);
}

// Schedules every beep and returns the time the last one ends.
function scheduleMorse(ctx, words, startTime) {
    let t = startTime;
    words.forEach((word, w) => {
        if (w > 0) t += WORD_GAP * UNIT;
        word.forEach((letter, l) => {
            if (l > 0) t += LETTER_GAP * UNIT;
            [...letter].forEach((symbol, s) => {
                if (s > 0) t += SYMBOL_GAP * UNIT;
                const length = (symbol === '-' ? DASH : DOT) * UNIT;
                playBeep(ctx, t, length);
                t += length;
            });
        });
    });
    return t;
}

// ---------- Handlers ----------

function encode() {
    const input = inputEl.value;
    if (!input.trim()) return show('', 'Enter text to encode.');

    const { morse, skipped } = textToMorse(input);
    if (!morse) return show('', 'Input contains no characters that can be encoded to Morse.');
    show(morse, skipped.length ? `Skipped characters with no Morse code: ${listChars(skipped)}` : '');
}

function decode() {
    const input = inputEl.value;
    if (!input.trim()) return show('', 'Enter Morse code to decode.');

    const { text, invalid } = morseToText(input);
    if (!text) return show('', 'Input is not valid Morse code. Use dots (.), dashes (-), spaces between letters and / between words.');
    show(text, invalid.length ? `Skipped unrecognised codes: ${listChars(invalid)}` : '');
}

async function playMorse() {
    const input = inputEl.value;
    if (!input.trim()) return show(outputEl.textContent, 'Enter text or Morse code to play.');

    // Play Morse input as written; convert anything else from text first.
    let morse;
    if (looksLikeMorse(input)) {
        morse = input;
    } else {
        morse = textToMorse(input).morse;
        if (!morse) return show(outputEl.textContent, 'Nothing in the input can be played as Morse.');
    }
    const words = parseMorse(morse).map(word => word.filter(letter => /^[.\-]+$/.test(letter)))
        .filter(word => word.length);

    setControlsDisabled(true);
    statusEl.textContent = 'Playing…';
    try {
        const ctx = getAudioContext();
        if (ctx.state === 'suspended') await ctx.resume();

        const endTime = scheduleMorse(ctx, words, ctx.currentTime + 0.1);
        await new Promise(resolve => setTimeout(resolve, (endTime - ctx.currentTime) * 1000 + 50));
        statusEl.textContent = '';
    } catch (err) {
        statusEl.textContent = `Could not play audio: ${err.message}`;
    } finally {
        setControlsDisabled(false);
    }
}

function clearFields() {
    inputEl.value = '';
    show('');
    inputEl.focus();
}

buttons.encode.addEventListener('click', encode);
buttons.decode.addEventListener('click', decode);
buttons.play.addEventListener('click', playMorse);
buttons.clear.addEventListener('click', clearFields);
