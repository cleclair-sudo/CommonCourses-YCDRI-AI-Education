// Practice computer - Windows, Mac or Chromebook. Same idea as the phone one:
// each step draws a screen, says what to do, and waits for the right click.

const now = () => new Date().toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
const today = () => new Date().toLocaleDateString('en-US', { month: 'numeric', day: 'numeric', year: 'numeric' });
const dt = id => id ? `data-t="${id}"` : '';

/* ---------- Windows 11 ---------- */

const winBar = (copi = true) => `
    <div class="w-bar">
        <span class="w-ic w-start" ${dt('start')}><i></i><i></i><i></i><i></i></span>
        <span class="w-search">🔍 Search</span>
        ${copi ? `<span class="w-ic w-copi" ${dt('copi')}>✦</span>` : ''}
        <span class="w-ic">📁</span><span class="w-ic">🌐</span><span class="w-ic">🛍️</span>
        <span class="w-tray">📶 🔊 🔋<span>${now()}<br>${today()}</span></span>
    </div>`;

const winDesk = (o = {}) => `
    <div class="w-desk">
        <div class="w-icons"><div>🗑️<span>Recycle Bin</span></div><div>📁<span>Documents</span></div></div>
        ${o.ctx ? `<div class="w-ctx"><div ${dt('unpin')}>📌 Unpin from taskbar</div><div>✕ Close window</div></div>` : ''}
        ${o.start ? `<div class="w-startmenu">
            <div class="w-search2">🔍 Search for apps, settings, and documents</div>
            <p><b>Pinned</b></p>
            <div class="w-pins">
                <div>🌐<span>Edge</span></div><div>📄<span>Word</span></div><div>✉️<span>Outlook</span></div><div>🖼️<span>Photos</span></div>
                <div ${dt('settings')}>⚙️<span>Settings</span></div><div>🛍️<span>Store</span></div><div>🧮<span>Calculator</span></div><div>🎨<span>Paint</span></div>
            </div>
            <div class="w-user">👤 Margaret <span>⏻</span></div>
        </div>` : ''}
        ${o.win || ''}
        ${winBar(!o.noCopi)}
    </div>`;

const WIN_NAV = ['🏠 Home', '🖥️ System', '🔵 Bluetooth & devices', '📶 Network & internet', '🎨 Personalization',
                 '🔲 Apps', '👤 Accounts', '🕒 Time & language', '🛡️ Privacy & security', '🔄 Windows Update'];

const winSettings = (page, body, tapApps) => winDesk({ noCopi: true, win: `
    <div class="w-win">
        <div class="w-title"><span>⚙️ Settings</span><span>─ ▢ ✕</span></div>
        <div class="w-set">
            <div class="w-nav">${WIN_NAV.map(n => `<div class="${n.includes(page) ? 'on' : ''}" ${n.includes('Apps') && tapApps ? dt('apps') : ''}>${n}</div>`).join('')}</div>
            <div class="w-body">${body}</div>
        </div>
    </div>` });

const winApps = (menu, confirm) => winSettings('Apps', `
    <h3>Apps › Installed apps</h3>
    <div class="w-search3">🔍 Search apps</div>
    ${[['🧮', 'Calculator', '4.2 MB'], ['📷', 'Camera', '1.1 MB'], ['✦', 'Copilot', '68 MB', 'dots'], ['🌐', 'Microsoft Edge', '612 MB'], ['🖼️', 'Photos', '9.8 MB']]
        .map(([i, n, sz, d]) => `
        <div class="w-app">
            <span class="w-appic">${i}</span><span class="w-appn">${n}<small>Microsoft Corporation</small></span><span class="w-sz">${sz}</span>
            <span class="w-dots" ${d && !menu ? dt(d) : ''}>⋯</span>
            ${d && menu ? `<div class="w-menu"><div>Advanced options</div><div>Move</div><div ${confirm ? '' : dt('uninst')}>Uninstall</div></div>` : ''}
            ${d && confirm ? `<div class="w-confirm"><p>This app and its related info will be uninstalled.</p><span ${dt('yes')}>Uninstall</span></div>` : ''}
        </div>`).join('')}`);

/* ---------- macOS ---------- */

