/* ============================================================
   nullsec // lang.js
   Multilingual UI system.
   Loads after auth.js / before script.js in index.html.

   Public API (window.NullsecLang):
     .list()             → [{code, name, native, speakers}, ...]
     .get()              → current language code
     .set(code)          → apply a language
     .t(key)             → translated string for a key
     .speakerCount(code) → e.g. "1.5 billion"
   ============================================================ */

(function() {
    'use strict';

    var STORAGE_KEY = 'nullsec_lang_v1';

    /* Top 10 languages by native + L2 speakers */
    var LANGS = [
        { code: 'en', name: 'English',              native: 'English',    speakers: '~1.5 billion' },
        { code: 'zh', name: 'Mandarin Chinese',     native: '普通话',      speakers: '~1.1 billion' },
        { code: 'hi', name: 'Hindi',                native: 'हिन्दी',        speakers: '~609 million' },
        { code: 'es', name: 'Spanish',              native: 'Español',    speakers: '~559 million' },
        { code: 'ar', name: 'Modern Standard Arabic', native: 'العربية',     speakers: '~332 million' },
        { code: 'fr', name: 'French',               native: 'Français',   speakers: '~312 million' },
        { code: 'bn', name: 'Bengali',              native: 'বাংলা',        speakers: '~278 million' },
        { code: 'pt', name: 'Portuguese',           native: 'Português',  speakers: '~264 million' },
        { code: 'ru', name: 'Russian',              native: 'Русский',    speakers: '~255 million' },
        { code: 'ur', name: 'Urdu',                 native: 'اردو',         speakers: '~238 million' }
    ];

    /* Translation table — only the UI strings we actually show.
       Missing keys fall back to English. */
    var STRINGS = {
        en: {
            signIn: 'SIGN IN',
            register: 'REGISTER',
            enter: 'ENTER',
            create: 'CREATE',
            cancel: 'CANCEL',
            load: 'LOAD',
            selectProfile: 'Select a profile',
            newProfile: 'New',
            createProfile: 'Create new profile',
            unlockProfile: 'Unlock profile',
            profileName: 'profile name',
            password: 'password',
            continueAsGuest: 'Continue as guest',
            welcome: 'Welcome',
            welcomeBack: 'Welcome back',
            profileLoaded: 'Profile Loaded',
            guestSession: 'Guest Session',
            language: 'Language',
            languageDesc: 'Choose the interface language',
            languages: 'Languages',
            settings: 'SYSTEM CONFIGURATION',
            optimizedBg: 'Optimized Background',
            startupMode: 'Startup Mode',
            idleLock: 'Idle Lock Screen',
            redirectConfirm: 'Redirect Confirmation',
            tabCloak: 'Tab Cloaking',
            panicKey: 'Panic Key',
            speakers: 'speakers'
        },
        zh: {
            signIn: '登录',
            register: '注册',
            enter: '进入',
            create: '创建',
            cancel: '取消',
            load: '加载',
            selectProfile: '选择配置文件',
            newProfile: '新建',
            createProfile: '创建新配置文件',
            unlockProfile: '解锁配置文件',
            profileName: '名称',
            password: '密码',
            continueAsGuest: '以访客身份继续',
            welcome: '欢迎',
            welcomeBack: '欢迎回来',
            profileLoaded: '配置文件已加载',
            guestSession: '访客会话',
            language: '语言',
            languageDesc: '选择界面语言',
            languages: '语言',
            settings: '系统配置',
            optimizedBg: '优化背景',
            startupMode: '启动模式',
            idleLock: '空闲锁定',
            redirectConfirm: '重定向确认',
            tabCloak: '标签伪装',
            panicKey: '紧急按键',
            speakers: '使用者'
        },
        hi: {
            signIn: 'साइन इन',
            register: 'रजिस्टर',
            enter: 'प्रवेश',
            create: 'बनाएं',
            cancel: 'रद्द करें',
            load: 'लोड',
            selectProfile: 'प्रोफ़ाइल चुनें',
            newProfile: 'नया',
            createProfile: 'नई प्रोफ़ाइल बनाएं',
            unlockProfile: 'प्रोफ़ाइल अनलॉक करें',
            profileName: 'प्रोफ़ाइल नाम',
            password: 'पासवर्ड',
            continueAsGuest: 'अतिथि के रूप में जारी रखें',
            welcome: 'स्वागत है',
            welcomeBack: 'वापसी पर स्वागत है',
            profileLoaded: 'प्रोफ़ाइल लोड हो गई',
            guestSession: 'अतिथि सत्र',
            language: 'भाषा',
            languageDesc: 'इंटरफ़ेस भाषा चुनें',
            languages: 'भाषाएं',
            settings: 'सिस्टम कॉन्फ़िगरेशन',
            optimizedBg: 'अनुकूलित पृष्ठभूमि',
            startupMode: 'स्टार्टअप मोड',
            idleLock: 'निष्क्रिय लॉक',
            redirectConfirm: 'रीडायरेक्ट पुष्टि',
            tabCloak: 'टैब क्लोक',
            panicKey: 'पैनिक कुंजी',
            speakers: 'वक्ता'
        },
        es: {
            signIn: 'INICIAR SESIÓN',
            register: 'REGISTRARSE',
            enter: 'ENTRAR',
            create: 'CREAR',
            cancel: 'CANCELAR',
            load: 'CARGAR',
            selectProfile: 'Selecciona un perfil',
            newProfile: 'Nuevo',
            createProfile: 'Crear nuevo perfil',
            unlockProfile: 'Desbloquear perfil',
            profileName: 'nombre del perfil',
            password: 'contraseña',
            continueAsGuest: 'Continuar como invitado',
            welcome: 'Bienvenido',
            welcomeBack: 'Bienvenido de nuevo',
            profileLoaded: 'Perfil cargado',
            guestSession: 'Sesión de invitado',
            language: 'Idioma',
            languageDesc: 'Elige el idioma de la interfaz',
            languages: 'Idiomas',
            settings: 'CONFIGURACIÓN DEL SISTEMA',
            optimizedBg: 'Fondo optimizado',
            startupMode: 'Modo de inicio',
            idleLock: 'Bloqueo inactivo',
            redirectConfirm: 'Confirmación de redirección',
            tabCloak: 'Camuflaje de pestaña',
            panicKey: 'Tecla de pánico',
            speakers: 'hablantes'
        },
        ar: {
            signIn: 'تسجيل الدخول',
            register: 'تسجيل',
            enter: 'دخول',
            create: 'إنشاء',
            cancel: 'إلغاء',
            load: 'تحميل',
            selectProfile: 'اختر ملفاً شخصياً',
            newProfile: 'جديد',
            createProfile: 'إنشاء ملف شخصي جديد',
            unlockProfile: 'فتح الملف الشخصي',
            profileName: 'اسم الملف الشخصي',
            password: 'كلمة المرور',
            continueAsGuest: 'المتابعة كضيف',
            welcome: 'مرحباً',
            welcomeBack: 'مرحباً بعودتك',
            profileLoaded: 'تم تحميل الملف الشخصي',
            guestSession: 'جلسة ضيف',
            language: 'اللغة',
            languageDesc: 'اختر لغة الواجهة',
            languages: 'اللغات',
            settings: 'إعدادات النظام',
            optimizedBg: 'خلفية محسّنة',
            startupMode: 'وضع البدء',
            idleLock: 'قفل الخمول',
            redirectConfirm: 'تأكيد إعادة التوجيه',
            tabCloak: 'تمويه التبويب',
            panicKey: 'مفتاح الطوارئ',
            speakers: 'متحدث'
        },
        fr: {
            signIn: 'CONNEXION',
            register: "S'INSCRIRE",
            enter: 'ENTRER',
            create: 'CRÉER',
            cancel: 'ANNULER',
            load: 'CHARGER',
            selectProfile: 'Sélectionnez un profil',
            newProfile: 'Nouveau',
            createProfile: 'Créer un nouveau profil',
            unlockProfile: 'Déverrouiller le profil',
            profileName: 'nom du profil',
            password: 'mot de passe',
            continueAsGuest: 'Continuer en tant qu’invité',
            welcome: 'Bienvenue',
            welcomeBack: 'Bon retour',
            profileLoaded: 'Profil chargé',
            guestSession: 'Session invité',
            language: 'Langue',
            languageDesc: "Choisissez la langue de l'interface",
            languages: 'Langues',
            settings: 'CONFIGURATION SYSTÈME',
            optimizedBg: 'Arrière-plan optimisé',
            startupMode: 'Mode de démarrage',
            idleLock: "Verrouillage d'inactivité",
            redirectConfirm: 'Confirmation de redirection',
            tabCloak: 'Masquage onglet',
            panicKey: 'Touche panique',
            speakers: 'locuteurs'
        },
        bn: {
            signIn: 'সাইন ইন',
            register: 'নিবন্ধন',
            enter: 'প্রবেশ',
            create: 'তৈরি করুন',
            cancel: 'বাতিল',
            load: 'লোড',
            selectProfile: 'একটি প্রোফাইল নির্বাচন করুন',
            newProfile: 'নতুন',
            createProfile: 'নতুন প্রোফাইল তৈরি করুন',
            unlockProfile: 'প্রোফাইল আনলক করুন',
            profileName: 'প্রোফাইলের নাম',
            password: 'পাসওয়ার্ড',
            continueAsGuest: 'অতিথি হিসেবে চালিয়ে যান',
            welcome: 'স্বাগতম',
            welcomeBack: 'আবার স্বাগতম',
            profileLoaded: 'প্রোফাইল লোড হয়েছে',
            guestSession: 'অতিথি সেশন',
            language: 'ভাষা',
            languageDesc: 'ইন্টারফেসের ভাষা নির্বাচন করুন',
            languages: 'ভাষা',
            settings: 'সিস্টেম কনফিগারেশন',
            optimizedBg: 'অপ্টিমাইজড ব্যাকগ্রাউন্ড',
            startupMode: 'স্টার্টআপ মোড',
            idleLock: 'নিষ্ক্রিয় লক',
            redirectConfirm: 'রিডাইরেক্ট নিশ্চিতকরণ',
            tabCloak: 'ট্যাব ক্লোক',
            panicKey: 'প্যানিক কী',
            speakers: 'বক্তা'
        },
        pt: {
            signIn: 'ENTRAR',
            register: 'REGISTRAR',
            enter: 'ENTRAR',
            create: 'CRIAR',
            cancel: 'CANCELAR',
            load: 'CARREGAR',
            selectProfile: 'Selecione um perfil',
            newProfile: 'Novo',
            createProfile: 'Criar novo perfil',
            unlockProfile: 'Desbloquear perfil',
            profileName: 'nome do perfil',
            password: 'senha',
            continueAsGuest: 'Continuar como convidado',
            welcome: 'Bem-vindo',
            welcomeBack: 'Bem-vindo de volta',
            profileLoaded: 'Perfil carregado',
            guestSession: 'Sessão de convidado',
            language: 'Idioma',
            languageDesc: 'Escolha o idioma da interface',
            languages: 'Idiomas',
            settings: 'CONFIGURAÇÃO DO SISTEMA',
            optimizedBg: 'Fundo otimizado',
            startupMode: 'Modo de inicialização',
            idleLock: 'Bloqueio inativo',
            redirectConfirm: 'Confirmação de redirecionamento',
            tabCloak: 'Máscara de aba',
            panicKey: 'Tecla de pânico',
            speakers: 'falantes'
        },
        ru: {
            signIn: 'ВОЙТИ',
            register: 'РЕГИСТРАЦИЯ',
            enter: 'ВХОД',
            create: 'СОЗДАТЬ',
            cancel: 'ОТМЕНА',
            load: 'ЗАГРУЗИТЬ',
            selectProfile: 'Выберите профиль',
            newProfile: 'Новый',
            createProfile: 'Создать новый профиль',
            unlockProfile: 'Разблокировать профиль',
            profileName: 'имя профиля',
            password: 'пароль',
            continueAsGuest: 'Продолжить как гость',
            welcome: 'Добро пожаловать',
            welcomeBack: 'С возвращением',
            profileLoaded: 'Профиль загружен',
            guestSession: 'Гостевая сессия',
            language: 'Язык',
            languageDesc: 'Выберите язык интерфейса',
            languages: 'Языки',
            settings: 'КОНФИГУРАЦИЯ СИСТЕМЫ',
            optimizedBg: 'Оптимизированный фон',
            startupMode: 'Режим запуска',
            idleLock: 'Блокировка простоя',
            redirectConfirm: 'Подтверждение перенаправления',
            tabCloak: 'Маскировка вкладки',
            panicKey: 'Тревожная клавиша',
            speakers: 'носителей'
        },
        ur: {
            signIn: 'سائن ان',
            register: 'رجسٹر',
            enter: 'داخل',
            create: 'بنائیں',
            cancel: 'منسوخ',
            load: 'لوڈ',
            selectProfile: 'ایک پروفائل منتخب کریں',
            newProfile: 'نیا',
            createProfile: 'نیا پروفائل بنائیں',
            unlockProfile: 'پروفائل کھولیں',
            profileName: 'پروفائل کا نام',
            password: 'پاس ورڈ',
            continueAsGuest: 'مہمان کے طور پر جاری رکھیں',
            welcome: 'خوش آمدید',
            welcomeBack: 'دوبارہ خوش آمدید',
            profileLoaded: 'پروفائل لوڈ ہو گئی',
            guestSession: 'مہمان سیشن',
            language: 'زبان',
            languageDesc: 'انٹرفیس کی زبان منتخب کریں',
            languages: 'زبانیں',
            settings: 'سسٹم کنفیگریشن',
            optimizedBg: 'بہتر پس منظر',
            startupMode: 'اسٹارٹ اپ موڈ',
            idleLock: 'آئیڈل لاک',
            redirectConfirm: 'ری ڈائریکٹ کی تصدیق',
            tabCloak: 'ٹیب کلوک',
            panicKey: 'پینک کی',
            speakers: 'بولنے والے'
        }
    };

    function get() {
        try { return localStorage.getItem(STORAGE_KEY) || 'en'; }
        catch(e) { return 'en'; }
    }

    function set(code) {
        if(!STRINGS[code]) code = 'en';
        try { localStorage.setItem(STORAGE_KEY, code); } catch(e) {}
        apply(code);
    }

    function t(key) {
        var code = get();
        if(STRINGS[code] && STRINGS[code][key]) return STRINGS[code][key];
        if(STRINGS.en[key]) return STRINGS.en[key];
        return key;
    }

    function list() {
        return LANGS.slice();
    }

    function speakerCount(code) {
        for(var i = 0; i < LANGS.length; i++) if(LANGS[i].code === code) return LANGS[i].speakers;
        return '';
    }

    /* Apply language to the running UI. Selectors are conservative:
       anything with data-i18n gets textContent swapped. */
    function apply(code) {
        if(!STRINGS[code]) code = 'en';

        /* Direction (RTL for Arabic and Urdu) */
        var rtl = (code === 'ar' || code === 'ur');
        document.documentElement.setAttribute('dir', rtl ? 'rtl' : 'ltr');
        document.documentElement.setAttribute('lang', code);

        /* Swap elements with data-i18n */
        var els = document.querySelectorAll('[data-i18n]');
        for(var i = 0; i < els.length; i++) {
            var el = els[i];
            var key = el.getAttribute('data-i18n');
            var val = STRINGS[code][key] || STRINGS.en[key] || key;
            el.textContent = val;
        }

        /* If an auth screen exists, re-render its strings */
        if(window.NullsecAuth && window.NullsecAuth.showAuthScreen) {
            try {
                var authScreen = document.getElementById('auth-screen');
                if(authScreen && authScreen.classList.contains('active')) {
                    /* Nudge the auth UI to re-read translations if it exposes them */
                    window.dispatchEvent(new CustomEvent('nullsec-lang-changed', { detail: { code: code } }));
                }
            } catch(e) {}
        }
    }

    /* Expose */
    window.NullsecLang = {
        list: list,
        get: get,
        set: set,
        t: t,
        speakerCount: speakerCount,
        apply: apply
    };

    /* Apply stored language on load */
    if(document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', function() { apply(get()); });
    } else {
        apply(get());
    }

})();