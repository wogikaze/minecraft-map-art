"use strict";

// Java Edition 26.3 default block states and MapColor HIGH, NORMAL, LOW.
const blockColors = [
    ["grass_block", [[127, 178, 56], [109, 153, 48], [89, 125, 39]]], // MapColor 1
    ["birch_planks", [[247, 233, 163], [213, 201, 140], [174, 164, 115]]], // MapColor 2
    ["mushroom_stem", [[199, 199, 199], [171, 171, 171], [140, 140, 140]]], // MapColor 3
    ["redstone_block", [[255, 0, 0], [220, 0, 0], [180, 0, 0]]], // MapColor 4
    ["packed_ice", [[160, 160, 255], [138, 138, 220], [112, 112, 180]]], // MapColor 5
    ["iron_block", [[167, 167, 167], [144, 144, 144], [117, 117, 117]]], // MapColor 6
    ["oak_leaves[persistent=true]", [[0, 124, 0], [0, 106, 0], [0, 87, 0]]], // MapColor 7
    ["white_concrete", [[255, 255, 255], [220, 220, 220], [180, 180, 180]]], // MapColor 8
    ["clay", [[164, 168, 184], [141, 144, 158], [115, 118, 129]]], // MapColor 9
    ["granite", [[151, 109, 77], [130, 94, 66], [106, 76, 54]]], // MapColor 10
    ["stone", [[112, 112, 112], [96, 96, 96], [79, 79, 79]]], // MapColor 11
    ["oak_planks", [[143, 119, 72], [123, 102, 62], [100, 84, 50]]], // MapColor 13
    ["quartz_block", [[255, 252, 245], [220, 217, 211], [180, 177, 172]]], // MapColor 14
    ["orange_concrete", [[216, 127, 51], [186, 109, 44], [152, 89, 36]]], // MapColor 15
    ["magenta_concrete", [[178, 76, 216], [153, 65, 186], [125, 53, 152]]], // MapColor 16
    ["light_blue_concrete", [[102, 153, 216], [88, 132, 186], [72, 108, 152]]], // MapColor 17
    ["yellow_concrete", [[229, 229, 51], [197, 197, 44], [161, 161, 36]]], // MapColor 18
    ["lime_concrete", [[127, 204, 25], [109, 176, 21], [89, 144, 17]]], // MapColor 19
    ["pink_concrete", [[242, 127, 165], [208, 109, 142], [170, 89, 116]]], // MapColor 20
    ["gray_concrete", [[76, 76, 76], [65, 65, 65], [53, 53, 53]]], // MapColor 21
    ["light_gray_concrete", [[153, 153, 153], [132, 132, 132], [108, 108, 108]]], // MapColor 22
    ["cyan_concrete", [[76, 127, 153], [65, 109, 132], [53, 89, 108]]], // MapColor 23
    ["purple_concrete", [[127, 63, 178], [109, 54, 153], [89, 44, 125]]], // MapColor 24
    ["blue_concrete", [[51, 76, 178], [44, 65, 153], [36, 53, 125]]], // MapColor 25
    ["brown_concrete", [[102, 76, 51], [88, 65, 44], [72, 53, 36]]], // MapColor 26
    ["green_concrete", [[102, 127, 51], [88, 109, 44], [72, 89, 36]]], // MapColor 27
    ["red_concrete", [[153, 51, 51], [132, 44, 44], [108, 36, 36]]], // MapColor 28
    ["black_concrete", [[25, 25, 25], [21, 21, 21], [17, 17, 17]]], // MapColor 29
    ["gold_block", [[250, 238, 77], [215, 205, 66], [176, 168, 54]]], // MapColor 30
    ["diamond_block", [[92, 219, 213], [79, 188, 183], [64, 154, 150]]], // MapColor 31
    ["lapis_block", [[74, 128, 255], [63, 110, 220], [52, 90, 180]]], // MapColor 32
    ["emerald_block", [[0, 217, 58], [0, 187, 50], [0, 153, 40]]], // MapColor 33
    ["spruce_planks", [[129, 86, 49], [111, 74, 42], [91, 60, 34]]], // MapColor 34
    ["netherrack", [[112, 2, 0], [96, 1, 0], [79, 1, 0]]], // MapColor 35
    ["white_terracotta", [[209, 177, 161], [180, 152, 138], [147, 124, 113]]], // MapColor 36
    ["orange_terracotta", [[159, 82, 36], [137, 70, 31], [112, 57, 25]]], // MapColor 37
    ["magenta_terracotta", [[149, 87, 108], [128, 75, 93], [105, 61, 76]]], // MapColor 38
    ["light_blue_terracotta", [[112, 108, 138], [96, 93, 119], [79, 76, 97]]], // MapColor 39
    ["yellow_terracotta", [[186, 133, 36], [160, 114, 31], [131, 93, 25]]], // MapColor 40
    ["lime_terracotta", [[103, 117, 53], [88, 100, 45], [72, 82, 37]]], // MapColor 41
    ["pink_terracotta", [[160, 77, 78], [138, 66, 67], [112, 54, 55]]], // MapColor 42
    ["gray_terracotta", [[57, 41, 35], [49, 35, 30], [40, 28, 24]]], // MapColor 43
    ["light_gray_terracotta", [[135, 107, 98], [116, 92, 84], [95, 75, 69]]], // MapColor 44
    ["cyan_terracotta", [[87, 92, 92], [75, 79, 79], [61, 64, 64]]], // MapColor 45
    ["purple_terracotta", [[122, 73, 88], [105, 62, 75], [86, 51, 62]]], // MapColor 46
    ["blue_terracotta", [[76, 62, 92], [65, 53, 79], [53, 43, 64]]], // MapColor 47
    ["brown_terracotta", [[76, 50, 35], [65, 43, 30], [53, 35, 24]]], // MapColor 48
    ["green_terracotta", [[76, 82, 42], [65, 70, 36], [53, 57, 29]]], // MapColor 49
    ["red_terracotta", [[142, 60, 46], [122, 51, 39], [100, 42, 32]]], // MapColor 50
    ["black_terracotta", [[37, 22, 16], [31, 18, 13], [26, 15, 11]]], // MapColor 51
    ["crimson_nylium", [[189, 48, 49], [163, 41, 42], [133, 33, 34]]], // MapColor 52
    ["crimson_planks", [[148, 63, 97], [127, 54, 83], [104, 44, 68]]], // MapColor 53
    ["crimson_hyphae", [[92, 25, 29], [79, 21, 25], [64, 17, 20]]], // MapColor 54
    ["warped_nylium", [[22, 126, 134], [18, 108, 115], [15, 88, 94]]], // MapColor 55
    ["warped_planks", [[58, 142, 140], [50, 122, 120], [40, 100, 98]]], // MapColor 56
    ["warped_hyphae", [[86, 44, 62], [74, 37, 53], [60, 31, 43]]], // MapColor 57
    ["warped_wart_block", [[20, 180, 133], [17, 155, 114], [14, 127, 93]]], // MapColor 58
    ["deepslate", [[100, 100, 100], [86, 86, 86], [70, 70, 70]]], // MapColor 59
    ["raw_iron_block", [[216, 175, 147], [186, 150, 126], [152, 123, 103]]], // MapColor 60
    ["verdant_froglight", [[127, 167, 150], [109, 144, 129], [89, 117, 105]]], // MapColor 61
];



