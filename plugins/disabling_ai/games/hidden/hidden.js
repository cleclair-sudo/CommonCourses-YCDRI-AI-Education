// Spot the Hidden AI - pretend screens with AI tucked in among normal stuff.
// Anything with data-id is tappable. spots[id].ai says if it's AI or a decoy.

const SCENES = [
    {
        app: 'Google Search',
        url: 'google.com/search?q=when+to+plant+tulips+in+maine',
        html: `
        <div class="g-top"><b class="g-logo">Google</b><div class="g-box">when to plant tulips in maine</div></div>
        <div class="g-tabs"><span class="on">All</span><span data-id="aimode">✦ AI Mode</span><span>Images</span><span>Videos</span><span>News</span><span>More ▾</span></div>
        <div class="g-ov" data-id="overview">
            <p class="g-ov-h">✦ AI Overview</p>
            <p>Plant tulip bulbs in Maine from late September to October, about 6 weeks before the ground freezes. Plant them 6-8 inches deep in well-drained soil...</p>
            <p class="g-more">Show more ⌄</p>
        </div>
        <div class="g-res" data-id="ad"><small>Sponsored · bulbshop.com</small><a>Tulip Bulbs 50% Off - Free Shipping</a><p>Huge selection of fall bulbs. Order today.</p></div>
        <div class="g-res" data-id="ext"><small>extension.umaine.edu</small><a>Planting Bulbs for Spring Color - UMaine Extension</a><p>In Maine, plant spring-flowering bulbs in the fall once soil temperatures cool...</p></div>
        <div class="g-res" data-id="paa"><b>People also ask</b><p>How late can you plant tulips in Maine? ⌄</p><p>Do tulips come back every year? ⌄</p></div>`,
        spots: {
            overview: { ai: true, name: 'AI Overview',
                what: 'This summary at the top was written by Google\'s AI, not a person. It can be wrong and doesn\'t always say where it got its info.',
                off: 'You can\'t turn it off, but you can skip it: after you search, tap "More" then "Web" for plain links only. Or scroll right past it.' },
            aimode: { ai: true, name: 'AI Mode tab',
                what: 'This tab turns your search into a chat with Google\'s AI.',
                off: 'Just don\'t tap it. Stay on "All" or "Web".' },
            ad: { ai: false, text: 'Not AI - that\'s an ad. "Sponsored" means a company paid to be there.' },
            ext: { ai: false, text: 'Not AI - a regular link to a real website (this one\'s from the University of Maine).' },
            paa: { ai: false, text: 'Not AI - these are questions other people often search. Tapping one shows a regular website.' }
        }
    },
    {
        app: 'Gmail',
        url: 'mail.google.com',
        html: `
        <div class="gm-top"><b>✉️ Gmail</b><div class="gm-search">Search mail</div><span class="gm-gem" data-id="gemini">✦</span><span>⚙️</span></div>
        <div class="gm-mail">
            <div class="gm-subj"><h3>November events at the library</h3><span data-id="star">☆</span></div>
            <div class="gm-chip" data-id="summary">✦ Summarize this email</div>
            <p class="gm-from"><b>Town Library</b> &lt;events@library.org&gt;</p>
            <p>Hi friends! This month we have knitting circle on Tuesdays, a movie matinee on the 14th, and free tech help every Thursday at 10am...</p>
            <div class="gm-btns"><span data-id="reply">↩ Reply</span><span>↪ Forward</span></div>
            <div class="gm-compose"><span class="gm-ph">Write your reply...</span><span class="gm-hmw" data-id="helpwrite">✏️✦ Help me write</span></div>
        </div>`,
        spots: {
            summary: { ai: true, name: '"Summarize this email" button',
                what: 'Gemini, Google\'s AI, reads your email and writes a short version. To do that it has to read your mail.',
                off: 'Gmail settings (the gear icon) → "See all settings" → General → find "Smart features" and uncheck it → Save Changes at the bottom.' },
            gemini: { ai: true, name: 'The sparkle ✦ button (Gemini)',
                what: 'Opens a Gemini AI side panel that can search and read through your email.',
                off: 'Same switch: turning off "Smart features" in Gmail settings removes it.' },
            helpwrite: { ai: true, name: '"Help me write"',
                what: 'AI writes your email for you. The person you\'re writing to won\'t know it wasn\'t you.',
                off: 'Ignore it and just type. Turning off "Smart features" removes it too.' },
            star: { ai: false, text: 'Not AI - the star just marks an email as important so you can find it later.' },
            reply: { ai: false, text: 'Not AI - this is the regular Reply button.' }
        }
    },
    {
        app: 'iPhone Lock Screen',
        url: 'Your iPhone - lock screen',
        html: `
        <div class="ls">
            <div class="ls-time"><span>Friday, November 21</span><b>9:41</b></div>
            <div class="ls-note" data-id="prio"><b>✦ Priority</b><p>💊 Pharmacy: Your prescription is ready for pickup.</p></div>
            <div class="ls-note" data-id="sum"><b>💬 Messages <span>✦ Summary</span></b><p>Linda says dinner moved to 6; Tom asked about the car; 3 more messages</p></div>
            <div class="ls-note" data-id="text"><b>💬 Messages · now</b><p>Mike: Running 5 min late, save me a seat!</p></div>
            <div class="ls-btns"><span data-id="flash">🔦</span><span>📷</span></div>
        </div>`,
        spots: {
            sum: { ai: true, name: 'Notification summaries',
                what: 'Apple Intelligence reads your messages and summarizes them in one line. It gets things wrong sometimes - Apple even paused news summaries after they made up headlines.',
                off: 'Settings → Notifications → Summarize Notifications → turn it off.' },
            prio: { ai: true, name: '"Priority" notifications',
                what: 'AI guesses which notifications matter most and moves them to the top. It may guess wrong and bury something important.',
                off: 'Settings → Notifications → Prioritize Notifications → turn it off.' },
            text: { ai: false, text: 'Not AI - a regular text message, shown exactly as Mike wrote it.' },
            flash: { ai: false, text: 'Not AI - that\'s the flashlight button.' }
        }
    },
    {
        app: 'Facebook',
        url: 'facebook.com',
        html: `
        <div class="fb-top"><b class="fb-logo">f</b><div class="fb-search" data-id="search">🔍 Ask Meta AI or Search Facebook</div></div>
        <div class="fb-post">
            <p class="fb-who"><b>Your cousin Linda</b> · 2h</p>
            <p>Look at the size of this pumpkin from the garden!</p>
            <div class="fb-img">Photo of a pumpkin</div>
            <div class="fb-acts"><span data-id="like">👍 Like</span><span>💬 Comment</span><span>↗ Share</span></div>
        </div>
        <div class="fb-post">
            <p class="fb-who"><b>Coastal Maine Views</b> · Follow</p>
            <p>Sunset over the lighthouse tonight! Share if you love Maine!</p>
            <div class="fb-img sunset">Photo of a sunset<span class="fb-label" data-id="label">AI info</span></div>
            <p class="fb-meta" data-id="askmeta">✦ Ask Meta AI: "Where is this lighthouse?"</p>
        </div>
        <div class="fb-post" data-id="sponsored"><p class="fb-who"><b>Hometown Hardware</b> · Sponsored</p><p>Snow shovels in stock!</p></div>`,
        spots: {
            search: { ai: true, name: '"Ask Meta AI" search bar',
                what: 'Facebook\'s search bar is also an AI chatbot. Typing a question here may send it to Meta AI instead of searching.',
                off: 'It can\'t be switched off. Type a person\'s or page\'s name and pick from the list that pops up - don\'t pick the ✦ Meta AI option.' },
            label: { ai: true, name: '"AI info" label',
                what: 'This tag means the picture was made or changed with AI. That lighthouse sunset may not be real!',
                off: 'Nothing to turn off - but look for this tag before you believe or share a photo. Not every fake gets one.' },
            askmeta: { ai: true, name: '"Ask Meta AI" under a post',
                what: 'Suggested questions that open a chat with Meta\'s AI.',
                off: 'Just scroll past. In Messenger you can mute the Meta AI chat: open it, tap its name at the top, tap Mute.' },
            like: { ai: false, text: 'Not AI - just the Like button.' },
            sponsored: { ai: false, text: 'Not AI - "Sponsored" means it\'s an ad that a business paid for.' }
        }
    },
    {
        app: 'YouTube',
        url: 'youtube.com/watch?v=apple-pie',
        html: `
        <div class="yt-top"><b class="yt-logo">▶ YouTube</b><div class="yt-search">Search</div></div>
        <div class="yt-vid">Video of an apple pie<span class="yt-dub" data-id="dub">🔊 Auto-dubbed</span></div>
        <h3 class="yt-title">Grandma's 1950s Apple Pie - The Secret Is the Crust!</h3>
        <div class="yt-row">
            <b>Baking with Bev</b><span class="yt-sub" data-id="sub">Subscribe</span>
            <span class="yt-pill" data-id="thumbs">👍 4.2K</span><span class="yt-pill" data-id="ask">✦ Ask</span>
        </div>
        <div class="yt-desc" data-id="synth">
            <p>812K views · 3 days ago</p>
            <p class="yt-flag"><b>Altered or synthetic content</b><br>Sound or visuals were significantly edited or digitally generated.</p>
        </div>`,
        spots: {
            ask: { ai: true, name: '"Ask" button',
                what: 'Opens Google\'s AI to answer questions about the video or summarize it.',
                off: 'Just don\'t tap it. It can\'t be turned off.' },
            synth: { ai: true, name: '"Altered or synthetic content" label',
                what: 'The person who posted this says parts were made or changed with AI. "Grandma" might not be real!',
                off: 'Nothing to turn off - but be skeptical. Tap "...more" under any video to check for this label.' },
            dub: { ai: true, name: '"Auto-dubbed" voice',
                what: 'AI translated the video and made a fake voice to read it. It\'s not the real person talking.',
                off: 'Tap the gear icon on the video → Audio track → pick "original".' },
            sub: { ai: false, text: 'Not AI - Subscribe just means you\'ll see more from this channel.' },
            thumbs: { ai: false, text: 'Not AI - the Like button and how many people liked it.' }
        }
    },
    {
        app: 'Amazon',
        url: 'amazon.com/heated-throw-blanket',
        html: `
        <div class="az-top"><b class="az-logo">amazon</b><div class="az-search">Search Amazon</div><span class="az-rufus" data-id="rufus">✦ Rufus</span><span>🛒</span></div>
        <div class="az-prod">
            <div class="az-img">Photo of a blanket</div>
            <div>
                <h3>Heated Throw Blanket, 50" x 60", 6 Heat Settings</h3>
                <p class="az-stars" data-id="stars">★★★★☆ 4.4 (12,381 ratings)</p>
                <p class="az-price">$39.99</p>
                <span class="az-cart" data-id="cart">Add to Cart</span>
            </div>
        </div>
        <div class="az-says" data-id="says">
            <b>Customers say</b>
            <p>Customers like the warmth and softness of this blanket. Some mention the controller stops working after a few months...</p>
            <small>✦ AI-generated from the text of customer reviews</small>
        </div>
        <div class="az-rev" data-id="review"><b>Top reviews</b><p>★★★★★ <b>Dot from Saco</b>: "Keeps me toasty in my recliner. Auto shut-off is a nice touch."</p></div>`,
        spots: {
            rufus: { ai: true, name: 'Rufus',
                what: 'Amazon\'s AI shopping helper. It answers questions about products, but it\'s built to help you buy.',
                off: 'It can\'t be turned off. Use the regular search box and read the product page yourself.' },
            says: { ai: true, name: '"Customers say" summary',
                what: 'AI read the reviews and wrote this summary - see the small print at the bottom. It can miss important complaints.',
                off: 'Scroll down to "Top reviews" to read what real people actually wrote.' },
            stars: { ai: false, text: 'Not AI - the stars are the average of ratings real shoppers gave.' },
            cart: { ai: false, text: 'Not AI - just the Add to Cart button.' },
            review: { ai: false, text: 'Not AI - a review written by a real customer. These are worth reading!' }
        }
    },
    {
        app: 'Patient Portal',
        url: 'myhealth-portal.org',
        html: `
        <div class="pt-top"><b>🏥 MyHealth Portal</b><span>Hi, Margaret</span></div>
        <div class="pt-grid">
            <div class="pt-card" data-id="results"><b>🧪 Test Results</b><p>1 new result</p></div>
            <div class="pt-card" data-id="bill"><b>💳 Pay My Bill</b><p>$0.00 due</p></div>
        </div>
        <div class="pt-card wide">
            <b>📅 Upcoming visit</b><p>Dr. Patel · Tue, Dec 2 · 10:30 AM</p>
            <label class="pt-check" data-id="scribe">☑ I agree my visit may be recorded by an <b>ambient AI assistant</b> to help write my visit notes.</label>
        </div>
        <div class="pt-card wide" data-id="msg">
            <b>✉️ Message from Dr. Patel's office</b>
            <p>Hi Margaret, your blood pressure readings look stable. Keep taking your medication as prescribed and...</p>
            <small>This message was drafted with help from AI and reviewed by your care team.</small>
        </div>
        <div class="pt-bot" data-id="bot">💬 Not sure where to go? Ask our virtual assistant</div>`,
        spots: {
            scribe: { ai: true, name: 'AI note-taker at your visit',
                what: 'An AI listens to you and your doctor talk, then writes up the visit notes.',
                off: 'You can say no! Uncheck the box, or tell the doctor at the start: "Please don\'t use the AI recorder." You still get the same care.' },
            msg: { ai: true, name: 'AI-drafted message',
                what: 'Some offices let AI write the first draft of replies to your questions. See the small print at the bottom.',
                off: 'You can\'t turn it off. If a reply seems off or doesn\'t answer your question, call the office and ask for a person.' },
            bot: { ai: true, name: 'Virtual assistant chat',
                what: 'A chatbot, not a nurse. It can\'t examine you and may give wrong advice.',
                off: 'Skip it. Call your doctor\'s office or nurse line. For an emergency, call 911.' },
            results: { ai: false, text: 'Not AI - your actual test results from the lab.' },
            bill: { ai: false, text: 'Not AI - just the bill pay page.' }
        }
    },
    {
        app: 'Bank Website',
        url: 'hometownbank.com/accounts',
        html: `
        <div class="bk-top"><b>🏦 Hometown Bank</b><span>Sign out</span></div>
        <div class="bk-bal" data-id="bal"><small>Checking ••4821</small><b>$2,314.56</b></div>
        <div class="bk-row"><span class="bk-btn" data-id="xfer">Transfer</span><span class="bk-btn">Pay bills</span><span class="bk-btn">Deposit</span></div>
        <div class="bk-promo" data-id="voice"><b>🎙️ Set up Voice ID</b><p>Use your voice as your password when you call us. Faster than a PIN!</p></div>
        <p class="bk-call" data-id="call">Questions? Call us: 1-800-555-0100 · Mon-Fri 8am-8pm</p>
        <div class="bk-chat" data-id="penny">💬 Hi! I'm <b>Penny</b>, your virtual assistant. How can I help?</div>`,
        spots: {
            penny: { ai: true, name: '"Penny" the virtual assistant',
                what: 'A friendly name, but it\'s an AI chatbot - not a person.',
                off: 'Type "agent" or "representative" to get a real person, or call the number on the back of your card.' },
            voice: { ai: true, name: 'Voice ID',
                what: 'AI recognizes your voice to let you in. Scammers can now copy voices with AI from a short clip.',
                off: 'Skip it. Stick with a PIN or password. If you already set it up, call the bank and ask them to turn it off.' },
            bal: { ai: false, text: 'Not AI - that\'s just your account balance.' },
            xfer: { ai: false, text: 'Not AI - a regular Transfer button.' },
            call: { ai: false, text: 'Not AI - a phone number with real people on the other end.' }
        }
    },
    {
        app: 'Microsoft Word',
        url: 'Letter to the editor.docx',
        html: `
        <div class="wd-ribbon"><span>File</span><span class="on">Home</span><span>Insert</span><span>Layout</span><span>Review</span>
            <span class="wd-copi" data-id="copilot">✦ Copilot</span></div>
        <div class="wd-tools"><b data-id="bold">B</b><i>I</i><u>U</u><span>Calibri ▾</span><span>12 ▾</span></div>
        <div class="wd-doc">
            <p>To the Editor,</p>
            <p>I am <span class="wd-typo" data-id="typo">writting</span> to say how much our town library means to me and my neighbors. <span class="wd-icon" data-id="margin">✦</span></p>
            <p class="wd-draft" data-id="draft">✦ Draft with Copilot - describe what you'd like to write</p>
        </div>`,
        spots: {
            copilot: { ai: true, name: 'Copilot button',
                what: 'Microsoft\'s AI. It can write, rewrite or summarize your document.',
                off: 'File → Options → Copilot → uncheck "Enable Copilot" → OK, then close and reopen Word. (On a Mac: Word menu → Preferences → Copilot.)' },
            margin: { ai: true, name: 'The little ✦ icon next to your writing',
                what: 'Pops up to offer AI rewrites of the sentence you just typed.',
                off: 'Turning off Copilot (File → Options → Copilot) gets rid of it.' },
            draft: { ai: true, name: '"Draft with Copilot"',
                what: 'Shows up on a blank line and offers to write the rest of your letter with AI.',
                off: 'Just start typing and it goes away. Turning off Copilot removes it for good.' },
            bold: { ai: false, text: 'Not AI - the B button makes text bold.' },
            typo: { ai: false, text: 'Not AI - the red squiggle is a spell check. It compares your words to a dictionary.' }
        }
    },

    // ---- expert screens: no sparkles, no "AI" in the name. much sneakier ----
    {
        app: 'Text Messages',
        hard: true,
        url: 'Messages - Linda (sister)',
        html: `
        <div class="tx-top"><span>‹</span><b>Linda (sister)</b><span>📞</span></div>
        <div class="tx-thread">
            <div class="tx-in" data-id="msg">Are you still coming Sunday? Mom wants to know if you're bringing the pie.</div>
            <div class="tx-out">Yes! Apple or pumpkin?</div>
            <div class="tx-meta" data-id="read">Read 2:15 PM</div>
            <div class="tx-in">Pumpkin please!! And bring the good whipped cream.</div>
            <div class="tx-chips" data-id="smart"><span>Sounds good!</span><span>Will do!</span><span>Love you!</span></div>
        </div>
        <div class="tx-bar"><span data-id="cam">📷</span><span class="tx-box">Text message</span><span class="tx-pen" data-id="rewrite">🖊️</span><span>🎤</span></div>`,
        spots: {
            smart: { ai: true, name: 'Suggested replies',
                what: 'AI reads your conversation and guesses what you might say. One tap sends it like you typed it yourself.',
                off: 'In your Messages app settings, look for "Suggestions", "Smart Reply" or "Suggest replies" and turn it off.' },
            rewrite: { ai: true, name: 'The little pen in the typing bar',
                what: 'Rewrites your text in a different "style" using AI (Google calls it Magic Compose, Samsung calls it Writing assist). Your words get sent to the AI to do it.',
                off: 'In Messages settings, look for "Magic Compose", "Writing assist" or "Writing tools" and switch it off. Or just never tap the pen.' },
            msg: { ai: false, text: 'Not AI - a message Linda typed herself.' },
            read: { ai: false, text: 'Not AI - "Read" just means Linda opened your message.' },
            cam: { ai: false, text: 'Not AI - the camera button lets you send a photo.' }
        }
    },
    {
        app: 'Photos',
        hard: true,
        url: 'Photos - Library',
        html: `
        <div class="pt-top"><b>Photos</b><span data-id="recents">Recents ▾</span></div>
        <div class="pt-mem" data-id="memory"><b>Summer with the Grandkids</b><small>A movie made for you · with music</small></div>
        <p><b>People &amp; Pets</b></p>
        <div class="pt-faces" data-id="faces"><span>Person 1</span><span>Person 2</span><span>Person 3</span><span>Pet</span></div>
        <div class="pt-photo">Beach photo<small>Old Orchard Beach · Jul 12</small></div>
        <div class="pt-tools"><span data-id="crop">✂️ Crop</span><span>🎚️ Adjust</span><span data-id="clean">🩹 Clean Up</span><span data-id="fav">♡</span></div>`,
        spots: {
            memory: { ai: true, name: '"A movie made for you" (Memories)',
                what: 'AI picks your photos, guesses which moments matter, adds music and makes a slideshow - sometimes with photos you\'d rather not see again.',
                off: 'iPhone: Settings → Photos → turn off "Show Featured Content". Google Photos: your profile picture → Photos settings → Memories → turn them off.' },
            faces: { ai: true, name: 'People & Pets',
                what: 'AI scans every face in your photos and groups them by person. That\'s face recognition.',
                off: 'Google Photos: Photos settings → Privacy → turn off "Face Groups". On iPhone it stays on your phone and can\'t be switched off, but you can remove people from the album.' },
            clean: { ai: true, name: '"Clean Up" tool',
                what: 'Erases people or things from a photo, and AI paints in what it guesses was behind them. The photo no longer shows what really happened. (Google calls it Magic Eraser.)',
                off: 'Just don\'t tap it. And remember: if someone else\'s photo looks "too perfect", it may have been cleaned up.' },
            crop: { ai: false, text: 'Not AI - Crop just trims the edges, like scissors.' },
            fav: { ai: false, text: 'Not AI - the heart marks a photo as a favorite.' },
            recents: { ai: false, text: 'Not AI - your newest photos, in order.' }
        }
    },
    {
        app: 'News Website',
        hard: true,
        url: 'coastalgazette.com/news/library-hours',
        html: `
        <div class="nw-top"><b>The Coastal Gazette</b><span data-id="sub">Subscribe</span></div>
        <h2 class="nw-h">City council approves longer library hours</h2>
        <p class="nw-by" data-id="byline">By Sarah Thompson, Staff Reporter · Nov 18</p>
        <div class="nw-listen" data-id="listen">▶ Listen to this article · 4 min</div>
        <div class="nw-key" data-id="keys"><b>Key points</b>
            <ul><li>Library open until 8pm on weekdays</li><li>Starts in January</li><li>Council voted 5-2</li></ul>
            <small>Generated with AI and reviewed by an editor</small></div>
        <div class="nw-photo" data-id="photo">Photo of the library<small>The library on Main Street. Photo: Sarah Thompson</small></div>
        <p>The council voted 5-2 Tuesday to keep the library open later on weekdays, after dozens of residents spoke in favor...</p>
        <div class="nw-ask" data-id="ask">💬 Have a question about this story? <u>Ask us</u></div>
        <p class="nw-com" data-id="comments">💬 Comments (42)</p>`,
        spots: {
            listen: { ai: true, name: '"Listen to this article"',
                what: 'That voice is almost always computer-generated - AI reading the words, not a person.',
                off: 'Skip it and read the article yourself.' },
            keys: { ai: true, name: '"Key points" summary',
                what: 'AI wrote this. See the tiny gray print at the bottom? Always look for small notes like "Generated with AI".',
                off: 'Skip the summary and read the real article - summaries can leave out or mix up facts.' },
            ask: { ai: true, name: '"Ask us" box',
                what: 'Looks like "contact us", but it opens an AI chatbot that answers from old articles. It can get facts wrong.',
                off: 'To reach a real person, look for "Contact us" at the very bottom of the page or the newsroom phone number.' },
            byline: { ai: false, text: 'Not AI - the name of the real reporter who wrote the story.' },
            photo: { ai: false, text: 'Not AI - a real photo, and the caption says who took it.' },
            sub: { ai: false, text: 'Not AI - Subscribe means paying for the paper.' },
            comments: { ai: false, text: 'Not AI - comments from other readers.' }
        }
    }
];

