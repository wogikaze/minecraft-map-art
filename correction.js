"use strict";

const correctionDescriptions = {
    none: "色補正なし。白地の高さ配分は全モードで有効です。",
    adaptive: "白地を保護し、白に置き換わりやすい淡色を同系色に寄せます。",
    tone: "淡い有彩色の明度をS字曲線で調整します。",
    spatial: "細部と広い色面を別々に見て、白地との色の差を保ちます。",
    chroma: "明度を保ち、淡色の色相に沿って色度を広げます。",
    joint: "ディザの出力を近傍の色の誤差で再評価し、同じ高さの候補へ置き換えます。"
};

function paperWhite(r, g, b) {
    const low = Math.min(r, g, b);
    return low >= 232 && Math.max(r, g, b) - low <= 11;
}

function fromOklab(l, a, b, pixels, offset) {
    const ll = (l + 0.3963377774 * a + 0.2158037573 * b) ** 3;
    const mm = (l - 0.1055613458 * a - 0.0638541728 * b) ** 3;
    const ss = (l - 0.0894841775 * a - 1.2914855480 * b) ** 3;
    const encode = x => 255 * (x <= 0.0031308 ? 12.92 * x : 1.055 * x ** (1 / 2.4) - 0.055);
    pixels[offset] = encode(4.0767416621 * ll - 3.3077115913 * mm + 0.2309699292 * ss);
    pixels[offset + 1] = encode(-1.2684380046 * ll + 2.6097574011 * mm - 0.3413193965 * ss);
    pixels[offset + 2] = encode(-0.0041960863 * ll - 0.7034186147 * mm + 1.7076147010 * ss);
}

function correctColors(source, width, height, method) {
    if (method === "none" || method === "joint") return source;
    const pixels = new Uint8ClampedArray(source);
    for (let i = 0; i < width * height; i++) {
        const k = i * 4;
        const r = source[k], g = source[k + 1], b = source[k + 2];
        if (paperWhite(r, g, b) || Math.max(r, g, b) < 178) continue;
        const [l, a, c] = toOklab(r, g, b);
        const chroma = Math.hypot(a, c);
        if (chroma < 0.014 || l < 0.68) continue;
        const pale = Math.min(1, chroma / 0.034) * Math.max(0, 1 - chroma / 0.19);
        const light = Math.max(0, Math.min(1, (l - 0.68) / 0.27));
        if (method === "tone") {
            fromOklab(l - 0.12 * pale * light * light * (3 - 2 * light), a, c, pixels, k);
        } else if (method === "chroma") {
            const gain = 1 + 1.15 * pale * light;
            fromOklab(l, a * gain, c * gain, pixels, k);
        } else if (method === "spatial") {
            let contrast = 0;
            const x = i % width, y = Math.floor(i / width);
            for (const radius of [1, 4]) {
                for (const [dx, dy] of [[-radius, 0], [radius, 0], [0, -radius], [0, radius]]) {
                    if (x + dx < 0 || x + dx >= width || y + dy < 0 || y + dy >= height) continue;
                    const j = (i + dy * width + dx) * 4;
                    const [nl, na, nb] = toOklab(source[j], source[j + 1], source[j + 2]);
                    contrast += Math.min(0.13, Math.hypot(0.4 * (l - nl), a - na, c - nb));
                }
            }
            const gain = 1 + pale * light * (0.55 + Math.min(0.85, contrast * 2));
            fromOklab(l - 0.045 * pale * light, a * gain, c * gain, pixels, k);
        } else {
            const [,, initialB] = palette[nearestColor(r, g, b, 0)].lab;
            const [, initialA] = palette[nearestColor(r, g, b, 0)].lab;
            if (Math.hypot(initialA, initialB) > Math.max(0.025, chroma * 0.47)) continue;
            for (let attempt = 1; attempt <= 5; attempt++) {
                const gain = 1 + attempt * 0.24 * pale;
                fromOklab(l - Math.max(0, attempt - 1) * 0.016 * light, a * gain, c * gain, pixels, k);
                const {lab: [, pa, pb]} = palette[nearestColor(pixels[k], pixels[k + 1], pixels[k + 2], 0)];
                if (Math.hypot(pa, pb) >= Math.max(0.026, chroma * 0.65) &&
                    (a * pa + c * pb) >= 0.75 * chroma * Math.hypot(pa, pb)) break;
            }
        }
    }
    return pixels;
}

function refinePalette(source, art, width, height, blocks, factors, gradientMask) {
    for (let i = 0; i < blocks.length; i++) {
        const k = i * 4;
        if (gradientMask?.[i] || paperWhite(source[k], source[k + 1], source[k + 2])) continue;
        const current = palette[blocks[i]];
        const x = i % width, y = Math.floor(i / width);
        const neighbors = [];
        if (x) neighbors.push(i - 1);
        if (x + 1 < width) neighbors.push(i + 1);
        if (y) neighbors.push(i - width);
        if (y + 1 < height) neighbors.push(i + width);
        const target = [source[k], source[k + 1], source[k + 2]];
        for (const j of neighbors) {
            for (let c = 0; c < 3; c++) target[c] += 0.22 * (factors ? factors[i] : 1) * (source[j * 4 + c] - art[j * 4 + c]);
        }
        const candidate = nearestColor(...target.map(v => Math.min(255, Math.max(0, v))), 4 + current.step);
        const distance = rgb => target.reduce((sum, value, c) => sum + (value - rgb[c]) ** 2, 0);
        if (distance(palette[candidate].rgb) < distance(current.rgb)) {
            blocks[i] = candidate;
            art.set(palette[candidate].rgb, k);
        }
    }
}