const byId = id => document.getElementById(id);
const imagePicker = byId("image");
const size = byId("size");
const dither = byId("dither");
const correction = byId("correction");
const smoothAreas = byId("smooth-areas");
const smoothGradients = byId("smooth-gradients");
const strength = byId("strength");
const convert = byId("convert");
const status = byId("status");
const original = byId("original");
const resized = byId("resized");
const preview = byId("preview");
const output = byId("output");
const tilePicker = byId("tile");
const download = byId("download");
const optimizeToggle = byId("optimize-placement");
const varyHeight = byId("vary-height");
const targetVersion = byId("target-version");
const releaseFormats = { "26.3": [121, 0], "26.4-pre-2": [128, 2] };
const origin = -64;
const tileSize = 64;
const minY = 64;
const maxY = 318;
const startY = 70;

for (let length = 128; length <= 2048; length += 128) {
    size.add(new Option(length === 128 ? "128 px（地図1枚幅）" : length + " px", length));
}

function toOklab(red, green, blue) {
    const linear = value => value > 10.31475
        ? ((value / 255 + 0.055) / 1.055) ** 2.4 : value / (255 * 12.92);
    const r = linear(red), g = linear(green), b = linear(blue);
    const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
    const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
    const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
    return [
        0.2104542553 * l + 0.7936177850 * m - 0.0040720468 * s,
        1.9779984951 * l - 2.4285922050 * m + 0.4505937099 * s,
        0.0259040371 * l + 0.7827717662 * m - 0.8086757660 * s
    ];
}