const QUICK_SCENE_APPS = [
    'Google Search',
    'Gmail',
    'iPhone Lock Screen',
    'Facebook',
    'Patient Portal'
];

const QUIZ = {
    'Google Search': { q: 'What\'s the quickest way to get plain Google results without the AI summary?',
        opts: ['Tap "More" then "Web"', 'Tap "AI Mode"', 'Restart the computer'],
        why: 'The "Web" filter shows plain links only - no AI Overview.' },
    'Gmail': { q: 'Which Gmail setting turns off the AI features?',
        opts: ['Smart features', 'Undo send', 'Dark mode'],
        why: 'Settings ⚙️ → See all settings → uncheck "Smart features".' },
    'iPhone Lock Screen': { q: 'A summary on your lock screen says "Tom crashed the car." What should you do?',
        opts: ['Open the real message and read it', 'Panic and call 911', 'Trust the summary'],
        why: 'Summaries are often wrong. Tom may have said "I almost crashed the cart at the store!"' },
    'Facebook': { q: 'A gorgeous photo has an "AI info" tag. What does that mean?',
        opts: ['It was made or changed with AI', 'A pro photographer took it', 'Facebook checked that it\'s real'],
        why: 'The tag means AI was involved - the scene might not exist at all.' },
    'YouTube': { q: 'A video says "Altered or synthetic content." What does that mean?',
        opts: ['Parts of it were made or changed with AI', 'It\'s in high quality', 'It\'s an ad'],
        why: 'Be skeptical of what you see and hear in that video.' },
    'Amazon': { q: 'Where do you find what real shoppers actually wrote?',
        opts: ['"Top reviews"', '"Customers say"', 'Ask Rufus'],
        why: '"Customers say" is written by AI. "Top reviews" are the real people.' },
    'Patient Portal': { q: 'Your doctor wants to use an AI note-taker at your visit. Can you say no?',
        opts: ['Yes - it\'s your choice', 'No, it\'s required by law', 'Only if you pay extra'],
        why: 'You can always say no, and you\'ll get the same care.' },
    'Bank Website': { q: 'The bank\'s chatbot keeps going in circles. What do you type?',
        opts: ['"agent" or "representative"', '"HELP ME NOW!!!"', 'Your account password'],
        why: 'Those words usually get you passed to a real person. Never type your password in a chat.' },
    'Microsoft Word': { q: 'Where do you turn off Copilot in Word on a Windows computer?',
        opts: ['File → Options → Copilot', 'Home → Bold', 'Review → Spelling'],
        why: 'Uncheck "Enable Copilot", click OK, then close and reopen Word.' },
    'Photos': { q: 'A friend\'s photo of a busy beach shows nobody else on it. What might have happened?',
        opts: ['AI erased the people and filled in the gap', 'Everyone went home', 'The camera was broken'],
        why: 'Tools like "Clean Up" and "Magic Eraser" change what a photo shows. Photos aren\'t always proof anymore.' },
    'News Website': { q: 'How can you tell a news summary was written by AI?',
        opts: ['Look for small print like "Generated with AI"', 'It uses bullet points', 'It\'s in bold'],
        why: 'Many sites label AI content, but the label is often tiny and gray.' }
};

