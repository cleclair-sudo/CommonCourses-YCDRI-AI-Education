// Practice phone - walks people through turning off AI on an iPhone or a Samsung.
// Each step = what the screen looks like + which thing to tap. Instructions live in the box on the left.

// [icon, name, tile color, tap id]
const HOMES = {
    iphone: {
        look: 'iphone',
        apps: [['📹', 'FaceTime', '#34c759'], ['🌸', 'Photos', '#fff'], ['📷', 'Camera', '#8e8e93'], ['✉️', 'Mail', '#1e88ff'],
               ['⏰', 'Clock', '#1c1c1e'], ['🗺️', 'Maps', '#d6f0c8'], ['🌤️', 'Weather', '#2f80ed'], ['📝', 'Notes', '#ffd60a'],
               ['🅰️', 'App Store', '#0a84ff'], ['❤️', 'Health', '#fff'], ['💳', 'Wallet', '#1c1c1e'], ['⚙️', 'Settings', '#8e8e93', 'settings']],
        dock: [['📞', 'Phone', '#34c759'], ['🧭', 'Safari', '#fff'], ['💬', 'Messages', '#34c759'], ['🎵', 'Music', '#fa2d48']]
    },
    samsung: {
        look: 'android samsung',
        apps: [['🌸', 'Gallery', '#e8467c'], ['📅', 'Calendar', '#3b7bf6'], ['⏰', 'Clock', '#7a5af8'], ['🛍️', 'Galaxy Store', '#ff4f7b'],
               ['▶️', 'Play Store', '#fff'], ['📒', 'Samsung Notes', '#f6a623'], ['🏃', 'Health', '#3fb950'], ['⚙️', 'Settings', '#7c6cf2', 'settings']],
        dock: [['📞', 'Phone', '#36c35b'], ['💬', 'Messages', '#3b82f6'], ['🌐', 'Internet', '#6a5af9'], ['📷', 'Camera', '#e94c62']]
    },
    android: {
        look: 'android pixel',
        apps: [['✉️', 'Gmail', '#fff'], ['🌸', 'Photos', '#fff'], ['▶️', 'YouTube', '#fff'], ['🗺️', 'Maps', '#fff'],
               ['🛍️', 'Play Store', '#fff'], ['📅', 'Calendar', '#fff'], ['⏰', 'Clock', '#fff'], ['⚙️', 'Settings', '#d3e3fd', 'settings']],
        dock: [['📞', 'Phone', '#fff'], ['💬', 'Messages', '#fff'], ['🌐', 'Chrome', '#fff'], ['📷', 'Camera', '#fff']]
    }
};

// settings screens get reused a lot
const IOS_SETTINGS = { title: 'Settings', rows: [
    { icon: '✈️', label: 'Airplane Mode', toggle: false },
    { icon: '📶', label: 'Wi-Fi', value: 'Home' },
    { icon: '🔵', label: 'Bluetooth', value: 'On' },
    { gap: true },
    { icon: '⚙️', label: 'General' },
    { icon: '♿', label: 'Accessibility' },
    { icon: 'siri', label: 'Apple Intelligence & Siri', t: 'ai' },
    { icon: '📷', label: 'Camera' },
    { icon: '🔍', label: 'Search' }
]};

const iosAI = (on, sheet) => ({ title: 'Apple Intelligence & Siri', back: 'Settings', rows: [
    { header: 'Apple Intelligence' },
    { label: 'Apple Intelligence', toggle: on, t: on ? 'aiToggle' : null },
    { note: 'Writing Tools, notification summaries, Image Playground and more.' },
    { header: 'Siri' },
    { label: 'Talk & Type to Siri', value: 'On' },
    { label: 'Siri Responses' }
], sheet });

const SAM_SETTINGS = { title: 'Settings', rows: [
    { icon: '📶', label: 'Connections' },
    { icon: '🔔', label: 'Notifications' },
    { icon: '☀️', label: 'Display' },
    { icon: '🔋', label: 'Battery' },
    { gap: true },
    { icon: '✨', label: 'Galaxy AI', t: 'gai' },
    { icon: '➕', label: 'Advanced features', t: 'adv' },
    { icon: '🔒', label: 'Security and privacy' }
]};

