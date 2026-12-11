var _SYSTEM_PATHS = ["C:/Windows/System32/kernel32.dll", "/var/www/html/cine-os/", "https://cine-os.local/api/v1/auth"];
var _devBuildVer = "3.0.1";

/* ============================================================
   SAFE STORAGE
   ============================================================ */
var SafeStorage = (function() {
    var mem = {};
    function test(name) {
        try {
            var s = window[name];
            if(!s) return null;
            var k = '__t__';
            s.setItem(k, '1');
            s.removeItem(k);
            return s;
        } catch(e) { return null; }
    }
    var ls = test('localStorage');
    var ss = test('sessionStorage');
    function make(b, prefix) {
        return {
            getItem: function(k) {
                try { return b ? b.getItem(prefix + k) : (mem[prefix + k] || null); }
                catch(e) { return mem[prefix + k] || null; }
            },
            setItem: function(k, v) {
                try { if(b) b.setItem(prefix + k, v); else mem[prefix + k] = String(v); }
                catch(e) { mem[prefix + k] = String(v); }
            },
            removeItem: function(k) {
                try { if(b) b.removeItem(prefix + k); else delete mem[prefix + k]; }
                catch(e) { delete mem[prefix + k]; }
            }
        };
    }
    return { local: make(ls, ''), session: make(ss, ''), available: !!(ls && ss) };
})();

