"use strict";

const viewerCanvas = document.getElementById("placement-canvas");
const viewerSection = document.getElementById("placement-viewer");
const viewerStatus = document.getElementById("placement-status");
const viewerScope = document.getElementById("placement-scope");
let drawPlacement;

function createPlacementViewer() {
    const gl = viewerCanvas.getContext("webgl2", { antialias: true });
    if (!gl) throw new Error("WebGL 2 が利用できません。");
    const vertex = `#version 300 es
    layout(location=0) in vec3 corner;
    layout(location=1) in float light;
    layout(location=2) in vec3 block;
    layout(location=3) in vec3 color;
    uniform vec3 center, right, up, forward;
    uniform float distance, aspect, scale, farPlane;
    out vec3 shade;
    void main() {
        vec3 world = block + corner * vec3(scale, 1.0, scale) - center;
        float depth = dot(world, forward) + distance;
        gl_Position = vec4(dot(world,right)*1.85/aspect, dot(world,up)*1.85,
            depth*(farPlane+0.4)/(farPlane-0.4)-0.8*farPlane/(farPlane-0.4), depth);
        shade = color * light;
    }`;
    const fragment = `#version 300 es
    precision mediump float;
    in vec3 shade;
    out vec4 pixel;
    void main() { pixel = vec4(shade,1.0); }`;
    function compile(type, source) {
        const shader = gl.createShader(type);
        gl.shaderSource(shader, source);
        gl.compileShader(shader);
        if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(shader));
        return shader;
    }
    const program = gl.createProgram();
    gl.attachShader(program, compile(gl.VERTEX_SHADER, vertex));
    gl.attachShader(program, compile(gl.FRAGMENT_SHADER, fragment));
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(program));
    gl.useProgram(program);
    const uniforms = Object.fromEntries(["center", "right", "up", "forward", "distance", "aspect", "scale", "farPlane"]
        .map(name => [name, gl.getUniformLocation(program, name)]));
    const vertices = [];
    const face = (light, ...points) => {
        for (const i of [0, 1, 2, 0, 2, 3]) vertices.push(...points[i], light);
    };
    face(1.0, [0,1,0], [0,1,1], [1,1,1], [1,1,0]);
    face(0.50, [0,0,0], [1,0,0], [1,0,1], [0,0,1]);
    face(0.73, [0,0,0], [0,1,0], [1,1,0], [1,0,0]);
    face(0.70, [0,0,1], [1,0,1], [1,1,1], [0,1,1]);
    face(0.60, [0,0,0], [0,0,1], [0,1,1], [0,1,0]);
    face(0.64, [1,0,0], [1,1,0], [1,1,1], [1,0,1]);
    const vao = gl.createVertexArray();
    gl.bindVertexArray(vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(vertices), gl.STATIC_DRAW);
    const instances = gl.createBuffer();
    for (const [index, size, stride, offset] of [[0,3,16,0],[1,1,16,12]]) {
        gl.enableVertexAttribArray(index);
        gl.vertexAttribPointer(index, size, gl.FLOAT, false, stride, offset);
    }
    gl.bindBuffer(gl.ARRAY_BUFFER, instances);
    for (const index of [2,3]) {
        gl.enableVertexAttribArray(index);
        gl.vertexAttribPointer(index, 3, gl.FLOAT, false, 24, (index - 2) * 12);
        gl.vertexAttribDivisor(index, 1);
    }
    gl.enable(gl.DEPTH_TEST);
    const pointers = new Map();
    let count = 0, sampling = 1, yaw, pitch, distance, extent = 1, center, home, raf;
    function axes() {
        const forward = [-Math.sin(yaw) * Math.cos(pitch), -Math.sin(pitch), -Math.cos(yaw) * Math.cos(pitch)];
        const right = [Math.cos(yaw), 0, -Math.sin(yaw)];
        const up = [-Math.sin(yaw) * Math.sin(pitch), Math.cos(pitch), -Math.cos(yaw) * Math.sin(pitch)];
        return {forward,right,up};
    }
    function queue() {
        if (!raf) raf = requestAnimationFrame(render);
    }
    function render() {
        raf = 0;
        if (!count || viewerSection.hidden) return;
        const ratio = Math.min(devicePixelRatio || 1, 2);
        const width = Math.round(viewerCanvas.clientWidth * ratio), height = Math.round(viewerCanvas.clientHeight * ratio);
        if (!width || !height) return;
        if (viewerCanvas.width !== width) viewerCanvas.width = width;
        if (viewerCanvas.height !== height) viewerCanvas.height = height;
        gl.viewport(0, 0, width, height);
        gl.clearColor(0.075, 0.096, 0.082, 1);
        gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
        const {right,up,forward} = axes();
        gl.uniform3fv(uniforms.center, center);
        gl.uniform3fv(uniforms.right, right);
        gl.uniform3fv(uniforms.up, up);
        gl.uniform3fv(uniforms.forward, forward);
        gl.uniform1f(uniforms.distance, distance);
        gl.uniform1f(uniforms.aspect, width / height);
        gl.uniform1f(uniforms.scale, sampling);
        gl.uniform1f(uniforms.farPlane, distance + extent * 12);
        gl.drawArraysInstanced(gl.TRIANGLES, 0, 36, count);
    }
    function reset(top = false) {
        if (!home) return;
        center = [...home];
        yaw = top ? 0 : -2.53;
        pitch = top ? Math.PI / 2 : 0.83;
        const aspect = viewerCanvas.clientWidth / Math.max(1, viewerCanvas.clientHeight);
        distance = extent * 1.85 / Math.min(1, aspect);
        queue();
    }
    function move(dx, dy, pan) {
        if (pan) {
            const {right,up} = axes();
            const factor = 2 * distance / (1.85 * Math.max(1, viewerCanvas.clientHeight));
            center = center.map((value, i) => value + factor * (up[i] * dy - right[i] * dx));
        } else {
            yaw -= dx * 0.009;
            pitch = Math.max(-1.48, Math.min(Math.PI / 2, pitch + dy * 0.009));
        }
        queue();
    }
    function zoom(factor) {
        if (!count) return;
        distance = Math.max(0.8, Math.min(extent * 30, distance * factor));
        queue();
    }
    viewerCanvas.addEventListener("contextmenu", event => event.preventDefault());
    viewerCanvas.addEventListener("pointerdown", event => {
        if (!count) return;
        viewerCanvas.setPointerCapture(event.pointerId);
        viewerCanvas.focus({preventScroll: true});
        pointers.set(event.pointerId, {x: event.clientX, y: event.clientY, pan: event.button !== 0 || event.shiftKey});
    });
    viewerCanvas.addEventListener("pointermove", event => {
        const point = pointers.get(event.pointerId);
        if (!point) return;
        const other = [...pointers].find(([id]) => id !== event.pointerId)?.[1];
        const dx = event.clientX - point.x, dy = event.clientY - point.y;
        if (other) {
            const oldSpan = Math.hypot(point.x - other.x, point.y - other.y);
            const span = Math.hypot(event.clientX - other.x, event.clientY - other.y);
            if (oldSpan > 4 && span > 4) zoom(oldSpan / span);
            move(dx / 2, dy / 2, true);
        } else {
            move(dx, dy, point.pan || event.shiftKey);
        }
        point.x = event.clientX;
        point.y = event.clientY;
    });
    for (const type of ["pointerup","pointercancel","lostpointercapture"]) {
        viewerCanvas.addEventListener(type, event => pointers.delete(event.pointerId));
    }
    viewerCanvas.addEventListener("wheel", event => {
        event.preventDefault();
        zoom(Math.exp(event.deltaY * (event.deltaMode === 1 ? 0.028 : 0.0015)));
    }, {passive: false});
    viewerCanvas.addEventListener("keydown", event => {
        const movements = {ArrowLeft:[-18,0], ArrowRight:[18,0], ArrowUp:[0,-18], ArrowDown:[0,18]};
        if (movements[event.key]) move(...movements[event.key], event.shiftKey);
        else if (["+", "="].includes(event.key)) zoom(0.85);
        else if (event.key === "-") zoom(1.18);
        else return;
        event.preventDefault();
    });
    document.getElementById("placement-reset").addEventListener("click", () => reset());
    document.getElementById("placement-top").addEventListener("click", () => reset(true));
    new ResizeObserver(queue).observe(viewerCanvas);
    return (placement, tile) => {
        const {width, height, blocks, levels} = placement;
        const x0 = tile?.x ?? 0, z0 = tile?.z ?? 0;
        const w = tile ? Math.min(tileSize, width - x0) : width;
        const h = tile ? Math.min(tileSize, height - z0) : height;
        sampling = Math.max(1, Math.ceil(Math.max(w,h) / 256));
        count = Math.ceil(w/sampling) * Math.ceil(h/sampling);
        const data = new Float32Array(count * 6);
        let low = Infinity, high = -Infinity, i = 0;
        for (let z = 0; z < h; z += sampling) {
            for (let x = 0; x < w; x += sampling) {
                const index = (z0 + Math.min(z + (sampling >> 1),h-1)) * width + x0 + Math.min(x + (sampling >> 1),w-1);
                const y = levels[index];
                low = Math.min(low,y);
                high = Math.max(high,y);
                data[i++] = x + x0 + origin;
                data[i++] = y;
                data[i++] = z + z0 + origin;
                for (const channel of palette[blocks[index]].rgb) data[i++] = channel / 255;
            }
        }
        gl.bindBuffer(gl.ARRAY_BUFFER, instances);
        gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
        extent = Math.max(w,h,high-low,3);
        home = [x0 + origin + w/2, (low+high)/2, z0 + origin + h/2];
        viewerStatus.textContent = sampling === 1
            ? `実配置を表示中 · ${w} × ${h} ブロック · Y=${low}〜${high}`
            : `全体を ${sampling} ブロック間隔で表示中。詳細は「選択中の区画」で確認できます。`;
        reset();
    };
}

function updatePlacementViewer() {
    if (!result) {
        viewerSection.hidden = true;
        return;
    }
    viewerSection.hidden = false;
    try {
        drawPlacement ??= createPlacementViewer();
        const tile = viewerScope.value === "tile" ? result.tiles[tilePicker.selectedIndex] : undefined;
        drawPlacement(result, tile);
    } catch {
        viewerStatus.textContent = "このブラウザーでは3D表示を利用できません。";
    }
}

viewerScope.addEventListener("change", updatePlacementViewer);

