import {
    sounds
} from 'https://cdn.jsdelivr.net/gh/genizymath/soundboard@main/sounds.js';
let allowOverlap = false;
let showFavorites = false;
let currentAudios = [];
const toggleButton = document.getElementById('toggleButton');
const stopButton = document.getElementById('stopButton');
const searchInput = document.getElementById('searchInput');
const favoriteButton = document.getElementById('toggleFavorites')
const soundBoard = document.getElementById('soundboard');
const SOUND_BASE = 'https://cdn.jsdelivr.net/gh/genizymath/soundboard@main/';
const PAGE_SIZE = 72;
let filteredSounds = sounds;
let renderedCount = 0;
let searchTimer = null;
const audioCache = new Map();
const loadMoreButton = document.createElement('button');
loadMoreButton.id = 'loadMoreSounds';
loadMoreButton.className = 'load-more-sounds';
loadMoreButton.type = 'button';
loadMoreButton.textContent = 'LOAD MORE SOUNDS';
soundBoard.after(loadMoreButton);

toggleButton.onclick = () => {
    allowOverlap = !allowOverlap;
    toggleButton.textContent = allowOverlap ? '🔊 Overlap: ON' : '🔇 Overlap: OFF';
};
stopButton.onclick = () => {
    currentAudios.forEach(a => { a.pause(); try { a.currentTime = 0; } catch(e) {} });
    currentAudios = [];
};
favoriteButton.onclick = () => {
    showFavorites = !showFavorites;
    favoriteButton.textContent = showFavorites ? '🌟 Favorites: ON' : '⭐ Favorites: OFF';
    renderSounds(showFavorites ? "filter:favorite "+searchInput.value : searchInput.value);
}

function readFavorites() {
    try {
        const value = JSON.parse(localStorage.getItem('favorites') || '[]');
        return Array.isArray(value) ? value : [];
    } catch(e) { return []; }
}
function appendNextSounds() {
    const batch = filteredSounds.slice(renderedCount, renderedCount + PAGE_SIZE);
    if(!batch.length) { loadMoreButton.hidden = true; return; }
    const fragment = document.createDocumentFragment();
    batch.forEach(sound => {
        const wrapper = document.createElement('div');
        wrapper.className = 'sound-wrapper';
        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'sound-button-img';
        button.setAttribute('aria-label', 'Play ' + sound.name);
        button.style.setProperty('--btn-color', sound.color || '#00ff9d');
        const image = document.createElement('div');
        image.className = 'sound-image';
        button.appendChild(image);
        button.addEventListener('click', () => {
            if(!allowOverlap) {
                currentAudios.forEach(a => { a.pause(); try { a.currentTime = 0; } catch(e) {} });
                currentAudios = [];
            }
            let audio = audioCache.get(sound.mp3);
            if(!audio || !audio.paused) {
                let audioPath = String(sound.mp3 || '');
                while(audioPath.charAt(0) === '/') audioPath = audioPath.slice(1);
                audio = new Audio(SOUND_BASE + audioPath);
                audio.preload = 'none';
                audioCache.set(sound.mp3, audio);
            }
            try { audio.currentTime = 0; } catch(e) {}
            currentAudios.push(audio);
            audio.addEventListener('ended', () => { currentAudios = currentAudios.filter(a => a !== audio); }, {once:true});
            audio.play().catch(() => {});
            image.classList.add('pressed');
            setTimeout(() => image.classList.remove('pressed'), 150);
        });
        wrapper.addEventListener('contextmenu', e => rightClickPanel(e, button, sound));
        const label = document.createElement('div');
        label.className = 'sound-label';
        label.textContent = sound.name;
        wrapper.appendChild(button);
        wrapper.appendChild(label);
        fragment.appendChild(wrapper);
    });
    soundBoard.appendChild(fragment);
    renderedCount += batch.length;
    loadMoreButton.hidden = renderedCount >= filteredSounds.length;
}
function renderSounds(filter = '') {
    const favoriteMode = filter.startsWith('filter:favorite ');
    const query = (favoriteMode ? filter.slice('filter:favorite '.length) : filter).trim().toLowerCase();
    const source = favoriteMode ? readFavorites() : sounds;
    filteredSounds = query ? source.filter(sound => String(sound.name || '').toLowerCase().includes(query)) : source;
    renderedCount = 0;
    soundBoard.replaceChildren();
    appendNextSounds();
}
loadMoreButton.addEventListener('click', appendNextSounds);
if('IntersectionObserver' in window) {
    const loadObserver = new IntersectionObserver(entries => {
        if(entries.some(entry => entry.isIntersecting)) appendNextSounds();
    }, {root:null,rootMargin:'260px 0px'});
    loadObserver.observe(loadMoreButton);
}
renderSounds();
searchInput.addEventListener('input', () => {
    clearTimeout(searchTimer);
    searchTimer = setTimeout(() => {
        renderSounds((showFavorites ? "filter:favorite " : "") + searchInput.value);
    }, 140);
});

