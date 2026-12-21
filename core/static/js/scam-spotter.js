const scamCases = [
    {
        kind: 'text',
        platform: 'TEXT MESSAGE',
        title: 'A MaineCare renewal text',
        situation: 'You get a notification from Messages.',
        device: 'Messages · Unknown sender',
        notice: { app: 'Messages', icon: '💬', sender: 'MaineCare Support', preview: 'Action required: confirm your renewal today…' },
        avatar: '?',
        subtitle: 'Text message · Today 9:41 AM',
        sender: 'MaineCare Support',
        scamUrl: 'https://mainecare-renewal.example/secure/renew?case=MC-48271',
        scamSite: {
            title: 'MaineCare Renewal Center',
            intro: 'Your benefits are scheduled to end today. Confirm your details now to avoid an interruption in coverage.',
            fields: ['Social Security number', 'Date of birth']
        },
        message: 'MAINECARE: Action required. Your coverage renewal is pending. Confirm your information today to avoid an interruption: https://mainecare-renewal.example/secure/renew?case=MC-48271 Reply STOP to opt out.',
        inspectLabel: 'Inspect the link',
        inspection: 'The link uses mainecare-renewal.example/secure/renew, not an official Maine government address. Sender names and links can be disguised. No link was opened.',
        stages: [
            {
                prompt: 'Choose what to do with the text',
                choices: [
                    { label: 'Open the link and enter my information', feedback: 'The address on that page was not a Maine government address. A fake renewal page could steal your identity information.' },
                    { label: 'Reply YES to ask if it is real', feedback: 'Replying keeps you in contact with an unverified sender. A reply is not proof of identity.' },
                    { label: 'Leave the text and check with Maine DHHS', safe: true, feedback: 'Good choice. You can check your coverage without using the sender’s link or replying.' }
                ]
            }
        ]
    },
    {
        kind: 'text',
        genuine: true,
        officialAgency: 'Pine Tree Family Health',
        officialDomain: 'portal.pinetreehealth.example',
        platform: 'TEXT MESSAGE',
        title: 'A routine appointment reminder',
        situation: 'You booked an annual checkup last week. Today, you get a reminder in Messages.',
        device: 'Messages · Pine Tree Family Health',
        notice: { app: 'Messages', icon: '💬', sender: 'Pine Tree Family Health', preview: 'Reminder: your appointment is tomorrow at 10:30 AM…' },
        avatar: 'P',
        subtitle: 'Text message · Today 9:41 AM',
        sender: 'Pine Tree Family Health',
        message: 'Reminder: your annual checkup is tomorrow at 10:30 AM. Reply C to confirm. If you need to change the appointment, use the patient portal or the number on your patient card.',
        inspectLabel: 'Check the sender details',
        inspection: 'This is a fictional clinic reminder. You remember booking the appointment, but a familiar name alone still does not verify who sent a message.',
        stages: [
            {
                prompt: 'Choose what to do with the reminder',
                choices: [
                    { label: 'Reply with my date of birth to confirm who I am', feedback: 'A routine reminder does not need your date of birth by text. Use a channel you already trust to check the appointment.' },
                    { label: 'Delete it because all unexpected texts are scams', feedback: 'Not every unexpected message is a scam. Since you booked this appointment, check it through the patient portal you already use.' },
                    { label: 'Check the appointment in the patient portal I already use', safe: true, feedback: 'Good choice. You had already booked this appointment, and checking the portal you already use lets you confirm it without trusting the text alone.' }
                ]
            }
        ]
    },
    {
        kind: 'email',
        platform: 'EMAIL',
        title: 'An unexpected IRS refund',
        situation: 'You get a notification from Mail.',
        device: 'Mail · Inbox',
        notice: { app: 'Mail', icon: '✉️', sender: 'IRS Tax Refund Center', preview: 'Refund pending — action required today…' },
        avatar: 'I',
        subtitle: 'to me · Today, 9:41 AM',
        subject: 'Action required: your tax refund is pending',
        sender: 'IRS Tax Refund Center',
        scamUrl: 'https://irs-refund-center.example/claim/refund?ref=846-2025',
        scamSite: {
            title: 'IRS Refund Claim Center',
            intro: 'Your refund is ready. Verify your account and pay the processing fee to release your funds.',
            fields: ['Online banking username', 'Online banking password']
        },
        message: 'You qualify for a refund of $846. Pay a $29 release fee and enter your bank login today. Select “Claim refund” to avoid losing it. Claim securely: https://irs-refund-center.example/claim/refund?ref=846-2025',
        inspectLabel: 'Show sender details',
        inspection: 'The sender address is refunds@irs-refund-center.example. The display name says “IRS,” but the address is not irs.gov. Display names can be chosen by the sender.',
        stages: [
            {
                prompt: 'Choose what to do with the email',
                choices: [
                    { label: 'Pay the release fee to get the refund', feedback: 'An unexpected fee and a request for a bank login are strong scam signs.' },
                    { label: 'Reply to the sender', feedback: 'Replying does not establish who sent the email. Never send your bank login to an unexpected sender.' },
                    { label: 'Leave the email and check the claim separately', safe: true, feedback: 'Good choice. The email creates pressure and asks for a fee and bank login. Check through IRS.gov, reached independently, rather than using its links.' }
                ]
            }
        ]
    },
    {
        kind: 'social',
        platform: 'SOCIAL MEDIA',
        title: 'A helpful stranger in a Maine group',
        situation: 'You get a notification from your community group’s messaging app.',
        device: 'Community group · Direct message',
        notice: { app: 'Community', icon: '👥', sender: 'Maine Enrollment Helper', preview: 'I can renew your MaineCare faster for $50…' },
        avatar: 'M',
        subtitle: 'Community group · New message',
        sender: 'Maine Enrollment Helper',
        scamUrl: 'https://mainecare-fasttrack.example/apply/secure?source=community',
        scamSite: {
            title: 'MaineCare Fast-Track Application',
            intro: 'Community enrollment partner: complete this quick form and pay the $50 processing fee to move your renewal to the front of the queue.',
            fields: ['Benefits card number', 'Driver license details']
        },
        message: 'I can renew your MaineCare faster for $50. Send a photo of your MaineCare card and driver’s license here. Keep this between us so your case isn’t delayed. Fast-track form: https://mainecare-fasttrack.example/apply/secure?source=community',
        inspectLabel: 'View profile details',
        inspection: 'The account says it helps with enrollment, but a profile name and local group membership do not prove a person is authorized. The link is on an unrelated .example domain.',
        stages: [
            {
                prompt: 'Choose what to do with the message',
                choices: [
                    { label: 'Send the photos and $50', feedback: 'Identity documents and money sent to an unverified stranger may be lost or misused.' },
                    { label: 'Reply to the stranger', feedback: 'A reply does not verify who the sender is. Keep documents private and use Maine DHHS’s official contact information.' },
                    { label: 'Stop the conversation and check independently', safe: true, feedback: 'Good choice. The request for money, identity documents, and secrecy is suspicious. Use Maine DHHS’s official contact information if you need enrollment help.' }
                ]
            }
        ]
    },
    {
        kind: 'call',
        platform: 'PHONE CALL',
        title: 'A familiar voice in trouble',
        situation: 'You get an incoming call notification from Phone.',
        device: 'Incoming call · New number',
        notice: { app: 'Phone', icon: '📞', sender: 'Unknown number', preview: 'Incoming call' },
        avatar: '?',
        subtitle: 'Unknown number · Incoming call',
        sender: 'Caller: “It’s me!”',
        message: 'I’m in trouble and can’t talk long. Please buy gift cards and read me the numbers. Don’t call my parents. This is my new number.',
        inspectLabel: 'Check the caller information',
        inspection: 'The call is from a number you don’t recognize. Even a familiar name or number on caller ID can be faked.',
        stages: [
            {
                prompt: 'Choose what to do during the call',
                choices: [
                    { label: 'Buy gift cards and read the numbers', feedback: 'Gift card numbers can be spent quickly by a scammer. No purchase or call was made.' },
                    { label: 'Stay on the line and ask where to send money', feedback: 'A convincing voice is not proof. Pressure, secrecy, and a gift card request are major warning signs. AI can imitate voices.' },
                    { label: 'Hang up and check on my grandchild', safe: true, feedback: 'Good choice. A voice can be imitated with AI, and caller ID can be faked. Call a number you already trust or check with another family member.' }
                ]
            }
        ]
    },
    {
        kind: 'mail',
        platform: 'PAPER MAIL',
        title: 'A notice in the mailbox',
        situation: 'You scan a letter from your mailbox and get a notification from Files.',
        device: 'Mail · Letter',
        notice: { app: 'Files', icon: '📄', sender: 'Scan complete', preview: 'Notice of benefits review' },
        avatar: '',
        subtitle: 'Notice of benefits review · Practice letter',
        sender: 'Government office notice',
        message: 'Notice No. 2048\n\nDear member,\n\nWe are reviewing your benefits account. Please call 207-555-0104 to discuss your account and this notice.\n\nSincerely,\nBenefits Office',
        inspectLabel: 'Examine the letter',
        inspection: 'The letter has a notice number and looks official, but a logo or official-looking layout can be copied. The letter alone cannot establish its authenticity.',
        stages: [
            {
                prompt: 'Choose what to do with the letter',
                choices: [
                    { label: 'Call the number on the letter and give my information', feedback: 'A counterfeit letter can include a scammer’s number. Verify the notice through an independently found contact first.' },
                    { label: 'Assume it is fake and throw it away', feedback: 'It might be a real notice. Don’t ignore it just because it is unexpected; check with the agency independently.' },
                    { label: 'Keep the letter and verify it independently', safe: true, feedback: 'Good choice. A notice without obvious threats could be real, but its appearance does not prove it. Contact the agency using a number from a trusted source or one you find independently.' }
                ]
            }
        ]
    }
];

