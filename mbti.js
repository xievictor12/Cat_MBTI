/** Shared cat MBTI scoring (12 answers, 3 per letter, majority wins). */

export const MBTI_DIMENSIONS = [
    { pair: 'EI', positive: 'e', negative: 'i', questions: [0, 1, 2] },
    { pair: 'SN', positive: 's', negative: 'n', questions: [3, 4, 5] },
    { pair: 'TF', positive: 't', negative: 'f', questions: [6, 7, 8] },
    { pair: 'JP', positive: 'j', negative: 'p', questions: [9, 10, 11] },
];

/** Maps each 4-letter type to an outfit personality in the GLB. Edit as needed. */
export const MBTI_TO_OUTFIT = {
    INTJ: 'Logical',
    INTP: 'Logical',
    ENTJ: 'Boss',
    ENTP: 'Surprise',
    INFJ: 'Artsy',
    INFP: 'Coy',
    ENFJ: 'Bright',
    ENFP: 'Goofy',
    ISTJ: 'Boss',
    ISFJ: 'Bright',
    ESTJ: 'Boss',
    ESFJ: 'Goofy',
    ISTP: 'Moody',
    ISFP: 'Coy',
    ESTP: 'Surprise',
    ESFP: 'Goofy',
};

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

export function outfitForMbti(type, availablePersonalities = []) {
    const mapped = MBTI_TO_OUTFIT[type?.toUpperCase()];
    if (!mapped) return null;
    if (!availablePersonalities.length) return mapped;

    const index = availablePersonalities.indexOf(mapped);
    return index >= 0 ? { name: mapped, index } : null;
}

if (typeof window !== 'undefined') {
    window.CatMbti = {
        MBTI_DIMENSIONS,
        MBTI_TO_OUTFIT,
        normalizeAnswers,
        computeMbti,
        outfitForMbti,
    };
}