var APPS = {
    'ciniai': {title: 'Ciri AI', path: 'script/Apps/Cini/index.html', icon: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRkLXhvns5Rrdf-XBNlWcPIRh0hlJfWnEtBWg&s', pinned: false},

    'term': {title: 'Spotify', path: 'script/Apps/Spotify/index.html', icon: 'https://cdn.pixabay.com/photo/2016/10/22/00/15/spotify-1759471_1280.jpg', pinned: true},
    'files': {title: 'PS5 Emu', path: 'script/Apps/Ps5/index.html?v=20261210-mobile-19', icon: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQ-OeL_be7RFaoHi3PswkuAR5XcMgBNRDynsg&s', pinned: true},

    'settings': {title: 'CONFIG', internal: true, icon: 'https://cdn.iconscout.com/icon/free/png-256/free-apple-settings-icon-svg-download-png-493162.png', pinned: true},



};

var savedPins = SafeStorage.local.getItem('c_pins_v2');
if(savedPins) {
    try {
        var p = JSON.parse(savedPins);
        for(var k in p) { if(APPS[k]) APPS[k].pinned = p[k]; }
    } catch(e) {}
}

function syncPins() {
    var obj = {};
    for(var k in APPS) obj[k] = APPS[k].pinned;
    SafeStorage.local.setItem('c_pins_v2', JSON.stringify(obj));
}

/* ============================================================
   LANGUAGE HELPERS
   ============================================================ */
window.setLang = function(code) {
    if(window.NullsecLang) {
        window.NullsecLang.set(code);
        showNotification('Language', 'Switched to ' + code.toUpperCase());
    }
};
window.getLang = function() {
    return window.NullsecLang ? window.NullsecLang.get() : 'en';
};
function t(key) {
    return window.NullsecLang ? window.NullsecLang.t(key) : key;
}

/* ============================================================
   FACE BACKGROUND TOGGLE
   ============================================================ */
window.toggleFaceBg = function(on) {
    if(!window.NullsecFaceBG) return;
    if(on) window.NullsecFaceBG.enable();
    else window.NullsecFaceBG.disable();
};

/* ============================================================
   MATRIX RAIN
   ============================================================ */
var matrixCanvas, matrixCtx, matrixCols, matrixDrops, matrixFontSize = 16, matrixChars = [];
var matrixRunning = false;
var matrixPointer={x:-10000,y:-10000,active:false};
var matrixDeflectX=[],matrixDeflectVX=[],matrixSpeedBoost=[];
function initMatrixRain() {
    matrixCanvas = document.getElementById('matrix-rain');
    if(!matrixCanvas) return;
    matrixCtx = matrixCanvas.getContext('2d');
    var chars = "アァカサタナハマヤャラワガザダバパイィキシチニヒミリヰギジヂビピウゥクスツヌフムユュルグズブヅプエェケセテネヘメレヱゲゼデベペオォコソトノホモヨョロヲゴゾボポヴッン0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ";
    matrixChars = chars.split('');
    resizeMatrix();
    window.addEventListener('resize', resizeMatrix);
    window.addEventListener('pointermove',function(e){if(e.pointerType==='mouse'||e.pointerType==='pen'){matrixPointer.x=e.clientX;matrixPointer.y=e.clientY;matrixPointer.active=true;}});
    window.addEventListener('pointerleave',function(){matrixPointer.active=false;});
    matrixRunning = true;
    requestAnimationFrame(drawMatrix);
}

function resizeMatrix() {
    if(!matrixCanvas) return;
    matrixCanvas.width = window.innerWidth;
    matrixCanvas.height = window.innerHeight;
    matrixCols = Math.floor(matrixCanvas.width / matrixFontSize);
    matrixDrops = [];
    matrixDeflectX=[];matrixDeflectVX=[];matrixSpeedBoost=[];
    for(var i = 0; i < matrixCols; i++){matrixDrops[i] = Math.random() * -100;matrixDeflectX[i]=0;matrixDeflectVX[i]=0;matrixSpeedBoost[i]=0;}
}

function drawMatrix() {
    if(!matrixRunning) return;
    if(sysConfig && sysConfig.optBg) {
        matrixCtx.clearRect(0, 0, matrixCanvas.width, matrixCanvas.height);
        requestAnimationFrame(drawMatrix);
        return;
    }
    var interactive=!!(sysConfig&&sysConfig.interactiveBg);
    matrixCtx.fillStyle = "rgba(0, 0, 0, 0.07)";
    matrixCtx.fillRect(0, 0, matrixCanvas.width, matrixCanvas.height);
    matrixCtx.font = matrixFontSize + "px 'JetBrains Mono', monospace";
    matrixCtx.textBaseline = "top";
    for(var i = 0; i < matrixDrops.length; i++) {
        var char = matrixChars[Math.floor(Math.random() * matrixChars.length)];
        var x = i * matrixFontSize + matrixDeflectX[i];
        var y = matrixDrops[i] * matrixFontSize;
        if(interactive&&matrixPointer.active&&matrixSpeedBoost[i]===0){
            var dx=x-matrixPointer.x,dy=y-matrixPointer.y;
            if(Math.abs(dx)<30&&Math.abs(dy)<30){
                matrixDeflectVX[i]=(dx===0?(i%2?1:-1):Math.sign(dx))*3.2;
                matrixSpeedBoost[i]=24;
            }
        }
        if(matrixSpeedBoost[i]>0){
            matrixDeflectX[i]+=matrixDeflectVX[i];
            matrixDeflectVX[i]*=0.88;
            matrixSpeedBoost[i]--;
        }else if(Math.abs(matrixDeflectX[i])>0.5){
            matrixDeflectX[i]*=0.88;
            if(Math.abs(matrixDeflectX[i])<0.5){matrixDeflectX[i]=0;matrixDeflectVX[i]=0;}
        }
        matrixCtx.fillStyle = "#c8ffe0";
        matrixCtx.shadowColor = "#00ff9d";
        matrixCtx.shadowBlur = 8;
        matrixCtx.fillText(char, x, y);
        matrixCtx.shadowBlur = 0;
        matrixCtx.fillStyle = "#00ff9d";
        matrixCtx.fillText(char, x, y - matrixFontSize);
        if(y > matrixCanvas.height && Math.random() > 0.975){matrixDrops[i] = 0;matrixDeflectX[i]=0;matrixDeflectVX[i]=0;matrixSpeedBoost[i]=0;}
        matrixDrops[i] += matrixSpeedBoost[i]>0 ? 0.82 : 0.6;
    }
    requestAnimationFrame(drawMatrix);
}

/* ============================================================ */

var sysConfig = {};
try { sysConfig = JSON.parse(SafeStorage.local.getItem('cine_sys_config')) || {}; } catch(e) { sysConfig = {}; }
if(sysConfig.optBg === undefined) sysConfig.optBg = false;
if(sysConfig.interactiveBg === undefined) sysConfig.interactiveBg = true;
if(sysConfig.bootMode === undefined) sysConfig.bootMode = 'full';
if(sysConfig.idleLock === undefined) sysConfig.idleLock = false;
if(sysConfig.termVolume === undefined) sysConfig.termVolume = 100;
if(sysConfig.termBrightness === undefined) sysConfig.termBrightness = 100;

window.updateSysSetting = function(key, value) {
    sysConfig[key] = value;
    SafeStorage.local.setItem('cine_sys_config', JSON.stringify(sysConfig));
};

var isDesktopActive = false;
var bootActive = true;
var enterCount = 0;
var highestZ = 500;
var activeWindowId = null;
var isMediaPlaying = false;
var isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
var activeCtxId = null;

async function loadDynamicResources() {
    renderUI();
    renderHomeApps();
    initMatrixRain();
    initSoundboardOverlay();
    applyBrightness();
}

document.addEventListener("DOMContentLoaded", function() {
    loadDynamicResources();
    var bootLayer = document.getElementById('boot-layer');
    if (sysConfig.bootMode === 'lock') {
        skipBootSequence();
    } else {
        bootLayer.style.display = 'block';
    }
    updateSidebarData();
});

function renderUI() {
    var dock = document.getElementById('dock-container');
    if(!dock) return;
    dock.innerHTML = '<div class="dock-item home-terminal-launch" onclick="openTerminal()" title="Terminal" aria-label="Open Terminal">&gt;_</div>';
}
function renderHomeApps(filter) {
    var grid=document.getElementById('home-app-grid');
    if(!grid)return;
    var q=String(filter||'').trim().toLowerCase();
    grid.textContent='';
    Object.keys(APPS).forEach(function(id){
        var app=APPS[id];
        if(q&&!app.title.toLowerCase().includes(q))return;
        var tile=document.createElement('button');
        tile.type='button';tile.className='home-app-tile';tile.dataset.id=id;
        if(id==='soundboard'){
            tile.innerHTML='<span class="home-app-icon soundboard-icon"><i class="fas fa-wave-square" aria-hidden="true"></i></span><span class="home-app-name">Soundboard</span><span class="home-app-state">COMING NEXT</span>';
        }else{
            tile.innerHTML='<span class="home-app-icon"><img src="'+app.icon+'" alt=""></span><span class="home-app-name"></span>';
            tile.querySelector('.home-app-name').textContent=app.title;
        }
        tile.addEventListener('click',function(){toggleApp(id);});
        grid.appendChild(tile);
    });
    var empty=document.getElementById('home-app-empty');
    if(empty)empty.hidden=grid.children.length!==0;
}
var homeSearchTimer=null;
function filterHomeApps(value){clearTimeout(homeSearchTimer);homeSearchTimer=setTimeout(function(){renderHomeApps(value);},60);}


function openDockCtx(e, id) {
    e.preventDefault(); e.stopPropagation();
    hideAllCtx();
    activeCtxId = id;
    var m = document.getElementById('dock-ctx-menu');
    if(m) { m.style.display = 'block'; m.style.left = e.pageX + 'px'; m.style.top = e.pageY + 'px'; }
}

function openDrawerCtx(e, id) {
    e.preventDefault(); e.stopPropagation();
    hideAllCtx();
    activeCtxId = id;
    var m = document.getElementById('drawer-ctx-menu');
    if(m) { m.style.display = 'block'; m.style.left = e.pageX + 'px'; m.style.top = e.pageY + 'px'; }
}

function hideAllCtx() {
    var menus = ['app-context-menu','desktop-context-menu','drawer-ctx-menu','dock-ctx-menu'];
    for(var i=0; i<menus.length; i++) {
        var m = document.getElementById(menus[i]);
        if(m) m.style.display = 'none';
    }
}
document.addEventListener('click', hideAllCtx);

document.addEventListener('keydown', function(e) {
    if(bootActive && e.key === 'Enter' && document.getElementById('boot-layer').style.display !== 'none') {
        enterCount++;
        if(enterCount >= 2) skipBootSequence();
        setTimeout(function(){ enterCount = 0; }, 500);
    }
});

var bootTimer = null;
var bootProgressTimer = null;
var bootHoldTimer = null;
function startBootSequence() {
    if(!bootActive)return;
    if(sysConfig.bootMode==='lock'){skipBootSequence();return;}
    var layer=document.getElementById('boot-layer');
    var content=document.getElementById('boot-content');
    var runtime=document.getElementById('boot-runtime');
    if(content)content.style.display='none';
    if(layer)layer.classList.add('boot-running');
    if(runtime)runtime.classList.add('is-active');
    var fill=document.getElementById('boot-progress-fill');
    var percent=document.getElementById('boot-percent');
    var status=document.getElementById('boot-statusline');
    var messages=[
        'ESTABLISHING SYSTEM ENVIRONMENT',
        'LOADING INTERFACE MODULES',
        'INITIALIZING MATRIX ENGINE',
        'CALIBRATING DISPLAY LAYERS',
        'WORKSPACE READY'
    ];
    var duration=sysConfig.bootMode==='fast'?1400:3600;
    var started=Date.now();
    clearTimeout(bootTimer);
    clearInterval(bootProgressTimer);
    bootProgressTimer=setInterval(function(){
        var progress=Math.min(1,(Date.now()-started)/duration);
        var pct=Math.round(progress*100);
        if(fill)fill.style.width=pct+'%';
        if(percent)percent.textContent=String(pct).padStart(2,'0')+'%';
        var stage=Math.min(messages.length-1,Math.floor(progress*messages.length));
        if(status&&status.textContent!==messages[stage])status.textContent=messages[stage];
    },40);
    bootTimer=setTimeout(skipBootSequence,duration);
}
function skipBootSequence() {
    if(!bootActive)return;
    bootActive=false;
    clearTimeout(bootTimer);
    clearInterval(bootProgressTimer);
    clearTimeout(bootHoldTimer);
    var layer=document.getElementById('boot-layer');
    if(layer){
        layer.classList.remove('boot-holding');
        layer.style.opacity='0';
        var lock=document.getElementById('lock-screen');
        if(lock)lock.classList.add('active');
        setTimeout(function(){layer.style.display='none';},600);
        updateClock();
    }
}
document.addEventListener('pointerdown',function(e){
    var layer=document.getElementById('boot-layer');
    if(!(isMobile || e.pointerType==='touch')||!bootActive||!layer||
       !layer.classList.contains('boot-running')||!layer.contains(e.target))return;
    clearTimeout(bootHoldTimer);
    layer.classList.add('boot-holding');
    bootHoldTimer=setTimeout(function(){
        layer.classList.remove('boot-holding');
        skipBootSequence();
    },2500);
});
['pointerup','pointercancel','pointerleave'].forEach(function(type){
    document.addEventListener(type,function(){
        clearTimeout(bootHoldTimer);
        bootHoldTimer=null;
        var layer=document.getElementById('boot-layer');
        if(layer)layer.classList.remove('boot-holding');
    });
});


function showNotification(title,msg) {
    var c=document.getElementById('toast-container');if(!c)return;
    var tm=document.createElement('div');tm.className='toast-notification';
    var head=document.createElement('div');head.className='toast-header';
    var app=document.createElement('div');app.className='toast-app-info';
    var icon=document.createElement('div');icon.className='toast-icon';icon.textContent='•';
    var label=document.createElement('span');label.textContent='System';app.appendChild(icon);app.appendChild(label);head.appendChild(app);
    var close=document.createElement('span');close.className='toast-close';close.textContent='×';head.appendChild(close);
    var titleEl=document.createElement('div');titleEl.className='toast-title';titleEl.textContent=String(title||'Notification');
    var body=document.createElement('div');body.className='toast-body';body.textContent=String(msg||'');
    tm.appendChild(head);tm.appendChild(titleEl);tm.appendChild(body);c.appendChild(tm);
    setTimeout(function(){tm.classList.add('show');},100);
    tm.onclick=function(){tm.classList.remove('show');setTimeout(function(){tm.remove();},400);};close.onclick=tm.onclick;setTimeout(tm.onclick,6000);
}

var welcomeShown = false;
window.unlockSystem = function() {
    var scr = document.getElementById('lock-screen');
    scr.classList.add('slide-up');
    setTimeout(function() {
        scr.classList.remove('active');
        isDesktopActive = true;
        var sfxLauncher = document.getElementById('soundboard-launcher');
        if(sfxLauncher) sfxLauncher.style.display = 'flex';
        if(!welcomeShown) {
            showNotification(t('welcome') + ' nullsec V2', 'Workspace ready. No account required.');
            welcomeShown = true;
        }
    }, 600);
    resetIdle();
};

function updateClock() {
    var n = new Date();
    var dArr = ['SUNDAY','MONDAY','TUESDAY','WEDNESDAY','THURSDAY','FRIDAY','SATURDAY'];
    var mArr = ['JANUARY','FEBRUARY','MARCH','APRIL','MAY','JUNE','JULY','AUGUST','SEPTEMBER','OCTOBER','NOVEMBER','DECEMBER'];
    var hrs = n.getHours().toString().padStart(2, '0');
    var min = n.getMinutes().toString().padStart(2, '0');
    var dNum = n.getDate().toString().padStart(2, '0');
    var dName = dArr[n.getDay()];
    var yr = n.getFullYear();
    var lDay = document.getElementById('lock-day-large');
    var lDat = document.getElementById('lock-date');
    var lTim = document.getElementById('lock-time');
    var hDay = document.getElementById('lbl-day');
    if(lDay) lDay.innerText = dName;
    if(hDay) hDay.innerText = dName;
    if(lDat) lDat.innerText = dNum + ' ' + mArr[n.getMonth()] + ', ' + yr + '.';
    if(lTim) lTim.innerText = '- ' + hrs + ':' + min + ' -';
}
setInterval(updateClock, 1000);

var idleTime = 0;
function resetIdle() { idleTime = 0; }
document.addEventListener('pointermove', resetIdle);
document.addEventListener('pointerdown', resetIdle);
document.addEventListener('keypress', resetIdle);

setInterval(function() {
    idleTime++;
    var scr = document.getElementById('lock-screen');
    if(sysConfig.idleLock && idleTime >= 180 && !scr.classList.contains('active') && !bootActive) {
        if(isMediaPlaying) idleTime = 0;
        else {
            isDesktopActive = false;
            scr.classList.remove('slide-up');
            scr.classList.add('active');
        }
    }
}, 1000);

window.launchLastPlayed = function() { toggleApp('files'); };
window.resumeSpotify = function() { toggleApp('term'); };
window.openUpdateLog = function() {
    var u = document.getElementById('update-modal');
    if(u && u.showModal) u.showModal();
    else if(u) u.style.display = 'flex';
};

function updateSidebarData() {
    try {
        var ps = JSON.parse(SafeStorage.local.getItem('ps_purchased'));
        if(ps && ps.length > 0) document.getElementById('last-game-name').innerText = "PS5 Library Ready";
        var sp = JSON.parse(SafeStorage.local.getItem('cinify_cache'));
        if(sp) {
            var k = Object.keys(sp);
            if(k.length > 0) {
                document.getElementById('spotify-track-name').innerText = sp[k[k.length-1]].title || "Liked Song";
                if(sp[k[k.length-1]].cover) document.getElementById('spotify-album-art').src = sp[k[k.length-1]].cover;
            }
        }
    } catch(e) {}
}
setInterval(updateSidebarData, 5000);


function toggleApp(id) {
    if(id==='soundboard'){toggleSoundboardOverlay();return;}
    if(!APPS[id])return;
    var w = document.getElementById('win-' + id);
    if(w) {
        if(w.classList.contains('minimized')) {
            w.classList.remove('minimized');
            w.classList.add('active');
            w.style.zIndex = ++highestZ;
            activeWindowId = id;
            startImmersiveMode(w);
        } else if(activeWindowId === id) {
            minimizeWindow(id);
        } else {
            w.style.zIndex = ++highestZ;
            activeWindowId = id;
            startImmersiveMode(w);
        }
    } else {
        openWindow(id);
    }
}

function openWindow(id) {
    var m = document.getElementById('start-menu');
    if(m) {
        m.classList.remove('open');
        setTimeout(function(){ m.style.display='none'; }, 300);
    }
    var layer = document.getElementById('windows-layer');
    var win = document.getElementById('win-' + id);
    if(!win) {
        var dat = APPS[id] || {title: 'APP', path: 'about:blank'};
        win = document.createElement('div');
        win.id = 'win-' + id;
        win.className = 'window active header-visible';
        win.style.zIndex = ++highestZ;

        var iframeStr = dat.internal ? '<iframe id="frame-' + id + '"></iframe>' : '<iframe id="frame-' + id + '" src="' + dat.path + '"></iframe>';
        win.innerHTML = '<div class="win-header" onpointerdown="DragSystem.startWinDrag(event, \'' + id + '\')"><div class="win-title">' + dat.title + '</div><div class="win-controls"><div class="win-btn btn-min" onclick="minimizeWindow(\'' + id + '\')"></div><div class="win-btn btn-close" onclick="closeWindow(\'' + id + '\')"></div></div></div><div class="win-body">' + iframeStr + '</div>';
        layer.appendChild(win);

        if(dat.internal && id === 'settings') {
            var f = document.getElementById('frame-' + id);
            if(f) {
                var html = `
                <!DOCTYPE html>
                <html>
                <head>
                    <link href="https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;600;800&display=swap" rel="stylesheet">
                    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.1/css/all.min.css">
                    <style>
                        body { background: #050807; color: #7dffb0; font-family: 'JetBrains Mono', ui-monospace, monospace; padding: 25px; margin: 0; outline: none; text-shadow: 0 0 2px rgba(125,255,176,0.25); }
                        * { outline: none; -webkit-tap-highlight-color: transparent; }
                        body::after { content: ""; position: fixed; inset: 0; pointer-events: none; background: repeating-linear-gradient(to bottom, rgba(0,0,0,0) 0 2px, rgba(0,0,0,0.18) 3px, rgba(0,0,0,0) 4px); }
                        h2 { border-bottom: 2px solid #0f2a20; padding-bottom: 10px; font-weight: 700; letter-spacing: 2px; color: #00ff9d; text-shadow: 0 0 10px rgba(0,255,157,0.5); }
                        h2::before { content: "> "; color: #3a7a5c; }
                        .setting-card { background: #0a1210; border: 1px solid #0f2a20; padding: 15px; margin-bottom: 12px; display: flex; justify-content: space-between; align-items: center; position: relative; }
                        .setting-card::before { content: ""; position: absolute; left: 0; top: 0; bottom: 0; width: 3px; background: #00ff9d; box-shadow: 0 0 10px #00ff9d; }
                        .setting-text { display: flex; flex-direction: column; }
                        .setting-text b { color: #00ff9d; font-size: 15px; }
                        .setting-text small { color: #3a7a5c; font-size: 13px; }
                        .switch { position: relative; display: inline-block; width: 40px; height: 20px; }
                        .switch input { opacity: 0; width: 0; height: 0; }
                        .slider { position: absolute; cursor: pointer; inset: 0; background-color: #0f2a20; transition: .3s; border: 1px solid #1a4a38; }
                        .slider:before { position: absolute; content: ""; height: 12px; width: 12px; left: 3px; bottom: 3px; background-color: #3a7a5c; transition: .3s; }
                        input:checked + .slider { background-color: rgba(0,255,157,0.15); border-color: #00ff9d; }
                        input:checked + .slider:before { transform: translateX(18px); background-color: #00ff9d; box-shadow: 0 0 8px #00ff9d; }
                        input[type="text"], select { background: #0b1411; color: #00ff9d; border: 1px solid #1a4a38; padding: 6px 10px; font-family: inherit; }
                        input:focus, select:focus { border-color: #00ff9d; box-shadow: 0 0 10px rgba(0,255,157,0.35); }
                        .lang-card { flex-direction: column; align-items: stretch; gap: 12px; }
                        .lang-card .setting-text { margin-bottom: 4px; }
                        .lang-card select { width: 100%; font-size: 13px; letter-spacing: 1px; padding: 10px 12px; }
                    </style>
                </head>
                <body>
                    <h2>SYSTEM CONFIGURATION</h2>
                    <div class="setting-card lang-card">
                        <div class="setting-text">
                            <b>Language</b>
                            <small>Choose the interface language</small>
                        </div>
                        <select id="lang-select" onchange="window.parent.setLang(this.value)"></select>
                    </div>
                    <div class="setting-card">
                        <div class="setting-text"><b>Optimized Background</b><small>Disables matrix rain</small></div>
                        <label class="switch"><input type="checkbox" id="chk-bg" onchange="window.parent.updateSysSetting('optBg',this.checked)"><span class="slider"></span></label>
                    </div>
                    <div class="setting-card">
                        <div class="setting-text"><b>Interactive Background</b><small>Matrix drops react to your mouse and break around the pointer. May use extra graphics performance.</small></div>
                        <label class="switch"><input type="checkbox" id="chk-interactive-bg" onchange="window.parent.updateSysSetting('interactiveBg',this.checked)"><span class="slider"></span></label>
                    </div>
                    <div class="setting-card">
                        <div class="setting-text"><b>Face Background</b><small>Particle face layer behind desktop</small></div>
                        <label class="switch"><input type="checkbox" id="chk-facebg" onchange="window.parent.toggleFaceBg(this.checked)"><span class="slider"></span></label>
                    </div>
                    
                    <div class="setting-card">
                        <div class="setting-text"><b>Startup Mode</b><small>Choose how Nullsec starts</small></div>
                        <select id="boot-mode-select" onchange="window.parent.updateSysSetting('bootMode',this.value)">
                            <option value="full">Full Boot</option>
                            <option value="fast">Fast Boot</option>
                            <option value="lock">Lock Screen Only</option>
                        </select>
                    </div>
                    <div class="setting-card" style="display:block">
                        <div class="setting-text"><b>Spoofing Tab</b><small>Changes this NULLSEC browser tab's displayed name and icon. The website address stays the same.</small></div>
                        <div id="tab-spoof-list" style="display:grid;gap:7px;margin:10px 0"></div>
                        <button type="button" onclick="openTabSpoofForm()" style="padding:9px 13px;background:#10271d;color:#7dffb0;border:1px solid #1a4a38;cursor:pointer">+ Add section</button>
                    </div>
                    <div id="tab-spoof-modal" style="display:none;position:fixed;inset:0;z-index:9999;background:#000b;align-items:center;justify-content:center;padding:16px">
                        <div style="width:min(420px,100%);background:#08110d;border:1px solid #00ff9d;padding:18px;box-shadow:0 0 24px #00ff9d33">
                            <h3 style="color:#7dffb0;margin-bottom:14px">NEW TAB PROFILE</h3>
                            <label style="display:block;color:#9ab7a6;font-size:12px;margin:9px 0 5px">Name of the tab</label>
                            <input id="tab-spoof-name" type="text" maxlength="48" placeholder="Example: My Workspace" style="width:100%;padding:10px;background:#0b1411;color:#7dffb0;border:1px solid #1a4a38">
                            <label style="display:block;color:#9ab7a6;font-size:12px;margin:12px 0 5px">Link tab</label>
                            <input id="tab-spoof-url" type="url" placeholder="https://chatgpt.com" style="width:100%;padding:10px;background:#0b1411;color:#7dffb0;border:1px solid #1a4a38">
                            <small style="display:block;color:#7a9285;margin:9px 0">The link is used to find that site's favicon. It will not navigate away from NULLSEC or change the address bar.</small>
                            <div style="display:flex;gap:8px;justify-content:flex-end;margin-top:15px">
                                <button type="button" onclick="closeTabSpoofForm()" style="padding:9px 13px;background:#17221c;color:#b5c9bd;border:1px solid #314438">Cancel</button>
                                <button type="button" onclick="saveTabSpoofProfile()" style="padding:9px 13px;background:#0c3927;color:#7dffb0;border:1px solid #00ff9d">Save profile</button>
                            </div>
                        </div>
                    </div>
                    <div class="setting-card">
                        <div class="setting-text"><b>Idle Lock Screen</b><small>Locks system when away for 3 minutes</small></div>
                        <label class="switch"><input type="checkbox" id="chk-idle" onchange="window.parent.updateSysSetting('idleLock',this.checked)"><span class="slider"></span></label>
                    </div>
                    
                    
                    
                    <script>
                        var prefs = window.parent.sysConfig;
                        document.getElementById('chk-bg').checked = prefs.optBg;
                        document.getElementById('chk-interactive-bg').checked = prefs.interactiveBg !== false;
                        document.getElementById('boot-mode-select').value = prefs.bootMode || 'full';
                        document.getElementById('chk-idle').checked = prefs.idleLock;
                        if(window.parent.renderTabSpoofProfiles) window.parent.renderTabSpoofProfiles(document.getElementById('tab-spoof-list'));
                        function openTabSpoofForm(){document.getElementById('tab-spoof-modal').style.display='flex';}
                        function closeTabSpoofForm(){document.getElementById('tab-spoof-modal').style.display='none';}
                        function saveTabSpoofProfile(){
                            var name=document.getElementById('tab-spoof-name').value.trim(),url=document.getElementById('tab-spoof-url').value.trim();
                            if(!name||!url){alert('Enter both a tab name and a link.');return;}
                            if(!window.parent.saveTabSpoofProfile(name,url)){alert('Use a valid HTTP or HTTPS link. You can save up to 10 profiles.');return;}
                            document.getElementById('tab-spoof-name').value='';document.getElementById('tab-spoof-url').value='';
                            closeTabSpoofForm();window.parent.renderTabSpoofProfiles(document.getElementById('tab-spoof-list'));
                        }

                        (function() {
                            var sel = document.getElementById('lang-select');
                            if(!sel) return;
                            var langs = window.parent.NullsecLang ? window.parent.NullsecLang.list() : [];
                            var current = window.parent.NullsecLang ? window.parent.NullsecLang.get() : 'en';
                            langs.forEach(function(l) {
                                var opt = document.createElement('option');
                                opt.value = l.code;
                                opt.textContent = l.name + ' (' + l.native + ')  ·  ' + l.speakers;
                                if(l.code === current) opt.selected = true;
                                sel.appendChild(opt);
                            });
                        })();

                        (function() {
                            var chk = document.getElementById('chk-facebg');
                            if(!chk) return;
                            if(window.parent.NullsecFaceBG) {
                                chk.checked = window.parent.NullsecFaceBG.isEnabled();
                            }
                        })();

                        <\/script>
                </body>
                </html>`;
                f.srcdoc = html;
            }
        }
    } else {
        win.classList.remove('minimized');
        win.classList.add('active');
        win.style.zIndex = ++highestZ;
    }
    activeWindowId = id;
    startImmersiveMode(win);
}

function closeWindow(id) {
    var w = document.getElementById('win-' + id);
    if(w) w.remove();
    if(activeWindowId === id) activeWindowId = null;
    endImmersiveMode();
}

function minimizeWindow(id) {
    var w = document.getElementById('win-' + id);
    if(w) {
        w.classList.add('minimized');
        w.classList.remove('active');
        if(activeWindowId === id) activeWindowId = null;
    }
    endImmersiveMode();
}

function startImmersiveMode(win) {
    document.getElementById('dock-container').classList.add('dock-hidden');
    win.classList.remove('header-visible');
}

function endImmersiveMode() {
    var aw = document.querySelectorAll('.window.active:not(.minimized)');
    if(aw.length === 0) {
        document.getElementById('dock-container').classList.remove('dock-hidden');
        activeWindowId = null;
    } else {
        var tEl = aw[aw.length - 1];
        activeWindowId = tEl.id.replace('win-', '');
        tEl.style.zIndex = ++highestZ;
        startImmersiveMode(tEl);
    }
}

var dockTimer;
var dEl = document.getElementById('dock-container');
document.getElementById('bottom-trigger').addEventListener('mouseenter', function() {
    dEl.classList.remove('dock-hidden');
    clearTimeout(dockTimer);
});
dEl.addEventListener('mouseleave', function() {
    var aw = document.querySelectorAll('.window.active:not(.minimized)');
    if(aw.length > 0) dockTimer = setTimeout(function() { dEl.classList.add('dock-hidden'); }, 1000);
});
dEl.addEventListener('mouseenter', function() { clearTimeout(dockTimer); });

document.getElementById('top-trigger').addEventListener('mouseenter', function() {
    if(activeWindowId) {
        var w = document.getElementById('win-' + activeWindowId);
        if(w && !w.classList.contains('minimized')) w.classList.add('header-visible');
    }
});

document.addEventListener('mouseover', function(e) {
    if(e.target.closest('.win-header')) {
        if(activeWindowId) {
            var w = document.getElementById('win-' + activeWindowId);
            if(w) w.classList.add('header-visible');
        }
    } else if(activeWindowId && !e.target.closest('#top-trigger')) {
        var w = document.getElementById('win-' + activeWindowId);
        if(w) w.classList.remove('header-visible');
    }
});

var desktopLayout = [];
try { desktopLayout = JSON.parse(SafeStorage.local.getItem('cine_desktop_v2')) || []; } catch(e) { desktopLayout = []; }

function saveDesktop() {
    SafeStorage.local.setItem('cine_desktop_v2', JSON.stringify(desktopLayout));
    loadDesktop();
}

function loadDesktop() {
    var c = document.getElementById('desktop-area');
    var ex = document.querySelectorAll('.desktop-app');
    for(var j=0; j<ex.length; j++) ex[j].remove();

    desktopLayout.forEach(function(item, idx) {
        var d = document.createElement('div');
        d.className = 'desktop-app';
        d.style.left = item.x + 'px';
        d.style.top = item.y + 'px';
        d.setAttribute('data-idx', idx);

        if(item.type === 'folder') {
            var gHTML = '<div class="d-folder-grid">';
            var mx = item.apps.slice(0, 4);
            mx.forEach(function(a) { if(APPS[a]) gHTML += '<img src="' + APPS[a].icon + '">'; });
            gHTML += '</div>';
            if(!item.hideName) gHTML += '<div class="d-label">' + (item.customName || 'Folder') + '</div>';
            d.innerHTML = gHTML;
            d.onclick = function(ev) {
                if(DragSystem.isDragMove) return;
                ev.stopPropagation();
                if(!this.classList.contains('expanded-folder')) {
                    closeAllFolders();
                    expandFolder(this, item, idx);
                }
            };
        } else {
            var a = APPS[item.id];
            if(a) {
                var iSrc = item.customIcon || a.icon;
                var lbl = item.customName || a.title;
                var h = '<img src="' + iSrc + '" class="d-icon">';
                if(!item.hideName) h += '<div class="d-label">' + lbl + '</div>';
                d.innerHTML = h;
                d.ondblclick = function(ev) { ev.stopPropagation(); toggleApp(item.id); };
            }
        }

        d.onpointerdown = function(ev) {
            ev.stopPropagation();
            if(ev.button === 0) DragSystem.start(ev, d, 'desktop', idx);
        };
        d.oncontextmenu = function(ev) {
            ev.preventDefault(); ev.stopPropagation();
            hideAllCtx();
            var m = document.getElementById('app-context-menu');
            if(m) {
                m.style.display = 'block';
                m.style.left = ev.pageX + 'px';
                m.style.top = ev.pageY + 'px';
                m.setAttribute('data-target-idx', idx);
            }
        };
        c.appendChild(d);
    });
}

function expandFolder(el, dat, idx) {
    el.classList.add('expanded-folder');
    var h = '<div class="folder-header">' + (dat.customName || 'Folder') + ' <i class="fas fa-times" onclick="closeAllFolders(event)"></i></div>';
    h += '<div class="folder-grid-expanded">';
    for(var k=0; k<dat.apps.length; k++) {
        var aId = dat.apps[k];
        var info = APPS[aId];
        if(info) h += '<div class="f-app" onclick="event.stopPropagation(); toggleApp(\'' + aId + '\')"><img src="' + info.icon + '"><span>' + info.title + '</span></div>';
    }
    h += '</div>';
    el.innerHTML = h;

    setTimeout(function() {
        var rect = el.getBoundingClientRect();
        var sibs = document.querySelectorAll('.desktop-app:not(.expanded-folder)');
        for(var s=0; s<sibs.length; s++) {
            var sib = sibs[s];
            var sr = sib.getBoundingClientRect();
            if(!(rect.right < sr.left || rect.left > sr.right || rect.bottom < sr.top || rect.top > sr.bottom)) {
                var push = (rect.bottom - sr.top) + 20;
                sib.style.transform = 'translateY(' + push + 'px)';
                sib.setAttribute('data-pushed', 'true');
            }
        }
    }, 50);
}

function closeAllFolders(ev) {
    if(ev) ev.stopPropagation();
    var op = document.querySelectorAll('.expanded-folder');
    if(op.length === 0) return;
    for(var i=0; i<op.length; i++) op[i].classList.remove('expanded-folder');
    var push = document.querySelectorAll('.desktop-app[data-pushed="true"]');
    for(var j=0; j<push.length; j++) {
        push[j].style.transform = '';
        push[j].removeAttribute('data-pushed');
    }
    setTimeout(loadDesktop, 250);
}

function setupAppContextMenu() {
    var m = document.getElementById('app-context-menu');
    if(!m) return;
    m.innerHTML = `
        <li class="ctx-item" id="ctx-rename" role="menuitem" tabindex="0"><i class="fas fa-edit fa-fw" aria-hidden="true"></i> Rename</li>
        <li class="ctx-item" id="ctx-hidename" role="menuitem" tabindex="0"><i class="fas fa-eye-slash fa-fw" aria-hidden="true"></i> Toggle Name</li>
        <li class="ctx-item" id="ctx-changeicon" role="menuitem" tabindex="0"><i class="fas fa-image fa-fw" aria-hidden="true"></i> Change Icon</li>
        <li class="ctx-separator" role="separator"></li>
        <li class="ctx-item" id="ctx-delete" role="menuitem" tabindex="0"><i class="fas fa-trash fa-fw" style="color:#aaa;" aria-hidden="true"></i> Remove</li>
    `;

    document.getElementById('ctx-rename').onclick = function() {
        var i = m.getAttribute('data-target-idx');
        var nm = prompt("Enter new name:", desktopLayout[i].customName || "");
        if(nm !== null) {
            desktopLayout[i].customName = nm.trim() === "" ? "App" : nm;
            saveDesktop();
        }
        m.style.display = 'none';
    };

    document.getElementById('ctx-hidename').onclick = function() {
        var i = m.getAttribute('data-target-idx');
        desktopLayout[i].hideName = !desktopLayout[i].hideName;
        saveDesktop();
        m.style.display = 'none';
    };

    document.getElementById('ctx-changeicon').onclick = function() {
        var i = m.getAttribute('data-target-idx');
        var url = prompt("Enter image URL for custom icon:");
        if(url) { desktopLayout[i].customIcon = url; saveDesktop(); }
        m.style.display = 'none';
    };

    document.getElementById('ctx-delete').onclick = function() {
        var i = m.getAttribute('data-target-idx');
        desktopLayout.splice(i, 1);
        saveDesktop();
        m.style.display = 'none';
    };
}

document.addEventListener('contextmenu', function(e) {
    var ids = ['desktop-area', 'windows-layer', 'matrix-rain', 'snow-fx', 'right-sidebar'];
    if(ids.includes(e.target.id) || e.target.tagName === 'BODY' || e.target.closest('#right-sidebar')) {
        e.preventDefault();
        hideAllCtx();
        var m = document.getElementById('desktop-context-menu');
        if(m) {
            m.style.display = 'block';
            var x = e.pageX, y = e.pageY;
            if(x + 200 > window.innerWidth) x = window.innerWidth - 200;
            if(y + 100 > window.innerHeight) y = window.innerHeight - 100;
            m.style.left = x + 'px';
            m.style.top = y + 'px';
        }
    }
});

var DragSystem = {
    dragging: false, startPos: {x:0,y:0}, sourceType: null, sourceEl: null,
    idx: null, appId: null, proxy: document.getElementById('drag-proxy'),
    pImg: document.getElementById('proxy-img'), badge: document.getElementById('folder-badge'),

    init: function() {
        window.addEventListener('pointermove', function(e) { DragSystem.move(e); });
        window.addEventListener('pointerup', function(e) { DragSystem.end(e); });
    },

    start: function(e, el, type, id) {
        this.startPos = {x: e.clientX, y: e.clientY};
        this.sourceType = type; this.sourceEl = el; this.isDragMove = false;
        if(type === 'drawer' || type === 'dock') this.appId = id;
        else if(type === 'desktop') { this.idx = id; this.sourceEl.style.opacity = '0.5'; }
    },

    startWinDrag: function(e, id) {
        this.startPos = {x: e.clientX, y: e.clientY};
        this.sourceType = 'window'; this.sourceEl = document.getElementById('win-' + id);
        this.isDragMove = false;
    },

    move: function(e) {
        if(!this.sourceEl) return;
        var dx = Math.abs(e.clientX - this.startPos.x);
        var dy = Math.abs(e.clientY - this.startPos.y);
        if(dx > 3 || dy > 3) {
            this.dragging = true; this.isDragMove = true;
            if(this.sourceType === 'desktop' || this.sourceType === 'drawer' || this.sourceType === 'dock') {
                if(this.sourceType === 'drawer') toggleAppDrawer();
                this.proxy.style.display = 'block';
                this.proxy.style.left = (e.clientX - 25) + 'px';
                this.proxy.style.top = (e.clientY - 25) + 'px';
                if(this.sourceType === 'drawer' || this.sourceType === 'dock') {
                    if(APPS[this.appId]) this.pImg.src = APPS[this.appId].icon;
                } else {
                    var itm = desktopLayout[this.idx];
                    if(itm.type === 'app') {
                        if(APPS[itm.id]) this.pImg.src = APPS[itm.id].icon;
                    } else {
                        this.pImg.src = '';
                        this.badge.style.display = 'flex';
                        this.badge.innerText = itm.apps.length;
                    }
                }
            }
        }
    },

    end: function(e) {
        if(!this.sourceEl) return;
        if(!this.isDragMove && this.sourceType === 'desktop') { this.reset(); return; }
        if(!this.dragging) { this.reset(); return; }

        if(this.sourceType === 'desktop' || this.sourceType === 'drawer' || this.sourceType === 'dock') {
            var nx = Math.round((e.clientX - 40) / 90) * 90;
            var ny = Math.round((e.clientY - 40) / 100) * 100;
            if(e.clientY > window.innerHeight - 80) {
                if(this.sourceType === 'desktop') desktopLayout.splice(this.idx, 1);
            } else {
                var tIdx = -1;
                var aAll = document.querySelectorAll('.desktop-app');
                for(var i=0; i<aAll.length; i++) {
                    if(aAll[i] !== this.sourceEl) {
                        var r = aAll[i].getBoundingClientRect();
                        if(e.clientX > r.left && e.clientX < r.right && e.clientY > r.top && e.clientY < r.bottom) tIdx = aAll[i].dataset.idx;
                    }
                }
                if(tIdx > -1) {
                    var targ = desktopLayout[tIdx];
                    var drp = (this.sourceType === 'drawer' || this.sourceType === 'dock') ? [this.appId] : (desktopLayout[this.idx].type === 'app' ? [desktopLayout[this.idx].id] : desktopLayout[this.idx].apps);
                    if(targ.type === 'app') {
                        targ.type = 'folder';
                        targ.apps = [targ.id].concat(drp);
                        delete targ.id;
                    } else {
                        targ.apps.push.apply(targ.apps, drp);
                    }
                    if(this.sourceType === 'desktop') desktopLayout.splice(this.idx, 1);
                } else {
                    if(this.sourceType === 'drawer' || this.sourceType === 'dock') {
                        desktopLayout.push({type: 'app', id: this.appId, x: nx, y: ny});
                    } else {
                        desktopLayout[this.idx].x = nx;
                        desktopLayout[this.idx].y = ny;
                    }
                }
            }
            saveDesktop();
        }
        this.reset();
    },

    reset: function() {
        this.dragging = false;
        if(this.sourceEl) this.sourceEl.style.opacity = '1';
        this.sourceEl = null;
        this.proxy.style.display = 'none';
        this.badge.style.display = 'none';
    }
};
DragSystem.init();

window.toggleDesktopSize = function(l) {
    if(l) document.getElementById('desktop-area').classList.add('desktop-large-mode');
    else document.getElementById('desktop-area').classList.remove('desktop-large-mode');
    document.getElementById('desktop-context-menu').style.display = 'none';
};

var sInp = document.getElementById('start-search-input');
if(sInp) {
    sInp.addEventListener('keydown', function(e) {
        if(e.key === 'Enter') { this.value = ""; this.blur(); }
    });
}

function toggleStartMenu() {
    var sm = document.getElementById('start-menu');
    if(sm.classList.contains('open')) {
        sm.classList.remove('open');
        setTimeout(function(){ sm.style.display='none'; }, 300);
    } else {
        sm.style.display = 'flex';
        setTimeout(function(){ sm.classList.add('open'); }, 10);
    }
}

document.addEventListener('click', function(e) {
    var sm = document.getElementById('start-menu');
    if(sm && !sm.contains(e.target) && !e.target.closest('.dock-item')) {
        sm.classList.remove('open');
        setTimeout(function(){ sm.style.display='none'; }, 300);
    }
});

var MODES = ['FAST', 'THINKING', 'LIVE'];
var cMode = 0;
var isCiriActive = false;
var holdTimer = null;
var hasBootCiri = false;

function checkApiKey(){var st=document.getElementById('status-text'),si=document.getElementById('status-icon');if(st){st.textContent='LOCAL';st.className='secure';}if(si){si.textContent='●';si.setAttribute('aria-label','Local Ollama endpoint');}}
checkApiKey();
var CIRI_ENDPOINT='http://127.0.0.1:11434/api/chat',CIRI_MODEL=sysConfig.aiModel||'smollm2:135m-instruct-q3_K_S',CIRI_MODES=['FAST','THINKING','HOMEWORK'],ciriModeIndex=0,ciriBusy=false,ciriHistory=[];
try{ciriHistory=JSON.parse(SafeStorage.local.getItem('nullsec_ciri_history_v1')||'[]');if(!Array.isArray(ciriHistory))ciriHistory=[];}catch(e){ciriHistory=[];}
function addCiriMessage(role,content){var area=document.getElementById('chat-history');if(!area)return;var n=document.createElement('div');n.className='message '+(role==='user'?'user':'ciri');n.setAttribute('role','article');n.textContent=String(content||'');area.appendChild(n);area.scrollTop=area.scrollHeight;}
function renderCiriHistory(){var a=document.getElementById('chat-history');if(!a)return;a.textContent='';if(!ciriHistory.length)addCiriMessage('assistant','I am Ciri, Nullsec’s local AI assistant. Ask questions, request explanations, or work through homework. This build uses Ollama on this device.');else ciriHistory.slice(-30).forEach(function(m){addCiriMessage(m.role,m.content);});}
function persistCiriHistory(){ciriHistory=ciriHistory.slice(-30);SafeStorage.local.setItem('nullsec_ciri_history_v1',JSON.stringify(ciriHistory));}
window.cycleMode=function(){ciriModeIndex=(ciriModeIndex+1)%CIRI_MODES.length;var e=document.getElementById('mode-toggle');if(e)e.textContent=CIRI_MODES[ciriModeIndex];};
window.clearCiriConversation=function(){ciriHistory=[];persistCiriHistory();renderCiriHistory();};
window.handleSend=async function(){var i=document.getElementById('chat-input'),o=document.getElementById('action-orb'),p=i?i.value.trim():'';if(!p||ciriBusy)return;ciriBusy=true;if(i){i.value='';i.disabled=true;i.style.height='';}ciriHistory.push({role:'user',content:p});persistCiriHistory();addCiriMessage('user',p);if(o)o.classList.add('thinking');var mode=CIRI_MODES[ciriModeIndex],guide=mode==='HOMEWORK'?'Teach homework step by step and explain why each step works.':mode==='THINKING'?'Be structured, careful, and clear about uncertainty.':'Be concise, practical, and accurate.';var messages=[{role:'system',content:'You are Ciri, a general assistant. Help with conversations, homework, explanations, coding, and everyday tasks. '+guide}].concat(ciriHistory.slice(-20));try{var res=await fetch(CIRI_ENDPOINT,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({model:CIRI_MODEL,messages:messages,stream:false})});if(!res.ok)throw Error('Ollama HTTP '+res.status);var data=await res.json(),answer=data&&data.message&&data.message.content?data.message.content.trim():'';if(!answer)throw Error('Empty model response');ciriHistory.push({role:'assistant',content:answer});persistCiriHistory();addCiriMessage('assistant',answer);}catch(err){var msg='Cannot connect to local Ollama at 127.0.0.1:11434. Start Ollama on this device and install '+CIRI_MODEL+'. On a hosted site, localhost means the visitor’s own device. '+err.message;ciriHistory.push({role:'assistant',content:msg});persistCiriHistory();addCiriMessage('assistant',msg);}finally{ciriBusy=false;if(i){i.disabled=false;i.focus();}if(o)o.classList.remove('thinking');}};
window.openCiri=function(){document.body.classList.add('ciri-active');isCiriActive=true;var i=document.getElementById('chat-input');if(!hasBootCiri){var b=document.getElementById('ciri-boot-screen');if(b)b.style.display='flex';setTimeout(function(){var e=document.getElementById('boot-ciri-text');if(e)e.classList.add('typing');},100);setTimeout(function(){var e=document.getElementById('boot-sub-text');if(e)e.classList.add('show');},400);setTimeout(function(){var e=document.getElementById('boot-loader');if(e)e.style.opacity='1';},650);setTimeout(function(){var e=document.getElementById('boot-status-text');if(e)e.textContent='Ready for local connection';var sp=document.getElementById('boot-spinner');if(sp)sp.style.display='none';setTimeout(function(){if(b){b.style.opacity='0';b.style.filter='blur(8px)';}setTimeout(function(){if(b)b.style.display='none';hasBootCiri=true;if(i)i.focus();},500);},400);},850);}else if(i)i.focus();};
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',renderCiriHistory);else renderCiriHistory();
var ci=document.getElementById('chat-input');if(ci)ci.addEventListener('keydown',function(e){if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();window.handleSend();}});