const RANKS = [
    [0.9, 'Excellent work', 'You found nearly all the AI features.'],
    [0.7, 'Well done', 'You found most of the AI features.'],
    [0.45, 'Good work', 'You found several AI features.'],
    [0, 'Keep practicing', 'The list below can help you recognize these features.']
];

const shuffle = a => a.map(x => [Math.random(), x]).sort((p, q) => p[0] - q[0]).map(p => p[1]);

class Hunt {
    constructor() {
        this.$ = id => document.getElementById(id);
        this.mode = 'quick';
        this.scenes = SCENES;
        this.$('goBtn').onclick = e => this.start(e.detail === 0, 'quick');
        this.$('goAllBtn').onclick = e => this.start(e.detail === 0, 'all');
        this.$('againBtn').onclick = e => this.start(e.detail === 0, this.mode);
        this.$('giveBtn').onclick = e => this.giveUp(e.detail === 0);
        this.$('nextBtn').onclick = e => this.stage === 'found' && this.hasQuiz
            ? this.quiz(e.detail === 0) : this.next(e.detail === 0);
        this.$('page').addEventListener('click', e => this.tap(e));
        this.$('page').addEventListener('keydown', e => {
            if (e.key !== 'Enter' && e.key !== ' ') return;
            const target = e.target.closest('[data-id]');
            if (!target || this.stage !== 'hunt') return;
            e.preventDefault();
            target.click();
        });
        this.$('quiz').addEventListener('click', e => this.answer(e));
    }