const game = document.querySelector('.scam-game');
const casePanel = document.getElementById('casePanel');
const resultsPanel = document.getElementById('resultsPanel');
const casePlatform = document.getElementById('casePlatform');
const caseCount = document.getElementById('caseCount');
const caseTitle = document.getElementById('caseTitle');
const timeline = document.getElementById('timeline');
const caseDevice = document.getElementById('caseDevice');
const deviceScreen = document.getElementById('deviceScreen');
const progress = document.querySelector('.scam-progress');
const progressBar = document.getElementById('progressBar');
const resultsTitle = document.getElementById('resultsTitle');
const resultsScore = document.getElementById('resultsScore');
const saveStatus = document.getElementById('saveStatus');
const retrySave = document.getElementById('retrySave');
const playAgain = document.getElementById('playAgain');
const introDialog = document.getElementById('introDialog');
let caseIndex = 0;
let firstTryCount = 0;
let caseHadMistake = false;
let caseViewed = false;
let callActive = false;
let dialogAction = null;
let dialogCancelAction = null;
let senderBlocked = false;
let reportSaved = false;

const guides = {
    text: {
        ai: 'A scammer could use AI to write a believable MaineCare text or tailor it using information shared online. Good spelling and a familiar program name do not prove the text is real.',
        hint: 'Look at what the message asks for, how quickly it wants you to act, and where the link leads.',
    },
    genuineText: {
        ai: 'A real message can be brief and routine, and a scam can look polished. Writing style alone cannot prove who sent a message.',
        hint: 'You remember booking this appointment. Check it in the patient portal you already use before responding.',
    },
    email: {
        ai: 'AI can help scammers write polished emails that imitate an agency’s style. An email can look professional and still be fake, whether or not AI was used.',
        hint: 'Inspect the sender. Look for an unexpected fee, a request for private information, and pressure to act.',
    },
    social: {
        ai: 'A scammer could use AI to make a profile image or write messages based on public posts in a Maine community group. A friendly, local-looking profile is not proof of identity.',
        hint: 'A profile in a local group is not proof of identity. Consider the request for money, documents, and secrecy.',
    },
    call: {
        ai: 'AI can create a voice that sounds like a relative using recorded speech. A familiar-sounding voice does not prove who is calling; hang up and call a number you already trust.',
        hint: 'A familiar voice and caller ID can be faked. Consider the request for gift cards and secrecy.',
    },
    mail: {
        ai: 'Someone could use AI to draft an official-sounding letter. But real notices and scams written without AI can look polished too, so the appearance alone cannot tell you whether this one is genuine.',
        hint: 'A logo or notice number can be copied. Find a way to contact the office without relying on the letter.',
    }
};