window.autoGrow = function(el) { el.style.height = "5px"; el.style.height = (el.scrollHeight) + "px"; };

window.addEventListener('keydown',function(e){if(e.altKey&&(e.code==='KeyS'||e.key.toLowerCase()==='s')&&!holdTimer&&!isCiriActive)holdTimer=setTimeout(window.openCiri,900);else if(e.code==='Escape'&&isCiriActive)closeCiri();});
window.addEventListener('keyup', function(e) {
    if(e.code === 'KeyS' || e.key.toLowerCase() === 's' || e.key === 'Alt') {
        clearTimeout(holdTimer); holdTimer = null;
    }
});

window.closeCiri = function() {
    document.body.classList.remove('ciri-active');
    isCiriActive = false;
};

var aMedia = null;
var nHide;
var cNoti = document.getElementById('cine-noti');

function showNoti() {
    if(!cNoti) return;
    cNoti.classList.add('active'); cNoti.classList.remove('minimized');
    var rb = document.getElementById('restore-btn');
    if(rb) rb.classList.remove('visible');
    resetNH();
}

function hideNoti() {
    if(!cNoti) return;
    cNoti.classList.remove('active'); cNoti.classList.remove('minimized');
    var rb = document.getElementById('restore-btn');
    if(rb) rb.classList.remove('visible');
    clearTimeout(nHide);
}