const palette = blockColors.flatMap(([block, shades]) => shades.map((rgb, shade) => ({
    block, rgb, lab: toOklab(...rgb), step: 1 - shade
})));
const colorLookup = new Uint8Array(64 ** 3 * 6);

function nearestColor(r, g, b, allowed) {
    const key = (((r >> 2) * 64 + (g >> 2)) * 64 + (b >> 2)) * 6 + allowed;
    if (colorLookup[key]) return colorLookup[key] - 1;
    const [l, a, c] = toOklab((r & 252) + 1.5, (g & 252) + 1.5, (b & 252) + 1.5);
    let best = 0;
    let minDistance = Infinity;
    for (let i = 0; i < palette.length; i++) {
        const { lab, step } = palette[i];
        if ((allowed === 1 && step < 0) || (allowed === 2 && step > 0) || (allowed >= 3 && step !== allowed - 4)) continue;
        const distance = (lab[0] - l) ** 2 + 1.3 * ((lab[1] - a) ** 2 + (lab[2] - c) ** 2);
        if (distance < minDistance) {
            minDistance = distance;
            best = i;
        }
    }
    colorLookup[key] = best + 1;
    return best;
}

const hueLookup = new Uint8Array(64 ** 3 * 12);

function nearestHueColor(r, g, b, allowed, pink) {
    const key = (((r >> 2) * 64 + (g >> 2)) * 64 + (b >> 2)) * 12 + allowed + (pink ? 6 : 0);
    if (hueLookup[key]) return hueLookup[key] - 1;
    const [l, a, c] = toOklab((r & 252) + 1.5, (g & 252) + 1.5, (b & 252) + 1.5);
    let best = 0;
    let distance = Infinity;
    for (let i = 0; i < palette.length; i++) {
        const {lab: [pl, pa, pc], step} = palette[i];
        if ((allowed === 1 && step < 0) || (allowed === 2 && step > 0) || (allowed === 4 && step !== 0)) continue;
        const lightnessOffset = pink ? 0 : 0.025;
        const weight = pink ? 12 : 6;
        const gain = pink ? 1.25 : 1.35;
        const score = (pl - l + lightnessOffset) ** 2 + weight * ((pa - a * gain) ** 2 + (pc - c * gain) ** 2);
        if (score < distance) {
            best = i;
            distance = score;
        }
    }
    hueLookup[key] = best + 1;
    return best;
}

let imageUrl;
let resizedImage;
let revision = 0;
let result;
let exportInProgress = false;

function invalidate() {
    revision++;
    result = undefined;
    output.hidden = preview.hidden = true;
    updatePlacementViewer();
}

imagePicker.addEventListener("change", async () => {
    invalidate();
    resizedImage = undefined;
    const job = revision;
    convert.disabled = true;
    original.hidden = true;
    refreshWorkspace();
    if (imageUrl) URL.revokeObjectURL(imageUrl);
    const file = imagePicker.files[0];
    if (!file) {
        original.removeAttribute("src");
        status.textContent = "画像を選んでください。";
        return;
    }
    imageUrl = URL.createObjectURL(file);
    original.src = imageUrl;
    status.textContent = "画像を読み込んでいます…";
    try {
        await original.decode();
        if (revision !== job) return;
        original.hidden = convert.disabled = false;
        refreshWorkspace();
        status.textContent = "画像を読み込みました。";
    } catch {
        if (revision === job) status.textContent = "画像を開けませんでした。PNG、JPEG、WebPなどを選んでください。";
    }
});