const samAI = (wa, pd) => ({ title: 'Galaxy AI', back: true, rows: [
    { label: 'Call assist', value: 'On' },
    { label: 'Writing assist', value: wa ? 'On' : 'Off', t: 'wa' },
    { label: 'Interpreter', value: 'On' },
    { label: 'Note assist', value: 'On' },
    { label: 'Photo assist', value: 'On' },
    { label: 'Browsing assist', value: 'On' },
    { gap: true },
    { label: 'Process data only on device', toggle: pd, t: pd ? null : 'pd' },
    { note: 'Keeps what you type and say on your phone instead of sending it to Samsung.' }
]});

const samWA = (on) => ({ title: 'Writing assist', back: true, rows: [
    { label: 'Writing assist', toggle: on, t: on ? 'waT' : null },
    { note: 'Suggests and rewrites your messages using AI.' }
]});

const PIX_SETTINGS = { title: 'Settings', rows: [
    { icon: '📶', label: 'Network & internet' },
    { icon: '🔗', label: 'Connected devices' },
    { icon: '🔲', label: 'Apps', t: 'apps' },
    { icon: '🔔', label: 'Notifications' },
    { icon: '🔋', label: 'Battery' },
    { icon: '☀️', label: 'Display' },
    { icon: '🔊', label: 'Sound & vibration' },
    { icon: 'ℹ️', label: 'System' }
]};

