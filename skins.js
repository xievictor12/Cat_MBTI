/** Parse cat color skins from `models/skins:colors.glb`. */

export const SKINS_MODEL_PATH = `models/${encodeURIComponent('skins:colors.glb')}`;

export const SKIN_COLORS = ['White', 'Grey', 'Orange', 'Brown', 'Black', 'Calico'];
export const SKIN_PATTERNS = ['Solid', 'Stripes', 'Spots'];
export const SKIN_MARKING = 'Middle Part';

const COLOR_RE = 'White|Grey|Orange|Brown|Black|Calico';
const PATTERN_RE = 'Stripes|Spots|Middle Part';

export function skinKey(color, pattern = 'Solid') {
    return pattern === 'Solid' ? color : `${color} ${pattern}`;
}

export function listSkinKeys() {
    const keys = [];
    for (const color of SKIN_COLORS) {
        for (const pattern of SKIN_PATTERNS) keys.push(skinKey(color, pattern));
    }
    return keys;
}

function canonicalColor(value) {
    const found = SKIN_COLORS.find((color) => color.toLowerCase() === String(value).toLowerCase());
    return found || value;
}

function canonicalPattern(value) {
    if (!value) return 'Solid';
    const raw = String(value).trim();
    if (/^middle\s*part$/i.test(raw)) return SKIN_MARKING;
    if (/^stripes$/i.test(raw)) return 'Stripes';
    if (/^spots$/i.test(raw)) return 'Spots';
    return raw;
}

export const NAMED_SKIN_COLORS = {
    Orange: 0xe07a30,
    Grey: 0x8d8d8d,
    Brown: 0x8a5a32,
    Black: 0x2a2a2a,
    White: 0xf3efe8,
};

/** Solid color materials in this GLB have names but no baseColorFactor. */
export function applyNamedSolidColors(root) {
    root.traverse((o) => {
        if (!o.isMesh || !o.material) return;
        const mats = Array.isArray(o.material) ? o.material : [o.material];
        for (const mat of mats) {
            if (!mat || mat.map) continue;
            const hex = NAMED_SKIN_COLORS[mat.name];
            if (hex == null) continue;
            mat.color.setHex(hex);
        }
    });
}

export function getMaterialNames(obj) {
    const names = new Set();
    obj.traverse((o) => {
        if (!o.isMesh || !o.material) return;
        const mats = Array.isArray(o.material) ? o.material : [o.material];
        for (const m of mats) {
            if (m?.name) names.add(m.name);
        }
    });
    return [...names];
}

function meshCount(obj) {
    let n = 0;
    obj.traverse((o) => { if (o.isMesh) n += 1; });
    return n;
}

function nodeName(obj) {
    return String(obj.name || obj.userData?.name || '')
        .trim()
        .replace(/_/g, ' ')
        .replace(/\s+/g, ' ');
}

export function classifySkinPart(obj) {
    const name = nodeName(obj);

    if (name === 'Face') return { kind: 'face', name };
    if (name === 'Head') return { kind: 'head', name, color: 'White', pattern: 'Solid' };
    if (/^Main[_\s]/i.test(name)) return { kind: 'main', name };

    let match = name.match(new RegExp(`^(${COLOR_RE})(?:\\s+(${PATTERN_RE}))?\\s+Body$`, 'i'));
    if (match) {
        return {
            kind: 'body',
            name,
            color: canonicalColor(match[1]),
            pattern: canonicalPattern(match[2]),
        };
    }

    match = name.match(new RegExp(`^(${COLOR_RE})(?:\\s+(${PATTERN_RE}))?\\s+Head$`, 'i'));
    if (match) {
        const pattern = canonicalPattern(match[2]);
        return {
            kind: pattern === SKIN_MARKING ? 'marking' : 'head',
            name,
            color: canonicalColor(match[1]),
            pattern,
        };
    }

    match = name.match(/^(.+?)\s+(Hat|Body|Shoes|Prop)$/i);
    if (match) {
        return {
            kind: 'outfit',
            name,
            family: match[1],
            slot: match[2].toLowerCase(),
        };
    }

    return { kind: 'leftover', name: name || '(unnamed)' };
}

function emptySkin(color, pattern) {
    return {
        key: skinKey(color, pattern),
        color,
        pattern,
        body: null,
        head: null,
        marking: null,
    };
}

export function buildSkinCatalog(root) {
    const catalog = {
        face: null,
        main: [],
        leftovers: [],
        outfits: [],
        skins: {},
        markings: {},
        parts: [],
    };

    for (const color of SKIN_COLORS) {
        for (const pattern of SKIN_PATTERNS) {
            catalog.skins[skinKey(color, pattern)] = emptySkin(color, pattern);
        }
        catalog.markings[color] = null;
    }

    const tops = root.children.filter((child) => meshCount(child) > 0);

    for (const part of tops) {
        const info = classifySkinPart(part);
        const record = {
            ...info,
            object: part,
            meshCount: meshCount(part),
            materials: getMaterialNames(part),
        };
        catalog.parts.push(record);

        if (info.kind === 'face') {
            catalog.face = part;
            continue;
        }
        if (info.kind === 'main') {
            catalog.main.push(part);
            continue;
        }
        if (info.kind === 'leftover') {
            catalog.leftovers.push(part);
            continue;
        }
        if (info.kind === 'outfit') {
            catalog.outfits.push(part);
            continue;
        }
        if (info.kind === 'marking') {
            catalog.markings[info.color] = part;
            continue;
        }
        if (info.kind === 'body' || info.kind === 'head') {
            const key = skinKey(info.color, info.pattern);
            if (!catalog.skins[key]) catalog.skins[key] = emptySkin(info.color, info.pattern);
            catalog.skins[key][info.kind] = part;
        }
    }

    for (const skin of Object.values(catalog.skins)) {
        skin.marking = catalog.markings[skin.color] || null;
        skin.hasBody = Boolean(skin.body);
        skin.hasHead = Boolean(skin.head);
        skin.hasMarking = Boolean(skin.marking);
        skin.complete = skin.hasBody && skin.hasHead;
    }

    return catalog;
}

export function skinStatusLine(skin) {
    if (!skin) return '—';
    const bits = [
        skin.hasBody ? 'body ✓' : 'body ✗',
        skin.hasHead ? 'head ✓' : 'head ✗',
        skin.hasMarking ? 'middle part ✓' : 'middle part –',
    ];
    return `${skin.key} — ${bits.join(', ')}`;
}
