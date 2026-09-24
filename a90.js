/* ============================================================
   nullsec // a90.js  (v3 — coins inside apps only)
   A-90 (Ransom) — fake virus entity.
   Phase 1: fullscreen glitch (freeze test)
   Phase 2: floating virus popup + coins hidden inside APPS
   Phase 3: pay or fail

   Public API (window.NullsecA90):
     .trigger()        → force A-90 to appear right now
     .isActive()       → true if entity is running
     .setAutoTrigger() → enable/disable random firing
     .disable()        → kill any running instance
   ============================================================ */

(function() {
    'use strict';

    var MIN_DELAY = 120000;
    var MAX_DELAY = 300000;
    var GOLD_TARGET = 300;
    var RANSOM_SECONDS = 120;
    var STORAGE_KEY = 'nullsec_a90_last';
    var COIN_VALUES = [5, 10, 15, 20, 25];

    var active = false;
    var state = 'idle';
    var root = null;
    var canvas = null;
    var ctx = null;
    var W = 0, H = 0;
    var faceAnim = null;
    var stopTimer = null;
    var ransomTimer = null;
    var coinSpawnTimer = null;
    var timeLeft = 0;
    var moved = false;
    var goldCollected = 0;
    var activeCoins = [];   /* { el, doc } */
    var autoTriggerEnabled = true;
    var autoTriggerTimer = null;

    function rand(min, max) { return Math.random() * (max - min) + min; }

    function sharedAC() {
        if (!window._a90AudioCtx) {
            try { window._a90AudioCtx = new (window.AudioContext || window.webkitAudioContext)(); }
            catch(e) { return null; }
        }
        if (window._a90AudioCtx.state === 'suspended') window._a90AudioCtx.resume();
        return window._a90AudioCtx;
    }

    /* ---------------- audio ---------------- */
    function playThud() {
        var c = sharedAC(); if (!c) return;
        var now = c.currentTime;
        var o = c.createOscillator(), g = c.createGain();
        o.type = 'sine';
        o.frequency.setValueAtTime(100, now);
        o.frequency.exponentialRampToValueAtTime(30, now + 0.12);
        g.gain.setValueAtTime(0.4, now);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
        o.connect(g).connect(c.destination);
        o.start(now); o.stop(now + 0.15);
    }

    function playSquelch() {
        var c = sharedAC(); if (!c) return;
        var now = c.currentTime;
        var o = c.createOscillator(), g = c.createGain();
        o.type = 'sawtooth';
        o.frequency.setValueAtTime(200, now);
        o.frequency.exponentialRampToValueAtTime(50, now + 0.35);
        g.gain.setValueAtTime(0.3, now);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.4);
        o.connect(g).connect(c.destination);
        o.start(now); o.stop(now + 0.4);

        var bs = c.sampleRate * 0.4;
        var buf = c.createBuffer(1, bs, c.sampleRate);
        var d = buf.getChannelData(0);
        for (var i = 0; i < bs; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / bs, 2.5);
        var n = c.createBufferSource(); n.buffer = buf;
        var f = c.createBiquadFilter(); f.type = 'lowpass';
        f.frequency.setValueAtTime(1200, now);
        f.frequency.exponentialRampToValueAtTime(150, now + 0.4);
        var ng = c.createGain(); ng.gain.setValueAtTime(0.35, now);
        ng.gain.exponentialRampToValueAtTime(0.001, now + 0.4);
        n.connect(f).connect(ng).connect(c.destination);
        n.start(now);
    }

    function playScream() {
        var c = sharedAC(); if (!c) return;
        var now = c.currentTime;
        var o = c.createOscillator(), g = c.createGain();
        var dist = c.createWaveShaper();
        var curve = new Float32Array(256);
        for (var i = 0; i < 256; i++) curve[i] = Math.tanh((i * 2 / 256 - 1) * 5);
        dist.curve = curve;
        o.type = 'sawtooth';
        o.frequency.setValueAtTime(1600, now);
        o.frequency.exponentialRampToValueAtTime(200, now + 1.0);
        g.gain.setValueAtTime(0.4, now);
        g.gain.exponentialRampToValueAtTime(0.001, now + 1.0);
        o.connect(dist).connect(g).connect(c.destination);
        o.start(now); o.stop(now + 1.0);

        var bs = c.sampleRate * 1.0;
        var buf = c.createBuffer(1, bs, c.sampleRate);
        var d = buf.getChannelData(0);
        for (var j = 0; j < bs; j++) d[j] = (Math.random() * 2 - 1) * Math.pow(1 - j / bs, 1.2);
        var n = c.createBufferSource(); n.buffer = buf;
        var nf = c.createBiquadFilter(); nf.type = 'bandpass';
        nf.frequency.setValueAtTime(2400, now);
        nf.frequency.exponentialRampToValueAtTime(500, now + 1.0);
        nf.Q.value = 2;
        var ng = c.createGain(); ng.gain.setValueAtTime(0.3, now);
        ng.gain.exponentialRampToValueAtTime(0.001, now + 1.0);
        n.connect(nf).connect(ng).connect(c.destination);
        n.start(now);
    }

    function playCoin() {
        var c = sharedAC(); if (!c) return;
        var now = c.currentTime;
        var o = c.createOscillator(), g = c.createGain();
        o.type = 'triangle';
        o.frequency.setValueAtTime(880, now);
        o.frequency.setValueAtTime(1320, now + 0.06);
        g.gain.setValueAtTime(0.25, now);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
        o.connect(g).connect(c.destination);
        o.start(now); o.stop(now + 0.15);
    }

    /* ---------------- styles ---------------- */
    var COIN_STYLES = `
        .a90-coin {
            width: 34px; height: 34px;
            border-radius: 50%;
            background: radial-gradient(circle at 35% 35%, #fff59a 0%, #ffcc00 40%, #b37a00 100%);
            border: 2px solid #ffea7a;
            box-shadow: 0 0 18px #ffcc00, 0 0 40px rgba(255, 204, 0, 0.4);
            display: flex; align-items: center; justify-content: center;
            font-size: 12px; font-weight: bold; color: #7a5000;
            cursor: pointer;
            animation: a90coin 1.2s ease-in-out infinite;
            transition: transform 0.15s ease;
            user-select: none;
            font-family: 'Courier New', monospace;
            z-index: 999999;
        }
        .a90-coin:hover { transform: scale(1.15); }
        .a90-coin:active { transform: scale(0.85); }
        @keyframes a90coin {
            0%, 100% { box-shadow: 0 0 18px #ffcc00, 0 0 40px rgba(255,204,0,0.4); }
            50%      { box-shadow: 0 0 28px #ffcc00, 0 0 60px rgba(255,204,0,0.7); }
        }
        .a90-coin.fading {
            animation: a90coinFade 0.3s ease-out forwards;
            pointer-events: none;
        }
        @keyframes a90coinFade {
            0%   { transform: scale(1); opacity: 1; }
            100% { transform: scale(2); opacity: 0; }
        }
    `;

    function injectStyles() {
        if (document.getElementById('a90-styles')) return;
        var st = document.createElement('style');
        st.id = 'a90-styles';
        st.textContent = `
            #a90-fullscreen {
                position: fixed; inset: 0;
                z-index: 999800;
                display: none;
                pointer-events: auto;
                background: radial-gradient(circle at 50% 50%, #3a0808 0%, #0a0000 60%, #000000 100%);
                cursor: not-allowed;
            }
            #a90-fullscreen.active { display: block; }
            #a90-fullscreen .a90-floor {
                position: absolute; bottom: 0; left: -20%;
                width: 140%; height: 55%;
                background: linear-gradient(to bottom, #1a0505, #3a0a0a, #0d0202);
                transform: perspective(600px) rotateX(60deg);
                transform-origin: bottom center;
                box-shadow: inset 0 50px 50px rgba(0,0,0,0.8), 0 -10px 30px rgba(0,0,0,0.9);
            }
            #a90-fullscreen .a90-red-line {
                position: absolute; bottom: 45%; left: -10%;
                width: 120%; height: 4px;
                background: #ff0000;
                box-shadow: 0 0 20px 5px #ff0000, 0 0 40px 10px #8b0000;
                transform: rotate(-5deg);
                opacity: 0.8;
            }
            #a90-canvas {
                position: absolute; inset: 0;
                width: 100%; height: 100%;
                pointer-events: none;
                filter: contrast(1.4) brightness(1.1) drop-shadow(0 0 10px rgba(255,0,0,0.3));
                mix-blend-mode: screen;
            }

            #a90-virus {
                position: fixed;
                top: 20px; right: 20px;
                width: 340px;
                z-index: 999000;
                background: #cc0000;
                border: 4px solid #000;
                padding: 14px;
                color: #fff;
                font-family: 'Courier New', Courier, monospace;
                box-shadow: 0 0 50px rgba(255,0,0,0.85), 0 10px 30px rgba(0,0,0,0.7);
                animation: a90virusPulse 1.5s ease-in-out infinite;
                display: none;
                pointer-events: auto;
            }
            #a90-virus.active { display: block; }
            @keyframes a90virusPulse {
                0%, 100% { box-shadow: 0 0 40px rgba(255,0,0,0.7), 0 10px 30px rgba(0,0,0,0.7); border-color: #000; }
                50%      { box-shadow: 0 0 70px rgba(255,0,0,1), 0 10px 30px rgba(0,0,0,0.7); border-color: #ff0000; }
            }
            .a90-vh { display: flex; align-items: center; gap: 10px; margin-bottom: 10px; justify-content: center; }
            .a90-vh canvas { width: 44px; height: 44px; image-rendering: pixelated; }
            .a90-vt { font-size: 11px; font-weight: bold; text-align: left; line-height: 1.2; }
            .a90-vb { background: #000; padding: 8px; font-size: 9px; text-align: center; margin-bottom: 8px; border: 2px solid #000; line-height: 1.4; }
            .a90-vp { background: #1a0000; border: 2px solid #000; padding: 6px; margin-bottom: 8px; font-size: 10px; }
            .a90-vpb { width: 100%; height: 8px; background: #000; margin-top: 4px; position: relative; overflow: hidden; }
            .a90-vpf { position: absolute; left: 0; top: 0; height: 100%; background: linear-gradient(90deg, #ffcc00, #ff9900); transition: width 0.3s ease; box-shadow: 0 0 10px #ffcc00; }
            .a90-vf { display: flex; justify-content: space-between; align-items: center; background: #000; padding: 6px 10px; font-size: 11px; font-weight: bold; }
            .a90-timer { color: #ff0000; }
            .a90-coins { color: #ffcc00; }
            .a90-pay { margin-top: 8px; width: 100%; background: #000; color: #888; border: 2px solid #000; padding: 8px; font-size: 12px; font-weight: bold; cursor: not-allowed; font-family: inherit; transition: all 0.2s; }
            .a90-pay.enabled { background: #ffcc00; color: #000; cursor: pointer; box-shadow: 0 0 20px #ffcc00; }
            .a90-pay.enabled:hover { transform: scale(1.02); box-shadow: 0 0 30px #ffcc00; }
            .a90-vx { position: absolute; top: 4px; right: 6px; background: none; border: none; color: #fff; font-size: 16px; cursor: pointer; opacity: 0.6; font-family: inherit; }
            .a90-vx:hover { opacity: 1; color: #000; }

            #a90-thanks, #a90-damage {
                position: fixed; inset: 0;
                z-index: 999900;
                display: none;
                align-items: center; justify-content: center;
                flex-direction: column;
                pointer-events: auto;
                font-family: 'Courier New', monospace;
            }
            #a90-thanks.active { display: flex; background: #003a00; }
            #a90-thanks h1 { font-size: 64px; color: #00ff00; margin: 0; text-shadow: 0 0 30px #00ff00; }
            #a90-thanks p { font-size: 16px; color: #aaffaa; margin-top: 20px; }

            #a90-damage.active { display: flex; background: #220000; color: red; }
            #a90-damage h1 { font-size: 72px; margin: 0; }
            #a90-damage h2 { font-size: 36px; color: white; margin: 18px 0; }
            #a90-damage p { font-size: 15px; color: #aaa; margin-top: 28px; }
        `;
        document.head.appendChild(st);
    }

    function injectCoinStyles(doc) {
        if (!doc || !doc.head) return;
        if (doc.getElementById('a90-coin-styles')) return;
        var st = doc.createElement('style');
        st.id = 'a90-coin-styles';
        st.textContent = COIN_STYLES;
        doc.head.appendChild(st);
    }

    /* ---------------- DOM ---------------- */
    function buildRoot() {
        if (root) return;
        root = document.createElement('div');
        root.id = 'a90-root';
        root.innerHTML = `
            <div id="a90-fullscreen">
                <div class="a90-floor"></div>
                <div class="a90-red-line"></div>
                <canvas id="a90-canvas"></canvas>
            </div>
            <div id="a90-virus">
                <button class="a90-vx" id="a90-vx" title="Cannot be dismissed">✕</button>
                <div class="a90-vh">
                    <canvas id="a90-vmini" width="44" height="44"></canvas>
                    <div class="a90-vt">YOUR FILES HAVE BEEN ENCRYPTED</div>
                </div>
                <div class="a90-vb">
                    GOLD IS HIDDEN INSIDE YOUR APPLICATIONS. OPEN APPS AND SEARCH THEM.
                    PAY BEFORE THE TIMER ENDS OR YOUR PROFILE WILL BE DELETED.
                </div>
                <div class="a90-vp">
                    <div>GOLD: <span id="a90-gold" class="a90-coins">0</span> / ${GOLD_TARGET}</div>
                    <div class="a90-vpb">
                        <div class="a90-vpf" id="a90-bar" style="width:0%"></div>
                    </div>
                </div>
                <div class="a90-vf">
                    <span class="a90-coins">💰 ${GOLD_TARGET}</span>
                    <span class="a90-timer">⏱ <span id="a90-timer">02:00</span></span>
                </div>
                <button class="a90-pay" id="a90-pay" disabled>PAY ${GOLD_TARGET} GOLD</button>
            </div>
            <div id="a90-thanks">
                <h1>THANK YOU</h1>
                <p>your files have been restored</p>
            </div>
            <div id="a90-damage">
                <h1>TOO SLOW</h1>
                <h2>50 DAMAGE</h2>
                <p>your profile is being deleted...</p>
            </div>
        `;
        document.body.appendChild(root);

        canvas = document.getElementById('a90-canvas');
        ctx = canvas.getContext('2d');
        W = canvas.width = window.innerWidth;
        H = canvas.height = window.innerHeight;
        window.addEventListener('resize', onResize);

        document.getElementById('a90-pay').addEventListener('click', payRansom);
        document.getElementById('a90-vx').addEventListener('click', function() {
            var v = document.getElementById('a90-virus');
            v.style.animation = 'none';
            setTimeout(function() { v.style.animation = ''; }, 400);
            var sx = 0;
            var sh = setInterval(function() {
                sx++;
                v.style.transform = 'translateX(' + (Math.sin(sx) * 8) + 'px)';
                if (sx > 10) { clearInterval(sh); v.style.transform = ''; }
            }, 30);
        });
    }

    function onResize() {
        if (!canvas) return;
        W = canvas.width = window.innerWidth;
        H = canvas.height = window.innerHeight;
        if (state === 'face' || state === 'scream') {
            drawFace(ctx, W, H, state === 'scream' ? 'scream' : 'calm');
        } else if (state === 'stop') {
            drawStop(ctx, W, H);
        }
    }

    /* ---------------- drawing ---------------- */
    function drawFace(tc, w, h, mode) {
        tc.clearRect(0, 0, w, h);
        var scale = Math.min(w, h) / 800;
        var cx = w / 2, cy = h / 2;
        var headCX = cx - 10 * scale, headCY = cy - 190 * scale;
        var headRX = 150 * scale, headRY = 170 * scale;
        var bodyCX = cx - 25 * scale, bodyCY = cy + 110 * scale;
        var bodyRX = 120 * scale, bodyRY = 195 * scale;
        var isScream = mode === 'scream';

        tc.fillStyle = '#000000';
        tc.beginPath(); tc.ellipse(headCX, headCY, headRX, headRY, 0.2, 0, Math.PI * 2); tc.fill();
        tc.beginPath(); tc.ellipse(bodyCX, bodyCY, bodyRX, bodyRY, -0.1, 0, Math.PI * 2); tc.fill();

        var baseCount = isScream ? 110000 : 80000;
        var densityScale = Math.max(0.6, (w * h) / (1920 * 1080));
        var particleCount = Math.floor(baseCount * densityScale);

        for (var i = 0; i < particleCount; i++) {
            var isTop = Math.random() > 0.45;
            var pcx = isTop ? headCX : bodyCX;
            var pcy = isTop ? headCY : bodyCY;
            var prx = isTop ? headRX : bodyRX;
            var pry = isTop ? headRY : bodyRY;

            var angle = Math.random() * Math.PI * 2;
            var r = Math.pow(Math.random(), 0.5);
            var x = pcx + Math.cos(angle) * prx * r;
            var y = pcy + Math.sin(angle) * pry * r;
            var disp = Math.pow(Math.random(), 2) * 60 * scale;
            x += rand(-disp, disp);
            y += rand(-disp, disp);

            var dist = Math.sqrt((x - pcx) * (x - pcx) + (y - pcy) * (y - pcy));
            var ef = dist / prx;
            var isW = Math.random(), isR = Math.random();
            var color;

            if (ef < 0.7) {
                if (isW > 0.98) color = '#ffffff';
                else if (isR > 0.99 && x < pcx) color = '#ff0000';
                else continue;
            } else if (ef < 1.1) {
                if (isW > 0.6) color = '#ffffff';
                else if (isR > 0.7 && x < pcx + 50 * scale) color = '#ff1111';
                else color = '#0a0a0a';
            } else {
                if (isW > 0.4) color = '#ffffff';
                else if (isR > 0.5) color = '#ff0000';
                else color = '#000000';
            }

            if (isScream && ef > 0.85 && Math.random() < 0.3) {
                color = Math.random() < 0.5 ? '#ff0000' : '#ffffff';
            }

            tc.fillStyle = color;
            var size = Math.random() > 0.95 ? rand(2, 4) * scale : Math.max(1, scale);
            tc.fillRect(x, y, size, size);
        }

        tc.globalCompositeOperation = 'screen';
        var grad = tc.createLinearGradient(0, 0, w, 0);
        grad.addColorStop(0, 'rgba(255,0,0,0.4)');
        grad.addColorStop(0.4, 'rgba(0,0,0,0)');
        tc.fillStyle = grad;
        tc.fillRect(0, 0, w, h);
        tc.globalCompositeOperation = 'source-over';

        for (var j = 0; j < 40; j++) {
            var ly = cy + (Math.random() - 0.5) * 600 * scale;
            var lx = cx + (Math.random() - 0.5) * 500 * scale;
            var lw = Math.random() * 200 * scale;
            var lh = Math.random() * 4 * scale + 1;
            tc.fillStyle = Math.random() < 0.5 ? '#ffffff' : '#ff0000';
            tc.fillRect(lx, ly, lw, lh);
        }

        if (isScream) {
            tc.fillStyle = '#000000';
            tc.beginPath();
            tc.ellipse(cx, cy + 20 * scale, 80 * scale, 110 * scale, 0, 0, Math.PI * 2);
            tc.fill();
            tc.strokeStyle = '#ff0000';
            tc.lineWidth = 3 * scale;
            tc.stroke();
        }
    }

    function drawStop(tc, w, h) {
        tc.clearRect(0, 0, w, h);
        var cx = w / 2, cy = h / 2;
        var r = Math.min(w, h) * 0.15;
        tc.beginPath();
        for (var i = 0; i < 8; i++) {
            var a = Math.PI / 8 + i * Math.PI / 4;
            var x = cx + r * Math.cos(a), y = cy + r * Math.sin(a);
            if (i === 0) tc.moveTo(x, y); else tc.lineTo(x, y);
        }
        tc.closePath();
        tc.fillStyle = '#cc0000'; tc.fill();
        tc.strokeStyle = '#fff'; tc.lineWidth = 8; tc.stroke();

        tc.fillStyle = '#fff';
        tc.beginPath(); tc.arc(cx, cy + 25, 38, 0, Math.PI, true); tc.fill();
        var offs = [-30, -15, 0, 15, 30];
        offs.forEach(function(o, idx) {
            var hh = (idx === 0 || idx === 4) ? 10 : (idx === 1 || idx === 3) ? 11 : 12;
            tc.beginPath();
            tc.arc(cx + o, cy - 32 - (idx === 2 ? 4 : 0), hh, 0, Math.PI * 2);
            tc.fill();
        });
    }

    function startFaceLoop(mode) {
        stopFaceLoop();
        faceAnim = setInterval(function() {
            if (state === 'face' || state === 'scream') {
                drawFace(ctx, W, H, state === 'scream' ? 'scream' : 'calm');
            }
        }, 120);
    }
    function stopFaceLoop() {
        if (faceAnim) { clearInterval(faceAnim); faceAnim = null; }
    }

    /* ---------------- lifecycle ---------------- */
    function canTrigger() {
        if (active) return false;
        if (typeof bootActive !== 'undefined' && bootActive) return false;
        if (typeof isDesktopActive !== 'undefined' && !isDesktopActive) return false;
        var auth = document.getElementById('auth-screen');
        if (auth && auth.classList.contains('active')) return false;
        return true;
    }

    function trigger() {
        if (!canTrigger()) return;

        injectStyles();
        buildRoot();

        active = true;
        state = 'face';
        moved = false;
        goldCollected = 0;
        activeCoins = [];

        var fs = document.getElementById('a90-fullscreen');
        var vw = document.getElementById('a90-virus');
        var th = document.getElementById('a90-thanks');
        var dm = document.getElementById('a90-damage');
        if (fs) fs.classList.add('active');
        if (vw) vw.classList.remove('active');
        if (th) th.classList.remove('active');
        if (dm) dm.classList.remove('active');

        try { localStorage.setItem(STORAGE_KEY, String(Date.now())); } catch(e) {}

        playThud();
        drawFace(ctx, W, H, 'calm');
        startFaceLoop('calm');

        setTimeout(function() {
            if (state !== 'face') return;
            state = 'stop';
            stopFaceLoop();
            drawStop(ctx, W, H);
            playSquelch();

            var window_ms = rand(1000, 3000);
            stopTimer = setTimeout(function() {
                if (state === 'stop' && !moved) {
                    state = 'done';
                    endEntity();
                }
            }, window_ms);
        }, 1200);
    }

    function endEntity() {
        stopFaceLoop();
        clearTimeout(stopTimer);
        clearInterval(ransomTimer);
        clearInterval(coinSpawnTimer);
        clearCoins();

        active = false;
        state = 'idle';

        var fs = document.getElementById('a90-fullscreen');
        var vw = document.getElementById('a90-virus');
        var th = document.getElementById('a90-thanks');
        var dm = document.getElementById('a90-damage');
        if (fs) fs.classList.remove('active');
        if (vw) vw.classList.remove('active');
        if (th) th.classList.remove('active');
        if (dm) dm.classList.remove('active');
        if (ctx) ctx.clearRect(0, 0, W, H);

        scheduleNext();
    }

    /* ---------------- interaction ---------------- */
    function onMove() {
        if (state === 'stop' && !moved) triggerScream();
    }
    function onKey() {
        if (state === 'stop' && !moved) triggerScream();
    }

    function triggerScream() {
        if (state !== 'stop' || moved) return;
        moved = true;
        state = 'scream';
        clearTimeout(stopTimer);

        drawFace(ctx, W, H, 'scream');
        startFaceLoop('scream');
        playScream();

        var shakes = 0;
        var shakeInt = setInterval(function() {
            var dx = (Math.random() - 0.5) * 30;
            var dy = (Math.random() - 0.5) * 30;
            if (canvas) canvas.style.transform = 'translate(' + dx + 'px, ' + dy + 'px)';
            shakes++;
            if (shakes > 25) {
                clearInterval(shakeInt);
                if (canvas) canvas.style.transform = '';
                stopFaceLoop();
                setTimeout(function() {
                    if (ctx) ctx.clearRect(0, 0, W, H);
                    var fs = document.getElementById('a90-fullscreen');
                    if (fs) fs.classList.remove('active');
                    showRansom();
                }, 400);
            }
        }, 30);
    }

    /* ============================================================
       COIN SPAWNING — only inside apps, behind windows, or in UI
       ============================================================ */

    /* Collect every place we can drop a coin */
    function getContainers() {
        var list = [];

        /* 1. All open app iframes (same-origin only) */
        var iframes = document.querySelectorAll('#windows-layer iframe');
        for (var i = 0; i < iframes.length; i++) {
            var f = iframes[i];
            try {
                var idoc = f.contentDocument || f.contentWindow.document;
                if (idoc && idoc.body) {
                    list.push({
                        doc: idoc,
                        kind: 'iframe',
                        window: f.contentWindow,
                        iframeEl: f
                    });
                }
            } catch(e) { /* cross-origin — skip */ }
        }

        /* 2. Desktop — low z-index so coins hide behind windows */
        list.push({
            doc: document,
            kind: 'desktop-hidden',
            window: window,
            iframeEl: null
        });

        /* 3. Right sidebar (always visible) */
        var sidebar = document.getElementById('right-sidebar');
        if (sidebar) {
            list.push({
                doc: document,
                kind: 'sidebar',
                window: window,
                iframeEl: null
            });
        }

        return list;
    }

    function pickContainer() {
        var all = getContainers();
        if (!all.length) return null;

        /* Count how many iframe containers we have */
        var iframes = all.filter(function(c) { return c.kind === 'iframe'; });
        var others = all.filter(function(c) { return c.kind !== 'iframe'; });

        var roll = Math.random();

        /* 70% chance: prefer an iframe if any are open */
        if (iframes.length && roll < 0.7) {
            return iframes[Math.floor(Math.random() * iframes.length)];
        }
        /* Otherwise: desktop or sidebar */
        return others[Math.floor(Math.random() * others.length)];
    }

    function spawnCoin() {
        if (state !== 'ransom') return;
        if (goldCollected >= GOLD_TARGET) return;

        var container = pickContainer();
        if (!container) return;

        var value = COIN_VALUES[Math.floor(Math.random() * COIN_VALUES.length)];

        /* Inject the coin CSS into this document if we haven't yet */
        injectCoinStyles(container.doc);

        /* Get the viewport dimensions of the target document */
        var docEl = container.doc.documentElement;
        var docW = docEl.clientWidth || container.window.innerWidth;
        var docH = docEl.clientHeight || container.window.innerHeight;

        /* Coin position */
        var size = 34;
        var margin = 30;
        var x = rand(margin, Math.max(margin + 20, docW - margin - size));
        var y = rand(margin, Math.max(margin + 20, docH - margin - size));

        /* Create the coin in the target document */
        var coin = container.doc.createElement('div');
        coin.className = 'a90-coin';
        coin.textContent = value;

        if (container.kind === 'iframe') {
            coin.style.position = 'fixed';
            coin.style.zIndex = '2147483646';
        } else if (container.kind === 'desktop-hidden') {
            coin.style.position = 'fixed';
            /* Between matrix rain and windows — hidden behind windows */
            coin.style.zIndex = '450';
        } else if (container.kind === 'sidebar') {
            coin.style.position = 'fixed';
            coin.style.zIndex = '999999';
        } else {
            coin.style.position = 'fixed';
            coin.style.zIndex = '999999';
        }

        coin.style.left = x + 'px';
        coin.style.top = y + 'px';

        coin.addEventListener('click', function(e) {
            e.stopPropagation();
            collectCoin(coin, value);
        });

        container.doc.body.appendChild(coin);
        activeCoins.push({ el: coin, doc: container.doc });

        /* Auto-despawn after 25 seconds */
        setTimeout(function() {
            if (coin.parentNode) {
                coin.classList.add('fading');
                setTimeout(function() {
                    if (coin.parentNode) coin.parentNode.removeChild(coin);
                    activeCoins = activeCoins.filter(function(c) { return c.el !== coin; });
                }, 300);
            }
        }, 25000);
    }

    function collectCoin(coin, value) {
        if (!coin.parentNode) return;

        /* Popup shown only if the coin is in the top-level document */
        if (coin.ownerDocument === document) {
            var r = coin.getBoundingClientRect();
            var pop = document.createElement('div');
            pop.style.cssText = 'position:fixed;font-size:18px;font-weight:bold;color:#ffcc00;text-shadow:0 0 10px #ffcc00;pointer-events:none;z-index:1000000;font-family:Courier New,monospace;';
            pop.textContent = '+' + value;
            pop.style.left = (r.left + r.width / 2) + 'px';
            pop.style.top = r.top + 'px';
            pop.style.animation = 'a90coinPop 0.8s ease-out forwards';
            document.body.appendChild(pop);
            setTimeout(function() { pop.remove(); }, 800);
        }

        coin.classList.add('fading');
        playCoin();

        goldCollected += value;
        if (goldCollected > GOLD_TARGET) goldCollected = GOLD_TARGET;
        updateGoldUI();

        setTimeout(function() {
            if (coin.parentNode) coin.parentNode.removeChild(coin);
            activeCoins = activeCoins.filter(function(c) { return c.el !== coin; });
        }, 300);

        if (goldCollected >= GOLD_TARGET) {
            var pb = document.getElementById('a90-pay');
            if (pb) { pb.disabled = false; pb.classList.add('enabled'); }
        }
    }

    function updateGoldUI() {
        var g = document.getElementById('a90-gold');
        if (g) g.textContent = goldCollected;
        var b = document.getElementById('a90-bar');
        if (b) b.style.width = Math.min(100, (goldCollected / GOLD_TARGET) * 100) + '%';
    }

    function clearCoins() {
        activeCoins.forEach(function(c) {
            if (c.el.parentNode) c.el.parentNode.removeChild(c.el);
        });
        activeCoins = [];
    }

    /* ---------------- ransom ---------------- */
    function showRansom() {
        state = 'ransom';
        goldCollected = 0;
        updateGoldUI();

        var pb = document.getElementById('a90-pay');
        if (pb) { pb.disabled = true; pb.classList.remove('enabled'); }

        var vw = document.getElementById('a90-virus');
        if (vw) vw.classList.add('active');
        playSquelch();

        var mini = document.getElementById('a90-vmini');
        if (mini) drawFace(mini.getContext('2d'), 44, 44, 'calm');

        timeLeft = RANSOM_SECONDS;

        /* ---- Force-open CONFIG so there's a place to search ---- */
        try {
            if (typeof toggleApp === 'function') {
                var cfgWin = document.getElementById('win-settings');
                if (!cfgWin) toggleApp('settings');
            }
        } catch(e) {}

        /* First coins: spawn a couple right away */
        for (var i = 0; i < 2; i++) setTimeout(spawnCoin, i * 400);

        /* Continuous spawn — every 1.3 seconds */
        coinSpawnTimer = setInterval(function() {
            if (state === 'ransom' && goldCollected < GOLD_TARGET) spawnCoin();
        }, 1300);

        ransomTimer = setInterval(function() {
            if (timeLeft <= 0) {
                clearInterval(ransomTimer);
                clearCoins();
                if (vw) vw.classList.remove('active');

                if (goldCollected < GOLD_TARGET) {
                    showDamage();
                    setTimeout(function() {
                        deleteProfile();
                        blackout();
                    }, 2500);
                }
                return;
            }
            timeLeft--;
            var m = Math.floor(timeLeft / 60).toString().padStart(2, '0');
            var s = (timeLeft % 60).toString().padStart(2, '0');
            var t = document.getElementById('a90-timer');
            if (t) t.textContent = m + ':' + s;
        }, 1000);
    }

    function payRansom() {
        if (goldCollected < GOLD_TARGET || state !== 'ransom') return;
        clearInterval(ransomTimer);
        clearCoins();

        var vw = document.getElementById('a90-virus');
        if (vw) vw.classList.remove('active');

        state = 'thanks';
        var th = document.getElementById('a90-thanks');
        if (th) th.classList.add('active');

        setTimeout(function() { endEntity(); }, 3000);
    }

    function showDamage() {
        state = 'damage';
        clearInterval(ransomTimer);
        clearTimeout(stopTimer);
        stopFaceLoop();
        var th = document.getElementById('a90-thanks'); if (th) th.classList.remove('active');
        var vw = document.getElementById('a90-virus'); if (vw) vw.classList.remove('active');
        var dm = document.getElementById('a90-damage'); if (dm) dm.classList.add('active');
        playScream();
    }

    /* ---------------- profile deletion ---------------- */
    function deleteProfile() {
        var username = null;
        try {
            var s = JSON.parse(localStorage.getItem('nullsec_session_v1'));
            if (s && s.username) username = s.username;
        } catch(e) {}

        if (!username) return;

        var users = [];
        try { users = JSON.parse(localStorage.getItem('nullsec_users_v1') || '[]'); }
        catch(e) { users = []; }
        if (!Array.isArray(users)) users = [];

        var filtered = users.filter(function(u) {
            return u.username && u.username.toLowerCase() !== username.toLowerCase();
        });

        try { localStorage.setItem('nullsec_users_v1', JSON.stringify(filtered)); } catch(e) {}
        try { localStorage.removeItem('nullsec_session_v1'); } catch(e) {}

        console.log('[A-90] Profile "' + username + '" deleted.');
    }

    function blackout() {
        window.close();
        setTimeout(function() {
            document.body.innerHTML = '';
            document.body.style.cssText = 'margin:0;padding:0;height:100vh;background:#000;color:#ff0000;font-family:Courier New,monospace;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;';

            var h1 = document.createElement('h1');
            h1.textContent = 'PROFILE DELETED';
            h1.style.cssText = 'font-size:72px;margin:0;color:#ff0000;text-shadow:0 0 30px #ff0000;';

            var p = document.createElement('p');
            p.textContent = 'your account has been wiped. close this tab.';
            p.style.cssText = 'font-size:16px;color:#888;margin-top:30px;';

            var btn = document.createElement('button');
            btn.textContent = 'CLOSE TAB';
            btn.style.cssText = 'margin-top:40px;padding:12px 30px;background:#000;color:#ff0000;border:2px solid #ff0000;font-family:inherit;font-size:14px;cursor:pointer;';
            btn.onclick = function() { window.close(); };

            document.body.appendChild(h1);
            document.body.appendChild(p);
            document.body.appendChild(btn);
        }, 300);
    }

    /* ---------------- auto trigger ---------------- */
    function scheduleNext() {
        if (autoTriggerTimer) clearTimeout(autoTriggerTimer);
        if (!autoTriggerEnabled) return;
        var delay = rand(MIN_DELAY, MAX_DELAY);
        autoTriggerTimer = setTimeout(function() {
            if (canTrigger()) trigger();
            else scheduleNext();
        }, delay);
    }

    /* ---------------- global listeners ---------------- */
    document.addEventListener('mousemove', onMove);
    document.addEventListener('keydown', onKey);
    document.addEventListener('touchmove', onMove);
    document.addEventListener('touchstart', onKey);

    /* ---------------- public API ---------------- */
    window.NullsecA90 = {
        trigger: trigger,
        isActive: function() { return active; },
        setAutoTrigger: function(on) {
            autoTriggerEnabled = !!on;
            if (autoTriggerEnabled) scheduleNext();
            else if (autoTriggerTimer) { clearTimeout(autoTriggerTimer); autoTriggerTimer = null; }
        },
        disable: function() {
            if (active) endEntity();
        }
    };

    /* ---------------- boot ---------------- */
    function start() {
        injectStyles();
        setTimeout(scheduleNext, 60000);
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', start);
    } else {
        start();
    }

})();