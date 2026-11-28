"use strict";

const methodDescriptions = {
    off: "パレットから最も近い色を選びます。",
    bayer: "8 × 8 の閾値行列で規則的に色を分散します。",
    floyd: "Floyd–Steinberg の係数でRGBの誤差を周囲に拡散します。",
    void: "Void-and-Cluster 法で生成したブルーノイズ閾値マスクを使います。",
    ostrom: "入力輝度に応じて誤差拡散係数を変えます。",
    dbs: "知覚的なぼかし誤差が減る箇所を探索し、ドットを反転・交換します。",
    electro: "近傍ドットの斥力と目標濃度への引力で位置を交換する局所近似です。",
    neural: "合成画像を使って学習した小型ニューラルネットでドットを推定します。",
    differentiable: "ドットの有無を連続値に緩和し、勾配降下の後で二値化する独自実装です。"
};

function bayerRanks() {
    let matrix = [0];
    for (let size = 1; size < 8; size *= 2) {
        matrix = Array.from({length: 4 * size * size}, (_, i) => {
            const x = i % (size * 2), y = Math.floor(i / (size * 2));
            const quadrant = (y >= size ? 2 : 0) + (x >= size ? 1 : 0);
            return 4 * matrix[(y % size) * size + x % size] + [0, 2, 3, 1][quadrant];
        });
    }
    return matrix;
}

const bayer = bayerRanks();
let blueRanks;

function voidClusterRanks() {
    if (blueRanks) return blueRanks;
    const side = 32, size = side ** 2, seedCount = 102;
    const order = Array.from({length: size}, (_, i) => i);
    let state = 761393;
    for (let i = size - 1; i > 0; i--) {
        state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
        const j = state % (i + 1);
        [order[i], order[j]] = [order[j], order[i]];
    }
    const active = new Uint8Array(size);
    const density = new Float64Array(size);
    const rank = new Uint16Array(size);
    const weights = [];
    for (let dz = -6; dz <= 6; dz++) {
        for (let dx = -6; dx <= 6; dx++) {
            weights.push([dx, dz, Math.exp(-(dx * dx + dz * dz) / 4.5)]);
        }
    }
    function change(i, value) {
        active[i] = value;
        const x = i % side, z = i >> 5;
        for (const [dx, dz, weight] of weights) {
            const j = ((z + dz) & 31) * side + ((x + dx) & 31);
            density[j] += value ? weight : -weight;
        }
    }
    function extreme(value, sign) {
        let best = -1, score = -Infinity;
        for (const i of order) {
            const candidate = sign * density[i];
            if (active[i] === value && candidate > score) {
                best = i;
                score = candidate;
            }
        }
        return best;
    }
    for (let i = 0; i < seedCount; i++) change(order[i], 1);
    for (let iteration = 0; iteration < size * 4; iteration++) {
        const cluster = extreme(1, 1);
        change(cluster, 0);
        const empty = extreme(0, -1);
        change(empty, 1);
        if (empty === cluster) break;
    }
    const seed = [...active];
    for (let i = seedCount - 1; i >= 0; i--) {
        const cluster = extreme(1, 1);
        rank[cluster] = i;
        change(cluster, 0);
    }
    seed.forEach((value, i) => { if (value) change(i, 1); });
    for (let i = seedCount; i < size / 2; i++) {
        const empty = extreme(0, -1);
        rank[empty] = i;
        change(empty, 1);
    }
    for (let i = 0; i < size; i++) change(i, 1 - active[i]);
    for (let i = size / 2; i < size; i++) {
        const cluster = extreme(1, 1);
        rank[cluster] = i;
        change(cluster, 0);
    }
    blueRanks = rank;
    return rank;
}

function maskThreshold(x, z) {
    return (voidClusterRanks()[(z & 31) * 32 + (x & 31)] + 0.5) / 1024;
}

// Search with a compact, symmetric filter. The discrete objective is the
// quadratic energy of the residual under this filter.
function dotNeighborhood(i, width, height, radius, callback) {
    const x = i % width, z = Math.floor(i / width);
    for (let dy = -radius; dy <= radius; dy++) {
        const row = z + dy;
        if (row < 0 || row >= height) continue;
        for (let dx = -radius; dx <= radius; dx++) {
            const col = x + dx;
            if (col < 0 || col >= width) continue;
            callback(row * width + col, dx * dx + dy * dy);
        }
    }
}