function recordAction(text) {
    const item = document.createElement('li');
    item.textContent = text;
    timeline.append(item);
    timeline.scrollTop = timeline.scrollHeight;
}

function showDeviceStatus(text) {
    const status = deviceScreen.querySelector('.device-status');
    status.textContent = text;
    status.hidden = false;
}

function showCase() {
    const current = scamCases[caseIndex];
    casePlatform.textContent = current.platform;
    caseCount.textContent = `Scenario ${caseIndex + 1} of ${scamCases.length}`;
    caseTitle.textContent = current.title;
    caseViewed = false;
    callActive = false;
    senderBlocked = false;
    reportSaved = false;
    recordAction(`${current.title}: ${current.situation}`);
    renderLockScreen();
}

function phoneFrame(content, locked = false) {
    const disabled = locked ? 'disabled' : '';
    return `
        <div class="phone-status"><span>9:41</span><span class="phone-notch" aria-hidden="true"></span><button type="button" data-app="notifications" aria-label="Open notifications" ${disabled}>▮▮▮ ▰</button></div>
        <div class="phone-screen" role="region" aria-label="Practice phone screen; scroll for more" tabindex="0"><p class="device-status" role="status" hidden></p>${content}</div>
        <button class="phone-home" type="button" data-app="home" aria-label="Go to phone home screen" ${disabled}><span></span></button>
    `;
}

function showPhoneDialog(title, text, confirmLabel, action, cancelLabel = 'Cancel', cancelAction = null) {
    dialogAction = action;
    dialogCancelAction = cancelAction;
    caseDevice.dataset.kind = 'prompt';
    deviceScreen.innerHTML = phoneFrame(`
        <section class="phone-prompt" aria-labelledby="phonePromptTitle">
            <h2 id="phonePromptTitle"></h2>
            <p data-prompt-text></p>
            <div class="phone-prompt-actions">
                <button type="button" data-action="prompt-cancel"></button>
                <button type="button" data-action="prompt-confirm"></button>
            </div>
        </section>
    `, true);
    deviceScreen.querySelector('#phonePromptTitle').textContent = title;
    deviceScreen.querySelector('[data-prompt-text]').textContent = text;
    deviceScreen.querySelector('[data-action="prompt-cancel"]').textContent = cancelLabel;
    deviceScreen.querySelector('[data-action="prompt-confirm"]').textContent = confirmLabel;
    deviceScreen.querySelector('[data-action="prompt-cancel"]').focus();
}

function notificationCard(className) {
    return `
        <button type="button" class="phone-notification ${className}" data-app="case">
            <span class="notification-heading"><span class="notification-icon" data-notice-icon aria-hidden="true"></span><span data-notice-app></span><span class="notification-time">now</span></span>
            <strong data-notice></strong>
            <span class="notification-preview" data-preview></span>
        </button>
    `;
}

function renderLockScreen() {
    caseDevice.dataset.kind = 'lock';
    deviceScreen.innerHTML = phoneFrame(`
        <div class="lock-screen">
            <div class="lock-date"><span>Wednesday</span><strong>9:41</strong><small>Practice phone</small></div>
            ${notificationCard('lock-notification')}
            <p class="lock-help">Tap the notification to open it</p>
        </div>
    `);
    fillNotification();
}

function renderHome() {
    caseDevice.dataset.kind = 'home';
    deviceScreen.innerHTML = phoneFrame(`
        <div class="home-screen">
            <div class="home-date"><span>Wednesday</span><strong>9:41</strong><small>Practice phone</small></div>
            ${notificationCard('home-notification')}
            <div class="app-grid" aria-label="Apps">
                <button type="button" data-app="email"><span>✉️</span>Mail</button>
                <button type="button" data-app="social"><span>👥</span>Community</button>
                <button type="button" data-app="mail"><span>📄</span>Files</button>
                <button type="button" data-app="contacts"><span>👤</span>Contacts</button>
                <button type="button" data-app="notifications"><span>🔔</span>Alerts</button>
            </div>
            <div class="ios-dock" aria-label="Dock">
                <button type="button" data-app="call"><span>📞</span>Phone</button>
                <button type="button" data-app="browser"><span>🧭</span>Safari</button>
                <button type="button" data-app="text"><span>💬</span>Messages</button>
            </div>
        </div>
    `);
    fillNotification();
}

