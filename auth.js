/* ============================================================
   nullsec // auth.js
   Profile system with salted SHA-256 hashing + guest mode.
   Self-contained: injects its own UI + styles on load.

   Behavior: profile picker is shown on every page load.
   Profiles persist in localStorage; login session is transient.

   Storage:
     localStorage    — nullsec_users_v1 (profiles, persist forever)
     sessionStorage  — nullsec_session_v1 (while the tab is open)

   Public API (window.NullsecAuth):
     .createProfile(username, password) → Promise<{ok, username?, error?}>
     .loadProfile(username, password)   → Promise<{ok, username?, error?}>
     .deleteProfile(username)           → {ok, username?|error}
     .loginAsGuest()                    → {ok, username}
     .getCurrentUser()                  → string | null
     .isGuest()                         → boolean
     .logout()                          → void
     .listProfiles()                    → string[]
     .showAuthScreen()                  → void
     .hideAuthScreen()                  → void
   ============================================================ */

(function() {
    'use strict';

    const USERS_KEY   = 'nullsec_users_v1';
    const SESSION_KEY = 'nullsec_session_v1';
    const GUEST_NAME  = 'guest';

    /* ---------------- storage ---------------- */

    function getUsers() {
        try {
            const raw = localStorage.getItem(USERS_KEY);
            const arr = raw ? JSON.parse(raw) : [];
            return Array.isArray(arr) ? arr : [];
        } catch(e) { return []; }
    }

    function saveUsers(users) {
        localStorage.setItem(USERS_KEY, JSON.stringify(users));
    }

    /* ---------------- crypto ---------------- */

    function randomSalt() {
        const arr = new Uint8Array(16);
        crypto.getRandomValues(arr);
        return Array.from(arr).map(b => b.toString(16).padStart(2, '0')).join('');
    }

    async function hashPassword(password, salt) {
        const data = new TextEncoder().encode(salt + ':' + password);
        const hashBuf = await crypto.subtle.digest('SHA-256', data);
        return Array.from(new Uint8Array(hashBuf))
            .map(b => b.toString(16).padStart(2, '0'))
            .join('');
    }

    function hueFor(username) {
        let h = 0;
        for(let i = 0; i < username.length; i++) {
            h = (h * 31 + username.charCodeAt(i)) | 0;
        }
        return 110 + (Math.abs(h) % 80);
    }

    /* ---------------- API ---------------- */

    async function createProfile(username, password) {
        username = (username || '').trim();

        if(!username || !password)            return { ok: false, error: 'Name and password required.' };
        if(username.length < 3)               return { ok: false, error: 'Profile name must be at least 3 characters.' };
        if(username.length > 24)              return { ok: false, error: 'Profile name must be 24 characters or fewer.' };
        if(password.length < 4)               return { ok: false, error: 'Password must be at least 4 characters.' };
        if(username.toLowerCase() === GUEST_NAME) {
            return { ok: false, error: '"guest" is reserved.' };
        }
        if(!/^[a-zA-Z0-9_.-]+$/.test(username)) {
            return { ok: false, error: 'Name may only contain letters, numbers, _ . -' };
        }

        const users = getUsers();
        if(users.some(u => u.username.toLowerCase() === username.toLowerCase())) {
            return { ok: false, error: 'A profile with that name already exists.' };
        }

        const salt = randomSalt();
        const hash = await hashPassword(password, salt);

        users.push({ username, salt, hash, createdAt: Date.now() });
        saveUsers(users);
        setSession(username, false);

        return { ok: true, username };
    }

    async function loadProfile(username, password) {
        username = (username || '').trim();
        if(!username || !password) return { ok: false, error: 'Password required.' };

        const users = getUsers();
        const user = users.find(u => u.username.toLowerCase() === username.toLowerCase());
        if(!user) return { ok: false, error: 'Profile not found.' };

        const hash = await hashPassword(password, user.salt);
        if(hash !== user.hash) return { ok: false, error: 'Incorrect password.' };

        setSession(user.username, false);
        return { ok: true, username: user.username };
    }

    function deleteProfile(username) {
        username = (username || '').trim();
        if(!username) return { ok: false, error: 'No profile specified.' };

        const users = getUsers();
        const idx = users.findIndex(u => u.username.toLowerCase() === username.toLowerCase());
        if(idx === -1) return { ok: false, error: 'Profile not found.' };

        users.splice(idx, 1);
        saveUsers(users);

        // If the deleted profile is the currently-loaded session, sign out
        const current = getCurrentUser();
        if(current && !isGuest() && current.toLowerCase() === username.toLowerCase()) {
            logout();
        }

        return { ok: true, username };
    }

    function loginAsGuest() {
        setSession(GUEST_NAME, true);
        return { ok: true, username: GUEST_NAME };
    }

    function setSession(username, guest) {
        const payload = { username, at: Date.now() };
        if(guest) payload.guest = true;
        try { sessionStorage.setItem(SESSION_KEY, JSON.stringify(payload)); } catch(e) {}
    }

    function getCurrentUser() {
        try {
            const s = JSON.parse(sessionStorage.getItem(SESSION_KEY));
            return s && s.username ? s.username : null;
        } catch(e) { return null; }
    }

    function isGuest() {
        try {
            const s = JSON.parse(sessionStorage.getItem(SESSION_KEY));
            return !!(s && s.guest);
        } catch(e) { return false; }
    }

    function logout() {
        try { sessionStorage.removeItem(SESSION_KEY); } catch(e) {}
    }

    function listProfiles() {
        return getUsers().map(u => u.username);
    }

    /* ---------------- styles ---------------- */

    const AUTH_CSS = `
        #auth-screen {
            position: fixed;
            inset: 0;
            background: #000;
            color: #7dffb0;
            font-family: 'JetBrains Mono', ui-monospace, Menlo, Consolas, monospace;
            display: none;
            align-items: center;
            justify-content: center;
            z-index: 1000000;
            opacity: 0;
            transition: opacity 0.4s ease;
        }
        #auth-screen.active { display: flex; opacity: 1; }
        #auth-screen::before {
            content: "";
            position: absolute;
            inset: 0;
            background: repeating-linear-gradient(
                to bottom,
                rgba(0,0,0,0) 0 2px,
                rgba(0,0,0,0.18) 3px,
                rgba(0,0,0,0) 4px
            );
            pointer-events: none;
            z-index: 2;
        }
        .auth-box {
            position: relative;
            z-index: 3;
            width: 100%;
            max-width: 480px;
            padding: 36px 32px 26px;
            background: #0b1411;
            border: 1px solid #1a4a38;
            box-shadow: 0 0 60px rgba(0,255,157,0.25), inset 0 0 40px rgba(0,255,157,0.03);
        }
        .auth-box::before {
            content: "";
            position: absolute;
            left: 0; top: 0; bottom: 0;
            width: 3px;
            background: #00ff9d;
            box-shadow: 0 0 12px #00ff9d;
        }
        .auth-logo {
            font-size: 30px;
            font-weight: 800;
            letter-spacing: 10px;
            color: #00ff9d;
            text-shadow: 0 0 14px rgba(0,255,157,0.7);
            margin: 0 0 2px 0;
            padding-left: 12px;
        }
        .auth-logo::before { content: "> "; color: #3a7a5c; }
        .auth-sub {
            font-size: 10px;
            letter-spacing: 4px;
            color: #3a7a5c;
            text-transform: uppercase;
            margin: 0 0 22px 0;
            padding-left: 12px;
        }

        .auth-section-label {
            font-size: 10px;
            letter-spacing: 3px;
            color: #3a7a5c;
            text-transform: uppercase;
            margin: 0 0 10px 0;
        }
        .auth-section-label::before { content: "// "; color: #1a4a38; }

        .auth-profiles {
            display: grid;
            grid-template-columns: repeat(auto-fill, minmax(84px, 1fr));
            gap: 12px;
            margin-bottom: 22px;
            max-height: 220px;
            overflow-y: auto;
            padding-right: 4px;
            padding-top: 4px;
        }
        .auth-profiles::-webkit-scrollbar { width: 6px; }
        .auth-profiles::-webkit-scrollbar-thumb { background: #1a4a38; }

        .auth-profile {
            background: #020403;
            border: 1px solid #1a4a38;
            padding: 12px 6px 10px;
            display: flex;
            flex-direction: column;
            align-items: center;
            gap: 8px;
            cursor: pointer;
            transition: all 0.15s;
            position: relative;
        }
        .auth-profile:hover {
            border-color: #00ff9d;
            box-shadow: 0 0 12px rgba(0,255,157,0.3);
            transform: translateY(-2px);
        }
        .auth-profile.selected {
            border-color: #00ff9d;
            background: rgba(0,255,157,0.08);
            box-shadow: 0 0 16px rgba(0,255,157,0.4) inset, 0 0 12px rgba(0,255,157,0.3);
        }
        .auth-profile-avatar {
            width: 40px;
            height: 40px;
            border-radius: 50%;
            display: flex;
            align-items: center;
            justify-content: center;
            font-weight: 800;
            font-size: 18px;
            color: #000;
            border: 2px solid rgba(0,255,157,0.35);
            text-shadow: none;
        }
        .auth-profile-name {
            font-size: 11px;
            color: #7dffb0;
            letter-spacing: 1px;
            white-space: nowrap;
            overflow: hidden;
            text-overflow: ellipsis;
            max-width: 100%;
        }
        .auth-profile.new .auth-profile-avatar {
            background: transparent;
            border: 2px dashed #1a4a38;
            color: #3a7a5c;
            font-size: 22px;
        }
        .auth-profile.new:hover .auth-profile-avatar {
            border-color: #00ff9d;
            color: #00ff9d;
        }

        /* delete (X) button — hidden until the card is hovered */
        .auth-profile-delete {
            position: absolute;
            top: -6px;
            right: -6px;
            width: 20px;
            height: 20px;
            display: flex;
            align-items: center;
            justify-content: center;
            background: #0b1411;
            border: 1px solid #1a4a38;
            color: #3a7a5c;
            font-family: inherit;
            font-size: 11px;
            font-weight: 800;
            line-height: 1;
            padding: 0;
            margin: 0;
            cursor: pointer;
            opacity: 0;
            transform: scale(0.7);
            transition: all 0.15s ease;
            z-index: 5;
        }
        .auth-profile:hover .auth-profile-delete {
            opacity: 1;
            transform: scale(1);
        }
        .auth-profile-delete:hover {
            background: #ff3b5c;
            border-color: #ff3b5c;
            color: #000;
            box-shadow: 0 0 12px rgba(255,59,92,0.7);
        }
        .auth-profile-delete:active {
            transform: scale(0.9);
        }

        .auth-panel {
            border-top: 1px solid #0f2a20;
            padding-top: 16px;
            margin-top: 4px;
            display: none;
        }
        .auth-panel.active { display: block; }

        .auth-panel-title {
            font-size: 12px;
            letter-spacing: 2px;
            color: #00ff9d;
            text-transform: uppercase;
            margin-bottom: 14px;
            text-shadow: 0 0 8px rgba(0,255,157,0.5);
        }
        .auth-panel-title::before { content: "$ "; color: #1a4a38; }
        .auth-panel-title span { color: #7dffb0; }

        .auth-field { margin-bottom: 14px; }
        .auth-label {
            display: block;
            font-size: 10px;
            letter-spacing: 2px;
            color: #3a7a5c;
            text-transform: uppercase;
            margin-bottom: 6px;
        }
        .auth-label::before { content: "$ "; color: #1a4a38; }
        .auth-input {
            width: 100%;
            box-sizing: border-box;
            background: #020403;
            border: 1px solid #1a4a38;
            color: #00ff9d;
            font-family: inherit;
            font-size: 14px;
            padding: 10px 12px;
            outline: none;
            text-shadow: 0 0 6px rgba(0,255,157,0.4);
            caret-color: #00ff9d;
            transition: border-color 0.2s, box-shadow 0.2s;
        }
        .auth-input:focus {
            border-color: #00ff9d;
            box-shadow: 0 0 14px rgba(0,255,157,0.35);
        }
        .auth-input::placeholder { color: #1a4a38; }

        .auth-msg {
            min-height: 16px;
            font-size: 11px;
            margin-bottom: 12px;
            letter-spacing: 0.5px;
            color: #ffb000;
        }
        .auth-msg.error { color: #ff3b5c; text-shadow: 0 0 6px rgba(255,59,92,0.5); }
        .auth-msg.ok    { color: #00ff9d; text-shadow: 0 0 6px rgba(0,255,157,0.5); }

        .auth-btn-row { display: flex; gap: 8px; }
        .auth-submit {
            flex: 1;
            background: transparent;
            border: 1px solid #00ff9d;
            color: #00ff9d;
            font-family: inherit;
            font-size: 12px;
            font-weight: 800;
            letter-spacing: 3px;
            padding: 12px;
            cursor: pointer;
            transition: all 0.2s;
            text-shadow: 0 0 8px rgba(0,255,157,0.4);
        }
        .auth-submit:hover:not(:disabled) {
            background: #00ff9d;
            color: #000;
            box-shadow: 0 0 24px #00ff9d;
            text-shadow: none;
        }
        .auth-submit:disabled { opacity: 0.5; cursor: progress; }

        .auth-cancel {
            background: transparent;
            border: 1px solid #1a4a38;
            color: #3a7a5c;
            font-family: inherit;
            font-size: 12px;
            letter-spacing: 2px;
            padding: 12px 18px;
            cursor: pointer;
            transition: all 0.2s;
        }
        .auth-cancel:hover { border-color: #7dffb0; color: #7dffb0; }

        .auth-guest-row {
            margin-top: 18px;
            padding-top: 14px;
            border-top: 1px dashed #0f2a20;
            text-align: center;
        }
        .auth-guest-btn {
            background: transparent;
            border: none;
            color: #3a7a5c;
            font-family: inherit;
            font-size: 11px;
            letter-spacing: 2px;
            text-transform: uppercase;
            cursor: pointer;
            padding: 6px 12px;
            transition: all 0.2s;
        }
        .auth-guest-btn:hover {
            color: #00ff9d;
            text-shadow: 0 0 8px rgba(0,255,157,0.5);
        }
        .auth-guest-btn::before { content: "> "; color: #1a4a38; }

        .auth-footer {
            margin-top: 14px;
            font-size: 10px;
            letter-spacing: 1.5px;
            color: #1a4a38;
            text-align: center;
        }
        .auth-footer span { color: #3a7a5c; }
    `;

    /* ---------------- UI ---------------- */

    let screenEl = null;
    let selectedProfile = null;

    function ensureUI() {
        if(screenEl) return;

        if(!document.getElementById('nullsec-auth-styles')) {
            const style = document.createElement('style');
            style.id = 'nullsec-auth-styles';
            style.textContent = AUTH_CSS;
            document.head.appendChild(style);
        }

        screenEl = document.createElement('div');
        screenEl.id = 'auth-screen';
        screenEl.innerHTML = `
            <div class="auth-box">
                <h1 class="auth-logo">nullsec</h1>
                <p class="auth-sub">System Profiles</p>

                <p class="auth-section-label">Select a profile</p>
                <div class="auth-profiles" id="auth-profiles"></div>

                <div class="auth-panel" id="auth-panel-load">
                    <div class="auth-panel-title">Unlock profile <span id="auth-load-name"></span></div>
                    <form id="auth-load-form" autocomplete="off">
                        <div class="auth-field">
                            <label class="auth-label" for="auth-load-pass">password</label>
                            <input class="auth-input" type="password" id="auth-load-pass"
                                   autocomplete="off" spellcheck="false" maxlength="128">
                        </div>
                        <div class="auth-msg" id="auth-load-msg"></div>
                        <div class="auth-btn-row">
                            <button class="auth-cancel" type="button" id="auth-load-cancel">CANCEL</button>
                            <button class="auth-submit" type="submit" id="auth-load-submit">LOAD</button>
                        </div>
                    </form>
                </div>

                <div class="auth-panel" id="auth-panel-create">
                    <div class="auth-panel-title">Create new profile</div>
                    <form id="auth-create-form" autocomplete="off">
                        <div class="auth-field">
                            <label class="auth-label" for="auth-create-name">profile name</label>
                            <input class="auth-input" type="text" id="auth-create-name"
                                   autocomplete="off" spellcheck="false"
                                   autocapitalize="off" autocorrect="off" maxlength="24">
                        </div>
                        <div class="auth-field">
                            <label class="auth-label" for="auth-create-pass">password</label>
                            <input class="auth-input" type="password" id="auth-create-pass"
                                   autocomplete="off" spellcheck="false" maxlength="128">
                        </div>
                        <div class="auth-msg" id="auth-create-msg"></div>
                        <div class="auth-btn-row">
                            <button class="auth-cancel" type="button" id="auth-create-cancel">CANCEL</button>
                            <button class="auth-submit" type="submit" id="auth-create-submit">CREATE</button>
                        </div>
                    </form>
                </div>

                <div class="auth-guest-row">
                    <button class="auth-guest-btn" id="auth-guest" type="button">Continue as guest</button>
                </div>

                <div class="auth-footer">
                    LOCAL · <span id="auth-profile-count">0</span> PROFILE(S)
                </div>
            </div>
        `;
        document.body.appendChild(screenEl);

        const profilesEl    = screenEl.querySelector('#auth-profiles');
        const panelLoad     = screenEl.querySelector('#auth-panel-load');
        const panelCreate   = screenEl.querySelector('#auth-panel-create');
        const loadNameEl    = screenEl.querySelector('#auth-load-name');
        const loadForm      = screenEl.querySelector('#auth-load-form');
        const loadPass      = screenEl.querySelector('#auth-load-pass');
        const loadMsg       = screenEl.querySelector('#auth-load-msg');
        const loadSubmit    = screenEl.querySelector('#auth-load-submit');
        const loadCancel    = screenEl.querySelector('#auth-load-cancel');
        const createForm    = screenEl.querySelector('#auth-create-form');
        const createName    = screenEl.querySelector('#auth-create-name');
        const createPass    = screenEl.querySelector('#auth-create-pass');
        const createMsg     = screenEl.querySelector('#auth-create-msg');
        const createSubmit  = screenEl.querySelector('#auth-create-submit');
        const createCancel  = screenEl.querySelector('#auth-create-cancel');
        const guestBtn      = screenEl.querySelector('#auth-guest');
        const countEl       = screenEl.querySelector('#auth-profile-count');

        function showPanel(name, username) {
            panelLoad.classList.remove('active');
            panelCreate.classList.remove('active');
            loadMsg.textContent = '';
            loadMsg.className = 'auth-msg';
            createMsg.textContent = '';
            createMsg.className = 'auth-msg';

            if(name === 'load' && username) {
                selectedProfile = username;
                loadNameEl.textContent = username;
                panelLoad.classList.add('active');
                loadPass.value = '';
                setTimeout(function(){ loadPass.focus(); }, 30);
            } else if(name === 'create') {
                selectedProfile = null;
                panelCreate.classList.add('active');
                createName.value = '';
                createPass.value = '';
                setTimeout(function(){ createName.focus(); }, 30);
            } else {
                selectedProfile = null;
            }
            updateProfileSelection();
        }

        function updateProfileSelection() {
            const cards = profilesEl.querySelectorAll('.auth-profile');
            cards.forEach(function(c) {
                c.classList.toggle('selected', c.dataset.name === selectedProfile);
            });
        }

        function renderProfiles() {
            const names = listProfiles();
            countEl.textContent = names.length;

            profilesEl.innerHTML = '';

            names.forEach(function(name) {
                const card = document.createElement('div');
                card.className = 'auth-profile';
                card.dataset.name = name;

                const hue = hueFor(name);
                const initial = name.charAt(0).toUpperCase();

                card.innerHTML =
                    '<div class="auth-profile-avatar" style="background:hsl(' + hue + ',70%,55%)">' +
                        initial +
                    '</div>' +
                    '<div class="auth-profile-name">' + escapeHTML(name) + '</div>';

                card.addEventListener('click', function() {
                    showPanel('load', name);
                });

                /* ---- delete (X) button ---- */
                const delBtn = document.createElement('button');
                delBtn.className = 'auth-profile-delete';
                delBtn.type = 'button';
                delBtn.title = 'Delete profile';
                delBtn.setAttribute('aria-label', 'Delete profile ' + name);
                delBtn.innerHTML = '✕';

                delBtn.addEventListener('click', function(e) {
                    e.stopPropagation();
                    e.preventDefault();

                    const ok = confirm('Delete profile "' + name + '"?\n\nThis cannot be undone.');
                    if(!ok) return;

                    const res = deleteProfile(name);
                    if(!res.ok) {
                        alert(res.error || 'Could not delete profile.');
                        return;
                    }

                    /* If we were showing this profile's load panel, clear it */
                    if(selectedProfile && selectedProfile.toLowerCase() === name.toLowerCase()) {
                        selectedProfile = null;
                        panelLoad.classList.remove('active');
                    }

                    /* If this profile was the active session, we've already been logged out */
                    const roleEl = document.getElementById('start-user-role');
                    if(roleEl && !getCurrentUser()) {
                        roleEl.textContent = 'Administrator';
                    }

                    renderProfiles();
                });

                card.appendChild(delBtn);
                profilesEl.appendChild(card);
            });

            const newCard = document.createElement('div');
            newCard.className = 'auth-profile new';
            newCard.innerHTML =
                '<div class="auth-profile-avatar">+</div>' +
                '<div class="auth-profile-name">New</div>';
            newCard.addEventListener('click', function() {
                showPanel('create');
            });
            profilesEl.appendChild(newCard);

            if(names.length === 0) {
                showPanel('create');
            } else {
                showPanel(null);
            }
        }

        function escapeHTML(s) {
            return String(s).replace(/[&<>"']/g, function(c) {
                return { '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' }[c];
            });
        }

        function showMsg(el, text, kind) {
            el.textContent = text;
            el.className = 'auth-msg' + (kind ? ' ' + kind : '');
        }

        loadCancel.addEventListener('click', function() {
            showPanel(null);
        });

        loadForm.addEventListener('submit', async function(e) {
            e.preventDefault();
            if(!selectedProfile) return;
            loadSubmit.disabled = true;
            showMsg(loadMsg, 'unlocking…');

            try {
                const res = await loadProfile(selectedProfile, loadPass.value);
                if(!res.ok) {
                    showMsg(loadMsg, res.error || 'Failed.', 'error');
                    loadSubmit.disabled = false;
                    return;
                }
                showMsg(loadMsg, 'welcome back, ' + res.username, 'ok');
                finishAuth(res.username);
            } catch(err) {
                console.error(err);
                showMsg(loadMsg, 'Unexpected error.', 'error');
                loadSubmit.disabled = false;
            }
        });

        createCancel.addEventListener('click', function() {
            const names = listProfiles();
            if(names.length === 0) return;
            showPanel(null);
        });

        createForm.addEventListener('submit', async function(e) {
            e.preventDefault();
            createSubmit.disabled = true;
            showMsg(createMsg, 'creating…');

            try {
                const res = await createProfile(createName.value, createPass.value);
                if(!res.ok) {
                    showMsg(createMsg, res.error || 'Failed.', 'error');
                    createSubmit.disabled = false;
                    return;
                }
                showMsg(createMsg, 'profile created · welcome, ' + res.username, 'ok');
                finishAuth(res.username);
            } catch(err) {
                console.error(err);
                showMsg(createMsg, 'Unexpected error.', 'error');
                createSubmit.disabled = false;
            }
        });

        guestBtn.addEventListener('click', function() {
            const res = loginAsGuest();
            finishAuth(res.username, true);
        });

        function finishAuth(username, isGuestFlag) {
            setTimeout(function() {
                hideAuthScreen();
                if(typeof window.showNotification === 'function') {
                    if(isGuestFlag) {
                        window.showNotification('Guest Session', 'Logged in as guest');
                    } else {
                        window.showNotification('Profile Loaded', 'Welcome back, ' + username);
                    }
                }
                const roleEl = document.getElementById('start-user-role');
                if(roleEl) roleEl.textContent = isGuestFlag ? 'Guest' : username;
            }, 650);
        }

        screenEl._refresh = renderProfiles;
        renderProfiles();
    }

    function showAuthScreen() {
        ensureUI();
        if(screenEl._refresh) screenEl._refresh();
        screenEl.classList.add('active');

        const loadPass = screenEl.querySelector('#auth-load-pass');
        if(loadPass) loadPass.value = '';
    }

    function hideAuthScreen() {
        if(!screenEl) return;
        screenEl.classList.remove('active');
    }

    /* ---------------- boot hook ---------------- */

    function bootCheck() {
        showAuthScreen();
    }

    window.NullsecAuth = {
        createProfile,
        loadProfile,
        deleteProfile,
        loginAsGuest,
        getCurrentUser,
        isGuest,
        logout,
        listProfiles,
        registerUser: createProfile,
        loginUser:    loadProfile,
        listUsers:    listProfiles,
        showAuthScreen,
        hideAuthScreen
    };

    if(document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', bootCheck);
    } else {
        bootCheck();
    }

})();