const FLOWS = {
    iphone: {
        steps: [
            { scr: 'home', tap: 'settings', say: 'Tap the Settings app.', why: 'It\'s the gray gear. Almost every "turn off" lives in Settings.' },
            { scr: IOS_SETTINGS, tap: 'ai', say: 'Tap "Apple Intelligence & Siri".', why: 'Its icon is a rainbow swirl. On your real phone you may need to scroll down a bit.',
              printNote: 'You may need to scroll or search Settings for this option.' },
            { scr: iosAI(true), tap: 'aiToggle', say: 'Tap the green switch next to "Apple Intelligence".', why: 'Green means ON.' },
            { scr: iosAI(true, { text: 'Turn off Apple Intelligence?', yes: 'Turn Off Apple Intelligence' }), tap: 'sheetYes',
              say: 'Your phone asks if you\'re sure. Tap "Turn Off Apple Intelligence".', why: 'Your phone just double-checks. That\'s normal.' },
            { scr: iosAI(false), tap: 'back', say: 'The switch is gray now - that means OFF. Tap "‹ Settings" at the top to go back.', why: 'You can turn it back on any time the same way.' }
        ],
        done: 'Apple Intelligence is off. That turns off AI writing tools, AI summaries of your texts and emails, and AI image making. If your iPhone doesn\'t show "Apple Intelligence & Siri", it\'s an older model that doesn\'t have it - nothing to turn off!'
    },
    samsung: {
        steps: [
            { scr: 'home', tap: 'settings', say: 'Tap the Settings app.', why: 'It\'s the gear icon. You can also swipe down from the top and tap the little gear.' },
            { scr: SAM_SETTINGS, tap: 'gai', say: 'Tap "Galaxy AI".', why: 'On some phones it\'s called "Advanced intelligence". You may need to scroll down.',
              printNote: 'On some phones this is called "Advanced intelligence".' },
            { scr: samAI(true, false), tap: 'wa', say: 'Each AI feature has its own switch. Let\'s start with "Writing assist" - tap it.', why: 'On your real phone you\'ll do this for each one you don\'t want.',
              printText: 'Tap "Writing assist".' },
            { scr: samWA(true), tap: 'waT', say: 'Tap the blue switch to turn it off.', why: 'Blue means ON.' },
            { scr: samWA(false), tap: 'back', say: 'Gray means OFF. Tap the back arrow ← at the top.', why: 'Nice! Repeat this for Call assist, Note assist and the rest on your real phone.',
              printNote: 'Repeat for other Galaxy AI features you want to turn off.' },
            { scr: samAI(false, false), tap: 'pd', say: 'Now tap the switch for "Process data only on device" to turn it ON.', why: 'This one you want ON - it keeps your info on your phone instead of sending it to Samsung.',
              printText: 'Optional: turn ON "Process data only on device".',
              printNote: 'This limits processing to the device; it does not turn off AI features.' },
            { scr: samAI(false, true), tap: 'back', say: 'Good. Tap the back arrow ← to go back to Settings.', why: '',
              printText: 'Tap the back arrow to return to Settings.' },
            { scr: SAM_SETTINGS, tap: 'adv', say: 'Last one: tap "Advanced features".', why: 'Holding the side button opens Google\'s Gemini AI. Let\'s change that.',
              printText: 'Tap "Advanced features".' },
            { scr: { title: 'Advanced features', back: true, rows: [
                { label: 'Side button', value: 'Digital assistant', t: 'side' },
                { label: 'Motions and gestures' },
                { label: 'One-handed mode' }] },
              tap: 'side', say: 'Tap "Side button".', why: 'That\'s the button on the right edge of your phone.' },
            { scr: { title: 'Side button', back: true, rows: [
                { header: 'Press and hold' },
                { label: 'Digital assistant (Gemini)', radio: true },
                { label: 'Power off menu', radio: false, t: 'power' }] },
              tap: 'power', say: 'Under "Press and hold", tap "Power off menu".', why: 'Now holding the button shows the power menu instead of AI.' }
        ],
        done: 'Galaxy AI features are off, your info stays on your phone, and holding the side button no longer opens Gemini. Menus can look a little different depending on your phone\'s age - if you get stuck, tap the magnifying glass in Settings and type "Galaxy AI".'
    },
    android: {
        steps: [
            { scr: 'home', tap: 'settings', say: 'Tap the Settings app.', why: 'It\'s the gear icon. Can\'t find it? Swipe up from the bottom of the screen to see all your apps.' },
            { scr: PIX_SETTINGS, tap: 'apps', say: 'Tap "Apps".', why: 'Google\'s AI helper is called Gemini. We\'ll stop it from being your phone\'s helper.' },
            { scr: { title: 'Apps', back: true, rows: [
                { label: 'See all apps' },
                { label: 'Default apps', t: 'def' },
                { label: 'Screen time' },
                { label: 'Special app access' }] },
              tap: 'def', say: 'Tap "Default apps".', why: 'These are the apps your phone uses automatically.' },
            { scr: { title: 'Default apps', back: true, rows: [
                { label: 'Browser app', value: 'Chrome' },
                { label: 'Caller ID & spam app', value: 'Phone' },
                { label: 'Digital assistant app', value: 'Gemini', t: 'da' },
                { label: 'Home app', value: 'Launcher' },
                { label: 'Phone app', value: 'Phone' },
                { label: 'SMS app', value: 'Messages' }] },
              tap: 'da', say: 'Tap "Digital assistant app".', why: 'See how it says Gemini? That\'s the AI.' },
            { scr: { title: 'Digital assistant app', back: true, rows: [
                { label: 'Default digital assistant app', value: 'Gemini', t: 'dda' },
                { label: 'Use text from screen', toggle: true },
                { label: 'Use screenshot', toggle: true }] },
              tap: 'dda', say: 'Tap "Default digital assistant app".', why: '' },
            { scr: { title: 'Default digital assistant app', back: true, rows: [
                { label: 'Gemini', radio: true },
                { label: 'None', radio: false, t: 'none' }] },
              tap: 'none', say: 'Tap "None".', why: 'Now Gemini won\'t pop up when you hold the power button or swipe up from a bottom corner.' }
        ],
        done: 'Gemini is no longer your phone\'s helper, so it won\'t pop up by accident. Every Android brand (Pixel, Motorola, OnePlus...) arranges Settings a little differently. If you get stuck, tap the search bar at the top of Settings and type "assistant" or "Gemini".'
    }
};

