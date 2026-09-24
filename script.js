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
    'cine': {title: 'nullsec // HUB', path: 'script/Apps/Cine/index.html', icon: 'https://cdn.worldvectorlogo.com/logos/netflix-logo-icon.svg', pinned: true},
    'term': {title: 'Spotify', path: 'script/Apps/Spotify/index.html', icon: 'https://cdn.pixabay.com/photo/2016/10/22/00/15/spotify-1759471_1280.jpg', pinned: true},
    'files': {title: 'PS5 Emu', path: 'script/Apps/Ps5/index.html', icon: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQ-OeL_be7RFaoHi3PswkuAR5XcMgBNRDynsg&s', pinned: true},
    'web': {title: 'nullsec-Web', path: 'script/Apps/Web/index.html', icon: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSeD89ZcX5W1FBtal7RerasT27q-OmZqnBixQ&s', pinned: true},
    'settings': {title: 'CONFIG', internal: true, icon: 'https://cdn.iconscout.com/icon/free/png-256/free-apple-settings-icon-svg-download-png-493162.png', pinned: true},
    'discord': {title: 'Discord', path: 'script/Apps/Discord/index.html', icon: 'https://assets-global.website-files.com/6257adef93867e50d84d30e2/636e0a6a49cf127bf92de1e2_icon_clyde_blurple_RGB.png', pinned: false},
    'roblox': {title: 'Roblox', path: 'script/Apps/Roblox/index.html', icon: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcS9KvNyFWMg_bjo_q_1IVLKFWbfCeonn2qDow&s', pinned: false},
    'android': {title: 'Android', path: 'script/Apps/Android/index.html', icon: 'https://uxwing.com/wp-content/themes/uxwing/download/brands-and-social-media/android-icon.png', pinned: false},
    'ciniai': {title: 'Cini AI', path: 'script/Apps/Cini/index.html', icon: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRkLXhvns5Rrdf-XBNlWcPIRh0hlJfWnEtBWg&s', pinned: false},
    'VM': {title: 'Windows Virtual-Machine', path: 'script/Apps/VM/index.html', icon: 'https://static1.squarespace.com/static/68e69c83884dc82cc035a923/69454e29c6db7516b2566fca/69454e32c6db7516b256749a/1766149682532/Virtualbox_logo.png?format=original', pinned: false},
    'crunchyroll': {title: 'CrunchyRoll', path: 'script/Apps/Crunchy/index.html', icon: 'https://images-wixmp-ed30a86b8c4ca887773594c2.wixmp.com/f/a0a4547a-06c5-4740-b87a-ca9c4fa0171e/dduaesk-2b3e85d2-3116-4eb5-8260-f413d1fc670e.png?token=eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9.eyJzdWIiOiJ1cm46YXBwOjdlMGQxODg5ODIyNjQzNzNhNWYwZDQxNWVhMGQyNmUwIiwiaXNzIjoidXJuOmFwcDo3ZTBkMTg4OTgyMjY0MzczYTVmMGQ0MTVlYTBkMjZlMCIsIm9iaiI6W1t7InBhdGgiOiIvZi9hMGE0NTQ3YS0wNmM1LTQ3NDAtYjg3YS1jYTljNGZhMDE3MWUvZGR1YWVzay0yYjNlODVkMi0zMTE2LTRlYjUtODI2MC1mNDEzZDFmYzY3MGUucG5nIn1dXSwiYXVkIjpbInVybjpzZXJ2aWNlOmZpbGUuZG93bmxvYWQiXX0.vReffTSSKpde4w8EwFxz_CttxlLay8fXOq0goYh6rsg', pinned: false},
    'Geforce': {title: 'GEFORCE NOW', path: 'script/Apps/Geforce/index.html', icon: 'https://play-lh.googleusercontent.com/_-b_HQXrVyyhZSHj_BoE9u_-cxkcHDH_yLX5rDjJsFMIfsCNQs9F3QP4JvEFcWaSIz0=w240-h480-rw', pinned: false},
    'Fortnite': {title: 'Fortnite', path: 'script/Apps/Fortnite/index.html', icon: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcShiXrQ-cvZeDyQNPIZCv_hsaUCAe5j_rXJ7Q&s', pinned: false},
    'RocketL': {title: 'Rocket League', path: 'script/Apps/RocketL/index.html', icon: 'https://ygo-assets-entities-us.yougov.net/87bb7a16-2b62-11e8-82b1-37bb0d207ced.jpg?zcw=518&zch=518&zct=10&zcl=0', pinned: false},
    'Xbox': {title: 'Xbox', path: 'script/Apps/Xbox/index.html', icon: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRknRQh-WRK4F75YB3EAlfrsqAk66Xjn45sBg&s', pinned: false},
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
   A-90 TOGGLE HELPER
   ============================================================ */
window._a90AutoEnabled = true;
window.toggleA90Auto = function(on) {
    if(!window.NullsecA90) return;
    window._a90AutoEnabled = !!on;
    window.NullsecA90.setAutoTrigger(on);
};

/* ============================================================
   MATRIX RAIN
   ============================================================ */
var matrixCanvas, matrixCtx, matrixCols, matrixDrops, matrixFontSize = 16, matrixChars = [];
var matrixRunning = false;

function initMatrixRain() {
    matrixCanvas = document.getElementById('matrix-rain');
    if(!matrixCanvas) return;
    matrixCtx = matrixCanvas.getContext('2d');
    var chars = "アァカサタナハマヤャラワガザダバパイィキシチニヒミリヰギジヂビピウゥクスツヌフムユュルグズブヅプエェケセテネヘメレヱゲゼデベペオォコソトノホモヨョロヲゴゾドボポヴッン0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ";
    matrixChars = chars.split('');
    resizeMatrix();
    window.addEventListener('resize', resizeMatrix);
    matrixRunning = true;
    requestAnimationFrame(drawMatrix);
}

function resizeMatrix() {
    if(!matrixCanvas) return;
    matrixCanvas.width = window.innerWidth;
    matrixCanvas.height = window.innerHeight;
    matrixCols = Math.floor(matrixCanvas.width / matrixFontSize);
    matrixDrops = [];
    for(var i = 0; i < matrixCols; i++) matrixDrops[i] = Math.random() * -100;
}

function drawMatrix() {
    if(!matrixRunning) return;
    if(sysConfig && sysConfig.optBg) {
        matrixCtx.clearRect(0, 0, matrixCanvas.width, matrixCanvas.height);
        requestAnimationFrame(drawMatrix);
        return;
    }
    matrixCtx.fillStyle = "rgba(0, 0, 0, 0.07)";
    matrixCtx.fillRect(0, 0, matrixCanvas.width, matrixCanvas.height);
    matrixCtx.font = matrixFontSize + "px 'JetBrains Mono', monospace";
    matrixCtx.textBaseline = "top";
    for(var i = 0; i < matrixDrops.length; i++) {
        var char = matrixChars[Math.floor(Math.random() * matrixChars.length)];
        var x = i * matrixFontSize;
        var y = matrixDrops[i] * matrixFontSize;
        matrixCtx.fillStyle = "#c8ffe0";
        matrixCtx.shadowColor = "#00ff9d";
        matrixCtx.shadowBlur = 8;
        matrixCtx.fillText(char, x, y);
        matrixCtx.shadowBlur = 0;
        matrixCtx.fillStyle = "#00ff9d";
        matrixCtx.fillText(char, x, y - matrixFontSize);
        if(y > matrixCanvas.height && Math.random() > 0.975) matrixDrops[i] = 0;
        matrixDrops[i] += 0.6;
    }
    requestAnimationFrame(drawMatrix);
}

/* ============================================================ */

var sysConfig = {};
try { sysConfig = JSON.parse(SafeStorage.local.getItem('cine_sys_config')) || {}; } catch(e) { sysConfig = {}; }
if(sysConfig.optBg === undefined) sysConfig.optBg = false;
if(sysConfig.bootMode === undefined) sysConfig.bootMode = 'full';
if(sysConfig.idleLock === undefined) sysConfig.idleLock = false;
if(sysConfig.redirectConfirm === undefined) sysConfig.redirectConfirm = false;
if(!sysConfig.panicKey) sysConfig.panicKey = '`';
if(!sysConfig.cloak) sysConfig.cloak = 'none';
if(sysConfig.termVolume === undefined) sysConfig.termVolume = 100;
if(sysConfig.termBrightness === undefined) sysConfig.termBrightness = 100;

window.updateSysSetting = function(key, value) {
    sysConfig[key] = value;
    SafeStorage.local.setItem('cine_sys_config', JSON.stringify(sysConfig));
};

var cloaks = {
    none: {title: "nullsec", icon: ""},
    google: {title: "Google", icon: "https://www.google.com/favicon.ico"},
    drive: {title: "My Drive - Google Drive", icon: "https://ssl.gstatic.com/images/branding/product/1x/drive_2020q4_32dp.png"},
    canvas: {title: "Dashboard", icon: "https://du11hjcvx0uqb.cloudfront.net/br/dist/images/favicon-e10d657a73.ico"},
    classroom: {title: "Classes", icon: "https://ssl.gstatic.com/classroom/favicon.png"}
};

window.updateCloak = function(key) {
    sysConfig.cloak = key;
    SafeStorage.local.setItem('cine_sys_config', JSON.stringify(sysConfig));
    applyCloak();
};

function applyCloak() {
    var k = sysConfig.cloak || 'none';
    var sel = cloaks[k];
    var icons = document.querySelectorAll("link[rel*='icon']");
    for(var i=0; i<icons.length; i++) icons[i].remove();
    if(sel && k !== 'none') {
        document.title = sel.title;
        var n = document.createElement('link');
        n.type = 'image/x-icon';
        n.rel = 'shortcut icon';
        n.href = sel.icon;
        document.getElementsByTagName('head')[0].appendChild(n);
    } else {
        document.title = "nullsec";
    }
}
setInterval(applyCloak, 2000);

var isDesktopActive = false;
var bootActive = true;
var enterCount = 0;
var highestZ = 500;
var activeWindowId = null;
var isMediaPlaying = false;
var isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
var activeCtxId = null;

if(isMobile) {
    var mobWarn = document.getElementById('mobile-warning');
    if(mobWarn && mobWarn.showModal) mobWarn.showModal();
    else if(mobWarn) mobWarn.style.display = 'flex';
    var lastTap = 0;
    document.addEventListener('touchstart', function(e) {
        var tt = new Date().getTime();
        var tl = tt - lastTap;
        if(tl < 500 && tl > 0) {
            if(mobWarn && mobWarn.close) mobWarn.close();
            else if(mobWarn) mobWarn.style.display = 'none';
        }
        lastTap = tt;
    });
}

async function loadDynamicResources() {
    renderUI();
    initMatrixRain();
    setupAppContextMenu();
    applyBrightness();
}

window.onbeforeunload = function(e) {
    if(sysConfig.redirectConfirm) {
        var msg = "Are you sure you want to leave? This helps block GoGuardian redirects.";
        e.returnValue = msg;
        return msg;
    }
};

document.addEventListener("DOMContentLoaded", function() {
    applyCloak();
    loadDynamicResources();
    var bootLayer = document.getElementById('boot-layer');
    if (sysConfig.bootMode === 'lock') {
        skipBootSequence();
    } else {
        bootLayer.style.display = 'block';
    }
    loadDesktop();
    updateSidebarData();
    try {
        if(window.NullsecAuth) {
            var u = window.NullsecAuth.getCurrentUser();
            var roleEl = document.getElementById('start-user-role');
            if(roleEl && u) {
                roleEl.textContent = (window.NullsecAuth.isGuest && window.NullsecAuth.isGuest()) ? 'Guest' : u;
            }
        }
    } catch(e) {}
});

function renderUI() {
    var dock = document.getElementById('dock-container');
    var dHTML = '<div class="dock-item" onclick="openTerminal()" title="Terminal" style="font-family:var(--font-main,\'JetBrains Mono\',monospace);font-weight:800;color:var(--term-accent,#00ff9d);font-size:20px;text-shadow:0 0 8px var(--term-accent,#00ff9d);letter-spacing:-1px;">&gt;_</div><div class="dock-sep"></div><div class="dock-item" onclick="toggleAppDrawer()"><svg width="24" height="24" viewBox="0 0 24 24" fill="#00ff9d"><path d="M4 4h4v4H4zm6 0h4v4h-4zm6 0h4v4h-4zM4 10h4v4H4zm6 0h4v4h-4zm6 0h4v4h-4zM4 16h4v4H4zm6 0h4v4h-4zm6 0h4v4h-4z"/></svg></div><div class="dock-sep"></div>';

    var pGrid = document.getElementById('pinned-grid');
    var pHTML = '';

    for(var id in APPS) {
        if(APPS[id].pinned) {
            dHTML += '<div class="dock-item" data-id="'+id+'" onmousedown="DragSystem.start(event,this,\'dock\',\''+id+'\')" onclick="toggleApp(\''+id+'\')" oncontextmenu="openDockCtx(event, \''+id+'\')"><img src="'+APPS[id].icon+'"></div>';
            pHTML += '<div class="pinned-item" onclick="toggleApp(\''+id+'\')"><img src="'+APPS[id].icon+'"><span>'+APPS[id].title+'</span></div>';
        }
    }

    dock.innerHTML = dHTML;
    pGrid.innerHTML = pHTML;
    populateDrawer();
}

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

document.getElementById('ctx-pin-app').onclick = function() {
    if(activeCtxId && APPS[activeCtxId]) { APPS[activeCtxId].pinned = true; syncPins(); renderUI(); }
    hideAllCtx();
};

document.getElementById('ctx-unpin-app').onclick = function() {
    if(activeCtxId && APPS[activeCtxId]) { APPS[activeCtxId].pinned = false; syncPins(); renderUI(); }
    hideAllCtx();
};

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
    if(e.key && sysConfig.panicKey && e.key.toLowerCase() === sysConfig.panicKey.toLowerCase()) {
        window.location.href = "https://google.com";
    }
});

function startBootSequence() {
    if (sysConfig.bootMode === 'lock') { skipBootSequence(); return; }
    var cb = document.getElementById('boot-content');
    var bv = document.getElementById('boot-video');
    cb.style.display = 'none';
    bv.style.display = 'block';
    bv.muted = false;
    bv.volume = 1.0;
    if (sysConfig.bootMode === 'fast') bv.src = "Videos/QuickBoot.mp4";
    else bv.src = "Videos/Boot.mp4";
    bv.load();
    var p = bv.play();
    if (p !== undefined) p.catch(function() { bv.muted = true; bv.play(); });
    bv.onended = function() { if (bootActive) skipBootSequence(); };
}

function skipBootSequence() {
    if(!bootActive) return;
    bootActive = false;
    var lay = document.getElementById('boot-layer');
    var bv = document.getElementById('boot-video');
    if(bv) bv.pause();
    if(lay) {
        lay.style.opacity = '0';
        document.getElementById('lock-screen').classList.add('active');
        setTimeout(function() { lay.style.display = 'none'; }, 600);
        updateClock();
    }
}

function showNotification(title, msg) {
    var c = document.getElementById('toast-container');
    var tm = document.createElement('div');
    tm.className = 'toast-notification';
    tm.innerHTML = '<div class="toast-header"><div class="toast-app-info"><div class="toast-icon"><i class="fas fa-bell"></i></div><span>System</span></div><i class="fas fa-times toast-close"></i></div><div class="toast-title">' + title + '</div><div class="toast-body">' + msg + '</div>';
    c.appendChild(tm);
    setTimeout(function(){ tm.classList.add('show'); }, 100);
    tm.onclick = function() { tm.classList.remove('show'); setTimeout(function(){ tm.remove(); }, 400); };
    setTimeout(tm.onclick, 6000);
}

var welcomeShown = false;
window.unlockSystem = function() {
    var scr = document.getElementById('lock-screen');
    scr.classList.add('slide-up');
    setTimeout(function() {
        scr.classList.remove('active');
        isDesktopActive = true;
        if(!welcomeShown) {
            var who = (window.NullsecAuth && window.NullsecAuth.getCurrentUser()) || 'user';
            var guest = (window.NullsecAuth && window.NullsecAuth.isGuest && window.NullsecAuth.isGuest());
            showNotification(t('welcome') + ' ' + 'nullsec V2', guest ? t('guestSession') : t('welcomeBack') + ', ' + who);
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
document.addEventListener('mousemove', resetIdle);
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

function populateDrawer() {
    var g = document.getElementById('drawer-grid');
    g.innerHTML = '';
    for(var key in APPS) {
        var a = APPS[key];
        var d = document.createElement('div');
        d.className = 'drawer-item';
        d.dataset.id = key;
        d.innerHTML = '<img src="' + a.icon + '" style="pointer-events:none;"><span>' + a.title + '</span>';
        d.onmousedown = function(e) { DragSystem.start(e, this, 'drawer', this.dataset.id); };
        d.onclick = function(e) {
            if(!DragSystem.isDragMove) { toggleApp(this.dataset.id); toggleAppDrawer(); }
        };
        d.oncontextmenu = function(e) { openDrawerCtx(e, this.dataset.id); };
        g.appendChild(d);
    }
}

function filterDrawer(val) {
    var items = document.querySelectorAll('.drawer-item');
    var q = val.toLowerCase();
    for(var i=0; i<items.length; i++) {
        var txt = items[i].innerText.toLowerCase();
        items[i].style.display = txt.includes(q) ? 'flex' : 'none';
    }
}

function toggleAppDrawer() {
    var d = document.getElementById('app-drawer');
    if(d.classList.contains('open')) {
        d.classList.remove('open');
        setTimeout(function(){ d.style.display='none'; }, 300);
    } else {
        d.style.display = 'block';
        setTimeout(function(){ d.classList.add('open'); }, 10);
    }
}

function toggleApp(id) {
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
        win.innerHTML = '<div class="win-header" onmousedown="DragSystem.startWinDrag(event, \'' + id + '\')"><div class="win-title">' + dat.title + '</div><div class="win-controls"><div class="win-btn btn-min" onclick="minimizeWindow(\'' + id + '\')"></div><div class="win-btn btn-close" onclick="closeWindow(\'' + id + '\')"></div></div></div><div class="win-body">' + iframeStr + '</div>';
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
                        <div class="setting-text"><b>Face Background</b><small>Particle face layer behind desktop</small></div>
                        <label class="switch"><input type="checkbox" id="chk-facebg" onchange="window.parent.toggleFaceBg(this.checked)"><span class="slider"></span></label>
                    </div>
                    <div class="setting-card">
                        <div class="setting-text"><b>A-90 Auto Trigger</b><small>Entity appears randomly on desktop</small></div>
                        <label class="switch"><input type="checkbox" id="chk-a90" onchange="window.parent.toggleA90Auto(this.checked)"><span class="slider"></span></label>
                    </div>
                    <div class="setting-card">
                        <div class="setting-text"><b>Startup Mode</b><small>Choose how Nullsec starts</small></div>
                        <select id="boot-mode-select" onchange="window.parent.updateSysSetting('bootMode',this.value)">
                            <option value="full">Full Boot</option>
                            <option value="fast">Fast Boot</option>
                            <option value="lock">Lock Screen Only</option>
                        </select>
                    </div>
                    <div class="setting-card">
                        <div class="setting-text"><b>Idle Lock Screen</b><small>Locks system when away for 3 minutes</small></div>
                        <label class="switch"><input type="checkbox" id="chk-idle" onchange="window.parent.updateSysSetting('idleLock',this.checked)"><span class="slider"></span></label>
                    </div>
                    <div class="setting-card">
                        <div class="setting-text"><b>Redirect Confirmation</b><small>Helps Protect Against GoGuardian tracking!</small></div>
                        <label class="switch"><input type="checkbox" id="chk-redir" onchange="window.parent.updateSysSetting('redirectConfirm',this.checked)"><span class="slider"></span></label>
                    </div>
                    <div class="setting-card">
                        <div class="setting-text"><b>Tab Cloaking</b><small>Disguises OS as another site</small></div>
                        <select id="cloak-select" onchange="window.parent.updateCloak(this.value)">
                            <option value="none">None (nullsec)</option>
                            <option value="google">Google</option>
                            <option value="drive">Google Drive</option>
                            <option value="canvas">Canvas</option>
                        </select>
                    </div>
                    <div class="setting-card">
                        <div class="setting-text"><b>Panic Key</b><small>Instant site redirection shortcut</small></div>
                        <input type="text" id="panic-input" maxlength="1" style="width:40px; text-align:center; font-weight:bold; font-size:16px;" onkeyup="window.parent.updateSysSetting('panicKey',this.value)">
                    </div>
                    <script>
                        var prefs = window.parent.sysConfig;
                        document.getElementById('chk-bg').checked = prefs.optBg;
                        document.getElementById('boot-mode-select').value = prefs.bootMode || 'full';
                        document.getElementById('chk-idle').checked = prefs.idleLock;
                        document.getElementById('chk-redir').checked = prefs.redirectConfirm;
                        document.getElementById('cloak-select').value = prefs.cloak;
                        document.getElementById('panic-input').value = prefs.panicKey;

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

                        (function() {
                            var chk = document.getElementById('chk-a90');
                            if(!chk) return;
                            chk.checked = !!window.parent._a90AutoEnabled;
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

        d.onmousedown = function(ev) {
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
        window.addEventListener('mousemove', function(e) { DragSystem.move(e); });
        window.addEventListener('mouseup', function(e) { DragSystem.end(e); });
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

function checkApiKey() {
    var st = document.getElementById('status-text');
    var si = document.getElementById('status-icon');
    if(!st) return;
    if(SafeStorage.local.getItem('ciri_key')) {
        st.textContent = "Secure"; st.className = "secure";
        si.innerHTML = '<svg class="secure-svg" fill="none" viewBox="0 0 24 24" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path><path d="M9 12l2 2 4-4"></path></svg>';
    } else {
        st.textContent = "Unstable"; st.className = "unstable";
        si.innerHTML = '<svg class="unstable-svg" fill="none" viewBox="0 0 24 24" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path><line x1="12" y1="8" x2="12" y2="12"></line><line x1="12" y1="16" x2="12.01" y2="16"></line></svg>';
    }
}
checkApiKey();

window.autoGrow = function(el) { el.style.height = "5px"; el.style.height = (el.scrollHeight) + "px"; };

window.addEventListener('keydown', function(e) {
    if(e.altKey && (e.code === 'KeyS' || e.key.toLowerCase() === 's')) {
        if(!holdTimer && !isCiriActive) {
            holdTimer = setTimeout(function() {
                document.body.classList.add('ciri-active');
                isCiriActive = true;
                var cInp = document.getElementById('chat-input');
                if(!hasBootCiri) {
                    var bs = document.getElementById('ciri-boot-screen');
                    if(bs) bs.style.display = 'flex';
                    setTimeout(function(){ document.getElementById('boot-ciri-text').classList.add('typing'); }, 300);
                    setTimeout(function(){ document.getElementById('boot-sub-text').classList.add('show'); }, 1100);
                    setTimeout(function() {
                        document.getElementById('boot-loader').style.opacity = '1';
                        setTimeout(function() {
                            document.getElementById('boot-status-text').textContent = "Connection Established.";
                            document.getElementById('boot-spinner').style.display = 'none';
                            setTimeout(function() {
                                bs.style.filter = 'blur(10px)'; bs.style.opacity = '0';
                                setTimeout(function() {
                                    bs.style.display = 'none';
                                    hasBootCiri = true;
                                    if(cInp) cInp.focus();
                                }, 800);
                            }, 1800);
                        }, 1000);
                    }, 2200);
                } else {
                    setTimeout(function(){ if(cInp) cInp.focus(); }, 100);
                }
            }, 2000);
        }
    } else if(e.code === 'Escape' && isCiriActive) {
        closeCiri();
    }
});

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
        if(!m.paused && !m.muted && m.volume > 0 && !['boot-video'].includes(m.id)) fnd = m;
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
        '<div class="win-header" onmousedown="DragSystem.startWinDrag(event, \'terminal\')">' +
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

        case 'a90':
            if(!window.NullsecA90) {
                printTerm('A-90 module not loaded.', 'warn');
                return;
            }
            var sub = (args[0] || '').toLowerCase();
            if(sub === 'trigger' || sub === 'run' || sub === 'start') {
                if(window.NullsecA90.isActive()) {
                    printTerm('A-90 is already active.', 'warn');
                    return;
                }
                window.NullsecA90.trigger();
                printTerm('A-90 triggered.', 'accent');
                printTerm('Do NOT move when the stop sign appears.', 'dim');
            } else if(sub === 'stop' || sub === 'kill' || sub === 'killswitch') {
                window.NullsecA90.disable();
                printTerm('A-90 terminated.', 'accent');
            } else if(sub === 'off') {
                window.NullsecA90.setAutoTrigger(false);
                window._a90AutoEnabled = false;
                printTerm('A-90 auto-trigger disabled.', 'accent');
            } else if(sub === 'on') {
                window.NullsecA90.setAutoTrigger(true);
                window._a90AutoEnabled = true;
                printTerm('A-90 auto-trigger enabled.', 'accent');
            } else if(sub === 'status') {
                printTerm('A-90 status: ' + (window.NullsecA90.isActive() ? 'ACTIVE' : 'idle'), 'accent');
            } else {
                var status = window.NullsecA90.isActive() ? 'ACTIVE' : 'idle';
                printTerm('A-90 STATUS: ' + status, 'accent');
                printTerm('');
                printTerm('USAGE:', 'accent');
                printTerm('  /a90 trigger    Invoke A-90 now', 'dim');
                printTerm('  /a90 stop       Force-kill any active A-90', 'dim');
                printTerm('  /a90 on         Enable random auto-trigger', 'dim');
                printTerm('  /a90 off        Disable auto-trigger', 'dim');
                printTerm('  /a90 status     Show current status', 'dim');
            }
            break;

        case 'help':
            printTerm('AVAILABLE COMMANDS:', 'accent');
            printTerm('  /run <app>            Launch an app');
            printTerm('  /run game <title>     Launch a game');
            printTerm('  /games <query>        Find similar titles');
            printTerm('  /list [page]          List every game');
            printTerm('  /facebg on|off        Toggle face background');
            printTerm('  /a90 trigger|on|off   Control A-90 entity');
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
            var who = (window.NullsecAuth && window.NullsecAuth.getCurrentUser()) || 'guest';
            var guestTag = (window.NullsecAuth && window.NullsecAuth.isGuest && window.NullsecAuth.isGuest()) ? ' (guest session)' : '';
            printTerm(who + '@nullsec' + guestTag, 'accent');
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

        case 'logout':
        case 'signout':
            printTerm('Signing out...', 'accent');
            setTimeout(function() {
                if(window.NullsecAuth) window.NullsecAuth.logout();
                location.reload();
            }, 700);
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
        var w = window.open('about:blank', '_blank');
        if(!w) { printTerm('Browser blocked the popup. Allow popups for this page.', 'warn'); return; }
        w.document.open();
        w.document.write('<html><head><title>' + (game.name || 'Game') + '</title></head><body style="margin:0;background:#000"><iframe src="' + game.url + '" style="border:0;width:100vw;height:100vh" allow="autoplay; fullscreen; gamepad; microphone; camera"></iframe></body></html>');
        w.document.close();
        printTerm('Game opened in new tab.', 'dim');
    } catch(e) {
        printTerm('Launch error: ' + e.message, 'warn');
    }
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