    start(focus, mode) {
        this.mode = mode;
        this.scenes = mode === 'quick'
            ? QUICK_SCENE_APPS.map(app => SCENES.find(scene => scene.app === app))
            : SCENES;
        this.n = 0;
        this.pts = 0;
        this.found = 0;   // found on their own
        this.total = 0;
        this.stars = [];
        this.$('intro').hidden = true;
        this.$('finish').hidden = true;
        this.$('hunt').hidden = false;
        this.load(focus);
    }

    load(focus) {
        const s = this.sc = this.scenes[this.n];
        this.got = new Set();
        this.foundOnScreen = 0;
        this.gaveUp = false;
        this.stage = 'hunt';
        this.ais = Object.keys(s.spots).filter(k => s.spots[k].ai);
        this.total += this.ais.length;
        this.$('sceneNum').textContent = `Screen ${this.n + 1} of ${this.scenes.length}: ${s.app}${s.hard ? ' - Expert' : ''}`;
        this.$('sceneTask').textContent = s.hard
            ? `Expert screen! No sparkles here - the AI hides behind friendly names. Find the ${this.ais.length} hidden AI features.`
            : `Find the ${this.ais.length} hidden AI features. Tap anything you think is AI.`;
        this.$('url').textContent = s.url;
        this.$('page').innerHTML = s.html;
        const iconLabels = {
            'Gmail:gemini': 'Sparkle button',
            'Gmail:star': 'Star',
            'iPhone Lock Screen:flash': 'Flashlight',
            'Microsoft Word:bold': 'Bold',
            'Microsoft Word:margin': 'Sparkle in document margin',
            'Text Messages:cam': 'Camera',
            'Text Messages:rewrite': 'Pen button',
            'Photos:fav': 'Favorite'
        };
        this.$('page').querySelectorAll('[data-id]').forEach(target => {
            target.tabIndex = 0;
            target.setAttribute('role', 'button');
            const label = iconLabels[`${s.app}:${target.dataset.id}`];
            if (label) target.setAttribute('aria-label', label);
        });
        this.$('page').scrollTop = 0;
        this.$('fb').hidden = true;
        this.$('quiz').hidden = true;
        this.$('giveBtn').hidden = false;
        this.$('nextBtn').hidden = true;
        this.dots();
        if (focus) this.$('sceneTask').focus();
    }