function searchDots(target, width, height, electrostatic) {
    const dots = new Uint8Array(target.length);
    const field = new Float32Array(target.length);
    const radius = electrostatic ? 2 : 1;
    const kernel = electrostatic ? [1, 0.82, 0.64, 0, 0.42, 0.32, 0, 0, 0.24] : [1, 0.55, 0.30];
    for (let i = 0; i < dots.length; i++) {
        dots[i] = target[i] > maskThreshold(i % width, Math.floor(i / width));
        const charge = dots[i] - target[i];
        dotNeighborhood(i, width, height, radius, (j, d) => { field[j] += charge * kernel[d]; });
    }
    function flip(i, delta) {
        dots[i] += delta;
        dotNeighborhood(i, width, height, radius, (j, d) => { field[j] += delta * kernel[d]; });
    }
    for (let pass = 0; pass < 2; pass++) {
        for (let k = 0; k < dots.length; k++) {
            const i = pass ? dots.length - k - 1 : k;
            const delta = dots[i] ? -1 : 1;
            if (!electrostatic && 1 + 2 * delta * field[i] < -1e-5) {
                flip(i, delta);
                continue;
            }
            let partner = -1, best = -1e-5;
            dotNeighborhood(i, width, height, 1, (j, d) => {
                if (dots[i] === dots[j]) return;
                const cost = 2 * (1 - kernel[d] + delta * (field[i] - field[j]));
                if (cost < best) {
                    partner = j;
                    best = cost;
                }
            });
            if (partner !== -1) {
                flip(i, delta);
                flip(partner, -delta);
            }
        }
    }
    return dots;
}

function relaxedDots(target, width, height) {
    let values = Float32Array.from(target, (value, i) =>
        Math.max(0, Math.min(1, value + 0.35 * (0.5 - maskThreshold(i % width, Math.floor(i / width))))));
    let next = new Float32Array(target.length);
    const field = new Float32Array(target.length);
    const kernel = [1, 0.52, 0.26];
    for (let pass = 0; pass < 6; pass++) {
        for (let i = 0; i < values.length; i++) {
            let local = 0;
            dotNeighborhood(i, width, height, 1, (j, d) => { local += (values[j] - target[j]) * kernel[d]; });
            field[i] = local;
        }
        for (let i = 0; i < values.length; i++) {
            let gradient = 0;
            dotNeighborhood(i, width, height, 1, (j, d) => { gradient += field[j] * kernel[d]; });
            gradient += (0.38 + pass * 0.17) * (1 - 2 * values[i]);
            next[i] = Math.max(0, Math.min(1, values[i] - 0.10 * gradient));
        }
        [values, next] = [next, values];
    }
    return Uint8Array.from(values, p => p >= 0.5);
}

function dotFeatures(target, width, height, i) {
    const x = i % width, z = Math.floor(i / width);
    const center = target[i];
    const left = x ? target[i - 1] : center;
    const right = x + 1 < width ? target[i + 1] : center;
    const above = z ? target[i - width] : center;
    const below = z + 1 < height ? target[i + width] : center;
    return [1, center * 2 - 1, (left + right + above + below) * 0.5 - 1,
        Math.abs(left - right) + Math.abs(above - below), maskThreshold(x, z) * 2 - 1];
}

function neuralDots(target, width, height) {
    const { hidden, output } = neuralWeights;
    return Uint8Array.from(target, (_, i) => {
        const features = dotFeatures(target, width, height, i);
        let logit = output[0];
        for (let unit = 0; unit < hidden.length; unit++) {
            const activation = hidden[unit].reduce((sum, weight, k) => sum + weight * features[k], 0);
            logit += Math.tanh(activation) * output[unit + 1];
        }
        return Number(logit >= 0);
    });
}

function halftoneBias(method, pixels, width, height) {
    if (["off", "floyd", "ostrom"].includes(method)) return null;
    if (method === "bayer" || method === "void") {
        return Float32Array.from({length: width * height}, (_, i) => {
            const x = i % width, z = Math.floor(i / width);
            const threshold = method === "bayer" ? (bayer[(z & 7) * 8 + (x & 7)] + 0.5) / 64 : maskThreshold(x, z);
            return (0.5 - threshold) * 40;
        });
    }
    const target = Float32Array.from({length: width * height}, (_, i) => {
        const k = 4 * i;
        const level = (pixels[k] * 0.2126 + pixels[k + 1] * 0.7152 + pixels[k + 2] * 0.0722) / 32;
        return level - Math.floor(level);
    });
    let dots;
    if (method === "neural") dots = neuralDots(target, width, height);
    else if (method === "differentiable") dots = relaxedDots(target, width, height);
    else dots = searchDots(target, width, height, method === "electro");
    return Float32Array.from(dots, (dot, i) => 32 * (dot - target[i]));
}