const macDesk = (o = {}) => `
    <div class="m-desk">
        <div class="m-menubar">
            <span class="m-apple" ${o.menu ? '' : dt('apple')}>🍎</span><b>Finder</b><span>File</span><span>Edit</span><span>View</span><span>Go</span><span>Window</span><span>Help</span>
            <span class="m-right">📶 🔋 🔍 ${now()}</span>
        </div>
        ${o.menu ? `<div class="m-drop">
            <div>About This Mac</div><hr>
            <div ${dt('sys')}>System Settings...</div><div>App Store</div><hr>
            <div>Recent Items ›</div><hr><div>Force Quit...</div><hr>
            <div>Sleep</div><div>Restart...</div><div>Shut Down...</div><hr><div>Lock Screen</div>
        </div>` : ''}
        ${o.win || ''}
        <div class="m-dock"><span>😀</span><span>🧭</span><span>✉️</span><span>🖼️</span><span>🗓️</span><span>📝</span><span>⚙️</span><span>🗑️</span></div>
    </div>`;

const MAC_NAV = [['📶', 'Wi-Fi'], ['🔵', 'Bluetooth'], ['🌐', 'Network'], ['🔋', 'Battery'], ['⚙️', 'General'], ['🎨', 'Appearance'],
                 ['♿', 'Accessibility'], ['siri', 'Apple Intelligence & Siri', 'ai'], ['🖥️', 'Desktop & Dock'], ['🔔', 'Notifications'], ['🔒', 'Privacy & Security']];
const macIcon = icon => icon === 'siri' ? '<span class="siri-mark" aria-hidden="true"></span>' : icon;

const macSettings = (page, on, tap) => macDesk({ win: `
    <div class="m-win">
        <div class="m-side">
            <div class="m-lights"><i ${tap === 'close' ? dt('close') : ''}></i><i></i><i></i></div>
            <div class="m-sbox">🔍 Search</div>
            <div class="m-acct">👤 <span>Margaret<br><small>Apple Account</small></span></div>
            ${MAC_NAV.map(([i, n, id]) => `<div class="m-nav ${n === page ? 'on' : ''}" ${id && tap === id ? dt(id) : ''}>${macIcon(i)} ${n}</div>`).join('')}
        </div>
        <div class="m-body">
            <h3>${page}</h3>
            ${page === 'General' ? `<div class="m-card"><div>About</div><div>Software Update</div><div>Storage</div><div>AirDrop & Handoff</div></div>` : `
            <div class="m-card">
                <div class="m-row"><span>${macIcon('siri')} <b>Apple Intelligence</b></span><span class="m-tog ${on ? 'on' : ''}" ${tap === 'tog' ? dt('tog') : ''}><i></i></span></div>
                <p class="m-note">Writing Tools, notification summaries, Image Playground and more.</p>
            </div>
            <div class="m-card">
                <div class="m-row"><span>Siri</span><span class="m-tog on"><i></i></span></div>
                <div class="m-row"><span>Keyboard shortcut</span><span class="m-val">Press Either ⌘ Twice ⌄</span></div>
            </div>`}
        </div>
    </div>` });

/* ---------- ChromeOS ---------- */

const cbDesk = (o = {}) => `
    <div class="c-desk">
        ${o.ctx ? `<div class="c-ctx"><div ${dt('unpin')}>📌 Unpin</div><div>✕ Close</div><div>ℹ️ App info</div></div>` : ''}
        ${o.qs ? `<div class="c-qs">
            <div class="c-qs-top"><span>👤</span><span>🔒</span><span>⏻</span><span class="c-gear" ${dt('gear')}>⚙️</span></div>
            <div class="c-tiles"><div class="on">📶 Wi-Fi<small>Home</small></div><div class="on">🔵 Bluetooth<small>On</small></div><div>🔔 Notifications<small>On</small></div><div>🌙 Night Light<small>Off</small></div></div>
            <div class="c-slider">🔊 <i></i></div><div class="c-slider">☀️ <i></i></div>
        </div>` : ''}
        ${o.win || ''}
        <div class="c-shelf">
            <span class="c-launch">◯</span>
            <div class="c-apps"><span>🌐</span><span>📁</span><span>✉️</span>${o.noGem ? '' : `<span class="c-gem" ${dt('gem')}>✦</span>`}<span>▶️</span></div>
            <span class="c-tray" ${o.qs || o.win ? '' : dt('tray')}>📶 🔋 ${now()}</span>
        </div>
    </div>`;