function resetNH() {
    clearTimeout(nHide);
    if(cNoti && cNoti.classList.contains('active') && !cNoti.classList.contains('minimized')) {
        nHide = setTimeout(function() {
            cNoti.classList.add('minimized');
            setTimeout(function(){ var rb = document.getElementById('restore-btn'); if(rb) rb.classList.add('visible'); }, 300);
        }, 5000);
    }
}

if(cNoti) {
    cNoti.addEventListener('mouseenter', function(){ clearTimeout(nHide); });
    cNoti.addEventListener('mouseleave', resetNH);
    var mn = document.getElementById('minimize-noti-btn');
    if(mn) mn.onclick = function() {
        cNoti.classList.add('minimized');
        setTimeout(function(){ var rb = document.getElementById('restore-btn'); if(rb) rb.classList.add('visible'); }, 300);
    };
    var rbtn = document.getElementById('restore-btn');
    if(rbtn) rbtn.onclick = function() {
        this.classList.remove('visible');
        cNoti.classList.remove('minimized');
        resetNH();
    };
    var clbtn = document.getElementById('close-noti-btn');
    if(clbtn) clbtn.onclick = function() { if(aMedia) aMedia.pause(); hideNoti(); };
}

setInterval(function() {
    var fnd = null;
    var md = document.querySelectorAll('audio, video');
    for(var i=0; i<md.length; i++) {
        var m = md[i];
        if(!m.paused && !m.muted && m.volume > 0 ) fnd = m;
    }
    var ifr = document.querySelectorAll('iframe');
    for(var j=0; j<ifr.length; j++) {
        try {
            var idc = ifr[j].contentDocument || ifr[j].contentWindow.document;
            if(idc) {
                var imd = idc.querySelectorAll('audio, video');
                for(var k=0; k<imd.length; k++) {
                    if(!imd[k].paused && !imd[k].muted && imd[k].volume > 0) fnd = imd[k];
                }
            }
        } catch(e) {}
    }
    isMediaPlaying = !!fnd;
    if(fnd !== aMedia) {
        if(fnd) {
            aMedia = fnd; setupM(); showNoti();
            try { aMedia.volume = (sysConfig.termVolume / 100); } catch(e) {}
        } else { aMedia = null; hideNoti(); }
    }
    if(aMedia) {
        var ct = document.getElementById('current-time');
        if(ct) ct.textContent = fmtT(aMedia.currentTime);
        if(isFinite(aMedia.duration) && aMedia.duration > 0) {
            var pf = document.getElementById('progress-fill');
            if(pf) pf.style.width = ((aMedia.currentTime / aMedia.duration) * 100) + "%";
            var tt = document.getElementById('total-time');
            if(tt) tt.textContent = fmtT(aMedia.duration);
        }
    }
}, 1000);

