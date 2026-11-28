/**
 * Zeeschuimer content script — Chrome (Manifest V3)
 *
 * Runs in the ISOLATED world.  Listens for ZS_CAPTURED messages posted by
 * page-hook.js (MAIN world) and forwards them to the service worker via
 * chrome.runtime.sendMessage.
 */
window.addEventListener('message', (event) => {
    if (event.source !== window || !event.data || event.data.type !== 'ZS_CAPTURED') {
        return;
    }

    // After the extension is reloaded or updated, content scripts left in
    // already-open tabs lose their connection ('Extension context
    // invalidated'); drop captures there instead of throwing on every request.
    if (!chrome.runtime || !chrome.runtime.id) {
        return;
    }

    try {
        const sent = chrome.runtime.sendMessage({
            type: 'ZS_CAPTURED',
            responseText: event.data.responseText,
            url: event.data.url,
            documentUrl: event.data.documentUrl,
            requestMeta: event.data.requestMeta
        });
        if (sent && sent.catch) {
            sent.catch(() => {});
        }
    } catch (e) {
        // Context invalidated or message could not be delivered
    }
});