const nextFrame = () => new Promise(resolve => requestAnimationFrame(resolve));
convert.addEventListener("click", async () => {
    invalidate();
    const job = revision;
    convert.disabled = true;
    refreshWorkspace();
    status.textContent = "変換中…";
    await nextFrame();
    await nextFrame();
    if (job !== revision) return;
    try {
        const scale = Number(size.value) / Math.max(original.naturalWidth, original.naturalHeight);
        const width = Math.max(1, Math.round(original.naturalWidth * scale));
        const height = Math.max(1, Math.round(original.naturalHeight * scale));
        if (!resizedImage || resized.width !== width || resized.height !== height) {
            resized.width = width;
            resized.height = height;
            const source = resized.getContext("2d");
            source.fillStyle = "#fff";
            source.fillRect(0, 0, width, height);
            source.imageSmoothingQuality = "high";
            source.drawImage(original, 0, 0, width, height);
            resizedImage = source.getImageData(0, 0, width, height);
        }
        preview.width = width;
        preview.height = height;
        const context = preview.getContext("2d");
        const art = context.createImageData(width, height);
        const blocks = new Uint8Array(width * height);
        const levels = new Uint16Array(width * height);
        renderMap(resizedImage.data, art.data, width, height, blocks, levels, dither.value, Number(strength.value) / 100, correction.value, smoothAreas.checked, varyHeight.checked, smoothGradients.checked);
        context.putImageData(art, 0, 0);
        const tiles = [];
        tilePicker.replaceChildren();
        for (let z = 0; z < height; z += tileSize) {
            for (let x = 0; x < width; x += tileSize) {
                const name = "tile_" + x / tileSize + "_" + z / tileSize;
                tiles.push({ x, z, name });
                tilePicker.add(new Option((x / tileSize + 1) + " 列 × " + (z / tileSize + 1) + " 行", name));
            }
        }
        result = { width, height, blocks, levels, originalLevels: levels, tiles, flat: !varyHeight.checked };
        applyPlacementOptimization();
        showCommands();
        output.hidden = preview.hidden = false;
        updatePlacementViewer();
        refreshWorkspace();
        status.textContent = width + " × " + height + " ブロック · " + tiles.length + " 区画";
    } catch (error) {
        status.textContent = "変換できませんでした。 " + error.message;
    } finally {
        convert.disabled = false;
    }
});