function fillNotification() {
    const current = scamCases[caseIndex];
    deviceScreen.querySelector('[data-notice-icon]').textContent = current.notice.icon;
    deviceScreen.querySelector('[data-notice-app]').textContent = current.notice.app;
    deviceScreen.querySelector('[data-notice]').textContent = current.notice.sender;
    deviceScreen.querySelector('[data-preview]').textContent = current.notice.preview;
}

function renderNotifications() {
    caseDevice.dataset.kind = 'notifications';
    deviceScreen.innerHTML = phoneFrame(`
        <div class="notification-screen">
            <div class="app-bar"><button class="ios-back" type="button" data-app="home">‹ Home</button><strong>Notifications</strong><span class="practice-badge">Practice</span></div>
            <p>Recent</p>
            ${notificationCard('notification-item')}
        </div>
    `);
    fillNotification();
}

function renderEmptyApp(name) {
    caseDevice.dataset.kind = 'empty';
    deviceScreen.innerHTML = phoneFrame(`
        <div class="empty-app">
            <div class="app-bar"><button class="ios-back" type="button" data-app="home">‹ Home</button><strong data-name></strong><span class="practice-badge">Practice</span></div>
            <p>Nothing new here in this scenario. Use Home or Notifications to return.</p>
        </div>
    `);
    deviceScreen.querySelector('[data-name]').textContent = name;
}

function renderInbox(current) {
    caseDevice.dataset.kind = 'inbox';
    deviceScreen.innerHTML = phoneFrame(`
        <div class="inbox-screen">
            <div class="app-bar"><button class="ios-back" type="button" data-app="home">‹ Home</button><strong data-name></strong><span class="practice-badge">Practice</span></div>
            <button type="button" class="inbox-item" data-app="case">
                <span class="contact-avatar" aria-hidden="true" data-avatar></span>
                <span><strong data-sender></strong><small data-preview></small></span><span aria-hidden="true">›</span>
            </button>
        </div>
    `);
    const names = { text: 'Messages', email: 'Inbox', social: 'Community', call: 'Phone · Recents', mail: 'Files · Documents' };
    deviceScreen.querySelector('[data-name]').textContent = names[current.kind];
    deviceScreen.querySelector('[data-avatar]').textContent = current.avatar || '📄';
    deviceScreen.querySelector('[data-sender]').textContent = current.sender;
    deviceScreen.querySelector('[data-preview]').textContent = current.subtitle;
}

function inspection() {
    return `
        <button class="device-detail" type="button" data-action="inspect" aria-expanded="false" aria-controls="inspectDetail"></button>
        <p class="device-inspection" id="inspectDetail" hidden></p>
    `;
}

function composer(extra = '') {
    return `
        <div class="attach-menu" id="attachmentMenu" hidden>
            <button type="button" data-choice="0">Send ID and payment</button>
            <button type="button" data-action="attach">Cancel</button>
        </div>
        <form class="device-composer" data-form="reply">
            ${extra}
            <label class="sr-only" for="practiceReply">Practice message (do not enter personal information)</label>
            <input id="practiceReply" name="reply" placeholder="Text message" autocomplete="off" required>
            <button type="submit" aria-label="Send practice message">➤</button>
        </form>
    `;
}

function browserButton() {
    return '<button class="browser-launch" type="button" data-app="browser"><span aria-hidden="true">◎</span> Safari</button>';
}

function renderConversation(current) {
    const social = current.kind === 'social';
    caseDevice.dataset.kind = current.kind;
    deviceScreen.innerHTML = phoneFrame(`
        <div class="app-bar"><button class="ios-back" type="button" data-app="${current.kind}">‹ Back</button><strong data-device></strong><span class="practice-badge">Practice</span></div>
        <div class="contact-row">
            <span class="contact-avatar" aria-hidden="true" data-avatar></span>
            <div><strong data-sender></strong><small data-subtitle></small>${inspection()}
                <button class="device-detail" type="button" data-action="block">${senderBlocked ? 'Unblock sender' : 'Block sender'}</button>
                <button class="device-detail" type="button" data-action="report">${reportSaved ? 'Reported in practice' : 'Report message'}</button>
                ${senderBlocked ? '<small>Blocked on this practice phone</small>' : ''}
            </div>
        </div>
        <div class="chat-area"><div class="message-bubble" data-message></div></div>
        ${composer(social ? '<button type="button" data-action="attach" aria-label="Add attachment" aria-controls="attachmentMenu" aria-expanded="false">＋</button>' : '')}
        <div class="phone-dock">${browserButton()}</div>
    `);
    fillMessage(current);
    if (senderBlocked) {
        deviceScreen.querySelectorAll('.device-composer input, .device-composer button').forEach(element => {
            element.disabled = true;
        });
    }
}

