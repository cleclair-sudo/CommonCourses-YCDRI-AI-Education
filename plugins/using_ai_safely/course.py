"""Using AI Safely - Course Plugin"""
from core.plugin_base import CoursePlugin


class UsingAISafelyPlugin(CoursePlugin):
    
    def get_id(self):
        return 'using_ai_safely'
    
    def get_name(self):
        return 'Open to AI: Risks, Benefits, Community Impact & Self Assessment'

    def get_games(self):
        # files live in games/<name>/
        return {
            '/game/mayor': 'mayor/mayor.html',
            '/game/ai-usage': 'simulator/simulator.html',
            '/game/asking-ai': 'practice/asking.html',
            '/game/checking-ai': 'practice/checking.html',
            '/game/scam-spotter': 'scams/scam-spotter.html',
        }
    
    def get_course(self):
        return {
            'id': 'using_ai_safely',
            'title': 'Open to AI: Risks, Benefits, Community Impact & Self Assessment',
            'subtitle': 'Best Practices & Ethics',
            'description': 'Learn how to use AI as a tool while protecting yourself and others.',
            'color': '#95E1D3',
            'icon': '⚡',
            'modules': [
                {
                    'id': 'module_1',
                    'title': 'AI Resource Usage Simulator',
                    'subtitle': 'See what happens when you use AI for different tasks',
                    'content': 'Every AI task uses computing resources. Choose tasks to explore published examples of energy and resource use.',
                    'activity_type': 'resource_simulator',
                    'game_url': '/game/ai-usage',
                    'button_text': 'Start Simulator',
                    'tasks': [
                        {'id': 'task_1', 'icon': '📧'},
                        {'id': 'task_2', 'icon': '🖼️'},
                        {'id': 'task_3', 'icon': '❓'},
                        {'id': 'task_4', 'icon': '🤔'},
                        {'id': 'task_5', 'icon': '🎬'},
                        {'id': 'task_6', 'icon': '🌐'},
                        {'id': 'task_7', 'icon': '🎥'}
                    ],
                    'summary': 'AI resource use varies by task, model and location. Consider when AI is useful and what other options you have.'
                },
                {
                    'id': 'module_2',
                    'title': 'Data Center Impact: City Mayor Simulation',
                    'icon': '🏙️',
                    'content': 'You are the mayor of a city where a new AI Data Center has just opened. Manage its environmental, economic, and social impacts while keeping citizens happy!',
                    'activity_type': 'game',
                    'game_url': '/game/mayor',
                    'description': 'Make choices about a fictional town and explore the trade-offs of a data center. Game numbers are examples, not predictions.',
                    'learning_outcomes': [
                        'Understand real-world impacts of data centers on communities',
                        'Learn how municipal infrastructure decisions affect residents and businesses',
                        'Explore trade-offs between economic growth and quality of life',
                        'Analyze tax and rate impacts through the simulation'
                    ],
                    'sources': [
                        {'title': 'Virginia Joint Legislative Audit and Review Commission', 'url': 'https://rga.lis.virginia.gov/Published/2025/RD206',
                         'finding': 'Examines jobs, tax revenue, energy demand, water use and local impacts in Virginia.'},
                        {'title': 'Loudoun County: Noise and air quality', 'url': 'https://www.loudoun.gov/6405/Noise-Air-Quality-Concerns',
                         'finding': 'Explains data center noise and local responses to complaints.'},
                        {'title': 'Loudoun County: Tax revenues and budget', 'url': 'https://www.loudoun.gov/6409/Tax-Revenues-County-Budget',
                         'finding': 'Describes data center revenue and changes in the county property tax rate.'},
                        {'title': 'Inside INdiana Business: Sullivan County road agreement', 'url': 'https://www.insideindianabusiness.com/articles/road-funding-agreements-detailed-for-65-billion-sullivan-county-project',
                         'finding': 'Describes a proposed industrial campus agreement requiring developers to address construction road damage.'}
                    ]
                },
                {
                    'id': 'module_3',
                    'title': 'AI Self-Assessment',
                    'icon': '📝',
                    'content': '12 quick questions. Get your own plan for using AI, where to turn it off, and how.',
                    'activity_type': 'self_assessment',
                    # each answer adds "tags" - the tags pick which advice shows up in the plan at the end
                    'questions': [
                        {'q': 'How often do you use AI tools like ChatGPT, Copilot, Siri or Alexa?', 'options': [
                            {'text': 'Never', 'tags': ['lvl_new']},
                            {'text': 'I\'ve tried it once or twice', 'tags': ['lvl_new']},
                            {'text': 'Every week or so', 'tags': ['lvl_mid']},
                            {'text': 'Every day', 'tags': ['lvl_high']}]},
                        {'q': 'Which devices do you use? (pick all that apply)', 'multi': True, 'options': [
                            {'text': '📱 iPhone or iPad', 'tags': ['off_iphone']},
                            {'text': '📱 Android phone (Samsung, Google Pixel...)', 'tags': ['off_android']},
                            {'text': '💻 Windows computer', 'tags': ['off_windows']},
                            {'text': '💻 Mac computer', 'tags': ['off_mac']},
                            {'text': '🔊 Smart speaker (Alexa, Google Home)', 'tags': ['off_speaker']}]},
                        {'q': 'Which of these do you use? (pick all that apply)', 'multi': True, 'options': [
                            {'text': 'Facebook, Instagram, Messenger or WhatsApp', 'tags': ['off_meta']},
                            {'text': 'Google Search', 'tags': ['off_google']},
                            {'text': 'Gmail', 'tags': ['off_gmail']},
                            {'text': 'Microsoft Word, Excel or Outlook', 'tags': ['off_office']},
                            {'text': 'A chatbot like ChatGPT', 'tags': ['off_chatbot']},
                            {'text': 'None of these', 'tags': []}]},
                        {'q': 'What would you like help with? (pick all that apply)', 'multi': True, 'options': [
                            {'text': '✉️ Writing letters or emails', 'tags': ['use_writing']},
                            {'text': '📖 Explaining things I don\'t understand', 'tags': ['use_learn']},
                            {'text': '🍲 Recipes, trips, lists and planning', 'tags': ['use_plan']},
                            {'text': '🖼️ Fixing up old photos', 'tags': ['use_photos']},
                            {'text': '🩺 Health questions', 'tags': ['avoid_health']},
                            {'text': '💵 Money, bills or taxes', 'tags': ['avoid_money']},
                            {'text': 'Nothing - I\'d rather not use AI', 'tags': ['use_none']}]},
                        {'q': 'Have you ever asked AI (or would you) about symptoms or medications?', 'options': [
                            {'text': 'Yes, often', 'tags': ['avoid_health']},
                            {'text': 'Once or twice', 'tags': ['avoid_health']},
                            {'text': 'No', 'tags': []}]},
                        {'q': 'Would you let AI help you with banking, investments or taxes?', 'options': [
                            {'text': 'Yes', 'tags': ['avoid_money']},
                            {'text': 'Maybe', 'tags': ['avoid_money']},
                            {'text': 'No', 'tags': []}]},
                        {'q': 'When AI gives you an answer, do you check it somewhere else?', 'options': [
                            {'text': 'Always', 'tags': ['safe_good_check']},
                            {'text': 'Sometimes', 'tags': ['safe_verify']},
                            {'text': 'Never - it sounds right', 'tags': ['safe_verify']},
                            {'text': 'I don\'t use AI', 'tags': []}]},
                        {'q': 'Have you typed personal details into a chatbot? (Social Security or Medicare number, bank info, address, medical records)', 'options': [
                            {'text': 'Yes', 'tags': ['safe_private']},
                            {'text': 'Not sure', 'tags': ['safe_private']},
                            {'text': 'No', 'tags': []}]},
                        {'q': 'Have you gotten a call or message that sounded like a family member asking for money - or do you worry about it?', 'options': [
                            {'text': 'Yes, it happened to me', 'tags': ['safe_voice']},
                            {'text': 'I worry about it', 'tags': ['safe_voice']},
                            {'text': 'No', 'tags': []}]},
                        {'q': 'How sure are you that you can spot a fake AI photo, video or news story?', 'options': [
                            {'text': 'Very sure', 'tags': []},
                            {'text': 'Somewhat sure', 'tags': ['safe_fakes']},
                            {'text': 'Not sure at all', 'tags': ['safe_fakes']}]},
                        {'q': 'Do AI features pop up that you never asked for? ("Ask Meta AI", AI summaries, Copilot)', 'options': [
                            {'text': 'Yes, and it bugs me', 'tags': ['off_general']},
                            {'text': 'Yes, but I don\'t mind', 'tags': []},
                            {'text': 'I haven\'t noticed', 'tags': ['off_general']}]},
                        {'q': 'How do you feel about companies using your chats to train their AI?', 'options': [
                            {'text': 'I don\'t want that', 'tags': ['off_training']},
                            {'text': 'I\'m not sure', 'tags': ['off_training']},
                            {'text': 'I don\'t mind', 'tags': []}]}
                    ],
                    'sections': [
                        {'id': 'use', 'title': '✅ Good ways for you to use AI'},
                        {'id': 'avoid', 'title': '🛑 Don\'t rely on AI for these'},
                        {'id': 'off', 'title': '🔌 Where to turn AI off - and how'},
                        {'id': 'safe', 'title': '🛡️ Staying safe'}
                    ],
                    'advice': {
                        'lvl_new': {'sec': 'level', 'title': 'Just getting started', 'text': 'You\'re new to AI - that\'s fine. Go slow, try it on small, low-risk things, and turn off what you don\'t want.'},
                        'lvl_mid': {'sec': 'level', 'title': 'Careful explorer', 'text': 'You use AI now and then. Keep it as a helper, not the final word, and switch off the parts you don\'t need.'},
                        'lvl_high': {'sec': 'level', 'title': 'Everyday user', 'text': 'AI is part of your routine. Your biggest risk is trusting it too much - build the habit of double-checking.'},

                        'use_writing': {'sec': 'use', 'title': 'Writing help', 'text': 'Ask it to draft a letter or email, then read it over and make it sound like you. Leave out private details.'},
                        'use_learn': {'sec': 'use', 'title': 'Explaining things', 'text': 'Try: "Explain this like I\'m new to it." Great for confusing letters or terms - but check facts on a trusted site.'},
                        'use_plan': {'sec': 'use', 'title': 'Planning', 'text': 'Recipes from what\'s in your fridge, packing lists, trip ideas. Low risk and handy. Confirm hours and prices yourself.'},
                        'use_photos': {'sec': 'use', 'title': 'Old photos', 'text': 'AI can fix scratches and fading. Just remember the result is the AI\'s guess - keep the original.'},
                        'use_none': {'sec': 'use', 'title': 'Not using it is OK', 'text': 'You don\'t have to use AI. The steps below show how to turn off what you can, so it stays out of your way.'},

                        'avoid_health': {'sec': 'avoid', 'title': 'Health and medications', 'text': 'AI can sound sure and still be wrong. Use it to write down questions for your doctor - never for doses, diagnoses or mixing medications. Call your doctor or pharmacist.'},
                        'avoid_money': {'sec': 'avoid', 'title': 'Money, banking and taxes', 'text': 'AI can explain a term, but never give it logins or account numbers, and don\'t act on AI investment tips - fake "AI trading" sites are a common scam. Talk to your bank or a real advisor.'},

                        'off_iphone': {'sec': 'off', 'title': 'iPhone / iPad (Apple Intelligence)', 'steps': ['Open Settings', 'Tap "Apple Intelligence & Siri"', 'Turn off "Apple Intelligence"']},
                        'off_android': {'sec': 'off', 'title': 'Android phone (Gemini / Galaxy AI)', 'steps': ['Open Settings and tap the search bar at the top', 'Type "Gemini" (or "Galaxy AI" on Samsung)', 'Switch off the features you don\'t want', 'To stop Gemini saving your chats: open the Gemini app, tap your picture, open Activity and turn it off']},
                        'off_windows': {'sec': 'off', 'title': 'Windows computer (Copilot)', 'steps': ['Open Settings > Apps > Installed apps', 'Find "Copilot", click the ⋯ button and choose Uninstall', 'On newer "Copilot+" PCs, also go to Settings > Privacy & security > Recall & snapshots and turn it off']},
                        'off_mac': {'sec': 'off', 'title': 'Mac (Apple Intelligence)', 'steps': ['Click the Apple menu > System Settings', 'Click "Apple Intelligence & Siri"', 'Turn off "Apple Intelligence"']},
                        'off_speaker': {'sec': 'off', 'title': 'Smart speaker', 'steps': ['Press the microphone button on top - the light turns red when it\'s not listening', 'In the Alexa or Google Home app, open Privacy settings and delete saved voice recordings']},
                        'off_meta': {'sec': 'off', 'title': 'Facebook, Instagram, Messenger, WhatsApp (Meta AI)', 'steps': ['Meta AI can\'t be fully turned off', 'Open the Meta AI chat, tap its name at the top, and choose Mute', 'Don\'t tap the blue/purple ring in the search bar - that\'s Meta AI']},
                        'off_google': {'sec': 'off', 'title': 'Google Search (AI Overviews)', 'steps': ['The AI summary at the top can\'t be switched off', 'After you search, tap "Web" under the search box to see just regular links', 'Or add  -ai  to the end of your search']},
                        'off_gmail': {'sec': 'off', 'title': 'Gmail', 'steps': ['Click the gear ⚙️ > See all settings', 'On the General tab, find "Smart features"', 'Uncheck it and click Save Changes (this also turns off some auto-sorting)']},
                        'off_office': {'sec': 'off', 'title': 'Word, Excel, Outlook (Copilot)', 'steps': ['In Word or Excel, click File > Options > Copilot', 'Uncheck "Enable Copilot" and click OK', 'Do it once in each app']},
                        'off_chatbot': {'sec': 'off', 'title': 'ChatGPT', 'steps': ['Click your picture > Settings > Data controls', 'Turn off "Improve the model for everyone" so your chats aren\'t used for training']},
                        'off_training': {'sec': 'off', 'title': 'Stop your data training AI', 'steps': ['In any AI app, look in Settings for "Data", "Privacy" or "Activity"', 'Turn off anything about improving or training the model', 'Delete old chat history while you\'re there']},
                        'off_general': {'sec': 'off', 'title': 'Can\'t find a setting?', 'steps': ['Open Settings on your phone or computer', 'Type "AI" into the search box', 'Or ask a librarian at McArthur Library - they\'re happy to help']},

                        'safe_good_check': {'sec': 'safe', 'title': 'Great habit', 'text': 'You already double-check AI answers. Keep it up - that\'s the most important AI skill there is.'},
                        'safe_verify': {'sec': 'safe', 'title': 'Double-check answers', 'text': 'AI makes things up and sounds confident doing it. Check anything important with two trusted sources (a .gov site, your doctor, your bank).'},
                        'safe_private': {'sec': 'safe', 'title': 'Keep private info private', 'text': 'Never type your Social Security or Medicare number, bank details or passwords into a chatbot. Delete chats that have them.'},
                        'safe_voice': {'sec': 'safe', 'title': 'Voice-clone scams', 'text': 'AI can copy a loved one\'s voice from a short clip. Pick a family "safe word". If a call asks for money, hang up and call them back on their real number.'},
                        'safe_fakes': {'sec': 'safe', 'title': 'Spotting fakes', 'text': 'Look for odd hands, blurry text, and too-perfect faces. Check where a story came from before sharing.'}
                    }
                },
                {
                    'id': 'module_4',
                    'title': 'Try Asking AI',
                    'content': 'Practice a conversation about laptop help, McArthur Library Tech Help, or fun animal facts. Pick a question and keep chatting.',
                    'activity_type': 'game',
                    'game_url': '/game/asking-ai',
                    'button_text': 'Try an Example'
                },
                {
                    'id': 'module_5',
                    'title': 'Check an AI Answer',
                    'content': 'An AI answer sounds convincing, but is it right? Check a claim about a trip to Acadia using the park service website.',
                    'activity_type': 'game',
                    'game_url': '/game/checking-ai',
                    'button_text': 'Check the Answer'
                },
                {
                    'id': 'module_6',
                    'title': 'Spot the AI Scam: Maine Edition',
                    'content': 'Practice distinguishing legitimate reminders from scams across MaineCare, IRS, and family scenarios using texts, email, social media, phone calls, and mail. Learn to verify safely, whether or not you use AI.',
                    'activity_type': 'game',
                    'game_url': '/game/scam-spotter',
                    'button_text': 'Start Scam Practice'
                }
            ]
        }