const floydCoefficients = [7 / 16, 3 / 16, 5 / 16, 1 / 16];
function renderMap(pixels, art, width, height, blocks, levels, method, amount = 0.75, correctionMode = "none", protectSmooth = false, useHeight = true, useGradients = false) {
    const source = pixels;
    pixels = correctColors(source, width, height, correctionMode);
    const factors = protectSmooth ? smoothAreaStrength(source, width, height) : null;
    const gradientMask = useGradients ? smoothGradientMask(source, width, height) : null;
    const bias = amount > 0 ? halftoneBias(method, pixels, width, height) : null;
    const diffuse = amount > 0 && (method === "floyd" || method === "ostrom");
    const columnY = new Uint16Array(width).fill(startY);
    const resetAt = useHeight ? Uint16Array.from(columnY, (_, x) =>
        maxY - Math.floor(32 * maskThreshold(x, x >> 5))) : null;
    const white = palette.findIndex(({block}) => block === "white_concrete");
    let current = new Float32Array((width + 2) * 3);
    let next = new Float32Array(current.length);
    const clamp = value => Math.min(255, Math.max(0, value));
    for (let z = 0; z < height; z++) {
        const direction = z % 2 === 0 ? 1 : -1;
        for (let i = 0; i < width; i++) {
            const x = direction === 1 ? i : width - 1 - i;
            const index = z * width + x;
            const offset = index * 4;
            const errorOffset = (x + 1) * 3;
            const allowed = !useHeight ? 4 : columnY[x] === minY ? 1 : columnY[x] >= maxY ? 2 : 0;
            const factor = factors ? factors[index] : 1;
            const adjustment = bias ? bias[index] * amount * factor : 0;
            const correctionMix = 0.45 + 0.55 * factor;
            const incoming = Math.sqrt(factor);
            const r = clamp(source[offset] + (pixels[offset] - source[offset]) * correctionMix
                + current[errorOffset] * incoming + adjustment);
            const g = clamp(source[offset + 1] + (pixels[offset + 1] - source[offset + 1]) * correctionMix
                + current[errorOffset + 1] * incoming + adjustment);
            const b = clamp(source[offset + 2] + (pixels[offset + 2] - source[offset + 2]) * correctionMix
                + current[errorOffset + 2] * incoming + adjustment);
            let color;
            const isPaper = paperWhite(source[offset], source[offset + 1], source[offset + 2]);
            let reset = useHeight && isPaper && columnY[x] >= resetAt[x];
            const blend = !isPaper && gradientMask && gradientMask[index];
            if (isPaper) {
                color = white + (!useHeight ? 1 : reset ? 2 : 0);
            } else if (blend) {
                color = gradientColor(source[offset], source[offset + 1], source[offset + 2], allowed, x, z);
            } else {
                const red = source[offset], green = source[offset + 1], blue = source[offset + 2];
                const softWarm = correctionMode !== "none" && factor < 0.46 && red >= 175 &&
                    red - green >= 8 && red - blue >= 13 && red - blue <= 100 && green >= blue - 6;
                const pink = correctionMode !== "none" && red >= 180 && green >= 105 &&
                    red - green >= 17 && blue - green >= 4 && red - blue >= 9;
                if (pink) {
                    // Keep the original hue even if the corrected RGB or incoming error veers toward beige.
                    const pr = 0.75 * red + 0.25 * r;
                    const pg = 0.75 * green + 0.25 * g;
                    const pb = 0.75 * blue + 0.25 * b;
                    const preferred = nearestHueColor(pr, pg, pb, useHeight ? 0 : allowed, true);
                    reset = useHeight && palette[preferred].step > 0 && columnY[x] >= resetAt[x];
                    color = reset ? preferred + 2 : nearestHueColor(pr, pg, pb, allowed, true);
                } else {
                    color = softWarm ? nearestHueColor(r, g, b, allowed, false) : nearestColor(r, g, b, allowed);
                }
            }
            const { rgb, step } = palette[color];
            columnY[x] = reset ? minY : columnY[x] + step;
            blocks[index] = color;
            levels[index] = columnY[x];
            art.set(rgb, offset);
            art[offset + 3] = 255;
            if (diffuse && !isPaper && !blend) {
                const luminance = Math.round(
                    pixels[offset] * 0.2126 + pixels[offset + 1] * 0.7152 + pixels[offset + 2] * 0.0722);
                const weights = method === "ostrom"
                    ? ostromCoefficients[Math.min(luminance, 255 - luminance)] : floydCoefficients;
                const errorR = r - rgb[0], errorG = g - rgb[1], errorB = b - rgb[2];
                const lumaError = errorR * 0.2126 + errorG * 0.7152 + errorB * 0.0722;
                for (let channel = 0; channel < 3; channel++) {
                    const channelError = channel === 0 ? errorR : channel === 1 ? errorG : errorB;
                    // Restrict chroma diffusion while leaving luminance detail visible.
                    const error = amount * incoming * (lumaError + 0.65 * (channelError - lumaError));
                    const k = errorOffset + channel;
                    current[k + direction * 3] += error * weights[0];
                    next[k - direction * 3] += error * weights[1];
                    next[k] += error * weights[2];
                    next[k + direction * 3] += error * weights[3];
                }
            }
        }
        [current, next] = [next, current];
        next.fill(0);
    }
    if (correctionMode === "joint") refinePalette(source, art, width, height, blocks, factors, gradientMask);
}

function applyPlacementOptimization() {
    if (!result) return;
    const { width, height, originalLevels, flat } = result;
    optimizeToggle.disabled = flat;
    if (flat) {
        byId("optimization-status").textContent = "平面配置 ／ 全ブロック Y=" + startY;
        return;
    }
    result.levels = optimizeToggle.checked
        ? (result.optimizedLevels ??= optimizePlacement(originalLevels, width, height))
        : originalLevels;
    const before = placementStats(originalLevels, width);
    const after = placementStats(result.levels, width);
    const pairs = (width - 1) * height;
    const describe = stats => pairs ? (100 * stats.aligned / pairs).toFixed(1) + "%" : "―";
    byId("optimization-status").textContent = optimizeToggle.checked
        ? "最高Y " + before.top + " → " + after.top + " ／ 隣の列と同じ高さ " +
            describe(before) + " → " + describe(after)
        : "元の配置 ／ 最高Y " + before.top + " ／ 隣の列と同じ高さ " + describe(before);
}
optimizeToggle.addEventListener("change", () => {
    if (!result) return;
    applyPlacementOptimization();
    showCommands();
    updatePlacementViewer();
});