const CB_NAV = ['🌐 Network', '🔵 Bluetooth', '📱 Connected devices', '👤 Accounts', '🖥️ Device', '🎨 Personalization',
                '🔒 Privacy and security', '🔲 Apps', '♿ Accessibility', '⚙️ System preferences', 'ℹ️ About ChromeOS'];

// page: 'home' | 'sys' | 'input'
const cbBody = (page, on) => {
    if (page === 'home') return `
        <h3>Network</h3>
        <div class="c-row"><span>📶 Wi-Fi<small>Home</small></span><span class="c-tog on"><i></i></span></div>
        <div class="c-row"><span>📱 Mobile data<small>Off</small></span><span>›</span></div>
        <div class="c-row"><span>➕ Add connection</span><span>›</span></div>`;
    if (page === 'sys') return `
        <h3>System preferences</h3>
        <div class="c-row"><span>🔋 Storage and power<small>Battery, storage</small></span><span>›</span></div>
        <div class="c-row"><span>🌐 Languages<small>English (United States)</small></span><span>›</span></div>
        <div class="c-row" ${dt('input')}><span>⌨️ Input<small>Keyboard, spell check, writing help</small></span><span>›</span></div>
        <div class="c-row"><span>🔍 Search engine<small>Google</small></span><span>›</span></div>
        <div class="c-row"><span>↺ Reset settings</span><span>›</span></div>`;
    return `
        <h3>‹ Input</h3>
        <div class="c-row"><span>⌨️ Keyboard<small>Shortcuts, auto-repeat</small></span><span>›</span></div>
        <div class="c-row"><span>✓ Spell check<small>Underline misspelled words</small></span><span class="c-tog on"><i></i></span></div>
        <div class="c-row"><span><b>✦ Help me read and write</b><small>AI that summarizes and rewrites text</small></span><span class="c-tog ${on ? 'on' : ''}" ${on ? dt('tog') : ''}><i></i></span></div>
        <div class="c-row"><span>🔤 Emoji suggestions</span><span class="c-tog on"><i></i></span></div>`;
};

const cbSettings = (page, on) => cbDesk({ noGem: true, win: `
    <div class="c-win">
        <div class="c-title"><span>Settings</span><span>─ ▢ ✕</span></div>
        <div class="c-sbar">🔍 Search settings</div>
        <div class="c-set">
            <div class="c-nav">${CB_NAV.map(n => {
                const sys = n.includes('System');
                const on = sys ? page !== 'home' : n.includes('Network') && page === 'home';
                return `<div class="${on ? 'on' : ''}" ${sys && page === 'home' ? dt('sys') : ''}>${n}</div>`;
            }).join('')}</div>
            <div class="c-body">${cbBody(page, on)}</div>
        </div>
    </div>` });

/* ---------- the walkthroughs ---------- */