// Ostromoukhov coefficients for luminance 0 to 127. Reflect the table for
// brighter tones. Numeric table from libpipi (Sam Hocevar, WTFPL v2).
const ostromCoefficients = [
    [13,0,5], [13,0,5], [21,0,10], [7,0,4], [8,0,5], [47,3,28], [23,3,13], [15,3,8],
    [22,6,11], [43,15,20], [7,3,3], [501,224,211], [249,116,103], [165,80,67], [123,62,49], [489,256,191],
    [81,44,31], [483,272,181], [60,35,22], [53,32,19], [237,148,83], [471,304,161], [3,2,1], [481,314,185],
    [354,226,155], [1389,866,685], [227,138,125], [267,158,163], [327,188,220], [61,34,45], [627,338,505], [1227,638,1075],
    [20,10,19], [1937,1000,1767], [977,520,855], [657,360,551], [71,40,57], [2005,1160,1539], [337,200,247], [2039,1240,1425],
    [257,160,171], [691,440,437], [1045,680,627], [301,200,171], [177,120,95], [2141,1480,1083], [1079,760,513], [725,520,323],
    [137,100,57], [2209,1640,855], [53,40,19], [2243,1720,741], [565,440,171], [759,600,209], [1147,920,285], [2311,1880,513],
    [97,80,19], [335,280,57], [1181,1000,171], [793,680,95], [599,520,57], [2413,2120,171], [405,360,19], [2447,2200,57],
    [11,10,0], [158,151,3], [178,179,7], [1030,1091,63], [248,277,21], [318,375,35], [458,571,63], [878,1159,147],
    [5,7,1], [172,181,37], [97,76,22], [72,41,17], [119,47,29], [4,1,1], [4,1,1], [4,1,1],
    [4,1,1], [4,1,1], [4,1,1], [4,1,1], [4,1,1], [4,1,1], [65,18,17], [95,29,26],
    [185,62,53], [30,11,9], [35,14,11], [85,37,28], [55,26,19], [80,41,29], [155,86,59], [5,3,2],
    [5,3,2], [5,3,2], [5,3,2], [5,3,2], [5,3,2], [5,3,2], [5,3,2], [5,3,2],
    [5,3,2], [5,3,2], [5,3,2], [5,3,2], [305,176,119], [155,86,59], [105,56,39], [80,41,29],
    [65,32,23], [55,26,19], [335,152,113], [85,37,28], [115,48,37], [35,14,11], [355,136,109], [30,11,9],
    [365,128,107], [185,62,53], [25,8,7], [95,29,26], [385,112,103], [65,18,17], [395,104,101], [4,1,1],
].map(row => {
    const sum = row[0] + row[1] + row[2];
    return [row[0] / sum, row[1] / sum, row[2] / sum, 0];
});

// Eight tanh units trained offline on synthetic 16 x 16 ramps and waves, using
// Direct Binary Search dot patterns as labels.
const neuralWeights = {
    hidden: [
        [0.1995386,0.5141708,0.0664978,0.1880319,-0.4771316],
        [3.3326486,-2.1232836,-1.6811894,1.0257092,-0.0771161],
        [-3.5582724,-1.9349894,-1.9286545,-1.1417974,-0.0193604],
        [0.1007784,0.5240464,0.31615,-0.3207798,-0.0544161],
        [-0.0140291,2.4032818,1.8410518,0.1447999,-4.260197],
        [0.1036575,0.1435424,0.2935938,-0.4075324,-0.1499534],
        [-0.0732444,-0.6200738,0.0918369,0.1514677,0.0655147],
        [0.5181528,0.6285813,0.1590826,0.6813065,0.8802178]
    ],
    output: [-0.3417246,0.3104529,-2.7213299,-3.0958251,0.3134333,1.1230789,0.1752786,-0.1923456,0.4591739]
};