    dots() {
        this.$('dots').textContent = `${this.foundOnScreen} of ${this.ais.length}`;
        this.$('pts').textContent = this.pts;
    }

    say(html, ok) {
        const f = this.$('fb');
        f.hidden = false;
        f.className = 'hd-fb ' + (ok ? 'yes' : 'no');
        f.innerHTML = html;
    }

    // little floating "+100" where they tapped
    pop(e, txt, bad) {
        const p = document.createElement('span');
        p.className = 'hd-pop' + (bad ? ' bad' : '');
        p.textContent = txt;
        const rect = e.target.getBoundingClientRect();
        p.style.left = (e.detail === 0 ? rect.left : e.clientX) + 'px';
        p.style.top = (e.detail === 0 ? rect.top : e.clientY) + 'px';
        document.body.appendChild(p);
        setTimeout(() => p.remove(), 1000);
    }

    mark(id, missed) {
        const el = this.$('page').querySelector(`[data-id="${id}"]`);
        if (el) el.classList.add(missed ? 'missed' : 'found');
        this.got.add(id);
    }

    tap(e) {
        if (this.stage !== 'hunt') return;
        const el = e.target.closest('[data-id]');
        if (!el) return;
        const id = el.dataset.id, sp = this.sc.spots[id];
        if (!sp) return;

        if (!sp.ai) {
            this.say(`<b>Not AI.</b> ${sp.text}`, false);
            return;
        }
        if (this.got.has(id)) return;

        this.found++;
        this.foundOnScreen++;
        this.pts += 100;
        this.pop(e, '+100');
        this.mark(id);
        this.dots();
        this.say(`<b>Found it: ${sp.name}</b><p>${sp.what}</p><p><b>How to avoid it:</b> ${sp.off}</p>`, true);
        if (this.ais.every(k => this.got.has(k))) this.done(e.detail === 0);
    }