class PhonePractice {
    constructor() {
        this.$ = id => document.getElementById(id);
        document.querySelectorAll('.ph-pick-btn').forEach(b =>
            b.addEventListener('click', e => this.start(b.dataset.phone, e.detail === 0)));
        this.$('restartBtn').onclick = e => this.start(this.phone, e.detail === 0);
        this.$('switchBtn').onclick = e => this.showPick(e.detail === 0);
        this.$('againBtn').onclick = e => this.start(this.phone, e.detail === 0);
        this.$('otherBtn').onclick = e => this.showPick(e.detail === 0);
        this.$('screen').addEventListener('click', e => this.tapped(e));
        this.$('screen').addEventListener('keydown', activatePracticeTarget);
    }

    showPick(focus) {
        this.$('pick').hidden = false;
        this.$('practice').hidden = true;
        this.$('finish').hidden = true;
        if (focus) document.querySelector('.ph-pick-btn').focus();
    }

    start(phone, focus) {
        this.phone = phone;
        this.flow = FLOWS[phone];
        this.i = 0;
        this.busy = false;
        this.$('pick').hidden = true;
        this.$('finish').hidden = true;
        this.$('practice').hidden = false;
        this.$('device').className = 'ph-device ' + HOMES[phone].look;
        this.draw(focus);
    }

    draw(focus) {
        const s = this.flow.steps[this.i];
        this.$('stepNum').textContent = `Step ${this.i + 1} of ${this.flow.steps.length}`;
        this.$('stepSay').textContent = s.say;
        this.$('stepWhy').textContent = s.why || '';
        this.$('oops').hidden = true;

        this.$('screen').innerHTML = s.scr === 'home' ? this.home() : this.status() + this.list(s.scr);
        if (s.scr.sheet) {
            this.$('screen').querySelector('.ph-nav').inert = true;
            this.$('screen').querySelector('.ph-list').inert = true;
        }
        preparePracticeTargets(this.$('screen'), {
            back: 'Back',
            aiToggle: 'Apple Intelligence switch, on',
            waT: 'Writing assist switch, on',
            pd: 'Process data only on device switch, off'
        });
        if (focus) this.$('screen').focus();
    }

