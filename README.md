# NULLSEC.UI V2

A browser-based desktop/workspace simulation with a terminal-inspired interface, local app launchers, a game library, and Ciri AI.

## Run locally

Serve the repository root with any static HTTP server, then open the local address in a browser. For example:

```sh
python3 -m http.server 8000
```

Open `http://localhost:8000`.

## Ciri AI

Ciri currently uses **local Ollama**, not a hosted ChatGPT API. Start Ollama on the same device that is running the browser and install the model configured in Ciri (default: `smollm2:135m-instruct-q3_K_S`). The model can be changed in the standalone Ciri app.

When Nullsec is opened from GitHub Pages, `127.0.0.1` points to each visitor's own device. The browser may also require Ollama CORS configuration to allow the site's origin. A remotely hosted AI service requires a separate backend and server-side secret storage; do not put provider API keys in browser JavaScript or localStorage.

## Hosting

GitHub Pages can serve the static frontend. It does not run a persistent Node/Ollama backend. No deployment is configured by this preview change. A backend must be hosted separately before Ciri can be offered as a shared online AI service.

## Security model

Nullsec is a client-side application. It does not provide real user authentication or server-enforced authorization. Local browser storage is for preferences and chat history only; do not use it to protect sensitive data.