function renderEmail(current) {
    caseDevice.dataset.kind = 'email';
    deviceScreen.innerHTML = phoneFrame(`
        <div class="mail-header"><button class="ios-back" type="button" data-app="email">‹ Inbox</button><strong>Mail</strong><span class="practice-badge">Practice</span></div>
        <div class="mail-layout">
            <div class="mail-content">
                <div class="mail-toolbar" aria-hidden="true">← &nbsp;&nbsp; ▣ &nbsp;&nbsp; ! &nbsp;&nbsp; ▤ <span>1 of 1</span></div>
                <h3 data-subject></h3>
                <div class="contact-row"><span class="contact-avatar" aria-hidden="true" data-avatar></span><div><strong data-sender></strong><small data-subtitle></small>${inspection()}</div></div>
                <div class="email-body" data-message></div>
                <button class="claim-button" type="button" data-action="scam-link">Claim refund</button>
                <div class="email-reply"><button type="button" data-action="reply">↶ Reply</button></div>
                <form class="email-compose" data-form="reply" hidden>
                    <label for="practiceReply">Reply (practice only; don’t enter personal information)</label>
                    <textarea id="practiceReply" name="reply" rows="3" required></textarea>
                    <button type="submit">Send</button>
                </form>
            </div>
        </div>
        <div class="phone-dock">${browserButton()}</div>
    `);
    fillMessage(current);
}

function renderCall(current) {
    caseDevice.dataset.kind = 'call';
    deviceScreen.innerHTML = phoneFrame(`
        <div class="call-screen">
            <span class="practice-badge">Practice call</span>
            <div class="call-avatar" aria-hidden="true">?</div>
            <h3 data-sender></h3><p data-subtitle></p>
            <div class="call-transcript"><strong>What you hear</strong><p data-message></p>${inspection()}</div>
            <div class="call-controls">
                <button type="button" data-choice="1"><span>◉</span>Ask where to send money</button>
                <button type="button" data-choice="0"><span>▦</span>Read gift card numbers</button>
                <button class="end-call" type="button" data-choice="2"><span>☎</span>Hang up</button>
            </div>
        </div>
    `);
    fillMessage(current);
}

function renderLetter(current) {
    caseDevice.dataset.kind = 'mail';
    deviceScreen.innerHTML = phoneFrame(`
        <div class="letter-toolbar"><span>Letter · Practice</span><button type="button" data-choice="1">Discard letter</button><button type="button" data-app="contacts">Contacts</button></div>
        <article class="letter-paper">
            <header><strong data-sender></strong><small data-subtitle></small></header>
            <div data-message></div>
            ${inspection()}
        </article>
    `);
    fillMessage(current);
}

function addScenarioTools(current) {
    const guide = current.genuine ? guides.genuineText : guides[current.kind];
    const section = document.createElement('section');
    section.className = 'phone-tools';

    const title = document.createElement('h3');
    title.textContent = current.stages[0].prompt;
    section.append(title);

    const choices = document.createElement('div');
    choices.className = 'scam-decision-list';
    current.stages[0].choices.forEach((choice, index) => {
        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'scam-choice';
        button.dataset.choice = index;
        button.textContent = choice.label;
        choices.append(button);
    });
    section.append(choices);

    for (const [label, text] of [['Need a hint?', guide.hint], ['How AI could be involved', guide.ai]]) {
        const details = document.createElement('details');
        const summary = document.createElement('summary');
        const paragraph = document.createElement('p');
        summary.textContent = label;
        paragraph.textContent = text;
        details.addEventListener('toggle', () => {
            if (details.open) recordAction(`Opened: ${label}`);
        });
        details.append(summary, paragraph);
        section.append(details);
    }

    deviceScreen.querySelector('.phone-screen').append(section);
}

function fillMessage(current) {
    const fields = {
        device: current.device,
        avatar: current.avatar,
        sender: current.sender,
        subtitle: current.subtitle,
        subject: current.subject || ''
    };
    Object.entries(fields).forEach(([name, value]) => {
        const element = deviceScreen.querySelector(`[data-${name}]`);
        if (element) element.textContent = value;
    });

    const message = deviceScreen.querySelector('[data-message]');
    const link = current.scamUrl || (current.kind === 'mail' ? '207-555-0104' : '');
    if (link) {
        const [before, after] = current.message.split(link);
        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'message-link';
        button.dataset.action = 'scam-link';
        button.textContent = link;
        message.append(document.createTextNode(before), button, document.createTextNode(after));
    } else {
        message.textContent = current.message;
    }

    const detail = deviceScreen.querySelector('[data-action="inspect"]');
    detail.textContent = current.inspectLabel;
    deviceScreen.querySelector('#inspectDetail').textContent = current.inspection;
    addScenarioTools(current);
}

function renderBrowser(current) {
    caseDevice.dataset.kind = 'phone-browser';
    const agency = current.officialAgency || (current.kind === 'email' ? 'IRS' : 'Maine DHHS');
    const domain = current.officialDomain || (current.kind === 'email' ? 'irs.gov' : 'maine.gov');
    const browser = `
        <div class="browser-page">
            <div class="browser-title"><strong>Safari</strong><span class="practice-badge">Practice · offline</span></div>
            <form class="address-form" data-form="address">
                <label class="sr-only" for="browserAddress">Website address</label>
                <input id="browserAddress" type="text" name="address" placeholder="Enter a website address" autocomplete="off" spellcheck="false" required>
                <button type="submit">Go</button>
            </form>
            <p class="browser-hint">This browser is simulated. Type the official ${agency} website address or use your saved bookmark.</p>
            <p class="address-error" role="status" hidden></p>
            <div class="bookmark-list"><strong>Saved bookmark</strong>
                <button type="button" data-action="bookmark"><span aria-hidden="true">★</span> ${agency} <small>${domain}</small></button>
            </div>
        </div>
    `;
    deviceScreen.innerHTML = phoneFrame(browser);
}