function showCommands() {
    const index = tilePicker.selectedIndex;
    const { x, z } = result.tiles[index];
    const { groups, groupByTile } = planCommandFiles(result);
    const group = groups[groupByTile[index]];
    const args = group.tiles.length > 1 ? " {tile:" + index + "}" : "";
    byId("commands").textContent =
        "/tp @s " + (origin + x + 32) + " " + Math.min(319, placementStats(result.levels, result.width).top + 8) + " " + (origin + z + 32) +
        "\n/function map_pack:" + group.name + args;
}
tilePicker.addEventListener("change", () => {
    showCommands();
    if (document.getElementById("placement-scope").value === "tile") updatePlacementViewer();
});
function describeMethod() {
    byId("method-description").textContent = methodDescriptions[dither.value];
    strength.disabled = dither.value === "off";
}
describeMethod();
dither.addEventListener("change", describeMethod);
strength.addEventListener("input", () => {
    byId("strength-value").textContent = strength.value + "%";
});
function describeCorrection() {
    byId("correction-description").textContent = correctionDescriptions[correction.value];
}
describeCorrection();
correction.addEventListener("change", describeCorrection);
for (const control of [size, dither, strength, correction, smoothAreas, varyHeight, smoothGradients]) {
    control.addEventListener("change", () => {
        if (result) convert.click();
        else if (control === varyHeight) refreshWorkspace();
    });
}

const crcTable = Uint32Array.from({length: 256}, (_, i) => {
    for (let bit = 0; bit < 8; bit++) i = (i >>> 1) ^ ((i & 1) ? 0xedb88320 : 0);
    return i;
});

async function makeZip(entries, onProgress) {
    const encoder = new TextEncoder();
    const files = [], directory = [];
    let offset = 0, directorySize = 0;
    for (const [path, content] of entries) {
        const name = encoder.encode(path), bytes = encoder.encode(content);
        let crc = 0xffffffff;
        for (const value of bytes) crc = (crc >>> 8) ^ crcTable[(crc ^ value) & 255];
        crc ^= 0xffffffff;
        const compressed = await new Response(new Blob([bytes]).stream()
            .pipeThrough(new CompressionStream("deflate-raw"))).arrayBuffer();
        const local = new DataView(new ArrayBuffer(30));
        const central = new DataView(new ArrayBuffer(46));
        local.setUint32(0, 0x04034b50, true);
        local.setUint16(4, 20, true);
        local.setUint16(8, 8, true);
        local.setUint16(12, 33, true);
        local.setUint32(14, crc, true);
        local.setUint32(18, compressed.byteLength, true);
        local.setUint32(22, bytes.length, true);
        local.setUint16(26, name.length, true);
        central.setUint32(0, 0x02014b50, true);
        central.setUint16(4, 20, true);
        new Uint8Array(central.buffer).set(new Uint8Array(local.buffer, 4, 26), 6);
        central.setUint32(42, offset, true);
        files.push(local.buffer, name, compressed);
        directory.push(central.buffer, name);
        offset += local.byteLength + name.length + compressed.byteLength;
        directorySize += central.byteLength + name.length;
        onProgress(directory.length / 2);
    }
    const end = new DataView(new ArrayBuffer(22));
    end.setUint32(0, 0x06054b50, true);
    end.setUint16(8, directory.length / 2, true);
    end.setUint16(10, directory.length / 2, true);
    end.setUint32(12, directorySize, true);
    end.setUint32(16, offset, true);
    return new Blob([...files, ...directory, end.buffer], { type: "application/zip" });
}