    time() {
        return new Date().toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }).replace(/\s?[AP]M/, '');
    }

    status() {
        return this.phone === 'iphone'
            ? `<div class="ph-status"><span>${this.time()}</span><span>📶 🔋</span></div>`
            : `<div class="ph-status"><span>${this.time()}</span><span>📶 ▾ 🔋 87%</span></div>`;
    }

    home() {
        const h = HOMES[this.phone];
        const d = new Date();
        const day = d.toLocaleDateString('en-US', { weekday: 'long' });
        const md = d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
        const app = ([i, n, bg, t], label = true) =>
            `<div class="ph-app" ${t ? `data-t="${t}"` : ''}><div class="ph-app-ic" style="background:${bg}">${i}</div>${label ? `<span>${n}</span>` : ''}</div>`;

        let top = '', extra = '';
        if (this.phone === 'iphone') {
            top = `<div class="ph-widgets">
                <div class="ph-wid wx"><small>Biddeford ➤</small><b>34°</b><span>☁️</span><small>Cloudy<br>H:41° L:28°</small></div>
                <div class="ph-wid cal"><small class="red">${day.toUpperCase()}</small><b>${d.getDate()}</b><small>No events today</small></div>
            </div>`;
            extra = '<div class="ph-search-pill">🔍 Search</div>';
        } else if (this.phone === 'samsung') {
            top = `<div class="ph-clock"><b>${this.time()}</b><span>${day.slice(0, 3)}, ${md}</span><span>☁️ 34° Biddeford</span></div>`;
        } else {
            top = `<div class="ph-glance"><b>${day}, ${md}</b><span>☁️ 34°F</span></div>`;
            extra = '<div class="ph-gbar"><b>G</b><span>🎤 📷</span></div>';
        }

        return `<div class="ph-home">
            <div class="ph-status light"><span>${this.time()}</span><span>📶 🔋</span></div>
            ${top}
            <div class="ph-grid">${h.apps.map(a => app(a)).join('')}</div>
            <div class="ph-spacer"></div>
            ${this.phone === 'iphone' ? extra : '<div class="ph-dots"><i class="on"></i><i></i></div>'}
            <div class="ph-dock">${h.dock.map(a => app(a, this.phone === 'samsung')).join('')}</div>
            ${this.phone === 'android' ? extra : ''}
        </div>`;
    }

    list(scr) {
        const back = scr.back
            ? `<div class="ph-backbtn" data-t="back">${this.phone === 'iphone' ? '‹ ' + scr.back : '←'}</div>`
            : '<div></div>';
        const rows = scr.rows.map(r => {
            if (r.gap) return '<div class="ph-gap"></div>';
            if (r.header) return `<div class="ph-header">${r.header}</div>`;
            if (r.note) return `<div class="ph-note">${r.note}</div>`;
            const icon = r.icon === 'siri'
                ? '<span class="ph-ic"><i class="siri-mark" aria-hidden="true"></i></span>'
                : r.icon ? `<span class="ph-ic">${r.icon}</span>` : '';
            let right = '<span class="ph-chev">›</span>';
            if (r.value) right = `<span class="ph-val">${r.value}</span>` + right;
            if (r.toggle !== undefined) right = `<span class="ph-toggle ${r.toggle ? 'on' : ''}"><i></i></span>`;
            if (r.radio !== undefined) right = `<span class="ph-radio ${r.radio ? 'on' : ''}"></span>`;
            const tgt = r.t ? `data-t="${r.t}"` : '';
            return `<div class="ph-row" ${tgt}>${icon}<span class="ph-label">${r.label}</span>${right}</div>`;
        }).join('');
        const sheet = scr.sheet ? `
            <div class="ph-dim"></div>
            <div class="ph-sheet">
                <p>${scr.sheet.text}</p>
                <div class="ph-sheet-btn danger" data-t="sheetYes">${scr.sheet.yes}</div>
                <div class="ph-sheet-btn">Cancel</div>
            </div>` : '';
        return `<div class="ph-nav">${back}<span class="ph-title">${scr.title}</span><div></div></div>
                <div class="ph-list">${rows}</div>${sheet}`;
    }

    tapped(e) {
        if (this.busy) return;
        const s = this.flow.steps[this.i];
        const el = e.target.closest('[data-t]');
        if (!el || el.dataset.t !== s.tap) {
            this.$('oops').hidden = false;
            const d = this.$('device');
            d.classList.remove('shake');
            void d.offsetWidth; // restart the animation
            d.classList.add('shake');
            return;
        }

        // little press feedback, flip switches so they see it change
        this.busy = true;
        el.classList.add('pressed');
        const toggle = el.querySelector('.ph-toggle');
        if (toggle) toggle.classList.toggle('on');
        if (el.querySelector('.ph-radio')) {
            this.$('screen').querySelectorAll('.ph-radio').forEach(r => r.classList.remove('on'));
            el.querySelector('.ph-radio').classList.add('on');
        }

        setTimeout(() => {
            this.busy = false;
            this.i++;
            if (this.i < this.flow.steps.length) this.draw(e.detail === 0);
            else this.finish(e.detail === 0);
        }, 700);
    }

    finish(focus) {
        this.$('practice').hidden = true;
        this.$('finish').hidden = false;
        this.$('finishText').textContent = this.flow.done;
        if (focus) this.$('finishTitle').focus();
        const device = document.querySelector(`[data-phone="${this.phone}"] strong`).textContent;
        renderPracticeInstructions(device, this.flow.steps);
        if (typeof saveProgress === 'function') {
            saveProgress(courseId, 'module_1').catch(e => console.error('Failed to save progress:', e));
        }
    }
}

document.addEventListener('DOMContentLoaded', () => new PhonePractice());