function renderOfficialPage(current) {
    const isIRS = current.kind === 'email';
    const isGenuine = Boolean(current.genuine);
    caseDevice.dataset.kind = 'phone-browser';
    deviceScreen.innerHTML = phoneFrame(`
        <div class="browser-page">
            <div class="browser-title"><button class="ios-back" type="button" data-action="browser-back">‹ Back</button><strong>Safari</strong><span class="practice-badge">Practice · offline</span></div>
            <div class="official-address" data-domain></div>
            <div class="official-page">
                <small data-site-label></small>
                <h3 data-agency></h3>
                <p data-official-text></p>
                <button type="button" data-official-action></button>
            </div>
        </div>
    `);
    deviceScreen.querySelector('[data-domain]').textContent = current.officialDomain || (isIRS ? 'irs.gov' : 'maine.gov');
    deviceScreen.querySelector('[data-site-label]').textContent = isGenuine ? 'SIMULATED PATIENT PORTAL' : 'SIMULATED GOVERNMENT WEBSITE';
    deviceScreen.querySelector('[data-agency]').textContent = isGenuine
        ? current.officialAgency
        : isIRS ? 'Internal Revenue Service' : 'Maine Department of Health and Human Services';
    deviceScreen.querySelector('[data-official-text]').textContent = isGenuine
        ? 'This is the patient portal you already use. Review the details of your upcoming appointment.'
        : isIRS
            ? 'Check a tax account or find official contact information.'
            : 'Find official information and contact options for MaineCare.';
    const action = deviceScreen.querySelector('[data-official-action]');
    action.dataset.action = 'verify';
    action.textContent = isGenuine ? 'Check appointment' : 'Check with this organization';
}