const FLOWS = {
    win: {
        look: 'win',
        steps: [
            { scr: () => winDesk(), tap: 'copi', say: 'RIGHT-click the Copilot ✦ icon on the taskbar at the bottom.',
              why: 'Right-click = press the RIGHT mouse button (or tap the bottom-right corner of a touchpad). Copilot is Microsoft\'s AI.',
              printText: 'Right-click the Copilot icon on the taskbar at the bottom of the screen.',
              printNote: 'Use the right mouse button or the bottom-right corner of a touchpad.' },
            { scr: () => winDesk({ ctx: true }), tap: 'unpin', say: 'Click "Unpin from taskbar".', why: 'This hides the icon so you don\'t click it by accident.',
              printNote: 'This removes the shortcut; it does not disable Copilot in other apps.' },
            { scr: () => winDesk({ noCopi: true }), tap: 'start', say: 'Gone! Now let\'s remove it for good. Click the Start button (the four blue squares).', why: '',
              printText: 'Click the Start button (the four blue squares).' },
            { scr: () => winDesk({ noCopi: true, start: true }), tap: 'settings', say: 'Click "Settings" (the gear).', why: '' },
            { scr: () => winSettings('Home', '<h3>Home</h3><div class="w-card">💻 Margaret\'s Laptop<br><small>Microsoft account</small></div>', true),
              tap: 'apps', say: 'On the left side, click "Apps".', why: '' },
            { scr: () => winSettings('Apps', `<h3>Apps</h3><div class="w-link" ${dt('inst')}>📋 Installed apps<small>Uninstall and manage apps on your PC</small></div>
                <div class="w-link">⭐ Default apps<small>Defaults for file types</small></div><div class="w-link">🚀 Startup<small>Apps that start when you sign in</small></div>`),
              tap: 'inst', say: 'Click "Installed apps".', why: 'This is the list of every program on your computer.' },
            { scr: () => winApps(), tap: 'dots', say: 'Find "Copilot" and click the three dots ⋯ on the right side of its row.', why: 'On your real computer you may need to scroll, or type "Copilot" in the search box.' },
            { scr: () => winApps(true), tap: 'uninst', say: 'Click "Uninstall".', why: '' },
            { scr: () => winApps(true, true), tap: 'yes', say: 'Windows double-checks. Click "Uninstall" again.', why: 'That\'s normal - it just wants to make sure.' }
        ],
        done: 'Copilot is unpinned and uninstalled. Two more tips: (1) If Windows ever asks you to turn on "Recall" (it takes pictures of your screen), click No. (2) The Edge web browser has its own Copilot button - open Edge Settings, type "Copilot" in the search box and turn off "Show Copilot". For Word, see the AI-Free Plan module.'
    },
    mac: {
        look: 'mac',
        steps: [
            { scr: () => macDesk(), tap: 'apple', say: 'Click the Apple logo 🍎 in the top-left corner of the screen.', why: 'It\'s always there, no matter what program is open.',
              printText: 'Click the Apple logo in the top-left corner of the screen.' },
            { scr: () => macDesk({ menu: true }), tap: 'sys', say: 'Click "System Settings...".', why: '' },
            { scr: () => macSettings('General', true, 'ai'), tap: 'ai', say: 'On the left, click "Apple Intelligence & Siri".', why: 'Look for the rainbow swirl icon. You may need to scroll down on your real Mac.' },
            { scr: () => macSettings('Apple Intelligence & Siri', true, 'tog'), tap: 'tog', say: 'Click the blue switch next to "Apple Intelligence" to turn it off.', why: 'Blue means ON.' },
            { scr: () => macSettings('Apple Intelligence & Siri', false, 'close'), tap: 'close', say: 'It\'s gray now - that means OFF. Close the window with the red dot in the top-left corner.', why: 'You can turn it back on the same way any time.' }
        ],
        done: 'Apple Intelligence is off - no more AI Writing Tools, AI notification summaries or AI images. If your Mac doesn\'t show "Apple Intelligence & Siri", it\'s an older model that doesn\'t have it. Nothing to do!'
    },
    cb: {
        look: 'cb',
        steps: [
            { scr: () => cbDesk(), tap: 'gem', say: 'RIGHT-click the Gemini ✦ icon on the shelf at the bottom.',
              why: 'On a Chromebook, right-click = tap the touchpad with TWO fingers. Gemini is Google\'s AI.',
              printText: 'Right-click the Gemini icon on the shelf at the bottom of the screen.',
              printNote: 'On a Chromebook, tap the touchpad with two fingers to right-click.' },
            { scr: () => cbDesk({ ctx: true }), tap: 'unpin', say: 'Click "Unpin".', why: 'That takes it off your shelf so you won\'t open it by accident.',
              printNote: 'This removes the shortcut; it does not turn off Gemini.' },
            { scr: () => cbDesk({ noGem: true }), tap: 'tray', say: 'Now click the clock in the bottom-right corner.', why: 'That opens Quick Settings.' },
            { scr: () => cbDesk({ noGem: true, qs: true }), tap: 'gear', say: 'Click the gear ⚙️ to open Settings.', why: '',
              printText: 'Click the gear icon to open Settings.' },
            { scr: () => cbSettings('home'), tap: 'sys', say: 'On the left side, click "System preferences".', why: 'It\'s near the bottom of the list. On your real Chromebook you may need to scroll down.' },
            { scr: () => cbSettings('sys'), tap: 'input', say: 'Click "Input".', why: 'This is where the keyboard and writing settings live.' },
            { scr: () => cbSettings('input', true), tap: 'tog', say: 'Find "Help me read and write" and click the blue switch next to it to turn it off.', why: 'Blue means ON. This is the AI that pops up when you right-click on text.' }
        ],
        done: 'Gemini is off your shelf and "Help me read and write" is off. Only newer "Chromebook Plus" models have these - if you don\'t see them, your Chromebook doesn\'t have them. Google search and Gmail have their own AI; see the AI-Free Plan module for those.'
    }
};