function setupM() {
    if(!aMedia) return;
    var nt = document.getElementById('noti-title');
    if(nt) nt.innerText = aMedia.title || "Web Media Playing";
    var pp = document.getElementById('play-pause');
    if(pp) pp.onclick = function() { aMedia.paused ? aMedia.play() : aMedia.pause(); resetNH(); };
    aMedia.addEventListener('play', function() {
        var iPl = document.getElementById('icon-play');
        var iPa = document.getElementById('icon-pause');
        if(iPl) iPl.classList.add('hidden-svg');
        if(iPa) iPa.classList.add('visible-svg');
        showNoti();
    });
    aMedia.addEventListener('pause', function() {
        var iPl = document.getElementById('icon-play');
        var iPa = document.getElementById('icon-pause');
        if(iPl) { iPl.classList.remove('hidden-svg'); iPl.classList.add('visible-svg'); }
        if(iPa) { iPa.classList.remove('visible-svg'); iPa.classList.add('hidden-svg'); }
    });
    var sb = document.getElementById('skip-back');
    if(sb) sb.onclick = function() { if(isFinite(aMedia.currentTime)) aMedia.currentTime = Math.max(0, aMedia.currentTime - 15); resetNH(); };
    var sf = document.getElementById('skip-forward');
    if(sf) sf.onclick = function() { if(isFinite(aMedia.duration) && aMedia.duration > 0) aMedia.currentTime = Math.min(aMedia.duration, aMedia.currentTime + 15); resetNH(); };
    var pha = document.getElementById('progress-hit-area');
    if(pha) pha.onclick = function(e) {
        if(isFinite(aMedia.duration) && aMedia.duration > 0) {
            var r = this.getBoundingClientRect();
            var p = (e.clientX - r.left) / r.width;
            aMedia.currentTime = p * aMedia.duration;
        }
        resetNH();
    };
}

function fmtT(s) {
    if(isNaN(s) || !isFinite(s)) return "0:00";
    var m = Math.floor(s / 60);
    var se = Math.floor(s % 60);
    return m + ":" + se.toString().padStart(2, '0');
}

function drawFV() {
    requestAnimationFrame(drawFV);
    var cv = document.getElementById('visualizer');
    if(!cv) return;
    var cx = cv.getContext('2d');
    cv.width = cv.parentElement.clientWidth;
    cv.height = 14;
    var bL = 32;
    cx.clearRect(0, 0, cv.width, cv.height);
    var bW = (cv.width / bL) * 2;
    var xP = 0;
    for(var i=0; i<bL; i++) {
        var bH = aMedia && !aMedia.paused ? (Math.random() * cv.height) : 2;
        cx.fillStyle = "#00ff9d";
        cx.beginPath();
        cx.roundRect(xP, cv.height - bH, bW - 1.5, bH, 2);
        cx.fill();
        xP += bW;
    }
}
drawFV();

var fLT = performance.now();
var fFr = 0;
var fLC = 0;

function chkFps() {
    var nw = performance.now();
    fFr++;
    if(nw - fLT >= 1000) {
        var cFps = fFr;
        var fv = document.getElementById('fps-val');
        if(fv) fv.innerText = cFps;
        if(cFps <= 20) {
            fLC++;
            if(fLC >= 5 && !sysConfig.optBg) {
                sysConfig.optBg = true;
                SafeStorage.local.setItem('cine_sys_config', JSON.stringify(sysConfig));
                showNotification("System Optimized", "Low FPS detected. Matrix rain paused.");
            }
        } else { fLC = 0; }
        fFr = 0;
        fLT = nw;
    }
    requestAnimationFrame(chkFps);
}
requestAnimationFrame(chkFps);

/* ============================================================
   GAME CATALOG
   ============================================================ */
function getStoreData() {
    var games = [];
    var seen = {};

    function push(name, url, img) {
        if(!name || !url) return;
        var key = name.toLowerCase().replace(/[^a-z0-9]/g, '');
        if(seen[key]) return;
        seen[key] = true;
        games.push({ name: name, url: url, img: img || '' });
    }

    try {
        var custom = JSON.parse(SafeStorage.local.getItem('ps_custom') || '[]');
        for(var i = 0; i < custom.length; i++) {
            var c = custom[i];
            if(c.htmlContent) push(c.name, 'data:text/html;charset=utf-8,' + encodeURIComponent(c.htmlContent), c.img);
            else if(c.url) push(c.name, c.url, c.img);
        }
    } catch(e) {}

    var BUILTIN = [
        { name: "ULTRAKILL",        url: "https://script.google.com/macros/s/AKfycbw2YH3dPJE1XWPOXBnR4UOidr3vX8fgY0ZIyWj1Bmx9Lcty0e1bfUOYwPJ02lviN2Hb/exec?game=48.html" },
        { name: "Pizza Tower",      url: "https://cdn.jsdelivr.net/gh/NoahsAmazingTutoringHelp/Noahs-Calculus-Tutor@master/games/394.html" },
        { name: "Deltarune",        url: "https://cdn.jsdelivr.net/gh/NoahsAmazingTutoringHelp/Noahs-Calculus-Tutor@master/games/110.html" },
        { name: "Undertale",        url: "https://cdn.jsdelivr.net/gh/NoahsAmazingTutoringHelp/Noahs-Calculus-Tutor@master/games/91.html" },
        { name: "Balatro",          url: "https://cdn.jsdelivr.net/gh/NoahsAmazingTutoringHelp/Noahs-Calculus-Tutor@master/games/268.html" },
        { name: "Celeste",          url: "https://cdn.jsdelivr.net/gh/NoahsAmazingTutoringHelp/Noahs-Calculus-Tutor@master/games/147.html" },
        { name: "Terraria",         url: "https://cdn.jsdelivr.net/gh/NoahsAmazingTutoringHelp/Noahs-Calculus-Tutor@master/games/165.html" },
        { name: "Portal",           url: "https://cdn.jsdelivr.net/gh/NoahsAmazingTutoringHelp/Noahs-Calculus-Tutor@master/games/135.html" },
        { name: "Doom",             url: "https://cdn.jsdelivr.net/gh/NoahsAmazingTutoringHelp/Noahs-Calculus-Tutor@master/games/133.html" },
        { name: "Half Life",        url: "https://cdn.jsdelivr.net/gh/NoahsAmazingTutoringHelp/Noahs-Calculus-Tutor@master/games/190.html" },
        { name: "Superhot",         url: "https://cdn.jsdelivr.net/gh/NoahsAmazingTutoringHelp/Noahs-Calculus-Tutor@master/games/299.html" },
        { name: "Hollow Knight",    url: "https://script.google.com/macros/s/AKfycbw2YH3dPJE1XWPOXBnR4UOidr3vX8fgY0ZIyWj1Bmx9Lcty0e1bfUOYwPJ02lviN2Hb/exec?game=23.html" },
        { name: "OMORI",            url: "https://script.google.com/macros/s/AKfycbw2YH3dPJE1XWPOXBnR4UOidr3vX8fgY0ZIyWj1Bmx9Lcty0e1bfUOYwPJ02lviN2Hb/exec?game=290.html" },
        { name: "FNAF",             url: "https://cdn.jsdelivr.net/gh/NoahsAmazingTutoringHelp/Noahs-Calculus-Tutor@master/games/166.html" },
        { name: "Plants vs Zombies",url: "https://cdn.jsdelivr.net/gh/NoahsAmazingTutoringHelp/Noahs-Calculus-Tutor@master/games/197.html" },
        { name: "Getting Over It",  url: "https://script.google.com/macros/s/AKfycbw2YH3dPJE1XWPOXBnR4UOidr3vX8fgY0ZIyWj1Bmx9Lcty0e1bfUOYwPJ02lviN2Hb/exec?game=72.html" },
        { name: "Minecraft 1.12.1", url: "https://cdn.jsdelivr.net/gh/NoahsAmazingTutoringHelp/Noahs-Calculus-Tutor@master/games/164.html" },
        { name: "Friday Night Funkin", url: "https://cdn.jsdelivr.net/gh/NoahsAmazingTutoringHelp/Noahs-Calculus-Tutor@master/games/195.html" },
        { name: "Bendy and the Ink Machine", url: "https://script.google.com/macros/s/AKfycby_6uwHt90FuvgGfTLTHhveJVw0nEJ_bMxq8GTaA1KjFfpmu0g08RlArFt61GAw7WOw/exec?game=374" },
        { name: "Doki Doki Literature Club", url: "https://cdn.jsdelivr.net/gh/NoahsAmazingTutoringHelp/Noahs-Calculus-Tutor@master/games/73.html" }
    ];

    for(var i = 0; i < BUILTIN.length; i++) push(BUILTIN[i].name, BUILTIN[i].url, BUILTIN[i].img);

    return games;
}

/* ============================================================
   TERMINAL
   ============================================================ */
var termHistory = [];
var termHistoryIdx = -1;
var termBusy = false;
var COMMAND_DELAY = 800;
var termBuffer = '';
var termHiddenInput = null;
var termTypedSpan = null;
var termCursorEl = null;
var pendingPicker = null;

function openTerminal() {
    var existing = document.getElementById('win-terminal');
    if(existing) {
        if(existing.classList.contains('minimized')) {
            existing.classList.remove('minimized');
            existing.classList.add('active');
            existing.style.zIndex = ++highestZ;
            activeWindowId = 'terminal';
            startImmersiveMode(existing);
        } else if(activeWindowId === 'terminal') {
            minimizeWindow('terminal');
            return;
        } else {
            existing.style.zIndex = ++highestZ;
            activeWindowId = 'terminal';
            startImmersiveMode(existing);
        }
        focusTermHidden();
        return;
    }

    var layer = document.getElementById('windows-layer');
    var win = document.createElement('div');
    win.id = 'win-terminal';
    win.className = 'window active header-visible';
    win.style.zIndex = ++highestZ;

    win.innerHTML =
        '<div class="win-header" onpointerdown="DragSystem.startWinDrag(event, \'terminal\')">' +
            '<div class="win-title">TERMINAL</div>' +
            '<div class="win-controls">' +
                '<div class="win-btn btn-min" onclick="minimizeWindow(\'terminal\')"></div>' +
                '<div class="win-btn btn-close" onclick="closeWindow(\'terminal\')"></div>' +
            '</div>' +
        '</div>' +
        '<div class="win-body term-body" onclick="focusTermHidden()">' +
            '<div class="term-scroll" id="term-output"></div>' +
            '<input id="term-hidden-input" type="text" autocomplete="off" spellcheck="false" autocapitalize="off" autocorrect="off">' +
        '</div>';

    layer.appendChild(win);

    printTerm('nullsec OS Terminal v' + _devBuildVer, 'accent');
    printTerm('Type /help for a list of available commands.', 'dim');
    printTerm('');

    termHiddenInput = document.getElementById('term-hidden-input');
    termHiddenInput.addEventListener('keydown', onTermKeyDown);
    printPromptLine();

    activeWindowId = 'terminal';
    startImmersiveMode(win);
}

function focusTermHidden() {
    if(termHiddenInput && !termBusy) termHiddenInput.focus();
}

function printPromptLine() {
    var out = document.getElementById('term-output');
    if(!out) return;

    var line = document.createElement('div');
    line.className = 'term-line term-prompt-line';

    var promptSpan = document.createElement('span');
    promptSpan.className = 'term-prompt-text';
    promptSpan.textContent = 'nullsec@hub:~$ ';

    var typedSpan = document.createElement('span');
    typedSpan.className = 'term-typed-text';
    typedSpan.textContent = '';

    var cursor = document.createElement('span');
    cursor.className = 'term-cursor';

    line.appendChild(promptSpan);
    line.appendChild(typedSpan);
    line.appendChild(cursor);
    out.appendChild(line);

    termTypedSpan = typedSpan;
    termCursorEl = cursor;
    termBuffer = '';

    out.scrollTop = out.scrollHeight;
    setTimeout(focusTermHidden, 30);
}

