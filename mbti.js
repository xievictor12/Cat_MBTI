/** Shared cat MBTI scoring (12 answers, 3 per letter, majority wins). */

export const MBTI_DIMENSIONS = [
    { pair: 'EI', positive: 'e', negative: 'i', questions: [0, 1, 2] },
    { pair: 'SN', positive: 's', negative: 'n', questions: [3, 4, 5] },
    { pair: 'TF', positive: 't', negative: 'f', questions: [6, 7, 8] },
    { pair: 'JP', positive: 'j', negative: 'p', questions: [9, 10, 11] },
];

/** Winning letter → outfit family in the GLB. */
export const LETTER_TO_OUTFIT = {
    E: 'Goofy',
    I: 'Coy',
    N: 'Artsy',
    S: 'Bright',
    F: 'Moody',
    T: 'Logical',
    P: 'Surprise',
    J: 'Boss',
};

export const OUTFIT_SLOTS = ['hat', 'body', 'shoes', 'prop'];

export const SLOT_LABELS = {
    hat: 'hat',
    body: 'shirt',
    shoes: 'shoes',
    prop: 'prop',
};

export function scorePercent(count) {
    const n = Number(count) || 0;
    if (n <= 0) return 0;
    if (n >= 3) return 100;
    return Math.round((n / 3) * 100);
}

export function normalizeAnswers(raw) {
    if (!raw) return [];
    return String(raw).toLowerCase().split('').filter((c) => 'einstfpj'.includes(c));
}

export function computeMbti(rawAnswers) {
    const answers = normalizeAnswers(rawAnswers);

    const letters = MBTI_DIMENSIONS.map(({ pair, positive, negative, questions }) => {
        let posCount = 0;
        let negCount = 0;

        for (const index of questions) {
            const choice = answers[index];
            if (choice === positive) posCount += 1;
            else if (choice === negative) negCount += 1;
        }

        const winner = posCount >= negCount ? positive : negative;
        return {
            pair,
            positive: positive.toUpperCase(),
            negative: negative.toUpperCase(),
            positiveCount: posCount,
            negativeCount: negCount,
            letter: winner.toUpperCase(),
        };
    });

    return {
        type: letters.map((dim) => dim.letter).join(''),
        letters,
        complete: answers.length >= 12,
    };
}

function hashString(str) {
    let hash = 2166136261;
    const text = String(str);
    for (let i = 0; i < text.length; i += 1) {
        hash ^= text.charCodeAt(i);
        hash = Math.imul(hash, 16777619);
    }
    return hash >>> 0;
}

function rng(seed) {
    let state = seed >>> 0;
    return () => {
        state = (state + 0x6D2B79F5) >>> 0;
        let t = Math.imul(state ^ (state >>> 15), state | 1);
        t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
}

function shuffle(items, random) {
    const next = items.slice();
    for (let i = next.length - 1; i > 0; i -= 1) {
        const j = Math.floor(random() * (i + 1));
        [next[i], next[j]] = [next[j], next[i]];
    }
    return next;
}

/**
 * Each winning letter contributes one random slot from its outfit.
 * The other letters fill the remaining hat / body / shoes / prop slots.
 * Same type + seed always produces the same mix; offset re-rolls it.
 */
export function mixOutfitForMbti(type, seed = '', offset = 0) {
    const letters = String(type || '')
        .toUpperCase()
        .split('')
        .filter((letter) => LETTER_TO_OUTFIT[letter]);

    const mix = { hat: null, body: null, shoes: null, prop: null };
    const assignments = [];
    if (!letters.length) return { mix, assignments };

    const random = rng(hashString(`${seed}|${String(type).toUpperCase()}|${offset}`));
    const slots = shuffle(OUTFIT_SLOTS, random);

    letters.forEach((letter, index) => {
        const slot = slots[index];
        const family = LETTER_TO_OUTFIT[letter];
        if (slot && family) {
            mix[slot] = family;
            assignments.push({ letter, family, slot });
        }
    });

    return { mix, assignments };
}

if (typeof window !== 'undefined') {
    window.CatMbti = {
        MBTI_DIMENSIONS,
        LETTER_TO_OUTFIT,
        OUTFIT_SLOTS,
        SLOT_LABELS,
        scorePercent,
        normalizeAnswers,
        computeMbti,
        mixOutfitForMbti,
    };
}
