"use strict";

function placementStats(levels, width) {
    let top = 0, aligned = 0;
    for (let i = 0; i < levels.length; i++) {
        top = Math.max(top, levels[i]);
        if (i % width && levels[i] === levels[i - 1]) aligned++;
    }
    return {top, aligned};
}

function optimizePlacement(levels, width, height) {
    const out = new Uint16Array(levels.length);
    const starts = new Uint16Array(height);
    const signs = new Int8Array(height);
    const elevations = new Uint16Array(height);
    const votes = new Uint16Array(maxY + 1);
    let ceiling = minY;

    // Collapse each vertically flat run to a single variable. An ascending edge
    // adds one to its predecessor's lower bound, a descending edge does the reverse.
    function runs(x) {
        let count = 1;
        starts[0] = 0;
        signs[0] = Math.sign(levels[x] - startY);
        for (let z = 1; z < height; z++) {
            const difference = levels[z * width + x] - levels[(z - 1) * width + x];
            if (difference) {
                starts[count] = z;
                signs[count++] = Math.sign(difference);
            }
        }
        return count;
    }

    for (let x = 0; x < width; x++) {
        const count = runs(x);
        elevations[0] = signs[0] >= 0 ? startY + signs[0] : minY;
        for (let r = 1; r < count; r++) {
            elevations[r] = signs[r] > 0 ? elevations[r - 1] + 1 : minY;
        }
        for (let r = count - 2; r >= 0; r--) {
            if (signs[r + 1] < 0) elevations[r] = Math.max(elevations[r], elevations[r + 1] + 1);
        }
        for (let r = 0; r < count; r++) {
            const y = elevations[r];
            const end = r + 1 < count ? starts[r + 1] : height;
            ceiling = Math.max(ceiling, y);
            for (let z = starts[r]; z < end; z++) out[z * width + x] = y;
        }
    }

    // Starting from the lowest feasible solution, move one flat run at a time.
    // Each accepted move increases the number of equal-height east/west pairs.
    for (let sweep = 0; sweep < 8; sweep++) {
        let moved = false;
        for (let col = 0; col < width; col++) {
            const x = sweep & 1 ? width - 1 - col : col;
            const count = runs(x);
            for (let run = 0; run < count; run++) {
                const r = sweep & 2 ? count - 1 - run : run;
                const begin = starts[r], end = r + 1 < count ? starts[r + 1] : height;
                let low = minY, high = ceiling;
                const north = begin ? out[(begin - 1) * width + x] : startY;
                if (signs[r] >= 0) low = Math.max(low, north + signs[r]);
                if (signs[r] <= 0) high = Math.min(high, north + signs[r]);
                if (end < height) {
                    const south = out[end * width + x];
                    if (signs[r + 1] > 0) high = Math.min(high, south - 1);
                    else low = Math.max(low, south + 1);
                }
                if (low >= high) continue;
                votes.fill(0, low, high + 1);
                let best = out[begin * width + x];
                const original = best;
                for (let z = begin; z < end; z++) {
                    const i = z * width + x;
                    const left = x ? out[i - 1] : 0;
                    const right = x + 1 < width ? out[i + 1] : 0;
                    if (left >= low && left <= high && ++votes[left] > votes[best]) best = left;
                    if (right >= low && right <= high && ++votes[right] > votes[best]) best = right;
                }
                if (votes[best] <= votes[original]) continue;
                for (let z = begin; z < end; z++) out[z * width + x] = best;
                moved = true;
            }
        }
        if (!moved) break;
    }
    return out;
}


function placementRectangles(keys, width, height) {
    const axes = [
        {major: false, reverseX: false, reverseZ: false},
        {major: true, reverseX: false, reverseZ: false},
        {major: false, reverseX: true, reverseZ: true},
        {major: true, reverseX: true, reverseZ: true},
        {major: false, reverseX: true, reverseZ: false},
        {major: true, reverseX: true, reverseZ: false},
        {major: false, reverseX: false, reverseZ: true},
        {major: true, reverseX: false, reverseZ: true}
    ];
    function pass({major, reverseX, reverseZ}) {
        const remaining = keys.slice();
        const rectangles = [];
        const uSize = major ? height : width;
        const vSize = major ? width : height;
        const reverseU = major ? reverseZ : reverseX;
        const reverseV = major ? reverseX : reverseZ;
        const point = (u, v) => {
            const a = reverseU ? uSize - 1 - u : u;
            const b = reverseV ? vSize - 1 - v : v;
            return major ? b + a * width : a + b * width;
        };
        for (let v = 0; v < vSize; v++) {
            for (let u = 0; u < uSize; u++) {
                const anchor = point(u, v), key = remaining[anchor];
                if (!key) continue;
                let widthLimit = uSize - u;
                let bestWidth = 1, bestHeight = 1;
                for (let row = v; row < vSize && widthLimit > 0; row++) {
                    let run = 0;
                    while (run < widthLimit && remaining[point(u + run, row)] === key) run++;
                    widthLimit = run;
                    const tall = row - v + 1;
                    if (run * tall > bestWidth * bestHeight) {
                        bestWidth = run;
                        bestHeight = tall;
                    }
                }
                const opposite = point(u + bestWidth - 1, v + bestHeight - 1);
                for (let row = v; row < v + bestHeight; row++) {
                    for (let col = u; col < u + bestWidth; col++) remaining[point(col, row)] = 0;
                }
                rectangles.push({
                    key, x0: Math.min(anchor % width, opposite % width),
                    z0: Math.min(Math.floor(anchor / width), Math.floor(opposite / width)),
                    x1: Math.max(anchor % width, opposite % width),
                    z1: Math.max(Math.floor(anchor / width), Math.floor(opposite / width))
                });
            }
        }
        return rectangles;
    }
    let best;
    for (const direction of axes) {
        const candidate = pass(direction);
        if (!best || candidate.length < best.length) best = candidate;
        if (best.length <= 1) break;
    }
    return best;
}
