"""Not Open To AI - Course Plugin"""
from core.plugin_base import CoursePlugin


class DisablingAIPlugin(CoursePlugin):
    
    def get_id(self):
        return 'disabling_ai'
    
    def get_name(self):
        return 'Not Open To AI: Avoiding & Disabling'
    
    def get_games(self):
        return {'/game/phone-ai': 'phone/phone.html',
                '/game/hidden-ai': 'hidden/hidden.html',
                '/game/computer-ai': 'computer/computer.html',
                '/game/scam-spotter-no-ai': 'scams/scam-spotter.html'}

    def get_course(self):
        return {
            'id': 'disabling_ai',
            'title': 'Not Open To AI: Avoiding & Disabling',
            'subtitle': 'Know When to Turn It Off',
            'description': 'Turn off AI on your phone, spot where it\'s hiding in everyday apps, and build your own printable AI-free plan.',
            'color': '#4ECDC4',
            'icon': '🔌',
            'modules': [
                {
                    'id': 'module_1',
                    'title': 'Turn Off AI on Your Phone',
                    'icon': '📱',
                    'content': 'Pick your phone (iPhone, Samsung or another Android), practice on a pretend phone, then print the steps for your device.',
                    'activity_type': 'game',
                    'game_url': '/game/phone-ai',
                    'button_text': 'Start Practice'
                },
                {
                    'id': 'module_2',
                    'title': 'Turn Off AI on Your Computer',
                    'icon': '💻',
                    'content': 'Pick your computer (Windows, Mac or Chromebook), practice on a pretend screen, then print the steps for your device.',
                    'activity_type': 'game',
                    'game_url': '/game/computer-ai',
                    'button_text': 'Start Practice'
                },
                {
                    'id': 'module_3',
                    'title': 'Spot the Hidden AI',
                    'icon': '🔍',
                    'content': 'AI is built into apps you already use - even if you never asked for it. Hunt for it on 12 pretend screens (Google, Gmail, your iPhone, Facebook, YouTube, Amazon, a patient portal, a bank and Word, plus 3 expert screens: text messages, photos and a news site), earn points and stars, and learn how to skip it or switch it off.',
                    'activity_type': 'game',
                    'game_url': '/game/hidden-ai',
                    'button_text': 'Start Hunting'
                },
                {
                    'id': 'module_4',
                    'title': 'My AI-Free Plan',
                    'icon': '📝',
                    'content': 'Answer 14 quick questions about the phone, computer and apps you use and what worries you most. You\'ll get a printable plan showing exactly where to turn AI off, how to avoid it where you can\'t, and where to get help.',
                    'activity_type': 'self_assessment',
                    'plan_title': 'Your AI-Free Plan',
                    'questions': [
                        {'q': 'How do you feel about AI?', 'options': [
                            {'text': 'I want nothing to do with it', 'tags': ['lvl_strict']},
                            {'text': 'I don\'t trust it, but I can live with a little', 'tags': ['lvl_wary']},
                            {'text': 'I\'m not sure what to think yet', 'tags': ['lvl_unsure']},
                        ]},
                        {'q': 'What kind of cell phone do you have?', 'options': [
                            {'text': '🍎 iPhone', 'tags': ['off_iphone']},
                            {'text': '📱 Samsung', 'tags': ['off_samsung']},
                            {'text': '🤖 Another Android (Pixel, Motorola, OnePlus...)', 'tags': ['off_android']},
                            {'text': '☎️ A flip phone or basic phone', 'tags': ['info_basic']},
                            {'text': 'I don\'t have a cell phone', 'tags': []},
                        ]},
                        {'q': 'Which computers or tablets do you use?', 'multi': True, 'options': [
                            {'text': '🪟 Windows computer', 'tags': ['off_windows']},
                            {'text': '💻 Mac', 'tags': ['off_mac']},
                            {'text': '📲 iPad', 'tags': ['off_ipad']},
                            {'text': '🌐 Chromebook', 'tags': ['off_chromebook']},
                            {'text': 'None of these', 'tags': []},
                        ]},
                        {'q': 'Which email do you use?', 'multi': True, 'options': [
                            {'text': 'Gmail', 'tags': ['off_gmail']},
                            {'text': 'Outlook, Hotmail or Live', 'tags': ['off_outlook']},
                            {'text': 'Yahoo or AOL', 'tags': ['off_yahoo']},
                            {'text': 'Something else / I\'m not sure', 'tags': ['help_family']},
                            {'text': 'I don\'t use email', 'tags': []},
                        ]},
                        {'q': 'Which of these do you use?', 'multi': True, 'options': [
                            {'text': 'Facebook or Messenger', 'tags': ['off_meta']},
                            {'text': 'Instagram', 'tags': ['off_meta']},
                            {'text': 'WhatsApp', 'tags': ['off_meta']},
                            {'text': 'YouTube', 'tags': ['off_youtube']},
                            {'text': 'None of these', 'tags': []},
                        ]},
                        {'q': 'How do you usually search the internet?', 'options': [
                            {'text': 'Google (or Chrome)', 'tags': ['off_google']},
                            {'text': 'Microsoft Edge or Bing', 'tags': ['off_bing']},
                            {'text': 'DuckDuckGo', 'tags': ['info_ddg']},
                            {'text': 'I\'m not sure', 'tags': ['off_google']},
                            {'text': 'I don\'t search online', 'tags': []},
                        ]},
                        {'q': 'Do you have any of these at home?', 'multi': True, 'options': [
                            {'text': '🔵 Amazon Echo (Alexa)', 'tags': ['off_alexa']},
                            {'text': '🔴 Google Nest or Google Home speaker', 'tags': ['off_nest']},
                            {'text': '📺 A smart TV (Samsung, LG, Roku, Fire TV...)', 'tags': ['off_tv']},
                            {'text': 'None of these', 'tags': []},
                        ]},
                        {'q': 'Do you write letters or documents on the computer?', 'options': [
                            {'text': 'Yes, in Microsoft Word', 'tags': ['off_office']},
                            {'text': 'Yes, in Google Docs', 'tags': ['off_gdocs']},
                            {'text': 'Not really', 'tags': []},
                        ]},
                        {'q': 'What worries you most about AI?', 'multi': True, 'options': [
                            {'text': '🔒 My private info being collected', 'tags': ['worry_privacy']},
                            {'text': '🎭 Scams and fakes (fake voices, fake photos)', 'tags': ['worry_scams', 'safe_word']},
                            {'text': '❓ Getting wrong information', 'tags': ['worry_wrong']},
                            {'text': '🤝 Losing the human touch', 'tags': ['worry_human']},
                            {'text': '🌎 Energy and water use', 'tags': ['worry_env']},
                            {'text': '👪 My kids or grandkids relying on it', 'tags': ['worry_family']},
                        ]},
                        {'q': 'Where have you run into AI you didn\'t want?', 'multi': True, 'options': [
                            {'text': 'Customer service phone lines or chat bots', 'tags': ['avoid_bots']},
                            {'text': 'My doctor\'s office or patient portal', 'tags': ['avoid_health']},
                            {'text': 'My bank', 'tags': ['avoid_bank']},
                            {'text': 'Shopping websites', 'tags': ['avoid_shopping']},
                            {'text': 'Not sure / haven\'t noticed', 'tags': []},
                        ]},
                        {'q': 'Does your family have a secret code word for emergencies?', 'options': [
                            {'text': 'Yes', 'tags': ['safe_ok']},
                            {'text': 'No', 'tags': ['safe_word']},
                            {'text': 'What\'s that?', 'tags': ['safe_word']},
                        ]},
                        {'q': 'How do you like to get help with technology?', 'multi': True, 'options': [
                            {'text': 'In person at the library', 'tags': ['help_library']},
                            {'text': 'Calling a support line', 'tags': ['help_phone']},
                            {'text': 'Written steps I can follow', 'tags': ['help_print']},
                            {'text': 'A family member or friend', 'tags': ['help_family']},
                        ]},
                        {'q': 'Survey Question: How helpful was this survey for you?', 'options': [
                            {'text': 'Very helpful', 'tags': ['survey_very_helpful']},
                            {'text': 'Somewhat helpful', 'tags': ['survey_somewhat_helpful']},
                            {'text': 'Not very helpful', 'tags': ['survey_not_very_helpful']},
                            {'text': 'Not at all helpful', 'tags': ['survey_not_at_all_helpful']},
                        ]},
                        {'q': 'Survey Question: How would you rank your presenter? 1 being the best, 4 being the worst', 'options': [
                            {'text': '1 - Best', 'tags': ['survey_rank_1']},
                            {'text': '2', 'tags': ['survey_rank_2']},
                            {'text': '3', 'tags': ['survey_rank_3']},
                            {'text': '4 - Worst', 'tags': ['survey_rank_4']},
                        ]},
                    ],
                    'sections': [
                        {'id': 'off', 'title': 'Turn off AI features'},
                        {'id': 'avoid', 'title': 'Avoid AI features you can\'t turn off'},
                        {'id': 'worry', 'title': 'Things to keep in mind'},
                        {'id': 'help', 'title': 'Getting help'},
                    ],
                    'advice': {
                        'lvl_strict': {'sec': 'level', 'title': 'Firmly AI-free', 'text': 'You want AI out of your life. You can\'t remove it everywhere, but you can switch off most of it and steer around the rest. This plan shows you how.'},
                        'lvl_wary': {'sec': 'level', 'title': 'Cautious skeptic', 'text': 'You\'ll tolerate a little AI but you want control. Turn off what bugs you, and know how to reach a real person when you need one.'},
                        'lvl_unsure': {'sec': 'level', 'title': 'Still deciding', 'text': 'That\'s okay! Turning things off isn\'t permanent - every switch below can be turned back on later if you change your mind.'},

                        'off_iphone': {'sec': 'off', 'title': 'Your iPhone', 'steps': [
                            'Open Settings → Apple Intelligence & Siri → turn off Apple Intelligence → tap "Turn Off".',
                            'Settings → Notifications → Summarize Notifications → turn it off.',
                            'Don\'t see "Apple Intelligence"? Your iPhone is older than the 15 Pro and doesn\'t have it - nothing to do.']},
                        'off_samsung': {'sec': 'off', 'title': 'Your Samsung phone', 'steps': [
                            'Settings → Galaxy AI → open each feature (Call assist, Writing assist, Note assist...) and turn it off.',
                            'On the Galaxy AI page, turn ON "Process data only on device" so your info stays on your phone.',
                            'Settings → Advanced features → Side button → under "Press and hold" pick "Power off menu" so Gemini doesn\'t pop up.']},
                        'off_android': {'sec': 'off', 'title': 'Your Android phone', 'steps': [
                            'Settings → Apps → Default apps → Digital assistant app → Default digital assistant app → None.',
                            'Can\'t find it? Tap the search bar at the top of Settings and type "assistant" or "Gemini".']},
                        'info_basic': {'sec': 'off', 'title': 'Your basic phone', 'text': 'Flip phones generally have little or no AI built in. See the scam tips below for information about scam calls.'},
                        'off_windows': {'sec': 'off', 'title': 'Your Windows computer', 'steps': [
                            'Right-click the Copilot icon on the taskbar at the bottom → "Unpin from taskbar".',
                            'To remove it: Start → Settings → Apps → Installed apps → find Copilot → ⋯ → Uninstall.',
                            'If your computer ever asks about turning on "Recall" (it takes snapshots of your screen), say No.']},
                        'off_mac': {'sec': 'off', 'title': 'Your Mac', 'steps': [
                            'Apple menu (top left corner) → System Settings → Apple Intelligence & Siri → turn off Apple Intelligence.',
                            'Older Macs don\'t have it - if you don\'t see it, you\'re all set.']},
                        'off_ipad': {'sec': 'off', 'title': 'Your iPad', 'steps': [
                            'Settings → Apple Intelligence & Siri → turn off Apple Intelligence.',
                            'Settings → Notifications → Summarize Notifications → turn it off.']},
                        'off_chromebook': {'sec': 'off', 'title': 'Your Chromebook', 'text': 'Newer Chromebooks offer AI like "Help me write" when you right-click. Ignore those options, or open Settings, type "Help me" in the search bar and switch off what comes up.'},
                        'off_gmail': {'sec': 'off', 'title': 'Gmail', 'steps': [
                            'On a computer: Settings (the gear icon at the top right) → See all settings → General tab.',
                            'Find "Smart features" and uncheck it → scroll to the bottom → Save Changes.',
                            'Also find "Google Workspace smart features" → Manage → turn it off.',
                            'This removes "Summarize this email", "Help me write" and the Gemini ✦ button. (It also turns off automatic Promotions/Social tabs - that\'s normal.)']},
                        'off_outlook': {'sec': 'off', 'title': 'Outlook', 'text': 'Outlook shows Copilot buttons when you write or read email - just skip them. If you pay for Microsoft 365, see the Word section below for turning Copilot off in the Office apps.'},
                        'off_yahoo': {'sec': 'off', 'title': 'Yahoo / AOL Mail', 'text': 'Yahoo has added AI email summaries. Skip any "summary" or ✦ buttons and open the real email. Check Settings for anything labeled AI and switch it off.'},
                        'off_youtube': {'sec': 'off', 'title': 'YouTube', 'steps': [
                            'If a voice sounds off, it may be "Auto-dubbed" by AI: tap the gear icon on the video → Audio track → pick the original.',
                            'Skip the ✦ "Ask" button.',
                            'Tap "...more" under a video - "Altered or synthetic content" means parts were made with AI.']},
                        'off_office': {'sec': 'off', 'title': 'Microsoft Word / Office', 'steps': [
                            'Windows: File → Options → Copilot → uncheck "Enable Copilot" → OK. Close and reopen Word.',
                            'Mac: Word menu → Preferences → Copilot → turn it off.',
                            'Do it in Excel and PowerPoint too if you use them.',
                            'Money tip: if you pay for Microsoft 365, ask Microsoft about the "Classic" plan without Copilot - it costs less.']},
                        'off_gdocs': {'sec': 'off', 'title': 'Google Docs', 'text': 'Docs uses the same switch as Gmail: in Gmail settings, turn off "Google Workspace smart features". That removes "Help me write" from Docs.'},
                        'off_alexa': {'sec': 'off', 'title': 'Amazon Echo (Alexa)', 'steps': [
                            'Press the microphone button on top when you\'re not using it - a red light means it\'s not listening.',
                            'Alexa app → More → Alexa Privacy → Manage Your Alexa Data → choose to not save recordings, and delete old ones.',
                            'Note: Amazon now sends everything you say to Alexa to its servers. If that bothers you, unplug it.']},
                        'off_nest': {'sec': 'off', 'title': 'Google Nest speaker', 'steps': [
                            'Flip the mute switch on the back or side when you\'re not using it.',
                            'In the Google Home app, tap your picture → My Activity / privacy settings → turn off saving audio recordings and delete old ones.']},
                        'off_tv': {'sec': 'off', 'title': 'Your smart TV', 'steps': [
                            'Smart TVs track what you watch to sell ads. Open Settings → look for "Privacy" or "Terms & Policies".',
                            'Turn off anything called "Viewing Information", "Live Plus", "Smart TV experience" or "Use info from TV inputs".',
                            'Only press the microphone button on the remote when you mean to.']},

                        'off_google': {'sec': 'avoid', 'title': 'Google search', 'steps': [
                            'You can\'t turn off the "AI Overview" at the top - but you can skip it.',
                            'After searching, tap "More" (or "⋮") → "Web" for plain links only.',
                            'Or add -ai to the end of your search, like: tulip planting -ai',
                            'Don\'t tap the "AI Mode" tab.']},
                        'off_bing': {'sec': 'avoid', 'title': 'Edge and Bing', 'text': 'Bing puts Copilot answers at the top - scroll past to the regular links. In Edge, open Settings, type "Copilot" in the search box, and turn off "Show Copilot".'},
                        'info_ddg': {'sec': 'avoid', 'title': 'DuckDuckGo', 'text': 'To hide AI answers: Settings → AI features → set Search Assist to "Never". Or bookmark noai.duckduckgo.com.'},
                        'off_meta': {'sec': 'avoid', 'title': 'Facebook, Instagram & WhatsApp', 'steps': [
                            'Meta AI can\'t be turned off. In the search bar, type a name and pick a person or page - not the ✦ "Ask Meta AI" option.',
                            'Mute the Meta AI chat: open it → tap its name at the top → Mute.',
                            'Never type @Meta AI in a chat - that invites the AI into the conversation.',
                            'Set your posts to "Friends", not "Public". Public posts can be used to train Meta\'s AI.',
                            'Watch for "AI info" labels on photos - and remember not every fake gets one.']},
                        'avoid_bots': {'sec': 'avoid', 'title': 'Customer service bots', 'steps': [
                            'On the phone, say "representative" or "agent", or press 0. Repeat it if needed.',
                            'In a chat, type "agent" or "talk to a person".',
                            'Look for a "Contact us" phone number at the bottom of the website instead of the chat bubble.']},
                        'avoid_health': {'sec': 'avoid', 'title': 'Your doctor\'s office', 'steps': [
                            'You can say no to an AI note-taker. Tell the doctor at the start: "Please don\'t use the AI recorder."',
                            'If a portal message seems off, call the office and ask if it was written by AI.',
                            'Skip symptom-checker chatbots. Call the nurse line - or 911 in an emergency.']},
                        'avoid_bank': {'sec': 'avoid', 'title': 'Your bank', 'steps': [
                            'Skip "Voice ID". AI can now copy voices from a short clip - use a PIN or password instead.',
                            'To reach a person, call the number on the back of your card.',
                            'Never give account info to someone who calls or texts YOU first. Hang up and call the bank yourself.']},
                        'avoid_shopping': {'sec': 'avoid', 'title': 'Shopping sites', 'text': 'Skip AI helpers like Amazon\'s "Rufus" and AI "Customers say" summaries. Scroll down and read the real reviews from real people - and be wary of reviews that all sound alike.'},

                        'worry_privacy': {'sec': 'worry', 'title': 'Protecting your private info', 'steps': [
                            'Never type your Social Security number, medications, account numbers or passwords into a chatbot.',
                            'Assume anything you say to a smart speaker or chatbot may be saved.',
                            'Turning off the features above is the best thing you can do.']},
                        'worry_scams': {'sec': 'worry', 'title': 'AI scams and fakes', 'steps': [
                            'Scammers use AI to copy a loved one\'s voice ("Grandma, I\'m in jail, I need bail money!").',
                            'If a call is urgent and asks for money, hang up and call that person back on the number YOU have for them.',
                            'Caller ID can be faked. Gift cards, wire transfers and crypto = scam, every time.',
                            'Report scams at ReportFraud.ftc.gov or call the Maine Attorney General\'s Consumer Hotline.']},
                        'worry_wrong': {'sec': 'worry', 'title': 'Wrong information', 'text': 'AI makes things up and sounds sure of itself. For health, money or legal questions, go to a real person or a trusted source - a doctor, pharmacist, government (.gov) site, or the library reference desk.'},
                        'worry_human': {'sec': 'worry', 'title': 'Keeping the human touch', 'text': 'You always have the right to ask for a person. Use the "representative" trick above, visit in person when you can, and support local businesses that still answer the phone.'},
                        'worry_env': {'sec': 'worry', 'title': 'Energy and water', 'text': 'AI runs in giant data centers that use lots of power and water. Skipping AI answers and turning off AI features means less of that. (See the "Open to AI" course\'s data center game to learn more.)'},
                        'worry_family': {'sec': 'worry', 'title': 'Your family', 'text': 'Talk with them about why you\'re careful. Share this plan, agree on a family code word, and remind them AI is a helper - not a source of truth.'},
                        'safe_word': {'sec': 'worry', 'title': 'Make a family code word', 'steps': [
                            'Pick a word or phrase only your family knows - not a pet\'s name or anything on Facebook.',
                            'Share it in person, not by text or email.',
                            'If someone calls claiming to be family in trouble, ask for the code word. No word = hang up.']},
                        'safe_ok': {'sec': 'worry', 'title': 'Your family code word', 'text': 'Keep your code word secret, never post it online, and change it if you think someone found out.'},

                        'help_library': {'sec': 'help', 'title': 'At the library', 'text': 'Bring this plan and your phone or laptop to McArthur Library. Ask at the desk about tech help - staff can walk through these steps with you.'},
                        'help_phone': {'sec': 'help', 'title': 'Support lines', 'text': 'Apple: 1-800-692-7753 · Samsung: 1-800-726-7864 · Microsoft: 1-800-642-7676. Say "turn off AI features" and they\'ll walk you through it. Real companies will never ask for your password.'},
                        'help_print': {'sec': 'help', 'title': 'Use this plan', 'text': 'Use this plan to follow the steps at your own pace. Menus change with updates - if a step looks different, search the Settings app for the feature\'s name.'},
                        'help_family': {'sec': 'help', 'title': 'With family or a friend', 'text': 'Give this sheet to someone you trust and do it together. Sit with them while they help - you never need to hand over your passwords.'},
                    }
                },
                {
                    'id': 'module_5',
                    'title': 'Spot the AI Scam: Maine Edition',
                    'content': 'Turning off AI does not stop scammers from using it. Practice distinguishing legitimate reminders from scams in texts, emails, social messages, calls, and mail about MaineCare, the IRS, and family scenarios, and verify safely.',
                    'activity_type': 'game',
                    'game_url': '/game/scam-spotter-no-ai',
                    'button_text': 'Start Scam Practice'
                }
            ]
        }