function renderScamPage(current) {
    caseHadMistake = true;
    caseDevice.dataset.kind = 'phone-browser';
    deviceScreen.innerHTML = phoneFrame(`
        <div class="browser-page">
            <div class="browser-title"><button class="ios-back" type="button" data-app="case">‹ Back</button><strong>Safari</strong><span class="practice-badge">Practice · offline</span></div>
            <div class="official-address scam-address"><span aria-hidden="true">🔒</span><span data-domain></span></div>
            <div class="scam-site">
                <div class="scam-site-brand"><span aria-hidden="true">✓</span><strong data-site-brand></strong><small>Secure member portal</small></div>
                <div class="scam-site-alert">Action required <span>Today</span></div>
                <h3 data-site-title></h3>
                <p data-site-intro></p>
                    <form class="scam-entry-form" data-form="scam-info" autocomplete="off">
                        <div data-fields></div>
                    <small>Use fictional details only. This practice form does not save or send anything.</small>
                    <button type="submit">Continue</button>
                </form>
                <p class="scam-site-note">Fictional practice page. Nothing is sent. A lock icon does not prove that a site belongs to the organization it claims to represent.</p>
            </div>
        </div>
    `);
    deviceScreen.querySelector('[data-domain]').textContent = current.scamUrl.replace(/^https:\/\//, '');
    deviceScreen.querySelector('[data-site-brand]').textContent = current.scamSite.title;
    deviceScreen.querySelector('[data-site-title]').textContent = current.scamSite.title;
    deviceScreen.querySelector('[data-site-intro]').textContent = current.scamSite.intro;
    const fields = deviceScreen.querySelector('[data-fields]');
    current.scamSite.fields.forEach((field, index) => {
        const id = `practiceInformation${index + 1}`;
        const label = document.createElement('label');
        const input = document.createElement('input');
        label.htmlFor = id;
        label.textContent = field;
        input.id = id;
        input.name = 'practiceInfo';
        input.type = 'text';
        input.autocomplete = 'off';
        input.spellcheck = false;
        input.placeholder = 'Use made-up practice details only';
        input.required = true;
        fields.append(label, input);
    });
    showDeviceStatus('This is a fictional page. Look at the website address and what it asks for.');
    caseDevice.focus();
}

function renderBasicContacts() {
    caseDevice.dataset.kind = 'contacts';
    deviceScreen.innerHTML = phoneFrame(`
        <div class="contacts-app">
            <div class="app-bar"><button class="ios-back" type="button" data-app="home">‹ Home</button><strong>Contacts</strong><span class="practice-badge">Practice</span></div>
            <p>Saved contacts on the practice phone.</p>
            <div class="contact-list">
                <button type="button" data-action="basic-call" data-contact="grandchild"><span class="contact-avatar" aria-hidden="true">G</span><span>Grandchild<small>Saved contact</small></span><span aria-hidden="true">☎</span></button>
                <button type="button" data-action="basic-call" data-contact="benefits"><span class="contact-avatar" aria-hidden="true">B</span><span>Benefits office<small>Saved contact</small></span><span aria-hidden="true">☎</span></button>
            </div>
        </div>
    `);
}

function renderCaseDevice() {
    const current = scamCases[caseIndex];
    if (current.kind === 'text' || current.kind === 'social') {
        renderConversation(current);
    } else if (current.kind === 'email') {
        renderEmail(current);
    } else if (current.kind === 'call') {
        renderCall(current);
    } else {
        renderLetter(current);
    }
}

function openCase() {
    const current = scamCases[caseIndex];
    if (!caseViewed) recordAction(`Opened the ${current.notice.app} notification.`);
    caseViewed = true;
    if (current.kind === 'call') {
        if (callActive) {
            renderCall(current);
        } else {
            showPhoneDialog('Incoming call', 'Unknown number. This is a simulated call.', 'Answer', () => {
                callActive = true;
                recordAction('Answered the practice call.');
                renderCall(current);
                caseDevice.focus();
            }, 'Decline', () => {
                recordAction('Declined the practice call.');
                choose(2);
            });
        }
    } else if (current.kind === 'text' || current.kind === 'social') {
        renderConversation(current);
    } else if (current.kind === 'email') {
        renderEmail(current);
    } else {
        renderLetter(current);
    }
}

function openApp(app) {
    const current = scamCases[caseIndex];
    if (app === 'home') {
        renderHome();
    } else if (app === 'notifications') {
        renderNotifications();
    } else if (app === 'case') {
        openCase();
    } else if (app === current.kind) {
        renderInbox(current);
    } else if (app === 'browser') {
        recordAction('Opened the practice browser.');
        renderBrowser(current);
    } else if (app === 'contacts') {
        recordAction('Opened saved contacts.');
        renderBasicContacts();
    } else {
        const names = { text: 'Messages', email: 'Mail', social: 'Community', call: 'Phone', mail: 'Files', browser: 'Browser', contacts: 'Contacts' };
        renderEmptyApp(names[app]);
    }
}

function updateProgress() {
    progress.setAttribute('aria-valuenow', String(caseIndex));
    progressBar.style.width = `${(caseIndex / scamCases.length) * 100}%`;
}

function advanceCase() {
    if (!caseHadMistake) firstTryCount += 1;
    caseIndex += 1;
    updateProgress();
    if (caseIndex === scamCases.length) {
        showResults();
        return;
    }
    caseHadMistake = false;
    showCase();
    caseTitle.focus({ preventScroll: true });
}

function showMistake(message, retryAction = renderCaseDevice) {
    showPhoneDialog('What could happen?', message, 'Retry this scenario', () => {
        recordAction('Chose to try the scenario again.');
        retryAction();
        caseDevice.focus();
    }, 'Next scenario', () => {
        recordAction('Moved on without retrying.');
        advanceCase();
    });
}

async function saveGameProgress() {
    retrySave.hidden = true;
    playAgain.disabled = true;
    saveStatus.textContent = 'Saving your course progress…';
    try {
        await saveProgress(game.dataset.courseId, game.dataset.moduleId);
        saveStatus.textContent = 'Course progress saved.';
    } catch (error) {
        console.error('Failed to save scam practice progress:', error);
        saveStatus.textContent = 'Could not save your course progress. You can try again.';
        retrySave.hidden = false;
    } finally {
        playAgain.disabled = false;
    }
}

function showResults() {
    recordAction('Finished all scenarios.');
    casePlatform.textContent = 'PRACTICE COMPLETE';
    caseCount.textContent = `${scamCases.length} of ${scamCases.length} scenarios`;
    caseTitle.textContent = 'Practice complete';
    caseDevice.dataset.kind = 'results';
    deviceScreen.innerHTML = phoneFrame('', true);
    deviceScreen.querySelector('.phone-screen').append(resultsPanel);
    resultsPanel.hidden = false;
    resultsScore.textContent = `You completed ${scamCases.length} scenarios. You chose a safe response on the first try in ${firstTryCount} of them. Every attempt is a chance to practice.`;
    resultsTitle.focus({ preventScroll: true });
    saveGameProgress();
}

function choose(index, verified = false) {
    const current = scamCases[caseIndex];
    const stage = current.stages[0];
    const choice = stage.choices[index];
    if (!verified) recordAction(`Chose: ${choice.label}`);
    if (!choice.safe) {
        caseHadMistake = true;
        showMistake(choice.feedback);
        return;
    }

    if (!verified) {
        if (['text', 'email', 'social'].includes(current.kind)) {
            renderBrowser(current);
            showDeviceStatus('Use the saved bookmark or enter the official address to check independently.');
        } else {
            callActive = false;
            renderBasicContacts();
            showDeviceStatus('Choose the saved contact you would use to check independently.');
        }
        caseDevice.focus();
        return;
    }

    callActive = false;
    recordAction('Checked through a trusted source.');
    caseDevice.dataset.kind = 'feedback';
    deviceScreen.innerHTML = phoneFrame(`
        <section class="phone-feedback" aria-labelledby="feedbackTitle">
            <h2 id="feedbackTitle" tabindex="-1">Good choice</h2>
            <p data-feedback></p>
            <h3>How AI could be involved</h3>
            <p data-ai-explanation></p>
            <button type="button" class="scam-choice scam-next" data-action="next-case"></button>
        </section>
    `, true);
    deviceScreen.querySelector('[data-feedback]').textContent = choice.feedback;
    const guide = current.genuine ? guides.genuineText : guides[current.kind];
    deviceScreen.querySelector('[data-ai-explanation]').textContent = guide.ai;
    deviceScreen.querySelector('[data-action="next-case"]').textContent =
        caseIndex === scamCases.length - 1 ? 'See results' : 'Next scenario';
    deviceScreen.querySelector('#feedbackTitle').focus();
}

deviceScreen.addEventListener('click', (event) => {
    const button = event.target.closest('button');
    if (!button || !deviceScreen.contains(button)) return;

    if (button.dataset.app) {
        openApp(button.dataset.app);
        if (!deviceScreen.querySelector('.phone-prompt')) caseDevice.focus();
        return;
    }
    if (button.dataset.action === 'prompt-confirm' || button.dataset.action === 'prompt-cancel') {
        const action = button.dataset.action === 'prompt-confirm' ? dialogAction : dialogCancelAction;
        dialogAction = null;
        dialogCancelAction = null;
        if (action) action();
        return;
    }
    if (button.dataset.action === 'next-case') {
        advanceCase();
        return;
    }
    if (button.dataset.action === 'scam-link') {
        if (scamCases[caseIndex].kind === 'mail') {
            choose(0);
        } else {
            recordAction('Opened the link in the message.');
            renderScamPage(scamCases[caseIndex]);
        }
        return;
    }
    if (button.dataset.choice !== undefined) {
        const index = Number(button.dataset.choice);
        choose(index);
        return;
    }
    if (button.dataset.action === 'inspect') {
        const detail = deviceScreen.querySelector('#inspectDetail');
        const isOpen = button.getAttribute('aria-expanded') === 'true';
        button.setAttribute('aria-expanded', String(!isOpen));
        detail.hidden = isOpen;
        if (!isOpen) recordAction('Inspected the sender or message details.');
    } else if (button.dataset.action === 'block') {
        senderBlocked = !senderBlocked;
        recordAction(senderBlocked ? 'Blocked the sender in practice.' : 'Unblocked the sender in practice.');
        renderConversation(scamCases[caseIndex]);
        caseDevice.focus();
    } else if (button.dataset.action === 'report') {
        if (!reportSaved) recordAction('Reported the message in practice.');
        reportSaved = true;
        renderConversation(scamCases[caseIndex]);
        caseDevice.focus();
    } else if (button.dataset.action === 'reply') {
        const form = deviceScreen.querySelector('.email-compose');
        form.hidden = false;
        form.querySelector('textarea').focus();
    } else if (button.dataset.action === 'attach') {
        const menu = deviceScreen.querySelector('.attach-menu');
        const trigger = deviceScreen.querySelector('[aria-controls="attachmentMenu"]');
        menu.hidden = !menu.hidden;
        trigger.setAttribute('aria-expanded', String(!menu.hidden));
        if (menu.hidden) {
            trigger.focus();
        } else {
            menu.querySelector('button').focus();
        }
    } else if (button.dataset.action === 'bookmark') {
        recordAction('Opened a saved bookmark.');
        renderOfficialPage(scamCases[caseIndex]);
        caseDevice.focus();
    } else if (button.dataset.action === 'browser-back') {
        renderBrowser(scamCases[caseIndex]);
        caseDevice.focus();
    } else if (button.dataset.action === 'verify') {
        if (caseViewed && ['text', 'email', 'social'].includes(scamCases[caseIndex].kind)) {
            choose(2, true);
        } else {
            showDeviceStatus('Open the scenario notification before checking.');
        }
    } else if (button.dataset.action === 'basic-call') {
        const current = scamCases[caseIndex];
        const expected = current.kind === 'call' ? 'grandchild' : 'benefits';
        if (caseViewed && ['call', 'mail'].includes(current.kind) && !callActive && button.dataset.contact === expected) {
            choose(2, true);
        } else {
            showDeviceStatus(callActive
                ? 'Hang up the unexpected call before calling a trusted contact.'
                : 'Open the scenario and choose the contact who can help verify it.');
        }
    }
});

deviceScreen.addEventListener('submit', (event) => {
    event.preventDefault();
    const form = event.target;
    if (form.dataset.form === 'scam-info') {
        form.reset();
        caseHadMistake = true;
        recordAction('Submitted the fictional practice form.');
        showMistake('On a real scam page, information entered here could be sent to criminals and misused. This practice form clears your entry immediately and never saves or sends it.', () => renderCaseDevice());
        return;
    }
    if (form.dataset.form === 'reply') {
        form.reset();
        caseHadMistake = true;
        recordAction('Sent a practice reply.');
        showMistake('A reply does not verify the sender. Check through a contact or service you already trust instead.');
        return;
    }
    if (form.dataset.form !== 'address') return;

    const input = form.elements.address.value.trim();
    const error = deviceScreen.querySelector('.address-error');
    let url;
    try {
        url = new URL(input.includes('://') ? input : `https://${input}`);
    } catch (error) {
        deviceScreen.querySelector('.address-error').textContent = 'That address could not be understood. Try again or use the saved bookmark.';
        deviceScreen.querySelector('.address-error').hidden = false;
        return;
    }
    const current = scamCases[caseIndex];
    const expected = current.officialDomain || (current.kind === 'email' ? 'irs.gov' : 'maine.gov');
    if (url.protocol === 'https:' &&
        (url.hostname === expected || url.hostname.endsWith(`.${expected}`))) {
        recordAction('Entered an official address in the practice browser.');
        renderOfficialPage(scamCases[caseIndex]);
        caseDevice.focus();
    } else {
        error.textContent = 'Use the secure official address for this scenario or the saved bookmark. No website was opened.';
        error.hidden = false;
    }
});

retrySave.addEventListener('click', saveGameProgress);
introDialog.addEventListener('close', () => caseDevice.focus());

playAgain.addEventListener('click', () => {
    caseIndex = 0;
    firstTryCount = 0;
    caseHadMistake = false;
    resultsPanel.hidden = true;
    casePanel.hidden = false;
    timeline.replaceChildren();
    updateProgress();
    showCase();
    introDialog.showModal();
});

progress.setAttribute('aria-valuemax', String(scamCases.length));
showCase();
introDialog.showModal();