    giveUp(focus) {
        const left = this.ais.filter(k => !this.got.has(k));
        this.gaveUp = true;
        left.forEach(k => this.mark(k, true));
        this.dots();
        this.say(`<b>Here's what was left:</b>` + left.map(k => {
            const sp = this.sc.spots[k];
            return `<p><b>${sp.name}</b> - ${sp.what} <br><i>How to avoid it:</i> ${sp.off}</p>`;
        }).join(''), true);
        this.done(focus);
    }

    done(focus) {
        // Full self-discovery earns 3 stars; showing the remaining answers earns 1.
        const st = this.gaveUp ? 1 : 3;
        this.stars.push(st);
        this.hasQuiz = !!QUIZ[this.sc.app] && Math.random() < 0.25;
        this.stage = this.hasQuiz ? 'found' : 'ready';
        this.$('sceneTask').innerHTML = `${this.gaveUp ? 'Screen done!' : 'You found them all!'} <span class="hd-stars">${'⭐'.repeat(st)}${'☆'.repeat(3 - st)}</span>`;
        this.$('giveBtn').hidden = true;
        this.$('nextBtn').hidden = false;
        const nextLabel = this.n < this.scenes.length - 1 ? 'Next screen →' : 'See my results →';
        this.$('nextBtn').textContent = this.hasQuiz ? '🧠 Pop quiz →' : nextLabel;
        this.$('page').querySelectorAll('[data-id]').forEach(target => { target.tabIndex = -1; });
        if (focus) this.$('nextBtn').focus();
    }

