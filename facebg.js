/* ============================================================
   nullsec // facebg.js
   Particle face animation as a desktop background layer.

   Public API (window.NullsecFaceBG):
     .enable()    → show the background
     .disable()   → hide + stop drawing
     .toggle()    → flip state
     .isEnabled() → bool
   ============================================================ */

(function() {
    'use strict';

    var STORAGE_KEY = 'nullsec_facebg_v1';
    var canvas = null;
    var ctx = null;
    var particleCanvas = null;
    var particleCtx = null;
    var particleLayerDirty = true;
    var running = false;
    var rafId = null;
    var lastDraw = 0;
    var FRAME_INTERVAL = 180; /* ms — low frequency so it's cheap */
    var PARTICLE_COUNT = 22000; /* much lower than original prank */

    function ensureCanvas() {
        if(canvas) return;
        canvas = document.createElement('canvas');
        canvas.id = 'face-bg';
        canvas.setAttribute('aria-hidden', 'true');
        /* Insert as the very first child of body so it sits behind everything */
        document.body.insertBefore(canvas, document.body.firstChild);
        ctx = canvas.getContext('2d');
        particleCanvas = document.createElement('canvas');
        particleCtx = particleCanvas.getContext('2d');
        resize();
        window.addEventListener('resize', resize);
    }

    function resize() {
        if(!canvas || !particleCanvas) return;
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
        particleCanvas.width = canvas.width;
        particleCanvas.height = canvas.height;
        particleLayerDirty = true;
        if(running) renderParticleLayer();
    }

    /* Build the expensive particle field once per size change, not 5.5 times per second. */
    function renderParticleLayer() {
        if(!particleCtx || !particleCanvas) return;
        var w = particleCanvas.width;
        var h = particleCanvas.height;
        particleCtx.clearRect(0, 0, w, h);

        var scale = Math.min(w, h) / 800;
        var cx = w / 2;
        var cy = h / 2;

        var headCX = cx - 10 * scale;
        var headCY = cy - 190 * scale;
        var headRX = 150 * scale;
        var headRY = 170 * scale;

        var bodyCX = cx - 25 * scale;
        var bodyCY = cy + 110 * scale;
        var bodyRX = 120 * scale;
        var bodyRY = 195 * scale;

        particleCtx.fillStyle = '#000000';
        particleCtx.beginPath();
        particleCtx.ellipse(headCX, headCY, headRX, headRY, 0.2, 0, Math.PI * 2);
        particleCtx.fill();
        particleCtx.beginPath();
        particleCtx.ellipse(bodyCX, bodyCY, bodyRX, bodyRY, -0.1, 0, Math.PI * 2);
        particleCtx.fill();

        for(var i = 0; i < PARTICLE_COUNT; i++) {
            var isTop = Math.random() > 0.45;
            var pcx = isTop ? headCX : bodyCX;
            var pcy = isTop ? headCY : bodyCY;
            var prx = isTop ? headRX : bodyRX;
            var pry = isTop ? headRY : bodyRY;

            var angle = Math.random() * Math.PI * 2;
            var r = Math.pow(Math.random(), 0.5);
            var x = pcx + Math.cos(angle) * prx * r;
            var y = pcy + Math.sin(angle) * pry * r;

            var dispersion = Math.pow(Math.random(), 2) * 60 * scale;
            x += (Math.random() * 2 - 1) * dispersion;
            y += (Math.random() * 2 - 1) * dispersion;

            var distToCenter = Math.sqrt((x - pcx) * (x - pcx) + (y - pcy) * (y - pcy));
            var edgeFactor = distToCenter / prx;
            var color;
            var isWhite = Math.random();
            var isRed = Math.random();

            if(edgeFactor < 0.7) {
                if(isWhite > 0.98) color = '#ffffff';
                else if(isRed > 0.99 && x < pcx) color = '#ff0000';
                else continue;
            } else if(edgeFactor < 1.1) {
                if(isWhite > 0.6) color = '#ffffff';
                else if(isRed > 0.7 && x < pcx + 50 * scale) color = '#ff1111';
                else color = '#0a0a0a';
            } else {
                if(isWhite > 0.4) color = '#ffffff';
                else if(isRed > 0.5) color = '#ff0000';
                else color = '#000000';
            }

            particleCtx.fillStyle = color;
            var size = Math.random() > 0.95 ? (Math.random() * 2 + 2) * scale : Math.max(1, scale);
            particleCtx.fillRect(x, y, size, size);
        }
        particleLayerDirty = false;
    }

    function drawFace() {
        if(!canvas || !ctx || !particleCanvas) return;
        var w = canvas.width;
        var h = canvas.height;
        ctx.clearRect(0, 0, w, h);
        ctx.drawImage(particleCanvas, 0, 0);

        var scale = Math.min(w, h) / 800;
        var cx = w / 2;
        var cy = h / 2;

        var grad = ctx.createLinearGradient(0, 0, w, 0);
        grad.addColorStop(0, 'rgba(255, 0, 0, 0.15)');
        grad.addColorStop(0.4, 'rgba(0, 0, 0, 0)');
        ctx.globalCompositeOperation = 'screen';
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, w, h);
        ctx.globalCompositeOperation = 'source-over';

        for(var g = 0; g < 12; g++) {
            var gy = cy + (Math.random() - 0.5) * 600 * scale;
            var gx = cx + (Math.random() - 0.5) * 500 * scale;
            var lineW = Math.random() * 200 * scale;
            var lineH = Math.random() * 3 * scale + 1;
            ctx.fillStyle = Math.random() < 0.5 ? '#ffffff' : '#ff0000';
            ctx.fillRect(gx, gy, lineW, lineH);
        }
    }

    function loop(ts) {
        if(!running || document.hidden) { rafId = null; return; }
        if(ts - lastDraw > FRAME_INTERVAL) {
            drawFace();
            lastDraw = ts;
        }
        rafId = requestAnimationFrame(loop);
    }

    function enable() {
        ensureCanvas();
        running = true;
        if(particleLayerDirty) renderParticleLayer();
        canvas.style.display = 'block';
        try { localStorage.setItem(STORAGE_KEY, 'on'); } catch(e) {}
        if(!document.hidden && !rafId) rafId = requestAnimationFrame(loop);
    }

    function disable() {
        running = false;
        if(rafId) { cancelAnimationFrame(rafId); rafId = null; }
        if(canvas) {
            canvas.style.display = 'none';
            if(ctx) ctx.clearRect(0, 0, canvas.width, canvas.height);
        }
        try { localStorage.setItem(STORAGE_KEY, 'off'); } catch(e) {}
    }

    function toggle() {
        if(running) disable();
        else enable();
    }

    function isEnabled() { return running; }

    /* Auto-start on load if it was enabled before */
    function bootCheck() {
        var stored = null;
        try { stored = localStorage.getItem(STORAGE_KEY); } catch(e) {}
        if(stored === 'on') enable();
    }

    document.addEventListener('visibilitychange', function(){
        if(document.hidden){
            if(rafId){cancelAnimationFrame(rafId);rafId=null;}
        }else if(running && !rafId){
            rafId=requestAnimationFrame(loop);
        }
    });

    window.NullsecFaceBG = {
        enable: enable,
        disable: disable,
        toggle: toggle,
        isEnabled: isEnabled
    };

    if(document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', bootCheck);
    } else {
        bootCheck();
    }
})();