// Derive a continuous mask from the resized source so image edges stay intact.
function smoothAreaStrength(source, width, height) {
    const smoothstep = (low, high, value) => {
        const t = Math.max(0, Math.min(1, (value - low) / (high - low)));
        return t * t * (3 - 2 * t);
    };
    const factors = new Float32Array(width * height);
    for (let i = 0; i < factors.length; i++) {
        const x = i % width, y = Math.floor(i / width);
        const k = i * 4;
        const r = source[k], g = source[k + 1], b = source[k + 2];
        let variation = 0;
        const left = x >= 2 ? k - 8 : k, right = x + 2 < width ? k + 8 : k;
        const above = y >= 2 ? k - width * 8 : k, below = y + 2 < height ? k + width * 8 : k;
        for (let c = 0; c < 3; c++) {
            const value = source[k + c];
            variation = Math.max(variation, Math.abs(value - source[left + c]),
                Math.abs(value - source[right + c]), Math.abs(value - source[above + c]),
                Math.abs(value - source[below + c]));
        }
        const smooth = 1 - smoothstep(7, 34, variation);
        const warm = smoothstep(5, 25, r - b) * smoothstep(-8, 13, r - g)
            * smoothstep(-8, 5, g - b) * smoothstep(110, 183, r)
            * (1 - smoothstep(62, 120, r - b));
        factors[i] = 1 - smooth * (0.65 + 0.31 * warm);
    }
    return factors;
}

// Prefer smooth ramps with measurable variation and leave warm flat fills and sharp edges alone.
function smoothGradientMask(source, width, height) {
    const mask = new Uint8Array(width * height);
    for (let z = 1; z < height - 1; z++) {
        for (let x = 1; x < width - 1; x++) {
            const index = z * width + x, offset = index * 4;
            const r = source[offset], g = source[offset + 1], b = source[offset + 2];
            if (Math.max(r, g, b) < 42 || (r - g > 9 && r - b > 11 && g - b > 1 && r > 185)) continue;
            let edge = 0, gradient = 0;
            const farLeft = x > 3 ? offset - 16 : offset - 4;
            const farRight = x + 4 < width ? offset + 16 : offset + 4;
            const farAbove = z > 3 ? offset - width * 16 : offset - width * 4;
            const farBelow = z + 4 < height ? offset + width * 16 : offset + width * 4;
            for (let c = 0; c < 3; c++) {
                const k = offset + c, value = source[k];
                edge = Math.max(edge, Math.abs(value - source[k - 4]), Math.abs(value - source[k + 4]),
                    Math.abs(value - source[k - width * 4]), Math.abs(value - source[k + width * 4]));
                gradient = Math.max(gradient, Math.abs(source[farLeft + c] - source[farRight + c]),
                    Math.abs(source[farAbove + c] - source[farBelow + c]));
            }
            mask[index] = Number(edge <= 13 && gradient >= 2 && gradient <= 42);
        }
    }
    return mask;
}

const gradientPairs = new Uint32Array(64 ** 3 * 4);

function gradientColor(r, g, b, allowed, x, z) {
    const key = ((((r >> 2) * 64 + (g >> 2)) * 64 + (b >> 2)) * 4) + (allowed === 4 ? 3 : allowed);
    let pair = gradientPairs[key];
    if (!pair) {
        // Cache fits at the RGB bin center to keep adjacent pixels consistent.
        const [l, a, c] = toOklab((r & 252) + 1.5, (g & 252) + 1.5, (b & 252) + 1.5);
        const candidates = [];
        const chromaWeight = 1.5;
        for (let i = 0; i < palette.length; i++) {
            const {lab: [pl, pa, pc], step} = palette[i];
            if ((allowed === 1 && step < 0) || (allowed === 2 && step > 0) || (allowed === 4 && step !== 0)) continue;
            const error = (pl - l) ** 2 + chromaWeight * ((pa - a) ** 2 + (pc - c) ** 2);
            if (candidates.length === 8 && error >= candidates[7].error) continue;
            let at = candidates.length;
            while (at && candidates[at - 1].error > error) at--;
            candidates.splice(at, 0, {i, error});
            if (candidates.length > 8) candidates.pop();
        }
        let first = candidates[0].i, second = first, ratio = 0, best = candidates[0].error;
        for (let i = 0; i + 1 < candidates.length; i++) {
            for (let j = i + 1; j < candidates.length; j++) {
                const left = candidates[i], right = candidates[j];
                const [ll, la, lc] = palette[left.i].lab, [rl, ra, rc] = palette[right.i].lab;
                const dl = rl - ll, da = ra - la, dc = rc - lc;
                const separation = dl ** 2 + chromaWeight * (da ** 2 + dc ** 2);
                if (separation === 0) continue;
                const t = ((l - ll) * dl + chromaWeight * ((a - la) * da + (c - lc) * dc)) / separation;
                if (t <= 0.025 || t >= 0.975) continue;
                const error = (ll + t * dl - l) ** 2 +
                    chromaWeight * ((la + t * da - a) ** 2 + (lc + t * dc - c) ** 2) +
                    0.065 * separation * t * (1 - t);
                if (error >= best) continue;
                best = error;
                first = left.i;
                second = right.i;
                ratio = Math.round(t * 255);
            }
        }
        pair = gradientPairs[key] = 1 + first + (second << 8) + (ratio << 16);
    }
    const value = pair - 1;
    return maskThreshold(x, z) * 255 < (value >>> 16) ? (value >>> 8) & 255 : value & 255;
}