    quiz(focus) {
        const q = QUIZ[this.sc.app];
        if (!q) return this.next(focus);
        this.stage = 'quiz';
        this.$('fb').hidden = true;
        this.$('nextBtn').hidden = true;
        this.$('quiz').hidden = false;
        this.$('quiz').innerHTML = `<p class="hd-q">${q.q}</p>` +
            shuffle(q.opts.map((o, i) => [o, i])).map(([o, i]) =>
                `<button class="hd-opt" data-ok="${i === 0}">${o}</button>`).join('') +
            '<p class="hd-why" id="why" role="status" hidden></p>';
        if (focus) this.$('quiz').querySelector('.hd-opt').focus();
    }

    answer(e) {
        const b = e.target.closest('.hd-opt');
        if (!b || this.stage !== 'quiz') return;
        const ok = b.dataset.ok === 'true';
        this.stage = 'quizzed';
        this.$('quiz').querySelectorAll('.hd-opt').forEach(o => {
            o.disabled = true;
            if (o.dataset.ok === 'true') o.classList.add('right');
        });
        if (ok) { this.pts += 50; this.pop(e, '+50'); }
        else b.classList.add('wrong');
        this.dots();
        const w = this.$('why');
        w.hidden = false;
        w.innerHTML = `<b>${ok ? 'Right! +50' : 'Not quite.'}</b> ${QUIZ[this.sc.app].why}`;
        this.$('nextBtn').hidden = false;
        this.$('nextBtn').textContent = this.n < this.scenes.length - 1 ? 'Next screen →' : 'See my results →';
        if (e.detail === 0) this.$('nextBtn').focus();
    }

    next(focus) {
        this.n++;
        if (this.n < this.scenes.length) return this.load(focus);

        const got = this.stars.reduce((a, b) => a + b, 0), max = this.scenes.length * 3;
        const [, rank, blurb] = RANKS.find(r => got / max >= r[0]);
        this.$('hunt').hidden = true;
        this.$('finish').hidden = false;
        this.$('rank').textContent = rank;
        this.$('score').textContent = `${this.pts} points · ${got} of ${max} stars`;
        this.$('blurb').textContent = `You spotted ${this.found} of ${this.total} hidden AI features on your own. ${blurb}`;
        if (focus) this.$('rank').focus();
        this.$('sheet').innerHTML = this.scenes.map((s, i) =>
            `<div class="hd-sheet-app"><h3>${s.app} <span class="hd-stars">${this.stars[i]} of 3 stars</span></h3>${Object.values(s.spots).filter(x => x.ai)
                .map(x => `<p><b>${x.name}:</b> ${x.off}</p>`).join('')}</div>`).join('');
        if (typeof saveProgress === 'function') {
            saveProgress(courseId, 'module_3').catch(e => console.error('Failed to save progress:', e));
        }
    }
}

document.addEventListener('DOMContentLoaded', () => new Hunt());
