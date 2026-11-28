/**
 * Zeeschuimer page hook — Chrome (Manifest V3)
 *
 * Injected into the page's MAIN world via content_scripts in manifest.json
 * (run_at: document_start, world: MAIN).  Intercepts fetch and XHR calls
 * made by the page and posts captured responses to the ISOLATED content
 * script via window.postMessage.
 *
 * Note: chrome.runtime is NOT available here (MAIN world).  All data is
 * forwarded via postMessage; content-script.js bridges it to the service
 * worker.
 */
(function () {
    // Sites like Facebook call fetch/XHR with relative URLs ('/api/graphql/'),
    // so resolve against the page URL before deciding and before reporting.
    function absoluteUrl(url) {
        try {
            return new URL(String(url), window.location.href).href;
        } catch (e) {
            return '';
        }
    }

    function shouldCapture(url) {
        return typeof url === 'string' && url.startsWith('https://');
    }

    // Facebook identifies each GraphQL query by a friendly name and doc_id in
    // the request body; keep those (and the variables) so captured responses can
    // be told apart (top-level comments, replies, feed pages, ...).
    function requestMeta(body) {
        try {
            const params = typeof body === 'string'
                ? new URLSearchParams(body)
                : (body instanceof URLSearchParams ? body : null);
            if (!params) {
                return null;
            }
            return {
                friendly_name: params.get('fb_api_req_friendly_name') || '',
                doc_id: params.get('doc_id') || '',
                variables: params.get('variables') || ''
            };
        } catch (e) {
            return null;
        }
    }

    function postCapture(responseText, url, meta) {
        window.postMessage({
            type: 'ZS_CAPTURED',
            responseText: responseText,
            url: url,
            documentUrl: window.location.href,
            requestMeta: meta || null
        }, window.location.origin || '*');
    }

    // ------------------------------------------------------------------
    // Hook window.fetch
    // ------------------------------------------------------------------
    const _originalFetch = window.fetch;
    window.fetch = async function (...args) {
        const response = await _originalFetch.apply(this, args);
        const input = args[0];
        const url = absoluteUrl(input instanceof Request ? input.url : input);
        const meta = requestMeta(args[1] && args[1].body);
        if (shouldCapture(url)) {
            response.clone().text()
                .then(text => postCapture(text, url, meta))
                .catch(() => {});
        }
        return response;
    };

    // ------------------------------------------------------------------
    // Hook XMLHttpRequest
    // ------------------------------------------------------------------
    const _OriginalXHR = window.XMLHttpRequest;

    window.XMLHttpRequest = function () {
        const xhr = new _OriginalXHR();
        let _url = '';
        let _meta = null;

        const _originalOpen = xhr.open;
        xhr.open = function (method, url) {
            _url = absoluteUrl(url);
            return _originalOpen.apply(xhr, arguments);
        };

        const _originalSend = xhr.send;
        xhr.send = function (body) {
            _meta = requestMeta(body);
            return _originalSend.apply(xhr, arguments);
        };

        xhr.addEventListener('load', function () {
            if (shouldCapture(_url) && (xhr.responseType === '' || xhr.responseType === 'text')) {
                postCapture(xhr.responseText, _url, _meta);
            }
        });

        return xhr;
    };

    window.XMLHttpRequest.prototype = _OriginalXHR.prototype;
})();
