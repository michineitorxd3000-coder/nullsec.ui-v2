# Nullsec Desktop v2.1

**Current release:** `2.1.0` (Version 2.1)


**Nullsec is a browser-based desktop/workspace experience** built around a terminal-inspired interface. It brings a desktop-style home screen, app launchers, windowed tools, a game library, media features, system-style controls, and Ciri AI into one web project. It is designed to run in a modern browser and can also be hosted as a static website.

Nullsec is a web experience, not a replacement for Windows, macOS, Linux, or ChromeOS. It does not install or manage a real operating system, and its browser-side interface does not provide real system-level security, authentication, or administrative access.

## What Nullsec includes

- A desktop-inspired interface with a home launcher, app grid, dock/taskbar, and movable application windows.
- A terminal-inspired visual design and interactive workspace.
- Built-in app and media experiences, including the project’s game and sound features.
- Local browser storage for supported preferences and user-side state.
- Ciri, which currently connects to a local Ollama installation rather than a hosted AI service.
- A responsive layout intended to work across desktop and mobile browsers.

Features can change between versions. Some apps and integrations may require an internet connection, browser permissions, external services, or additional software.

## Download Nullsec

### Option 1 — Download the ZIP (no Git required)

1. Open the [Nullsec GitHub repository](https://github.com/michineitorxd3000-coder/nullsec_desktop).
2. Select **Code**, then **Download ZIP**.
3. Extract the ZIP file to a folder on your device.
4. Open the extracted folder and locate `index.html`.
5. Choose one of the launch methods below.

Make sure you download from the original repository or a source you trust. Avoid unofficial repackaged downloads that you cannot verify.

### Option 2 — Clone with Git

If Git is installed, open a terminal and run:

```sh
git clone https://github.com/michineitorxd3000-coder/nullsec_desktop.git
cd nullsec_desktop
```

The repository files will be available in the `nullsec_desktop` folder.

## Run directly with file://

For a quick local preview, you can run Nullsec without starting a web server:

1. Download and extract the repository.
2. Open the project folder.
3. Double-click `index.html`, or use your browser’s **Open File** command.
4. The address bar should show a local `file://` address.

This method is convenient for a quick preview. However, browsers apply extra security restrictions to pages opened from `file://`. Depending on the browser and feature, local-file restrictions may prevent some requests, integrations, or resources from working as expected. Ciri, external services, and features that depend on browser permissions may need additional setup.

If something does not work under `file://`, use the localhost method below. Do not disable browser security protections to make a feature work.

## Run on localhost (recommended)

A local web server gives the project a normal local website address and is generally more reliable than opening the HTML file directly.

### Windows

1. Install Python 3 if it is not already available.
2. Open the extracted Nullsec folder in File Explorer.
3. Click the folder address bar, type `cmd`, and press Enter.
4. Run:

```powershell
py -m http.server 8000
```

5. Open [http://localhost:8000](http://localhost:8000) in your browser.

### macOS or Linux

1. Open a terminal.
2. Change directory to the extracted Nullsec project folder.
3. Run:

```sh
python3 -m http.server 8000
```

4. Open [http://localhost:8000](http://localhost:8000) in your browser.

Keep the terminal window running while you use Nullsec. To stop the local server, return to that terminal and press **Ctrl+C**. If port 8000 is already in use, choose another port, such as 8080, and open the matching localhost address.

## Ciri AI setup

Ciri currently connects to **Ollama running locally on the same device**. It is not a hosted ChatGPT API.

1. Install and start Ollama on the device running the browser.
2. Download the model configured in Ciri. The current default is `smollm2:135m-instruct-q3_K_S`; the model may be changed in the standalone Ciri app.
3. Open Nullsec and check the Ciri connection status.

When Nullsec is opened from GitHub Pages or another remote host, `127.0.0.1` refers to the visitor’s own device, not the website’s server. Ollama may also require CORS configuration for the site origin. Only configure access for origins you trust.

A shared online AI service requires a separately hosted backend and server-side credential storage. Never put private provider API keys in browser JavaScript, public repositories, or localStorage.

## Hosting and GitHub Pages

Nullsec can be hosted as a static website. The repository is configured for GitHub Pages deployment from its workflow. The public site is:

**https://michineitorxd3000-coder.github.io/nullsec_desktop/**

GitHub Pages serves the frontend files; it does not run a persistent Node.js or Ollama backend. Ciri's current Ollama connection remains local to each visitor's device.

## Usage, modification, and redistribution

Nullsec is intended to be usable and adaptable by the community. Under the [Nullsec Community Use License](LICENSE), people may:

- Use and download Nullsec.
- Run it locally or host their own copy.
- Inspect, learn from, and modify the project.
- Create and publish forks, remixes, adaptations, and derivative projects.
- Share or redistribute original or modified versions, including commercially.

**Attribution is required when you republish or redistribute Nullsec or a derivative.** Keep the applicable license and copyright notices, credit the original Nullsec creator(s), link back to the original repository, and clearly identify your own changes. Do not present another person's fork as the original release.

These permissions apply only to material the project authors own or are authorized to license. Third-party libraries, fonts, icons, media, and services may have separate terms. Read those terms before reusing or redistributing third-party material.

## Security, safety, and prohibited builds

Community freedom does not mean permission to harm users.

Do not add, hide, bundle, or distribute cryptocurrency miners, malware, spyware, keyloggers, credential stealers, ransomware, backdoors, unauthorized tracking, hidden data collection, or any other deceptive or suspicious program or activity.

A build containing malicious or unauthorized functionality is not an acceptable Nullsec release. The maintainers may request that it be taken down, warn the community, report it to the relevant hosting platform, revoke permission for violating use where legally available, and pursue other remedies permitted by law. Hosting platforms may also remove content or restrict accounts under their own policies.

If you find a suspicious copy, do not run it. Report the repository or download page to its host and the original project maintainers. Download Nullsec from the original repository whenever possible.

## Create your own version

Want to build your own desktop-style web workspace? You can use Nullsec as a learning reference or starting point, subject to the license and third-party terms. Make your own identity, interface, features, and implementation; do not claim your project is the official Nullsec release.

### Starter project template

Use this as a planning placeholder for your own project:

```text
PROJECT NAME:
[Your project name]

CREATOR:
[Your name or handle]

DESCRIPTION:
[Explain what your desktop/workspace does and who it is for.]

FEATURES:
- [Feature 1]
- [Feature 2]
- [Feature 3]

HOW TO DOWNLOAD:
[Add your repository or download link.]

HOW TO RUN:
[Explain file://, localhost, or another supported launch method.]

ORIGINAL PROJECT CREDIT:
Based on / inspired by Nullsec by the original creator(s).
https://github.com/michineitorxd3000-coder/nullsec_desktop

CHANGES MADE:
[Describe what you built or changed.]

SECURITY STATEMENT:
[Confirm that the project does not contain malware, crypto-miners,
spyware, hidden tracking, or other unauthorized harmful behavior.]

LICENSE:
[Name and link to the license that applies to your project.]
```

## Security model and limitations

Nullsec is primarily a client-side browser application. It does not provide real user authentication or server-enforced authorization. Browser storage is intended for preferences and supported local state, not for protecting sensitive information. Do not enter passwords, payment details, or other sensitive data into features that have not been specifically designed and reviewed for that purpose.

## Credits and project links

- **Original project:** [Nullsec Desktop v2.1](https://github.com/michineitorxd3000-coder/nullsec_desktop)
- **Live website:** [Nullsec on GitHub Pages](https://michineitorxd3000-coder.github.io/nullsec_desktop/)
- **License:** [Nullsec Community Use License](LICENSE)

If you redistribute Nullsec, retain these credits and add your own modification notice.