function onTermKeyDown(e) {
    if(termBusy) { e.preventDefault(); return; }

    if(e.key === 'Enter') {
        e.preventDefault();
        var cmd = termBuffer.trim();
        if(cmd) {
            termHistory.push(cmd);
            termHistoryIdx = termHistory.length;
            finishPromptLine(cmd);
            handleTermSubmit(cmd);
        } else {
            finishPromptLine('');
            printPromptLine();
        }
    } else if(e.key === 'Backspace') {
        e.preventDefault();
        if(termBuffer.length > 0) {
            termBuffer = termBuffer.slice(0, -1);
            termTypedSpan.textContent = termBuffer;
        }
    } else if(e.key === 'ArrowUp') {
        e.preventDefault();
        if(termHistoryIdx > 0) {
            termHistoryIdx--;
            termBuffer = termHistory[termHistoryIdx];
            termTypedSpan.textContent = termBuffer;
        }
    } else if(e.key === 'ArrowDown') {
        e.preventDefault();
        if(termHistoryIdx < termHistory.length - 1) {
            termHistoryIdx++;
            termBuffer = termHistory[termHistoryIdx];
        } else {
            termHistoryIdx = termHistory.length;
            termBuffer = '';
        }
        termTypedSpan.textContent = termBuffer;
    } else if(e.key === 'l' && e.ctrlKey) {
        e.preventDefault();
        var out = document.getElementById('term-output');
        if(out) out.innerHTML = '';
        printPromptLine();
    } else if(e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) {
        e.preventDefault();
        termBuffer += e.key;
        termTypedSpan.textContent = termBuffer;
    }
}

function finishPromptLine(cmdText) {
    if(termCursorEl && termCursorEl.parentNode) termCursorEl.parentNode.removeChild(termCursorEl);
    if(termTypedSpan) termTypedSpan.textContent = cmdText;
    termTypedSpan = null;
    termCursorEl = null;
    termBuffer = '';
}

function handleTermSubmit(cmd) {
    termBusy = true;
    if(termHiddenInput) termHiddenInput.blur();

    var out = document.getElementById('term-output');
    var think = document.createElement('div');
    think.className = 'term-line term-thinking';
    think.innerHTML = '<span class="dots">processing</span>';
    out.appendChild(think);
    out.scrollTop = out.scrollHeight;

    setTimeout(function() {
        if(think && think.parentNode) think.parentNode.removeChild(think);
        runTermCommand(cmd);
        termBusy = false;
        printPromptLine();
    }, COMMAND_DELAY);
}

function printTerm(text, cls) {
    var out = document.getElementById('term-output');
    if(!out) return null;
    var line = document.createElement('div');
    line.className = 'term-line' + (cls ? ' term-' + cls : '');
    line.textContent = text;
    out.appendChild(line);
    out.scrollTop = out.scrollHeight;
    return line;
}

/* ---- fuzzy matching ---- */
function normalizeQuery(s) {
    return String(s || '').toLowerCase().replace(/[^a-z0-9\s]/g, ' ').replace(/\s+/g, ' ').trim();
}

function findExactGame(query) {
    var q = normalizeQuery(query);
    if(!q) return null;
    var all = getStoreData();
    for(var i = 0; i < all.length; i++) if(normalizeQuery(all[i].name) === q) return all[i];
    return null;
}

function similarityScore(title, query) {
    var t = normalizeQuery(title);
    var q = normalizeQuery(query);
    if(!t || !q) return 0;
    if(t === q) return 10000;
    if(t.indexOf(q) === 0) return 5000 + (q.length / t.length) * 500;
    if(t.indexOf(q) !== -1) return 3000 + (q.length / t.length) * 500;
    var qWords = q.split(' ');
    var tWords = t.split(' ');
    var matched = 0;
    for(var i = 0; i < qWords.length; i++) {
        for(var j = 0; j < tWords.length; j++) {
            if(tWords[j].indexOf(qWords[i]) === 0 || qWords[i].indexOf(tWords[j]) === 0) {
                matched++;
                break;
            }
        }
    }
    if(!matched) return 0;
    return 1000 + matched * 100 + (q.length / t.length) * 50;
}

function findSimilarGames(query, limit) {
    limit = limit || 4;
    var all = getStoreData();
    var scored = [];
    for(var i = 0; i < all.length; i++) {
        var s = similarityScore(all[i].name, query);
        if(s > 0) scored.push({ game: all[i], score: s });
    }
    scored.sort(function(a, b) { return b.score - a.score; });
    return scored.slice(0, limit).map(function(x) { return x.game; });
}

function findApp(query) {
    var q = normalizeQuery(query);
    if(!q) return null;
    for(var k in APPS) { if(normalizeQuery(k) === q) return k; }
    for(var k in APPS) { if(normalizeQuery(APPS[k].title) === q) return k; }
    for(var k in APPS) {
        var nt = normalizeQuery(APPS[k].title);
        if(nt.indexOf(q) !== -1 || q.indexOf(nt) !== -1) return k;
    }
    var qWords = q.split(' ');
    for(var k in APPS) {
        var tWords = normalizeQuery(APPS[k].title).split(' ');
        var allMatch = true;
        for(var i = 0; i < qWords.length; i++) {
            var p = qWords[i].length >= 2 ? qWords[i].substring(0, 2) : qWords[i];
            var found = false;
            for(var j = 0; j < tWords.length; j++) {
                if(tWords[j].indexOf(p) === 0) { found = true; break; }
            }
            if(!found && normalizeQuery(k).indexOf(p) === 0) found = true;
            if(!found) { allMatch = false; break; }
        }
        if(allMatch) return k;
    }
    return null;
}

/* ---- command dispatcher ---- */
function runTermCommand(raw) {
    var parts = raw.trim().split(/\s+/);
    var cmd = (parts[0] || '').toLowerCase();
    var args = parts.slice(1);

    if(pendingPicker) {
        var n = parseInt(cmd, 10);
        if(!isNaN(n) && n >= 1 && n <= pendingPicker.options.length) {
            var chosen = pendingPicker.options[n - 1];
            pendingPicker = null;
            printTerm('Selected: ' + chosen.name, 'accent');
            printTerm('Fetching content...', 'dim');
            runExe(chosen);
            return;
        }
        if(cmd === 'cancel' || cmd === 'exit' || cmd === 'quit') {
            pendingPicker = null;
            printTerm('Selection cancelled.', 'dim');
            return;
        }
        pendingPicker = null;
        printTerm('Invalid selection — picker cleared.', 'warn');
    }

    if(cmd.charAt(0) === '/') cmd = cmd.substring(1);

    switch(cmd) {
        case 'run':
        case 'launch':
        case 'open':
        case 'play':
            if(args.length === 0) {
                printTerm('Usage: /run <app>', 'warn');
                printTerm('       /run game <title>', 'warn');
                printTerm('Example: /run game ultra kill', 'dim');
                return;
            }
            if(args[0].toLowerCase() === 'game') {
                var query = args.slice(1).join(' ').trim();
                if(!query) { printTerm('Specify a game title.', 'warn'); return; }
                launchGameByTitle(query);
                return;
            }
            var joinedQuery = args.join(' ');
            var appFound = findApp(joinedQuery);
            if(appFound) {
                printTerm('Launching ' + APPS[appFound].title + '...', 'accent');
                toggleApp(appFound);
                return;
            }
            launchGameByTitle(joinedQuery);
            break;

        case 'games':
        case 'search':
            if(args.length === 0) {
                printTerm('Catalog contains ' + getStoreData().length + ' titles.', 'accent');
                printTerm('Usage: /games <query>', 'dim');
                return;
            }
            var q = args.join(' ');
            var exact = findExactGame(q);
            if(exact) {
                printTerm('Exact match: ' + exact.name, 'accent');
                printTerm('Launch with: /run game ' + exact.name, 'dim');
                return;
            }
            var similar = findSimilarGames(q, 4);
            if(!similar.length) {
                printTerm('No similar titles found for: ' + q, 'warn');
                return;
            }
            printTerm('Similar titles:', 'accent');
            similar.forEach(function(g, i) { printTerm('  ' + (i + 1) + '. ' + g.name, 'dim'); });
            printTerm('Type a number to launch.', 'dim');
            pendingPicker = { query: q, options: similar };
            break;

        case 'list':
            var all = getStoreData();
            if(!all.length) { printTerm('No games loaded yet.', 'warn'); return; }
            var page = parseInt(args[0], 10);
            if(isNaN(page) || page < 1) page = 1;
            var perPage = 20;
            var start = (page - 1) * perPage;
            var slice = all.slice(start, start + perPage);
            if(!slice.length) { printTerm('No more pages.', 'warn'); return; }
            printTerm('Catalog page ' + page + ' (' + all.length + ' total):', 'accent');
            slice.forEach(function(g) { printTerm('  ' + g.name, 'dim'); });
            if(start + perPage < all.length) printTerm('Next page: /list ' + (page + 1), 'dim');
            break;

        case 'facebg':
        case 'face':
            if(!window.NullsecFaceBG) {
                printTerm('FaceBG module not loaded.', 'warn');
                return;
            }
            if(args.length === 0) {
                printTerm('FaceBG is ' + (window.NullsecFaceBG.isEnabled() ? 'ON' : 'OFF'), 'accent');
                printTerm('Usage: /facebg on | off | toggle', 'dim');
                return;
            }
            var mode = args[0].toLowerCase();
            if(mode === 'on') {
                window.NullsecFaceBG.enable();
                printTerm('FaceBG enabled.', 'accent');
            } else if(mode === 'off') {
                window.NullsecFaceBG.disable();
                printTerm('FaceBG disabled.', 'accent');
            } else if(mode === 'toggle') {
                window.NullsecFaceBG.toggle();
                printTerm('FaceBG ' + (window.NullsecFaceBG.isEnabled() ? 'enabled' : 'disabled') + '.', 'accent');
            } else {
                printTerm('Usage: /facebg on | off | toggle', 'warn');
            }
            break;
        case 'help':
            printTerm('AVAILABLE COMMANDS:', 'accent');
            printTerm('  /run <app>            Launch an app');
            printTerm('  /run game <title>     Launch a game');
            printTerm('  /games <query>        Find similar titles');
            printTerm('  /list [page]          List every game');
            printTerm('  /facebg on|off        Toggle face background');
            printTerm('  /close [app]          Close a window');
            printTerm('  /apps                 List installed apps');
            printTerm('  /volume <0-100>       Set master volume');
            printTerm('  /brightness <0-100>   Set screen brightness');
            printTerm('  /lock                 Lock the screen');
            printTerm('  /reload               Reload the OS');
            printTerm('  /clear                Clear the terminal');
            printTerm('  /reset                Reset volume + brightness');
            printTerm('  /date                 Show current date');
            printTerm('  /time                 Show current time');
            printTerm('  /whoami               Show current user');
            printTerm('  /about                About nullsec');
            printTerm('  /echo <text>          Echo text back');
            printTerm('  /logout               Sign out and reload');
            printTerm('');
            printTerm('Examples: /run game ultra kill', 'dim');
            break;

        case 'close':
            if(args.length === 0) {
                printTerm('Closing terminal...', 'dim');
                setTimeout(function(){ closeWindow('terminal'); }, 250);
                return;
            }
            var q2 = args.join(' ').toLowerCase();
            var f2 = findApp(q2);
            if(f2 && document.getElementById('win-' + f2)) {
                closeWindow(f2);
                printTerm('Closed ' + APPS[f2].title, 'accent');
            } else printTerm('No open window for: ' + q2, 'warn');
            break;

        case 'apps':
            printTerm('INSTALLED APPS:', 'accent');
            for(var k in APPS) {
                var pin = APPS[k].pinned ? ' ●' : '  ';
                printTerm('  [' + k + ']' + pin + ' ' + APPS[k].title);
            }
            break;

        case 'volume':
        case 'vol':
            if(args.length === 0) { printTerm('Current volume: ' + sysConfig.termVolume + '%', 'accent'); return; }
            var v = parseInt(args[0], 10);
            if(isNaN(v) || v < 0 || v > 100) { printTerm('Volume 0-100', 'warn'); return; }
            sysConfig.termVolume = v;
            SafeStorage.local.setItem('cine_sys_config', JSON.stringify(sysConfig));
            applyVolume();
            printTerm('Volume → ' + v + '%', 'accent');
            break;

        case 'brightness':
        case 'bright':
            if(args.length === 0) { printTerm('Current brightness: ' + sysConfig.termBrightness + '%', 'accent'); return; }
            var b = parseInt(args[0], 10);
            if(isNaN(b) || b < 0 || b > 100) { printTerm('Brightness 0-100', 'warn'); return; }
            sysConfig.termBrightness = b;
            SafeStorage.local.setItem('cine_sys_config', JSON.stringify(sysConfig));
            applyBrightness();
            printTerm('Brightness → ' + b + '%', 'accent');
            break;

        case 'reset':
            sysConfig.termVolume = 100;
            sysConfig.termBrightness = 100;
            SafeStorage.local.setItem('cine_sys_config', JSON.stringify(sysConfig));
            applyVolume();
            applyBrightness();
            printTerm('Volume and brightness reset to 100%.', 'accent');
            break;

        case 'lock':
            printTerm('Locking system...', 'accent');
            setTimeout(function() {
                isDesktopActive = false;
                var scr = document.getElementById('lock-screen');
                scr.classList.remove('slide-up');
                scr.classList.add('active');
            }, 350);
            break;

        case 'reload':
            printTerm('Reloading OS...', 'accent');
            setTimeout(function(){ location.reload(); }, 400);
            break;

        case 'clear':
        case 'cls':
            var out = document.getElementById('term-output');
            if(out) out.innerHTML = '';
            break;

        case 'date':
            printTerm(new Date().toLocaleDateString('en-US', {weekday:'long', year:'numeric', month:'long', day:'numeric'}), 'accent');
            break;

        case 'time':
            printTerm(new Date().toLocaleTimeString(), 'accent');
            break;
        case 'whoami':
            printTerm('local@nullsec', 'accent');
            break;

        case 'about':
            printTerm('nullsec V2 // ' + _devBuildVer, 'accent');
            printTerm('A web-based OS simulation.', 'dim');
            printTerm('Lang: ' + getLang(), 'dim');
            break;

        case 'echo':
            printTerm(args.join(' '));
            break;

        case 'lang':
        case 'language':
            if(args.length === 0) {
                printTerm('Current language: ' + getLang(), 'accent');
                printTerm('Available:', 'dim');
                if(window.NullsecLang) {
                    window.NullsecLang.list().forEach(function(l) {
                        printTerm('  ' + l.code + '  ' + l.name + ' (' + l.native + ')  ·  ' + l.speakers, 'dim');
                    });
                }
                return;
            }
            var target = args[0].toLowerCase();
            if(window.NullsecLang) {
                var valid = window.NullsecLang.list().some(function(l) { return l.code === target; });
                if(!valid) { printTerm('Unknown language code: ' + target, 'warn'); return; }
                setLang(target);
                printTerm('Language → ' + target, 'accent');
            }
            break;
        case '':
            break;

        default:
            printTerm('Unknown command: ' + cmd, 'warn');
            printTerm('Type /help for available commands.', 'dim');
    }
}