class ComputerPractice {
    constructor() {
        this.$ = id => document.getElementById(id);
        document.querySelectorAll('.ph-pick-btn').forEach(b => b.addEventListener('click', e => this.start(b.dataset.os, e.detail === 0)));
        this.$('restartBtn').onclick = e => this.start(this.os, e.detail === 0);
        this.$('switchBtn').onclick = e => this.showPick(e.detail === 0);
        this.$('againBtn').onclick = e => this.start(this.os, e.detail === 0);
        this.$('otherBtn').onclick = e => this.showPick(e.detail === 0);
        // right-click counts too - and don't pop up the real browser menu
        const scr = this.$('screen');
        scr.addEventListener('click', e => this.tapped(e));
        scr.addEventListener('contextmenu', e => { e.preventDefault(); this.tapped(e); });
        scr.addEventListener('keydown', activatePracticeTarget);
    }

    showPick(focus) {
        this.$('pick').hidden = false;
        this.$('practice').hidden = true;
        this.$('finish').hidden = true;
        if (focus) document.querySelector('.ph-pick-btn').focus();
    }

    start(os, focus) {
        this.os = os;
        this.flow = FLOWS[os];
        this.i = 0;
        this.busy = false;
        this.$('pick').hidden = true;
        this.$('finish').hidden = true;
        this.$('practice').hidden = false;
        this.$('monitor').className = 'cm-monitor ' + this.flow.look;
        this.draw(focus);
    }

    draw(focus) {
        const s = this.flow.steps[this.i];
        this.$('stepNum').textContent = `Step ${this.i + 1} of ${this.flow.steps.length}`;
        this.$('stepSay').textContent = s.say;
        this.$('stepWhy').textContent = s.why || '';
        this.$('oops').hidden = true;
        this.$('screen').innerHTML = s.scr();
        preparePracticeTargets(this.$('screen'), {
            copi: 'Copilot',
            start: 'Start',
            dots: 'More options for Copilot',
            apple: 'Apple menu',
            close: 'Close window',
            tog: this.os === 'mac' ? 'Apple Intelligence switch, on' : 'Help me read and write switch, on',
            gem: 'Gemini',
            gear: 'Settings'
        });
        if (focus) this.$('screen').focus();
    }

    tapped(e) {
        if (this.busy) return;
        const s = this.flow.steps[this.i];
        const el = e.target.closest('[data-t]');
        if (!el || el.dataset.t !== s.tap) {
            this.$('oops').hidden = false;
            const m = this.$('monitor');
            m.classList.remove('shake');
            void m.offsetWidth;
            m.classList.add('shake');
            return;
        }

        this.busy = true;
        el.classList.add('pressed');
        if (el.matches('.m-tog, .c-tog')) el.classList.toggle('on');

        setTimeout(() => {
            this.busy = false;
            this.i++;
            if (this.i < this.flow.steps.length) this.draw(e.detail === 0);
            else this.finish(e.detail === 0);
        }, 600);
    }

    finish(focus) {
        this.$('practice').hidden = true;
        this.$('finish').hidden = false;
        this.$('finishText').textContent = this.flow.done;
        if (focus) this.$('finishTitle').focus();
        const device = document.querySelector(`[data-os="${this.os}"] strong`).textContent;
        renderPracticeInstructions(device, this.flow.steps);
        if (typeof saveProgress === 'function') {
            saveProgress(courseId, 'module_2').catch(e => console.error('Failed to save progress:', e));
        }
    }
}

document.addEventListener('DOMContentLoaded', () => new ComputerPractice());
