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
            },
            {
                prompt: 'The patient portal confirms the appointment. What should you do?',
                choices: [
                    { label: 'Confirm the appointment in the portal', safe: true, feedback: 'Correct. This reminder was legitimate in the scenario, and you verified it through a trusted channel before confirming.' },
                    { label: 'Send my health card details by text', feedback: 'The portal does not need you to send sensitive details by text. Keep personal information in the trusted service.' },
                    { label: 'Cancel the appointment because the reminder was unexpected', feedback: 'The appointment was real and already on your calendar. Verifying helps you avoid both scams and missed care.' }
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
    genuineText: {
        task: 'Read the reminder and decide how to check the appointment.',
        ai: 'A real message can be brief and routine, and a scam can look polished. Writing style alone cannot prove who sent a message.',
        hint: 'You remember booking this appointment. Check it in the patient portal you already use before responding.',
        verify: 'Confirm the appointment through the patient portal you already use.',
        verifyHint: 'Use the saved bookmark, not a link in a message.'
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
    const current = scamCases[caseIndex];
    const guide = current.genuine ? guides.genuineText : guides[current.kind];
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
    const canVerify = caseViewed && stageIndex === 1 && ['text', 'email', 'social'].includes(current.kind);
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
    action.dataset.action = canVerify ? 'official-details' : 'browser-back';
    action.textContent = canVerify
        ? isGenuine ? 'Check appointment details' : isIRS ? 'Check my account' : 'Find MaineCare contacts'
        : 'Back to browser';
}

function renderOfficialDetails(current) {
    const isIRS = current.kind === 'email';
    const isGenuine = Boolean(current.genuine);
    caseDevice.dataset.kind = 'phone-browser';
    deviceScreen.innerHTML = phoneFrame(`
        <div class="browser-page">
            <div class="browser-title"><button class="ios-back" type="button" data-action="official-back">‹ Back</button><strong>Safari</strong><span class="practice-badge">Practice · offline</span></div>
            <div class="official-address" data-domain></div>
            <div class="official-page">
                <small data-site-label></small>
                <h3 data-title></h3>
                <p data-explanation></p>
                <p class="official-contact" data-contact-info></p>
                <button type="button" data-action="verified"></button>
            </div>
        </div>
    `);
    deviceScreen.querySelector('[data-domain]').textContent = current.officialDomain || (isIRS ? 'irs.gov' : 'maine.gov');
    deviceScreen.querySelector('[data-site-label]').textContent = isGenuine ? 'SIMULATED PATIENT PORTAL' : 'SIMULATED GOVERNMENT WEBSITE';
    deviceScreen.querySelector('[data-title]').textContent = isGenuine
        ? 'Appointment details'
        : isIRS ? 'IRS online account' : 'MaineCare eligibility and renewals';
    deviceScreen.querySelector('[data-explanation]').textContent = isGenuine
        ? 'This matches the appointment you booked last week.'
        : isIRS
            ? 'On the real IRS site, you can check your account or find official contact information. This practice page does not ask for a login.'
            : 'Maine DHHS lists this number for eligibility, applications, and changes. Check the official contact page for current details.';
    deviceScreen.querySelector('[data-contact-info]').textContent = isGenuine
        ? 'Annual checkup · Tomorrow at 10:30 AM · Status: Confirmed'
        : isIRS
            ? 'You reached the site independently, not through the email.'
            : 'Maine DHHS: 1-855-797-4357 · TTY 711';
    deviceScreen.querySelector('[data-action="verified"]').textContent = isGenuine
        ? 'Done (practice)'
        : isIRS ? 'Continue to account (practice)' : 'Call Maine DHHS (practice)';
}

function renderScamPage(current) {
    caseHadMistake = true;
    openedSuspiciousLink = true;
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

function advanceCase() {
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
}

function showMistake(message, retryAction = showStage) {
    caseFeedback.hidden = true;
    showPhoneDialog('What could happen?', message, 'Retry this scenario', () => {
        deviceStatus.hidden = true;
        retryAction();
        caseDevice.focus();
    }, 'Next scenario', advanceCase);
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
    const current = scamCases[caseIndex];
    const stage = current.stages[choiceStage];
    const choice = stage.choices[index];
    lastChoiceWasSafe = Boolean(choice.safe);
    if (!lastChoiceWasSafe) caseHadMistake = true;

    if (!lastChoiceWasSafe) {
        deviceStatus.hidden = true;
        showMistake(choice.feedback);
        return;
    }

    if (lastChoiceWasSafe && choiceStage === 0) {
        callActive = false;
        stageIndex = 1;
        updateGuide();
        showStage();
        if (openedSuspiciousLink) {
            const address = current.scamUrl ? new URL(current.scamUrl).host : 'the suspicious page';
            deviceStatus.textContent = `You left ${address}. Do not enter information on a page reached through an unexpected message. Now verify independently.`;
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
    feedbackTitle.textContent = 'Good choice';
    feedbackText.textContent = choice.feedback;
    continueButton.textContent = caseIndex === scamCases.length - 1 ? 'See results' : 'Next scenario';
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
    if (button.dataset.action === 'scam-link' && stageIndex === 0) {
        renderScamPage(scamCases[caseIndex]);
        return;
    }
    if (button.dataset.choice !== undefined) {
        const index = Number(button.dataset.choice);
        choose(index, stageIndex);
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
        const current = scamCases[caseIndex];
        const index = current.genuine ? 0 : current.kind === 'social' ? 0 : 1;
        if (current.genuine || current.kind === 'email') {
            choose(index, 1);
        } else {
            showPhoneDialog('Call Maine DHHS?', 'This is a practice call. No real call will be placed.', 'Call', () => choose(index, 1));
        }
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
    if (form.dataset.form === 'scam-info') {
        form.reset();
        caseHadMistake = true;
        showMistake('On a real scam page, information entered here could be sent to criminals and misused. This practice form clears your entry immediately and never saves or sends it.', () => showStage());
        return;
    }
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
    const current = scamCases[caseIndex];
    const expected = current.officialDomain || (current.kind === 'email' ? 'irs.gov' : 'maine.gov');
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
    advanceCase();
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