function rightClickPanel(event, button, sound) {
    document.querySelectorAll('.right-click-panel').forEach(p => p.remove());

    const panel = document.createElement('div');
    panel.className = 'right-click-panel';
    panel.style.setProperty('--btn-color', button.style.getPropertyValue('--btn-color'));
    panel.style.position = 'absolute';
    panel.style.left = `${event.pageX}px`;
    panel.style.top = `${event.pageY}px`;

    // favorite button
    let favoriteJson = localStorage.getItem('favorites') ? JSON.parse(localStorage.getItem('favorites')) : [];
    const favorite = document.createElement('button');
    favorite.className = 'right-click-panel-button';
    const isFavorite = favoriteJson.some(item => item.name === sound.name);
    favorite.textContent = isFavorite ? '⭐ Unfavorite' : "🌟 Favorite";

    favorite.onclick = () => {
        const isFavorite = favoriteJson.some(item => item.name === sound.name);
        if (isFavorite) {
            favoriteJson = favoriteJson.filter(item => item.name !== sound.name);
        } else {
            favoriteJson.push(sound);
        }
        localStorage.setItem("favorites", JSON.stringify(favoriteJson));
        if (showFavorites) renderSounds("filter:favorite " + searchInput.value);
        panel.remove();
    };
    
    // download button
    const download = document.createElement('button');
    download.className = 'right-click-panel-button';
    download.textContent = '💾 Download';
    
    download.onclick = () => {
        const link = document.createElement('a');
        let downloadPath = String(sound.mp3 || '');
        while(downloadPath.charAt(0) === '/') downloadPath = downloadPath.slice(1);
        link.href = SOUND_BASE + downloadPath;
        link.download = sound.mp3.split("/").pop();
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    panel.appendChild(favorite);
    panel.appendChild(download);
    document.body.appendChild(panel);

    event.preventDefault();

    setTimeout(() => {
        const handleOutsideClick = (e) => {
            if (!panel.contains(e.target)) {
                panel.remove();
                document.removeEventListener('click', handleOutsideClick);
            }
        };
        document.addEventListener('click', handleOutsideClick);
    }, 0);
}

// tts

const ttsToggle     = document.getElementById('ttsToggle');
const ttsPanel      = document.getElementById('ttsPanel');
const ttsClose      = document.getElementById('ttsClose');
const ttsText       = document.getElementById('ttsText');
const ttsVoice      = document.getElementById('ttsVoice');
const ttsLangFilter = document.getElementById('ttsLangFilter');
const ttsVolume     = document.getElementById('ttsVolume');
const ttsRate       = document.getElementById('ttsRate');
const ttsPitch      = document.getElementById('ttsPitch');
const ttsVolumeVal  = document.getElementById('ttsVolumeVal');
const ttsRateVal    = document.getElementById('ttsRateVal');
const ttsPitchVal   = document.getElementById('ttsPitchVal');
const ttsSpeak      = document.getElementById('ttsSpeak');
const ttsPauseBtn   = document.getElementById('ttsPause');
const ttsResumeBtn  = document.getElementById('ttsResume');
const ttsStopBtn    = document.getElementById('ttsStop');
const ttsResetBtn   = document.getElementById('ttsReset');
const ttsStatus     = document.getElementById('ttsStatus');
const ttsSpeaking   = document.getElementById('ttsSpeaking');
const ttsCurrentWord = document.getElementById('ttsCurrentWord');

const synth = window.speechSynthesis;
let allVoices = [];
let currentUtterance = null;

ttsToggle.onclick = () => {
    ttsPanel.classList.toggle('hidden');
    ttsToggle.classList.toggle('tts-toggle-active');
};
ttsClose.onclick = () => {
    ttsPanel.classList.add('hidden');
    ttsToggle.classList.remove('tts-toggle-active');
};

function loadVoices() {
    allVoices = synth.getVoices();
    if (!allVoices.length) return;

    const langs = [...new Set(allVoices.map(v => v.lang))].sort();
    ttsLangFilter.innerHTML = '<option value="">All Languages</option>';
    langs.forEach(lang => {
        const opt = document.createElement('option');
        opt.value = lang;
        opt.textContent = lang;
        ttsLangFilter.appendChild(opt);
    });

    populateVoiceList('');
}

function populateVoiceList(langFilter) {
    const filtered = langFilter
        ? allVoices.filter(v => v.lang === langFilter)
        : allVoices;

    ttsVoice.innerHTML = '';
    filtered.forEach((voice, i) => {
        const opt = document.createElement('option');
        opt.value = i;
        opt.dataset.voiceName = voice.name;
        opt.textContent = `${voice.name} (${voice.lang})${voice.default ? ' ★' : ''}`;
        ttsVoice.appendChild(opt);
    });

    const defIdx = filtered.findIndex(v => v.default);
    if (defIdx >= 0) ttsVoice.selectedIndex = defIdx;
}

function getSelectedVoice() {
    const langFilter = ttsLangFilter.value;
    const filtered   = langFilter ? allVoices.filter(v => v.lang === langFilter) : allVoices;
    return filtered[ttsVoice.selectedIndex] || null;
}

loadVoices();
if (synth.onvoiceschanged !== undefined) {
    synth.onvoiceschanged = loadVoices;
}

ttsLangFilter.addEventListener('change', () => {
    populateVoiceList(ttsLangFilter.value);
});

ttsVolume.addEventListener('input', () => { ttsVolumeVal.textContent = parseFloat(ttsVolume.value).toFixed(2); });
ttsRate.addEventListener('input',   () => { ttsRateVal.textContent   = parseFloat(ttsRate.value).toFixed(1); });
ttsPitch.addEventListener('input',  () => { ttsPitchVal.textContent  = parseFloat(ttsPitch.value).toFixed(2); });

ttsSpeak.onclick = () => {
    const text = ttsText.value.trim();
    if (!text) {
        setStatus('⚠️ Please enter some text first.', 'warn');
        return;
    }
    synth.cancel();

    currentUtterance = new SpeechSynthesisUtterance(text);
    currentUtterance.voice  = getSelectedVoice();
    currentUtterance.volume = parseFloat(ttsVolume.value);
    currentUtterance.rate   = parseFloat(ttsRate.value);
    currentUtterance.pitch  = parseFloat(ttsPitch.value);

    currentUtterance.onstart = () => {
        setStatus('🔊 Speaking…', 'speaking');
        setBtns(true);
        ttsSpeaking.classList.remove('hidden');
    };

    currentUtterance.onboundary = (e) => {
        if (e.name === 'word') {
            const word = text.substr(e.charIndex, e.charLength);
            ttsCurrentWord.textContent = word;
            ttsCurrentWord.classList.remove('word-pop');
            void ttsCurrentWord.offsetWidth; // reflow
            ttsCurrentWord.classList.add('word-pop');
        }
    };

    currentUtterance.onpause = () => {
        setStatus('⏸ Paused', 'paused');
    };

    currentUtterance.onresume = () => {
        setStatus('🔊 Resumed…', 'speaking');
    };

    currentUtterance.onend = () => {
        setStatus('✅ Done', 'done');
        setBtns(false);
        ttsSpeaking.classList.add('hidden');
        ttsCurrentWord.textContent = '';
    };

    currentUtterance.onerror = (e) => {
        setStatus(`❌ Error: ${e.error}`, 'error');
        setBtns(false);
        ttsSpeaking.classList.add('hidden');
    };

    synth.speak(currentUtterance);
};

ttsPauseBtn.onclick = () => {
    if (synth.speaking && !synth.paused) synth.pause();
    ttsPauseBtn.disabled  = true;
    ttsResumeBtn.disabled = false;
};

ttsResumeBtn.onclick = () => {
    if (synth.paused) synth.resume();
    ttsPauseBtn.disabled  = false;
    ttsResumeBtn.disabled = true;
};

ttsStopBtn.onclick = () => {
    synth.cancel();
    setBtns(false);
    ttsSpeaking.classList.add('hidden');
    ttsCurrentWord.textContent = '';
    setStatus('⏹ Stopped', 'idle');
};

ttsResetBtn.onclick = () => {
    ttsVolume.value = 1;   ttsVolumeVal.textContent = '1.00';
    ttsRate.value   = 1;   ttsRateVal.textContent   = '1.0';
    ttsPitch.value  = 1;   ttsPitchVal.textContent  = '1.00';
    ttsLangFilter.value = '';
    populateVoiceList('');
    setStatus('↺ Settings reset', 'idle');
};

function setBtns(active) {
    ttsSpeak.disabled     =  active;
    ttsPauseBtn.disabled  = !active;
    ttsStopBtn.disabled   = !active;
    ttsResumeBtn.disabled = true;
}

function setStatus(msg, state) {
    ttsStatus.textContent = msg;
    ttsStatus.className = `tts-status tts-status--${state}`;

}