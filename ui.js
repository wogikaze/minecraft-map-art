"use strict";

const mapCanvas = byId("map-canvas");
const previewTabs = [byId("tab-placement"), byId("tab-map")];
let mapResult;

function refreshWorkspace() {
    const filename = imagePicker.files[0]?.name;
    byId("filename").textContent = filename ?? "画像を選ぶ";
    byId("clear-image").hidden = !filename;
    byId("original-empty").hidden = !original.hidden;
    byId("preview-empty").hidden = Boolean(result);
    byId("placement-empty").hidden = Boolean(result);
    byId("placement-help").hidden = !result;
    byId("map-empty").hidden = Boolean(result);
    mapCanvas.hidden = !result;

    const badge = byId("map-size");
    badge.hidden = !result;
    download.disabled = !result || exportInProgress;
    if (!result) {
        byId("placement-status").textContent = "";
        byId("optimization-status").textContent = "";
        optimizeToggle.disabled = !varyHeight.checked;
        mapResult = undefined;
        return;
    }
    badge.textContent = result.width + " × " + result.height + " px / " +
        Math.ceil(result.width / 128) + " × " + Math.ceil(result.height / 128) + " maps";

    if (previewTabs[1].getAttribute("aria-selected") === "true" && mapResult !== result) {
        mapCanvas.width = result.width;
        mapCanvas.height = result.height;
        mapCanvas.getContext("2d").drawImage(preview, 0, 0);
        mapResult = result;
    }
}

function pickPreviewTab(tab) {
    for (const candidate of previewTabs) {
        const selected = tab === candidate;
        candidate.setAttribute("aria-selected", selected);
        candidate.tabIndex = selected ? 0 : -1;
        byId(candidate.getAttribute("aria-controls")).hidden = !selected;
    }
    refreshWorkspace();
}

for (const tab of previewTabs) {
    tab.addEventListener("click", () => pickPreviewTab(tab));
    tab.addEventListener("keydown", event => {
        const index = previewTabs.indexOf(tab);
        const destination = {ArrowLeft: 1 - index, ArrowRight: 1 - index, Home: 0, End: 1}[event.key];
        if (destination === undefined) return;
        event.preventDefault();
        pickPreviewTab(previewTabs[destination]);
        previewTabs[destination].focus();
    });
}

byId("clear-image").addEventListener("click", () => {
    imagePicker.value = "";
    imagePicker.dispatchEvent(new Event("change"));
    imagePicker.focus();
});

byId("copy-commands").addEventListener("click", async () => {
    if (!result) return;
    const text = byId("commands").textContent;
    try {
        await navigator.clipboard.writeText(text);
        status.textContent = "設置コマンドをコピーしました。";
    } catch {
        const range = document.createRange();
        range.selectNodeContents(byId("commands"));
        const selection = window.getSelection();
        selection.removeAllRanges();
        selection.addRange(range);
        status.textContent = "コマンドを選択しました。コピーしてください。";
    }
});
refreshWorkspace();
