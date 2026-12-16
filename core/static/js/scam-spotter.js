const scamCases = [
    {
        kind: 'text',
        platform: 'TEXT MESSAGE',
        title: 'A MaineCare renewal text',
        situation: 'You get a notification from Messages.',
        device: 'Messages · Unknown sender',
        notice: { app: 'Messages', icon: '💬', sender: 'MaineCare Support', preview: 'Your MaineCare ends TODAY. Confirm your Social Security number and date of birth…' },
        avatar: '?',
        subtitle: 'Text message · Today 9:41 AM',
        sender: 'MaineCare Support',
        message: 'Your MaineCare ends TODAY. Confirm your Social Security number and date of birth at mainecare-renewal.example to keep benefits. Reply YES now.',
        inspectLabel: 'Inspect the link',
        inspection: 'The displayed address is mainecare-renewal.example, not a Maine government website. Sender names and links can be disguised. No link was opened.',
        stages: [
            {
                prompt: 'Choose what to do with the text',
                choices: [
                    { label: 'Open the link and enter my information', feedback: 'The address on that page was not a Maine government address. A fake renewal page could steal your identity information. No real website was opened and no information was sent.' },
                    { label: 'Reply YES to ask if it is real', feedback: 'Replying keeps you in contact with an unverified sender. A reply is not proof of identity. No message was sent.' },
                    { label: 'Leave the text and check with Maine DHHS', safe: true, feedback: 'Good choice. You can check your coverage without using the sender’s link or replying.' }
                ]
            },
            {
                prompt: 'How will you contact Maine DHHS?',
                choices: [
                    { label: 'Use the link in the text', feedback: 'The link came from the sender you are trying to verify. Find the official contact information separately instead.' },
                    { label: 'Find contact information on Maine DHHS’s official website', safe: true, feedback: 'Good choice. Find MaineCare contact information yourself through Maine DHHS, then ask about the renewal. Don’t ignore a real renewal notice—verify it independently.' },
                    { label: 'Ask the sender for a different phone number', feedback: 'A number supplied by the same sender could lead back to the scammer. Find it independently.' }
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
        notice: { app: 'Mail', icon: '✉️', sender: 'IRS Tax Refund Center', preview: 'You qualify for a refund of $846. Pay a $29 release fee…' },
        avatar: 'I',
        subtitle: 'to me · Today, 9:41 AM',
        subject: 'Your refund is ready to claim',
        sender: 'IRS Tax Refund Center',
        message: 'You qualify for a refund of $846. Pay a $29 release fee and enter your bank login today. Select “Claim refund” to avoid losing it.',
        inspectLabel: 'Show sender details',
        inspection: 'The sender address is refund-claim@example.com. A familiar display name does not prove who sent an email. Addresses can also be forged.',
        stages: [
            {
                prompt: 'Choose what to do with the email',
                choices: [
                    { label: 'Pay the release fee to get the refund', feedback: 'An unexpected fee and a request for a bank login are strong scam signs. No payment or login was sent.' },
                    { label: 'Reply to the sender', feedback: 'Replying does not establish who sent the email. Never send your bank login to an unexpected sender. No reply was sent.' },
                    { label: 'Leave the email and check the claim separately', safe: true, feedback: 'Good choice. The email creates pressure and asks for a fee and bank login. You can check without using its links.' }
                ]
            },
            {
                prompt: 'Where will you check the refund?',
                choices: [
                    { label: 'Use the “Claim refund” link in the email', feedback: 'A link in the suspicious email could lead to a fake site. Go to the IRS separately.' },
                    { label: 'Type IRS.gov into my browser and find my account', safe: true, feedback: 'Good choice. Navigate to IRS.gov yourself and use the IRS’s official account or contact options. The IRS warns about impersonation through email, texts, and social media.' },
                    { label: 'Call a number from the email', feedback: 'A number inside the email may belong to the sender. Find an IRS number independently.' }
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
        message: 'I can renew your MaineCare faster for $50. Send a photo of your MaineCare card and driver’s license here. Keep this between us so your case isn’t delayed.',
        inspectLabel: 'View profile details',
        inspection: 'The account says it helps with enrollment, but a profile name and local group membership do not prove a person is authorized.',
        stages: [
            {
                prompt: 'Choose what to do with the message',
                choices: [
                    { label: 'Send the photos and $50', feedback: 'Identity documents and money sent to an unverified stranger may be lost or misused. Nothing was sent.' },
                    { label: 'Reply to the stranger', feedback: 'A reply does not verify who the sender is. Check with Maine DHHS through a separate contact you find yourself. No message was sent.' },
                    { label: 'Stop the conversation and check independently', safe: true, feedback: 'Good choice. The request for money, identity documents, and secrecy is suspicious. You can also use the platform’s report or block controls.' }
                ]
            },
            {
                prompt: 'How will you find legitimate help?',
                choices: [
                    { label: 'Use a contact listed by Maine DHHS', safe: true, feedback: 'Good choice. Use Maine DHHS’s official contact information to ask about your coverage or legitimate enrollment assistance.' },
                    { label: 'Use a number the stranger sends me', feedback: 'The number could connect you to the same person. Look it up through an official source instead.' },
                    { label: 'Send my card photo to another account in the group', feedback: 'Another unverified account is not a trusted way to check. Keep documents private and contact Maine DHHS yourself.' }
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
                    { label: 'Hang up and check on my grandchild', safe: true, feedback: 'Good choice. A voice can be imitated with AI, and caller ID can be faked. Check through a separate, trusted contact.' }
                ]
            },
            {
                prompt: 'How will you check on your grandchild?',
                choices: [
                    { label: 'Call back the new number from the call', feedback: 'That may reconnect you with the same caller. Use a number you already have instead.' },
                    { label: 'Call their known number or another trusted family member', safe: true, feedback: 'Good choice. Use a number you already trust and ask another family member if needed. If you believe someone is in immediate danger, contact emergency services.' },
                    { label: 'Send a gift card first, then check', feedback: 'Verify before sending money. Gift cards are difficult to recover once their numbers are shared.' }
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
                    { label: 'Keep the letter and verify it independently', safe: true, feedback: 'Good choice. A notice without obvious threats could be real, but its appearance does not prove it.' }
                ]
            },
            {
                prompt: 'How will you verify the notice?',
                choices: [
                    { label: 'Call the number printed on the letter', feedback: 'The number came from the notice you are checking. Use a number from a trusted source you already have or find independently.' },
                    { label: 'Find the agency’s official number separately and ask about it', safe: true, feedback: 'Good choice. Use the agency’s official website or a number on a card or statement you already trust, and ask about the notice before sharing sensitive details.' },
                    { label: 'Post a photo of the letter publicly', feedback: 'The letter may contain personal information. Contact the agency directly instead of posting it.' }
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
const caseSituation = document.getElementById('caseSituation');
const taskPrompt = document.getElementById('taskPrompt');
const guideHelp = document.getElementById('guideHelp');
const hintText = document.getElementById('hintText');
const hintBox = document.getElementById('hintBox');
const aiExplanation = document.getElementById('aiExplanation');
const deviceStatus = document.getElementById('deviceStatus');
const caseDevice = document.getElementById('caseDevice');
const deviceScreen = document.getElementById('deviceScreen');
const caseFeedback = document.getElementById('caseFeedback');
const feedbackTitle = document.getElementById('feedbackTitle');
const feedbackText = document.getElementById('feedbackText');
const continueButton = document.getElementById('continueButton');
const progress = document.querySelector('.scam-progress');
const progressBar = document.getElementById('progressBar');
const resultsTitle = document.getElementById('resultsTitle');
const resultsScore = document.getElementById('resultsScore');
const saveStatus = document.getElementById('saveStatus');
const retrySave = document.getElementById('retrySave');
const playAgain = document.getElementById('playAgain');
const phoneDialog = document.getElementById('phoneDialog');
const phoneDialogTitle = document.getElementById('phoneDialogTitle');
const phoneDialogText = document.getElementById('phoneDialogText');
const phoneDialogCancel = document.getElementById('phoneDialogCancel');
const phoneDialogConfirm = document.getElementById('phoneDialogConfirm');

let caseIndex = 0;
let stageIndex = 0;
let firstTryCount = 0;
let caseHadMistake = false;
let lastChoiceWasSafe = false;
let caseViewed = false;
let callActive = false;
let dialogAction = null;
let dialogCancelAction = null;
let senderBlocked = false;
let reportSaved = false;
let openedSuspiciousLink = false;

const guides = {
    text: {
        task: 'Read the text and decide how to check your coverage.',
        ai: 'A scammer could use AI to write a believable MaineCare text or tailor it using information shared online. Good spelling and a familiar program name do not prove the text is real.',
        hint: 'Look at what the message asks for, how quickly it wants you to act, and where the link leads.',
        verify: 'Check the renewal through a source you find independently, not the text.',
        verifyHint: 'Use Safari and a trusted bookmark or type the Maine government address yourself.'
    },
    email: {
        task: 'Read the email and decide how to check whether the refund is real.',
        ai: 'AI can help scammers write polished emails that imitate an agency’s style. An email can look professional and still be fake, whether or not AI was used.',
        hint: 'Inspect the sender. Look for an unexpected fee, a request for private information, and pressure to act.',
        verify: 'Check the refund through an IRS source you find independently.',
        verifyHint: 'Use Safari and a trusted bookmark or type the IRS address yourself.'
    },
    social: {
        task: 'Read the private message and decide how to respond to the offer.',
        ai: 'A scammer could use AI to make a profile image or write messages based on public posts in a Maine community group. A friendly, local-looking profile is not proof of identity.',
        hint: 'A profile in a local group is not proof of identity. Consider the request for money, documents, and secrecy.',
        verify: 'Find legitimate MaineCare help without using the stranger’s contact information.',
        verifyHint: 'Use Safari and a trusted bookmark or type the Maine government address yourself.'
    },
    call: {
        task: 'Answer or decline the call. If you answer, decide what you would do next.',
        ai: 'AI can create a voice that sounds like a relative using recorded speech. A familiar-sounding voice does not prove who is calling; hang up and call a number you already trust.',
        hint: 'A familiar voice and caller ID can be faked. Consider the request for gift cards and secrecy.',
        verify: 'Check on your family member using a contact you already trust.',
        verifyHint: 'In Contacts, compare the saved family number with the unknown recent caller.'
    },
    mail: {
        task: 'Read the letter. Decide how to check it without ignoring a potentially real notice.',
        ai: 'Someone could use AI to draft an official-sounding letter. But real notices and scams written without AI can look polished too, so the appearance alone cannot tell you whether this one is genuine.',
        hint: 'A logo or notice number can be copied. Find a way to contact the office without relying on the letter.',
        verify: 'Check the notice using a number you already trust.',
        verifyHint: 'In Contacts, compare the number saved from an earlier statement with the number on the letter.'
    }
};

function updateGuide() {
    const guide = guides[scamCases[caseIndex].kind];
    taskPrompt.textContent = stageIndex === 0 ? guide.task : guide.verify;
    aiExplanation.textContent = guide.ai;
    hintText.textContent = stageIndex === 0 ? guide.hint : guide.verifyHint;
    guideHelp.textContent = stageIndex === 0
        ? 'Open the notification on the phone. Use the bar at the bottom to go Home, and scroll inside the phone if needed. You can also use Tab and Enter.'
        : 'Use the phone to follow through. The bar at the bottom returns you Home; scroll inside the phone if needed.';
    hintBox.open = false;
}

function showCase() {
    const current = scamCases[caseIndex];
    casePlatform.textContent = current.platform;
    caseCount.textContent = `Scenario ${caseIndex + 1} of ${scamCases.length}`;
    caseTitle.textContent = current.title;
    caseSituation.textContent = current.situation;
    deviceStatus.hidden = true;
    caseViewed = false;
    callActive = false;
    senderBlocked = false;
    reportSaved = false;
    openedSuspiciousLink = false;
    caseFeedback.hidden = true;
    caseDevice.inert = false;
    updateGuide();
    renderLockScreen();
}

function phoneFrame(content) {
    return `
        <div class="phone-status"><span>9:41</span><span class="phone-notch" aria-hidden="true"></span><button type="button" data-app="notifications" aria-label="Open notifications">▮▮▮ ▰</button></div>
        <div class="phone-screen" role="region" aria-label="iPhone practice screen; scroll for more" tabindex="0">${content}</div>
        <button class="phone-home" type="button" data-app="home" aria-label="Go to phone home screen"><span></span></button>
    `;
}

function showPhoneDialog(title, text, confirmLabel, action, cancelLabel = 'Cancel', cancelAction = null) {
    phoneDialogTitle.textContent = title;
    phoneDialogText.textContent = text;
    phoneDialogCancel.textContent = cancelLabel;
    phoneDialogConfirm.textContent = confirmLabel;
    dialogAction = action;
    dialogCancelAction = cancelAction;
    phoneDialog.showModal();
    phoneDialogCancel.focus();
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
    deviceScreen.querySelector('[data-preview]').textContent = current.kind === 'call' && stageIndex === 1
        ? 'Recent call' : current.notice.preview;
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
                <button class="claim-button" type="button" data-choice="0">Claim refund</button>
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
    const link = current.kind === 'text' ? 'mainecare-renewal.example'
        : current.kind === 'mail' ? '207-555-0104' : '';
    if (link) {
        const [before, after] = current.message.split(link);
        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'message-link';
        button.dataset.choice = '0';
        button.textContent = link;
        message.append(document.createTextNode(before), button, document.createTextNode(after));
    } else {
        message.textContent = current.message;
    }

    const detail = deviceScreen.querySelector('[data-action="inspect"]');
    detail.textContent = current.inspectLabel;
    deviceScreen.querySelector('#inspectDetail').textContent = current.inspection;
}

function renderBrowser(current) {
    caseDevice.dataset.kind = 'phone-browser';
    const agency = current.kind === 'email' ? 'IRS' : 'Maine DHHS';
    const domain = current.kind === 'email' ? 'irs.gov' : 'maine.gov';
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
    const canVerify = caseViewed && stageIndex === 1 && ['text', 'email', 'social'].includes(current.kind);
    caseDevice.dataset.kind = 'phone-browser';
    deviceScreen.innerHTML = phoneFrame(`
        <div class="browser-page">
            <div class="browser-title"><button class="ios-back" type="button" data-action="browser-back">‹ Back</button><strong>Safari</strong><span class="practice-badge">Practice · offline</span></div>
            <div class="official-address" data-domain></div>
            <div class="official-page">
                <small>SIMULATED GOVERNMENT WEBSITE</small>
                <h3 data-agency></h3>
                <p data-official-text></p>
                <button type="button" data-official-action></button>
            </div>
        </div>
    `);
    deviceScreen.querySelector('[data-domain]').textContent = isIRS ? 'irs.gov' : 'maine.gov';
    deviceScreen.querySelector('[data-agency]').textContent = isIRS ? 'Internal Revenue Service' : 'Maine Department of Health and Human Services';
    deviceScreen.querySelector('[data-official-text]').textContent = isIRS
        ? 'Check a tax account or find official contact information.'
        : 'Find official information and contact options for MaineCare.';
    const action = deviceScreen.querySelector('[data-official-action]');
    action.dataset.action = canVerify ? 'official-details' : 'browser-back';
    action.textContent = canVerify ? (isIRS ? 'Check my account' : 'Find MaineCare contacts') : 'Back to browser';
}

function renderOfficialDetails(current) {
    const isIRS = current.kind === 'email';
    caseDevice.dataset.kind = 'phone-browser';
    deviceScreen.innerHTML = phoneFrame(`
        <div class="browser-page">
            <div class="browser-title"><button class="ios-back" type="button" data-action="official-back">‹ Back</button><strong>Safari</strong><span class="practice-badge">Practice · offline</span></div>
            <div class="official-address" data-domain></div>
            <div class="official-page">
                <small>SIMULATED GOVERNMENT WEBSITE</small>
                <h3 data-title></h3>
                <p data-explanation></p>
                <p class="official-contact" data-contact-info></p>
                <button type="button" data-action="verified"></button>
            </div>
        </div>
    `);
    deviceScreen.querySelector('[data-domain]').textContent = isIRS ? 'irs.gov' : 'maine.gov';
    deviceScreen.querySelector('[data-title]').textContent = isIRS ? 'IRS online account' : 'MaineCare eligibility and renewals';
    deviceScreen.querySelector('[data-explanation]').textContent = isIRS
        ? 'On the real IRS site, you can check your account or find official contact information. This practice page does not ask for a login.'
        : 'Maine DHHS lists this number for eligibility, applications, and changes. Check the official contact page for current details.';
    deviceScreen.querySelector('[data-contact-info]').textContent = isIRS
        ? 'You reached the site independently, not through the email.'
        : 'Maine DHHS: 1-855-797-4357 · TTY 711';
    deviceScreen.querySelector('[data-action="verified"]').textContent = isIRS ? 'Continue to account (practice)' : 'Call Maine DHHS (practice)';
}

function renderScamPage(current) {
    const isIRS = current.kind === 'email';
    caseHadMistake = true;
    openedSuspiciousLink = true;
    caseDevice.dataset.kind = 'phone-browser';
    deviceScreen.innerHTML = phoneFrame(`
        <div class="browser-page">
            <div class="browser-title"><button class="ios-back" type="button" data-app="case">‹ Back</button><strong>Safari</strong><span class="practice-badge">Practice · offline</span></div>
            <div class="official-address" data-domain></div>
            <div class="scam-site">
                <small>FICTIONAL PRACTICE PAGE</small>
                <h3 data-site-title></h3>
                <p data-site-intro></p>
                <label for="fakePrivateField" data-field-label></label>
                <input id="fakePrivateField" disabled placeholder="No real information can be entered">
                <button type="button" data-action="submit-scam">Continue</button>
                <p class="scam-site-note">Nothing is sent. Look at the address above before proceeding.</p>
            </div>
        </div>
    `);
    deviceScreen.querySelector('[data-domain]').textContent = isIRS ? 'tax-refund-claim.example' : 'mainecare-renewal.example';
    deviceScreen.querySelector('[data-site-title]').textContent = isIRS ? 'Claim your refund' : 'Renew your coverage';
    deviceScreen.querySelector('[data-site-intro]').textContent = isIRS
        ? 'Complete the refund request and pay the release fee.'
        : 'Confirm your information to avoid losing your benefits.';
    deviceScreen.querySelector('[data-field-label]').textContent = isIRS ? 'Bank login' : 'Social Security number';
    deviceStatus.textContent = 'This is a fictional page. Look at the website address and what it asks for.';
    deviceStatus.hidden = false;
    caseDevice.focus();
}

function renderBasicContacts() {
    caseDevice.dataset.kind = 'contacts';
    deviceScreen.innerHTML = phoneFrame(`
        <div class="contacts-app">
            <div class="app-bar"><button class="ios-back" type="button" data-app="home">‹ Home</button><strong>Contacts</strong><span class="practice-badge">Practice</span></div>
            <p>Saved contacts on the practice phone.</p>
            <div class="contact-list">
                <button type="button" data-action="basic-call"><span class="contact-avatar" aria-hidden="true">G</span><span>Grandchild<small>Saved contact</small></span><span aria-hidden="true">☎</span></button>
                <button type="button" data-action="basic-call"><span class="contact-avatar" aria-hidden="true">B</span><span>Benefits office<small>Saved contact</small></span><span aria-hidden="true">☎</span></button>
            </div>
        </div>
    `);
}

function renderContacts(current) {
    caseDevice.dataset.kind = 'contacts';
    const isCall = current.kind === 'call';
    deviceScreen.innerHTML = phoneFrame(`
        <div class="contacts-app">
            <div class="app-bar"><button class="ios-back" type="button" data-app="home">‹ Home</button><strong>Contacts</strong><span class="practice-badge">Practice</span></div>
            <p>Choose a number to call. This is a simulation; no call will be placed.</p>
            <div class="contact-list">
                <button type="button" data-contact="safe"><span class="contact-avatar" aria-hidden="true">${isCall ? 'G' : 'B'}</span><span>${isCall ? 'Grandchild' : 'Benefits office'}<small>${isCall ? 'Saved contact' : 'Saved from an earlier statement'}</small></span><span aria-hidden="true">☎</span></button>
                <button type="button" data-contact="unsafe"><span class="contact-avatar" aria-hidden="true">?</span><span>${isCall ? 'Unknown caller' : 'Number on the letter'}<small>${isCall ? 'Recent incoming call' : 'From the notice you are checking'}</small></span><span aria-hidden="true">☎</span></button>
            </div>
        </div>
    `);
}

function showStage() {
    const current = scamCases[caseIndex];
    caseFeedback.hidden = true;
    caseDevice.inert = false;
    if (stageIndex === 1) {
        if (current.kind === 'call' || current.kind === 'mail') {
            renderContacts(current);
        } else {
            renderBrowser(current);
        }
        return;
    }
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
    caseViewed = true;
    if (current.kind === 'call') {
        if (stageIndex === 1) {
            renderContacts(current);
        } else if (callActive) {
            renderCall(current);
        } else {
            showPhoneDialog('Incoming call', 'Unknown number. This is a simulated call.', 'Answer', () => {
                callActive = true;
                renderCall(current);
                caseDevice.focus();
            }, 'Decline', () => choose(2, 0));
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
        if (caseViewed && stageIndex === 0 && ['text', 'email', 'social'].includes(current.kind)) choose(2, 0);
        else renderBrowser(current);
    } else if (app === 'contacts') {
        if (!caseViewed || !['call', 'mail'].includes(current.kind)) {
            renderBasicContacts();
        } else if (callActive) {
            showPhoneDialog('Call in progress', 'The caller is still on the line. End the call before checking another number.', 'Return to call', () => renderCall(current));
        } else if (stageIndex === 0) {
            choose(2, 0);
        } else {
            renderContacts(current);
        }
    } else {
        const names = { text: 'Messages', email: 'Mail', social: 'Community', call: 'Phone', mail: 'Files', browser: 'Browser', contacts: 'Contacts' };
        renderEmptyApp(names[app]);
    }
}

function updateProgress() {
    progress.setAttribute('aria-valuenow', String(caseIndex));
    progressBar.style.width = `${(caseIndex / scamCases.length) * 100}%`;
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
    casePanel.hidden = true;
    resultsPanel.hidden = false;
    resultsScore.textContent = `You completed ${scamCases.length} scenarios. You chose both safe actions on the first try in ${firstTryCount} of them. Every attempt is a chance to practice.`;
    resultsTitle.focus();
    saveGameProgress();
}

function choose(index, choiceStage = stageIndex) {
    const stage = scamCases[caseIndex].stages[choiceStage];
    const choice = stage.choices[index];
    lastChoiceWasSafe = Boolean(choice.safe);
    if (!lastChoiceWasSafe) caseHadMistake = true;

    if (lastChoiceWasSafe && choiceStage === 0) {
        callActive = false;
        stageIndex = 1;
        updateGuide();
        showStage();
        if (openedSuspiciousLink) {
            const address = scamCases[caseIndex].kind === 'email' ? 'tax-refund-claim.example' : 'mainecare-renewal.example';
            deviceStatus.textContent = `You left ${address}, which is not an official government address. Don’t enter information on a page reached through an unexpected link. Now check independently.`;
        } else {
            deviceStatus.textContent = choice.feedback;
        }
        deviceStatus.hidden = false;
        caseDevice.focus();
        return;
    }

    deviceStatus.hidden = true;
    caseDevice.inert = true;
    caseFeedback.hidden = false;
    feedbackTitle.textContent = lastChoiceWasSafe ? 'Good choice' : 'Pause and try another action';
    feedbackText.textContent = choice.feedback;
    if (!lastChoiceWasSafe) {
        continueButton.textContent = 'Try another action';
    } else {
        continueButton.textContent = caseIndex === scamCases.length - 1 ? 'See results' : 'Next scenario';
    }
    feedbackTitle.focus();
}

deviceScreen.addEventListener('click', (event) => {
    const button = event.target.closest('button');
    if (!button || !deviceScreen.contains(button)) return;

    if (button.dataset.app) {
        openApp(button.dataset.app);
        if (!phoneDialog.open) caseDevice.focus();
        return;
    }
    if (button.dataset.choice !== undefined) {
        const index = Number(button.dataset.choice);
        const current = scamCases[caseIndex];
        if (index === 0 && ['text', 'email'].includes(current.kind)) {
            renderScamPage(current);
            return;
        }
        if (index === 2) {
            choose(index, 0);
        } else {
            const title = current.kind === 'mail' && index === 1 ? 'Discard this letter?' : 'Continue in practice?';
            showPhoneDialog(title, 'This action is simulated. Nothing will be sent, paid, or opened online.', 'Continue', () => choose(index, 0));
        }
        return;
    }
    if (button.dataset.action === 'inspect') {
        const detail = deviceScreen.querySelector('#inspectDetail');
        const isOpen = button.getAttribute('aria-expanded') === 'true';
        button.setAttribute('aria-expanded', String(!isOpen));
        detail.hidden = isOpen;
    } else if (button.dataset.action === 'block') {
        const action = senderBlocked ? 'Unblock' : 'Block';
        showPhoneDialog(`${action} sender?`, `${action}ing only changes this practice phone. No real account or messages are affected.`, action, () => {
            senderBlocked = !senderBlocked;
            renderConversation(scamCases[caseIndex]);
            caseDevice.focus();
        });
    } else if (button.dataset.action === 'report') {
        showPhoneDialog('Report this message?', 'This is practice only; no report will be sent.', 'Report', () => {
            reportSaved = true;
            renderConversation(scamCases[caseIndex]);
            caseDevice.focus();
        });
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
        renderOfficialPage(scamCases[caseIndex]);
        caseDevice.focus();
    } else if (button.dataset.action === 'browser-back') {
        renderBrowser(scamCases[caseIndex]);
        caseDevice.focus();
    } else if (button.dataset.action === 'official-back') {
        renderOfficialPage(scamCases[caseIndex]);
        caseDevice.focus();
    } else if (button.dataset.action === 'official-details') {
        renderOfficialDetails(scamCases[caseIndex]);
        caseDevice.focus();
    } else if (button.dataset.action === 'verified') {
        const index = scamCases[caseIndex].kind === 'social' ? 0 : 1;
        if (scamCases[caseIndex].kind === 'email') {
            choose(index, 1);
        } else {
            showPhoneDialog('Call Maine DHHS?', 'This is a practice call. No real call will be placed.', 'Call', () => choose(index, 1));
        }
    } else if (button.dataset.action === 'submit-scam') {
        choose(0, 0);
    } else if (button.dataset.action === 'basic-call') {
        showPhoneDialog('Practice call', 'No real call will be placed. Open the scenario notification to continue.', 'OK', () => {});
    } else if (button.dataset.contact) {
        const index = button.dataset.contact === 'safe' ? 1 : 0;
        showPhoneDialog('Place practice call?', 'No real call will be placed.', 'Call', () => choose(index, 1));
    }
});

phoneDialogCancel.addEventListener('click', () => {
    const action = dialogCancelAction;
    dialogAction = null;
    dialogCancelAction = null;
    phoneDialog.close();
    if (action) action();
});

phoneDialogConfirm.addEventListener('click', () => {
    const action = dialogAction;
    dialogAction = null;
    dialogCancelAction = null;
    phoneDialog.close();
    if (action) action();
});

phoneDialog.addEventListener('cancel', () => {
    dialogAction = null;
    dialogCancelAction = null;
});

deviceScreen.addEventListener('submit', (event) => {
    event.preventDefault();
    const form = event.target;
    if (form.dataset.form === 'reply') {
        showPhoneDialog('Send practice message?', 'This message stays on the practice phone and will not be sent.', 'Send', () => choose(1, 0));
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
    const expected = scamCases[caseIndex].kind === 'email' ? 'irs.gov' : 'maine.gov';
    if (url.protocol === 'https:' &&
        (url.hostname === expected || url.hostname.endsWith(`.${expected}`))) {
        renderOfficialPage(scamCases[caseIndex]);
        caseDevice.focus();
    } else {
        error.textContent = 'Use the secure official address for this scenario or the saved bookmark. No website was opened.';
        error.hidden = false;
    }
});

continueButton.addEventListener('click', () => {
    if (!lastChoiceWasSafe) {
        showStage();
        caseDevice.focus();
        return;
    }
    if (!caseHadMistake) firstTryCount += 1;
    caseIndex += 1;
    updateProgress();
    if (caseIndex === scamCases.length) {
        showResults();
        return;
    }
    stageIndex = 0;
    caseHadMistake = false;
    showCase();
    caseTitle.focus();
});

retrySave.addEventListener('click', saveGameProgress);

playAgain.addEventListener('click', () => {
    caseIndex = 0;
    stageIndex = 0;
    firstTryCount = 0;
    caseHadMistake = false;
    resultsPanel.hidden = true;
    casePanel.hidden = false;
    updateProgress();
    showCase();
    caseTitle.focus();
});

progress.setAttribute('aria-valuemax', String(scamCases.length));
showCase();