function launchGameByTitle(query) {
    var exact = findExactGame(query);
    if(exact) {
        printTerm('Launching: ' + exact.name, 'accent');
        printTerm('Fetching content...', 'dim');
        runExe(exact);
        return;
    }
    var similar = findSimilarGames(query, 4);
    if(!similar.length) {
        printTerm('No game found for: ' + query, 'warn');
        printTerm('Try /games <query> or /list', 'dim');
        return;
    }
    printTerm('No exact match for "' + query + '".', 'warn');
    printTerm('Similar titles:', 'accent');
    similar.forEach(function(g, i) { printTerm('  ' + (i + 1) + '. ' + g.name, 'dim'); });
    printTerm('');
    printTerm('Type a number (1-' + similar.length + ') to launch.', 'dim');
    printTerm('Or type "cancel" to abort.', 'dim');
    pendingPicker = { query: query, options: similar };
}

function runExe(game) {
    if(!game || !game.url) { printTerm("Game has no URL", "warn"); return; }
    try {
        var target = new URL(game.url, window.location.href);
        var inlineHtml = target.protocol === 'data:' && target.href.toLowerCase().startsWith('data:text/html');
        if(target.protocol !== 'https:' && target.protocol !== 'http:' && !inlineHtml) throw new Error('Only HTTP, HTTPS, or inline HTML game links are allowed');
        var w = window.open(inlineHtml ? 'about:blank' : target.href, '_blank');
        if(!w) { printTerm('Browser blocked the popup. Allow popups for this page.', 'warn'); return; }
        w.opener = null;
        if(inlineHtml) {
            var doc = w.document;
            doc.title = String(game.name || 'Game');
            doc.documentElement.style.cssText = 'margin:0;width:100%;height:100%;background:#000';
            doc.body.style.cssText = 'margin:0;width:100%;height:100%;background:#000';
            var frame = doc.createElement('iframe');
            frame.src = target.href;
            frame.title = String(game.name || 'Game');
            frame.setAttribute('sandbox', 'allow-scripts allow-forms allow-pointer-lock allow-downloads');
            frame.allow = 'autoplay; fullscreen; gamepad';
            frame.style.cssText = 'border:0;width:100%;height:100%;display:block';
            doc.body.appendChild(frame);
        }
        printTerm('Game opened in new tab.', 'dim');
    } catch(e) {
        printTerm('Launch error: ' + e.message, 'warn');
    }
}

var tabSpoofProfiles=[];
try{tabSpoofProfiles=JSON.parse(SafeStorage.local.getItem('nullsec_tab_spoof_profiles')||'[]');if(!Array.isArray(tabSpoofProfiles))tabSpoofProfiles=[];}catch(e){tabSpoofProfiles=[];}
function setTabSpoofAppearance(profile){
    if(!profile){document.title='nullsec V2';var old=document.querySelector('link[data-nullsec-tab-icon]');if(old)old.remove();return;}
    document.title=String(profile.name||'NULLSEC').slice(0,48);
    var icon=document.querySelector('link[data-nullsec-tab-icon]');
    if(!icon){icon=document.createElement('link');icon.rel='icon';icon.dataset.nullsecTabIcon='1';document.head.appendChild(icon);}
    try{var site=new URL(profile.url);icon.href='https://www.google.com/s2/favicons?domain_url='+encodeURIComponent(site.origin)+'&sz=64';}catch(e){}
}
function saveTabSpoofProfile(name,url){
    try{var parsed=new URL(url);if(!/^https?:$/.test(parsed.protocol))return false;}catch(e){return false;}
    if(tabSpoofProfiles.length>=10)return false;
    tabSpoofProfiles.push({id:'tab_'+Date.now()+'_'+Math.random().toString(36).slice(2,7),name:String(name).slice(0,48),url:url});
    SafeStorage.local.setItem('nullsec_tab_spoof_profiles',JSON.stringify(tabSpoofProfiles));return true;
}
function applyTabSpoofProfile(id){var p=tabSpoofProfiles.find(function(x){return x.id===id;});if(p)setTabSpoofAppearance(p);}
function deleteTabSpoofProfile(id){tabSpoofProfiles=tabSpoofProfiles.filter(function(x){return x.id!==id;});SafeStorage.local.setItem('nullsec_tab_spoof_profiles',JSON.stringify(tabSpoofProfiles));}
function renderTabSpoofProfiles(container){
    if(!container)return;container.innerHTML='';
    if(!tabSpoofProfiles.length){var empty=document.createElement('small');empty.textContent='No saved tab profiles yet.';empty.style.color='#789487';container.appendChild(empty);return;}
    tabSpoofProfiles.forEach(function(p){var row=document.createElement('div');row.style.cssText='display:flex;gap:6px;align-items:center;border:1px solid #1a4a38;padding:7px;background:#08110d';
        var label=document.createElement('span');label.textContent=p.name;label.style.cssText='flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;color:#b5e8ca;font-size:12px';
        var use=document.createElement('button');use.type='button';use.textContent='Apply';use.style.cssText='padding:6px 9px;background:#0c3927;color:#7dffb0;border:1px solid #00ff9d';use.onclick=function(){applyTabSpoofProfile(p.id);};
        var del=document.createElement('button');del.type='button';del.textContent='×';del.title='Delete profile';del.style.cssText='padding:6px 10px;background:#241014;color:#ff9aaa;border:1px solid #70303b';del.onclick=function(){deleteTabSpoofProfile(p.id);renderTabSpoofProfiles(container);};
        row.append(label,use,del);container.appendChild(row);
    });
}
function applyVolume() {
    var v = sysConfig.termVolume / 100;
    var media = document.querySelectorAll('audio, video');
    for(var i = 0; i < media.length; i++) {
        try { media[i].volume = v; } catch(e) {}
    }
    var ifr = document.querySelectorAll('iframe');
    for(var j = 0; j < ifr.length; j++) {
        try {
            var idc = ifr[j].contentDocument || ifr[j].contentWindow.document;
            if(idc) {
                var imd = idc.querySelectorAll('audio, video');
                for(var k = 0; k < imd.length; k++) imd[k].volume = v;
            }
        } catch(e) {}
    }
}

function applyBrightness() {
    var dim = document.getElementById('brightness-dim');
    if(!dim) {
        dim = document.createElement('div');
        dim.id = 'brightness-dim';
        document.body.appendChild(dim);
    }
    var opacity = (100 - sysConfig.termBrightness) / 200;
    dim.style.opacity = opacity;
}


/* ============================================================
   FLOATING SOUNDBOARD — BUILT-IN MEME PADS
   ============================================================ */