function tileRectangles({width, height, blocks, levels}, {x, z}) {
    const tileWidth = Math.min(tileSize, width - x);
    const tileHeight = Math.min(tileSize, height - z);
    const keys = new Uint32Array(tileWidth * tileHeight);
    for (let row = 0; row < tileHeight; row++) {
        for (let col = 0; col < tileWidth; col++) {
            const index = (z + row) * width + x + col;
            keys[row * tileWidth + col] = levels[index] * 256 + Math.floor(blocks[index] / 3);
        }
    }
    return placementRectangles(keys, tileWidth, tileHeight);
}

const commandPlans = new WeakMap();

function planCommandFiles(placement) {
    const existing = commandPlans.get(placement.levels);
    if (existing) return existing;
    // Reserve room below Minecraft's command-sequence limit for dispatch and execution.
    const budget = 12000;
    const counts = placement.tiles.map((tile, index) => ({
        index, lines: tileRectangles(placement, tile).length
    })).sort((a, b) => b.lines - a.lines || a.index - b.index);
    const groups = [];
    const groupByTile = new Uint16Array(counts.length);
    for (const {index, lines} of counts) {
        let best = -1, spare = Infinity;
        for (let i = 0; i < groups.length; i++) {
            const left = budget - groups[i].lines - lines;
            if (left >= 0 && left < spare) {
                spare = left;
                best = i;
            }
        }
        if (best === -1) {
            best = groups.length;
            groups.push({name: best === 0 ? "place" : "place_" + (best + 1), tiles: [], lines: 0});
        }
        const group = groups[best];
        group.lines += lines;
        group.tiles.push(index);
        groupByTile[index] = best;
    }
    const plan = {groups, groupByTile};
    commandPlans.set(placement.levels, plan);
    return plan;
}

function* packEntries(placement, countCommands = () => {}) {
    const format = releaseFormats[placement.version ?? "26.3"];
    yield ["pack.mcmeta", JSON.stringify({
        pack: { min_format: format, max_format: format, description: "Minecraft Map Art" }
    })];
    for (const {name, tiles} of planCommandFiles(placement).groups) {
        const shared = tiles.length > 1;
        const lines = shared ? ["$data modify storage map_pack:placement tile set value $(tile)"] : [];
        for (const index of tiles) {
            const tile = placement.tiles[index];
            const guard = shared ? "execute if data storage map_pack:placement {tile:" + index + "} run " : "";
            for (const {key, x0, z0, x1, z1} of tileRectangles(placement, tile)) {
                const y = key >>> 8;
                const material = "minecraft:" + palette[(key & 255) * 3].block;
                const point = (dx, dz) => (origin + tile.x + dx) + " " + y + " " + (origin + tile.z + dz);
                const command = x0 === x1 && z0 === z1
                    ? "setblock " + point(x0, z0) + " " + material
                    : "fill " + point(x0, z0) + " " + point(x1, z1) + " " + material + " replace";
                lines.push(guard + command);
            }
        }
        if (shared) lines.push("data remove storage map_pack:placement tile");
        countCommands(lines.length);
        yield ["data/map_pack/function/" + name + ".mcfunction", lines.join("\n") + "\n"];
    }
}

download.addEventListener("click", async () => {
    const snapshot = result;
    if (!snapshot || exportInProgress) return;
    exportInProgress = true;
    const exportPlacement = { ...snapshot, version: targetVersion.value };
    download.disabled = true;
    try {
        const fileCount = planCommandFiles(exportPlacement).groups.length;
        let commands = 0;
        const blob = await makeZip(packEntries(exportPlacement, count => { commands += count; }), count => {
            if (snapshot === result) status.textContent = "ZIPを作成中… " + count + " / " + (fileCount + 1);
        });
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = url;
        link.download = "Minecraft_map_" + exportPlacement.version + ".zip";
        link.click();
        setTimeout(() => URL.revokeObjectURL(url), 30_000);
        if (snapshot === result) {
            const total = (snapshot.width * snapshot.height).toLocaleString("ja-JP");
            status.textContent = "データパックを保存しました。関数ファイル " + snapshot.tiles.length +
                " → " + fileCount + " ／ コマンド " + total + " → " + commands.toLocaleString("ja-JP") + " 行。";
        }
    } catch (error) {
        if (snapshot === result) status.textContent = "ZIPを作成できませんでした。 " + error.message;
    } finally {
        exportInProgress = false;
        refreshWorkspace();
    }
});