var soundboardOverlayState = { ready:false, dragging:false, offsetX:0, offsetY:0 };
function initSoundboardOverlay() {
    if(soundboardOverlayState.ready || !document.body) return;
    soundboardOverlayState.ready = true;
    var launcher=document.createElement('button');
    launcher.id='soundboard-launcher';
    launcher.type='button';
    launcher.className='sfx-launcher';
    launcher.style.display='none';
    launcher.setAttribute('aria-label','Open soundboard overlay');
    launcher.setAttribute('aria-expanded','false');
    launcher.innerHTML='<i class="fas fa-wave-square" aria-hidden="true"></i><span>SFX</span>';

    var panel=document.createElement('section');
    panel.id='soundboard-overlay';
    panel.className='sfx-panel';
    panel.hidden=true;
    panel.setAttribute('role','dialog');
    panel.setAttribute('aria-label','Built-in meme soundboard');
    var pads=[
        ['airhorn','AIR HORN','1','HYPE'],
        ['boom','DEEP BOOM','2','IMPACT'],
        ['trombone','SAD TROMBONE','3','FAIL'],
        ['rimshot','BA DUM TSS','4','JOKE'],
        ['scratch','RECORD SCRATCH','Q','REACTION'],
        ['drama','DUN DUN DUN','W','DRAMA'],
        ['boing','CARTOON BOING','E','CARTOON'],
        ['whistleUp','SLIDE WHISTLE UP','R','CARTOON'],
        ['whistleDown','SLIDE WHISTLE DOWN','A','CARTOON'],
        ['buzzer','WRONG BUZZER','S','ALERT'],
        ['ding','CORRECT DING','D','ALERT'],
        ['pop','POP','F','RANDOM'],
        ['bonk','BONK','Z','CARTOON'],
        ['drumroll','DRUMROLL','X','DRAMA'],
        ['tada','TA-DA','C','WIN'],
        ['crickets','CRICKETS','V','REACTION']
    ];
    panel.innerHTML=[
        '<header class="sfx-header" id="sfx-drag-handle">',
          '<div class="sfx-heading"><span class="sfx-live-dot"></span><div><strong>SOUND DECK</strong><small>16 BUILT-IN MEME EFFECTS · NO API</small></div></div>',
          '<div class="sfx-controls">',
            '<button class="sfx-control" type="button" id="sfx-minimize" aria-label="Minimize soundboard" title="Minimize">−</button>',
            '<button class="sfx-control sfx-close" type="button" id="sfx-close" aria-label="Close soundboard" title="Close">×</button>',
          '</div>',
        '</header>',
        '<div class="sfx-toolbar">',
          '<button type="button" id="sfx-stop-all">■ STOP ALL</button>',
          '<label class="sfx-stack"><input id="sfx-stack" type="checkbox" checked> STACK</label>',
          '<label class="sfx-volume">VOL <input id="sfx-volume" type="range" min="0" max="100" value="75"></label>',
        '</div>',
        '<div class="sfx-grid" id="sfx-grid">',
          pads.map(function(p){return '<button class="sfx-pad" type="button" data-sfx="'+p[0]+'" aria-label="Play '+p[1]+'"><span class="sfx-pad-key">'+p[2]+'</span><span class="sfx-pad-icon">▶</span><strong>'+p[1]+'</strong><small>'+p[3]+'</small></button>';}).join(''),
        '</div>',
        '<div class="sfx-status" id="sfx-status" role="status">READY · TAP A PAD OR USE ITS KEY</div>',
        '<footer class="sfx-footer"><span>DRAG HEADER TO MOVE</span><span>ESC = STOP ALL</span></footer>'
    ].join('');
    document.body.appendChild(launcher);
    document.body.appendChild(panel);

    var audioCtx=null,master=null,activeNodes=[],padButtons=Array.prototype.slice.call(panel.querySelectorAll('.sfx-pad'));
    var status=panel.querySelector('#sfx-status');
    function setStatus(t){status.textContent=t;}
    function getAudio(){
        var AC=window.AudioContext||window.webkitAudioContext;
        if(!AC){setStatus('WEB AUDIO IS NOT AVAILABLE IN THIS BROWSER');return null;}
        if(!audioCtx){
            audioCtx=new AC();
            master=audioCtx.createGain();
            master.gain.value=Number(panel.querySelector('#sfx-volume').value)/100;
            master.connect(audioCtx.destination);
        }
        if(audioCtx.state==='suspended')audioCtx.resume();
        return audioCtx;
    }
    function track(node){
        activeNodes.push(node);
        node.addEventListener('ended',function(){activeNodes=activeNodes.filter(function(n){return n!==node;});},{once:true});
        return node;
    }
    function stopAll(){
        activeNodes.slice().forEach(function(n){try{n.stop();}catch(e){}});
        activeNodes=[];
        padButtons.forEach(function(b){b.classList.remove('is-playing');});
        setStatus('STOPPED · READY');
    }
    function tone(freq,duration,volume,type,endFreq,delay){
        var ctx=getAudio();if(!ctx)return;
        var t=ctx.currentTime+(delay||0),o=ctx.createOscillator(),g=ctx.createGain();
        o.type=type||'sine';o.frequency.setValueAtTime(Math.max(1,freq),t);
        if(endFreq)o.frequency.exponentialRampToValueAtTime(Math.max(1,endFreq),t+duration);
        g.gain.setValueAtTime(0.0001,t);
        g.gain.exponentialRampToValueAtTime(Math.max(0.0002,volume),t+Math.min(.025,duration*.2));
        g.gain.exponentialRampToValueAtTime(0.0001,t+duration);
        o.connect(g);g.connect(master);o.start(t);o.stop(t+duration+.03);track(o);
    }
    function noise(duration,volume,filter,frequency,delay,endFrequency){
        var ctx=getAudio();if(!ctx)return;
        var t=ctx.currentTime+(delay||0),length=Math.max(1,Math.floor(ctx.sampleRate*duration));
        var buffer=ctx.createBuffer(1,length,ctx.sampleRate),data=buffer.getChannelData(0);
        for(var i=0;i<length;i++)data[i]=(Math.random()*2-1)*(1-i/length*.25);
        var src=ctx.createBufferSource(),f=ctx.createBiquadFilter(),g=ctx.createGain();
        src.buffer=buffer;f.type=filter||'lowpass';f.frequency.setValueAtTime(frequency||1800,t);
        if(endFrequency)f.frequency.exponentialRampToValueAtTime(Math.max(40,endFrequency),t+duration);
        g.gain.setValueAtTime(0.0001,t);g.gain.exponentialRampToValueAtTime(Math.max(.0002,volume),t+.008);
        g.gain.exponentialRampToValueAtTime(.0001,t+duration);
        src.connect(f);f.connect(g);g.connect(master);src.start(t);src.stop(t+duration+.02);track(src);
    }
    function playEffect(name){
        var ctx=getAudio();if(!ctx)return;
        if(!panel.querySelector('#sfx-stack').checked)stopAll();
        padButtons.forEach(function(b){if(b.dataset.sfx===name)b.classList.add('is-playing');else if(!panel.querySelector('#sfx-stack').checked)b.classList.remove('is-playing');});
        var map={
            airhorn:function(){[440,554.37,659.25].forEach(function(f){tone(f,.82,.095,'sawtooth',f*.995);});},
            boom:function(){tone(105,.72,.8,'sine',38);noise(.28,.18,'lowpass',170,.01,65);},
            trombone:function(){[392,370,349,261.6].forEach(function(f,i){tone(f,.34,.16,'sawtooth',f*.96,i*.34);});},
            rimshot:function(){tone(145,.18,.34,'sine',65);tone(95,.24,.28,'triangle',55,.16);noise(.22,.2,'highpass',4200,.34);},
            scratch:function(){noise(.34,.3,'bandpass',1500,0,500);tone(180,.3,.09,'sawtooth',90,.02);noise(.24,.22,'bandpass',700,.28,2100);},
            drama:function(){[146.8,146.8,110].forEach(function(f,i){tone(f,.48,.28,'triangle',f*.82,i*.53);});},
            boing:function(){tone(230,.55,.32,'sine',790);tone(115,.38,.1,'triangle',280,.04);},
            whistleUp:function(){tone(430,.72,.18,'sine',1450);},
            whistleDown:function(){tone(1450,.72,.18,'sine',430);},
            buzzer:function(){tone(105,.52,.28,'square',98);tone(108,.52,.18,'sawtooth',101,.01);},
            ding:function(){tone(880,.5,.19,'sine',880);tone(1320,.72,.12,'sine',1320,.06);},
            pop:function(){noise(.075,.32,'highpass',1700);tone(520,.12,.12,'sine',180,.005);},
            bonk:function(){tone(260,.24,.36,'triangle',72);tone(520,.12,.08,'sine',160,.01);},
            drumroll:function(){for(var i=0;i<14;i++){noise(.055,.16,'bandpass',900+i*45,i*.075);tone(95+i*2,.06,.09,'sine',70,i*.075);}},
            tada:function(){[523.25,659.25,783.99,1046.5].forEach(function(f,i){tone(f,.62,.16,'triangle',f*1.005,i*.13);});},
            crickets:function(){for(var i=0;i<8;i++){tone(i%2?4700:4200,.055,.055,'sine',i%2?4500:4000,i*.17);tone(5200,.035,.025,'sine',5000,i*.17+.07);}}
        };
        var pad=padButtons.find(function(b){return b.dataset.sfx===name;});
        if(pad){pad.classList.add('is-playing');setStatus('PLAYING · '+pad.querySelector('strong').textContent);}
        if(map[name])map[name]();
        window.setTimeout(function(){if(pad)pad.classList.remove('is-playing');},900);
    }
    padButtons.forEach(function(b){b.addEventListener('click',function(){playEffect(b.dataset.sfx);});});
    panel.querySelector('#sfx-stop-all').addEventListener('click',stopAll);
    panel.querySelector('#sfx-volume').addEventListener('input',function(){if(master)master.gain.value=Number(this.value)/100;});
    function openPanel(){panel.hidden=false;launcher.setAttribute('aria-expanded','true');launcher.classList.add('is-active');}
    function minimizePanel(){panel.hidden=true;launcher.setAttribute('aria-expanded','false');launcher.classList.remove('is-active');}
    function closePanel(){stopAll();minimizePanel();}
    window.toggleSoundboardOverlay=function(){if(!isDesktopActive)return;if(panel.hidden)openPanel();else minimizePanel();};
    launcher.addEventListener('click',function(){if(panel.hidden)openPanel();else minimizePanel();});
    panel.querySelector('#sfx-minimize').addEventListener('click',minimizePanel);
    panel.querySelector('#sfx-close').addEventListener('click',closePanel);

    var handle=panel.querySelector('#sfx-drag-handle');
    handle.addEventListener('pointerdown',function(e){
        if(e.target.closest('button,a'))return;
        var r=panel.getBoundingClientRect();
        soundboardOverlayState.dragging=true;
        soundboardOverlayState.offsetX=e.clientX-r.left;soundboardOverlayState.offsetY=e.clientY-r.top;
        panel.style.left=r.left+'px';panel.style.top=r.top+'px';panel.style.right='auto';panel.style.bottom='auto';
        handle.setPointerCapture(e.pointerId);e.preventDefault();
    });
    handle.addEventListener('pointermove',function(e){
        if(!soundboardOverlayState.dragging)return;
        var maxX=Math.max(8,window.innerWidth-panel.offsetWidth-8),maxY=Math.max(8,window.innerHeight-panel.offsetHeight-8);
        panel.style.left=Math.max(8,Math.min(maxX,e.clientX-soundboardOverlayState.offsetX))+'px';
        panel.style.top=Math.max(8,Math.min(maxY,e.clientY-soundboardOverlayState.offsetY))+'px';
    });
    function stopDrag(){soundboardOverlayState.dragging=false;}
    handle.addEventListener('pointerup',stopDrag);handle.addEventListener('pointercancel',stopDrag);
    window.addEventListener('resize',function(){
        if(panel.hidden||!panel.style.left)return;
        var r=panel.getBoundingClientRect();
        panel.style.left=Math.max(8,Math.min(window.innerWidth-panel.offsetWidth-8,r.left))+'px';
        panel.style.top=Math.max(8,Math.min(window.innerHeight-panel.offsetHeight-8,r.top))+'px';
    },{passive:true});
    document.addEventListener('keydown',function(e){
        if(panel.hidden)return;
        var tag=(document.activeElement&&document.activeElement.tagName||'').toLowerCase();
        if(tag==='input'||tag==='textarea'||tag==='select')return;
        if(e.key==='Escape'){e.preventDefault();stopAll();return;}
        var key=e.key.toLowerCase();
        var match=padButtons.find(function(b){return b.querySelector('.sfx-pad-key').textContent.toLowerCase()===key;});
        if(match){e.preventDefault();playEffect(match.dataset.sfx);}
    });
}

/* NULLSEC DOT-MATRIX FLOATING LOGO */
(function(){
  function initNullsecDotLogo(){
    var host=document.querySelector('.home-brand-name');
    if(!host||host.dataset.dotLogoReady==='1')return;
    host.dataset.dotLogoReady='1';
    var patterns={
      N:['10001','11001','10101','10011','10001','10001','10001'],
      U:['11011','11011','11011','11011','11011','11111','01110'],
      L:['11000','11000','11000','11000','11000','11000','11111'],
      S:['01111','11111','11000','01110','00011','11111','11110'],
      E:['11111','11111','11000','11110','11000','11111','11111'],
      C:['01111','11111','11000','11000','11000','11111','01111']
    };
    var word='NULLSEC',pitch=11,rows=7,letterGap=2;
    var baseWidth=(word.length*5+(word.length-1)*letterGap)*pitch;
    var baseHeight=rows*pitch;
    var canvas=document.createElement('canvas');
    canvas.className='nullsec-dot-logo';
    canvas.setAttribute('role','img');
    canvas.setAttribute('aria-label','NULLSEC');
    canvas.setAttribute('aria-hidden','false');
    /* Preserve the original title element's dimensions and layout. */
    host.style.color='transparent';
    host.style.textShadow='none';
    document.body.appendChild(canvas);
    var ctx=canvas.getContext('2d');
    if(!ctx)return;
    var dpr=Math.max(1,Math.min(2,window.devicePixelRatio||1));
    var dots=[],scale=1,originX=0,originY=0;
    var reduced=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var li=0;
    word.split('').forEach(function(letter){
      var p=patterns[letter];
      for(var y=0;y<rows;y++)for(var x=0;x<5;x++)if(p[y][x]==='1'){
        dots.push({gx:(li*(5+letterGap)+x)*pitch+pitch/2,gy:y*pitch+pitch/2,x:0,y:0,vx:0,vy:0,seed:Math.random()*6.28});
      }
      li++;
    });
    function layout(){
      var w=document.documentElement.clientWidth,h=document.documentElement.clientHeight;
      dpr=Math.max(1,Math.min(2,window.devicePixelRatio||1));
      canvas.width=Math.round(w*dpr);
      canvas.height=Math.round(h*dpr);
      canvas.style.width=w+'px';
      canvas.style.height=h+'px';
      ctx.setTransform(dpr,0,0,dpr,0,0);
      var r=host.getBoundingClientRect();
      /* Fit the dot word to the title's original layout box, with a little breathing room. */
      scale=Math.min(1,(Math.max(120,r.width-12))/baseWidth,(Math.max(60,r.height-4))/baseHeight);
      var visualWidth=baseWidth*scale,visualHeight=baseHeight*scale;
      originX=r.left+(r.width-visualWidth)/2;
      originY=r.top+(r.height-visualHeight)/2;
      dots.forEach(function(d){
        var ax=originX+d.gx*scale,ay=originY+d.gy*scale;
        if(!d.initialized){d.x=ax;d.y=ay;d.initialized=true;}
        d.ax=ax;d.ay=ay;
      });
    }
    function pointerMove(e){
      if(e.pointerType==='touch')return;
      var px=e.clientX,py=e.clientY,now=performance.now();
      var dt=pointerMove.lastTime?Math.max(8,now-pointerMove.lastTime):16;
      var dx=pointerMove.lastTime?(px-pointerMove.lastX)*(16/dt):0;
      var dy=pointerMove.lastTime?(py-pointerMove.lastY)*(16/dt):0;
      var speed=Math.min(32,Math.hypot(dx,dy));
      pointerMove.lastX=px;pointerMove.lastY=py;pointerMove.lastTime=now;
      if(speed<0.08)return;
      var radius=76;
      dots.forEach(function(d){
        var ox=d.x-px,oy=d.y-py,dist=Math.hypot(ox,oy);
        if(dist<radius){
          var nx=dist?ox/dist:(dx===0?1:Math.sign(dx));
          var ny=dist?oy/dist:(dy===0?-1:Math.sign(dy));
          var falloff=1-dist/radius;
          var kick=(1.25+speed*0.72)*falloff;
          d.vx+=nx*kick+dx*0.24*falloff;
          d.vy+=ny*kick+dy*0.24*falloff;
        }
      });
    }
    window.addEventListener('resize',layout,{passive:true});
    window.addEventListener('scroll',layout,{passive:true});
    document.addEventListener('pointermove',pointerMove,{passive:true});
    layout();
    function draw(){
      var w=document.documentElement.clientWidth,h=document.documentElement.clientHeight;
      ctx.clearRect(0,0,w,h);
      var t=performance.now()*0.001;
      dots.forEach(function(d){
        d.vx+=(d.ax-d.x)*0.075;
        d.vy+=(d.ay-d.y)*0.075;
        d.vx*=0.84;d.vy*=0.84;
        d.x+=d.vx;d.y+=d.vy;
        var bob=reduced?0:Math.sin(t*1.15+d.seed)*0.28;
        ctx.beginPath();
        ctx.arc(d.x,d.y+bob,5.15,0,Math.PI*2);
        ctx.fillStyle='#b7ffd4';
        ctx.shadowColor='#00ff88';
        ctx.shadowBlur=8*scale;
        ctx.fill();
      });
      ctx.shadowBlur=0;
      requestAnimationFrame(draw);
    }
    draw();
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',initNullsecDotLogo,{once:true});
  else initNullsecDotLogo();
})();