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
                    'content': 'Every AI task uses computing resources. Choose tasks to see how much energy and resources are consumed.',
                    'activity_type': 'resource_simulator',
                    'game_url': '/game/ai-usage',
                    'button_text': 'Start Simulator',
                    'tasks': [
                        {
                            'id': 'task_1',
                            'name': 'Generate Email',
                            'description': 'Write a professional email',
                            'icon': '📧',
                            'duration': 3,
                            'resources': {
                                'waterBottles': 0.1,
                                'aaBatteries': 0.03,
                                'carbonFootprint': '0.08 kg CO2e'
                            },
                            'comparison': {
                                'water': '1/10 of a water bottle',
                                'batteries': 'Less than 1/30th of an AA battery',
                                'carbon': 'About the same as a birthday candle burning for 10 minutes'
                            },
                            'feedback': 'Email generation is super efficient! Barely uses any resources.',
                            'lesson': 'Text-based AI tasks are the greenest choice.'
                        },
                        {
                            'id': 'task_2',
                            'name': 'Generate Image',
                            'description': 'Create an AI image from text',
                            'icon': '🖼️',
                            'duration': 8,
                            'resources': {
                                'waterBottles': 13,
                                'aaBatteries': 1.5,
                                'carbonFootprint': '5.2 kg CO2e'
                            },
                            'comparison': {
                                'water': '13 water bottles! (like a full case)',
                                'batteries': '1.5 AA batteries worth of energy',
                                'carbon': 'About 25 miles of driving a gas car (1-2 tanks worth)'
                            },
                            'feedback': 'WOW! One AI image = 13 water bottles of water! That\'s a whole case! This is why image generation is so expensive.',
                            'lesson': 'Image generation is extremely resource-intensive. Think before you generate!'
                        },
                        {
                            'id': 'task_3',
                            'name': 'Ask a Basic Question',
                            'description': 'Get a quick answer (like "What\'s the weather?")',
                            'icon': '❓',
                            'duration': 3,
                            'resources': {
                                'waterBottles': 0.05,
                                'aaBatteries': 0.015,
                                'carbonFootprint': '0.03 kg CO2e'
                            },
                            'comparison': {
                                'water': '1/20th of a water bottle',
                                'batteries': 'Barely any - 1/60th of an AA',
                                'carbon': 'About 1/50th of a pound of CO2 - as if a lightbulb ran for 20 seconds'
                            },
                            'feedback': 'Simple questions use almost nothing! Similar to a Google search.',
                            'lesson': 'The simpler your question, the less energy it uses.'
                        },
                        {
                            'id': 'task_4',
                            'name': 'Ask Complex Question',
                            'description': 'Get detailed analysis (like "Explain quantum physics")',
                            'icon': '🤔',
                            'duration': 5,
                            'resources': {
                                'waterBottles': 2.5,
                                'aaBatteries': 0.3,
                                'carbonFootprint': '0.95 kg CO2e'
                            },
                            'comparison': {
                                'water': '2-3 water bottles',
                                'batteries': '1/3 of an AA battery',
                                'carbon': 'About 5 miles of driving or charging your laptop once'
                            },
                            'feedback': 'Detailed answers use way more energy than simple questions!',
                            'lesson': 'Complex reasoning requires real computational power. Be intentional.'
                        },
                        {
                            'id': 'task_5',
                            'name': 'Transcribe Video (10 min)',
                            'description': 'Convert speech to text from a 10-minute video',
                            'icon': '🎬',
                            'duration': 6,
                            'resources': {
                                'waterBottles': 3.7,
                                'aaBatteries': 0.5,
                                'carbonFootprint': '1.6 kg CO2e'
                            },
                            'comparison': {
                                'water': '3-4 water bottles',
                                'batteries': 'Half an AA battery',
                                'carbon': 'About 8 miles of driving or charging your laptop twice'
                            },
                            'feedback': 'Audio transcription uses moderate resources. Longer videos = more water!',
                            'lesson': 'Media length matters. A 1-hour video would use 10x more!'
                        },
                        {
                            'id': 'task_6',
                            'name': 'Translate Document',
                            'description': 'Translate 5 pages of text',
                            'icon': '🌐',
                            'duration': 4,
                            'resources': {
                                'waterBottles': 0.5,
                                'aaBatteries': 0.06,
                                'carbonFootprint': '0.18 kg CO2e'
                            },
                            'comparison': {
                                'water': 'Half a water bottle',
                                'batteries': '1/16th of an AA battery',
                                'carbon': 'About the same as burning a birthday candle for 20 minutes'
                            },
                            'feedback': 'Translation is quite efficient - text-based tasks are greenest!',
                            'lesson': 'Different AI tasks have vastly different costs.'
                        },
                        {
                            'id': 'task_7',
                            'name': 'Send an Email (yourself)',
                            'description': 'Time it takes YOU to write & send an email',
                            'icon': '✉️',
                            'duration': 4,
                            'resources': {
                                'waterBottles': 0,
                                'aaBatteries': 0.5,
                                'carbonFootprint': '0.3 kg CO2e'
                            },
                            'comparison': {
                                'water': '0 (you use no servers!)',
                                'batteries': 'Half an AA battery (your laptop)',
                                'carbon': 'About 1.5 miles of driving or one phone charge'
                            },
                            'feedback': 'Interesting! Your laptop uses similar energy to AI, but takes WAY longer!',
                            'lesson': 'AI is fast - but that speed comes from power. It\'s a tradeoff.'
                        },
                        {
                            'id': 'task_8',
                            'name': 'Google Search',
                            'description': 'One typical Google search query',
                            'icon': '🔍',
                            'duration': 2,
                            'resources': {
                                'waterBottles': 0.06,
                                'aaBatteries': 0.015,
                                'carbonFootprint': '0.022 kg CO2e'
                            },
                            'comparison': {
                                'water': '1/16th of a water bottle',
                                'batteries': '1/60th of an AA',
                                'carbon': 'About 100 Google searches combined'
                            },
                            'feedback': 'One search is tiny! But Google does 8+ BILLION searches a day. That adds up fast!',
                            'lesson': 'Scale matters. Billions × tiny = HUGE.'
                        },
                        {
                            'id': 'task_9',
                            'name': 'Watch YouTube (5 min)',
                            'description': 'Stream a 5-minute YouTube video',
                            'icon': '📺',
                            'duration': 5,
                            'resources': {
                                'waterBottles': 0,
                                'aaBatteries': 1.8,
                                'carbonFootprint': '2.1 kg CO2e'
                            },
                            'comparison': {
                                'water': '0 (not relevant to streaming)',
                                'batteries': '1.8 AA batteries!',
                                'carbon': 'About 11 miles of driving - way more than AI image generation!'
                            },
                            'feedback': 'Video streaming uses WAY more energy than AI image generation! Your bandwidth costs real power.',
                            'lesson': 'Video is the energy hog. You use more power watching Netflix than using AI!'
                        }
                    ],
                    'summary': 'Now you understand the environmental impact of AI! Being responsible means thinking about which tasks are worth the resource cost.'
                },
                {
                    'id': 'module_2',
                    'title': 'Data Center Impact: City Mayor Simulation',
                    'icon': '🏙️',
                    'content': 'You are the mayor of a city where a new AI Data Center has just opened. Manage its environmental, economic, and social impacts while keeping citizens happy!',
                    'activity_type': 'game',
                    'game_url': '/game/mayor',
                    'description': 'Make strategic decisions about water treatment, energy sources, noise management, job creation, and growth policies. Can you balance progress with responsibility?',
                    'learning_outcomes': [
                        'Understand real-world impacts of data centers on communities',
                        'Learn how municipal infrastructure decisions affect residents and businesses',
                        'Explore trade-offs between economic growth and quality of life',
                        'Analyze tax and rate impacts through the simulation'
                    ],
                    'sources': [
                        {'title': 'Maine Revenue Services, 2025 Municipal Valuation Return Summary', 'url': 'https://www.maine.gov/revenue/sites/maine.gov.revenue/files/inline-files/2025%20MVR%20statistical%20summary.pdf',
                         'finding': 'York County town tax rates run 6.46 (Wells) to 17.10 mills (Sanford); average of all 29 towns = 11.08 mills.'},
                        {'title': 'EIA data via StatNorth (2026)', 'url': 'https://energy.statnorth.us/electricity/me',
                         'finding': 'Central Maine Power (serves York County): 27.41¢/kWh. Avg Maine home uses 533 kWh/mo.'},
                        {'title': 'Sanford Sewerage District rates', 'url': 'https://www.sanfordsewerage.org/rates/',
                         'finding': '$8.20 per 100 cu ft (= $10.96 per 1,000 gal); a 3-person home uses ~1,600 cu ft a quarter (~4,000 gal/mo).'},
                        {'title': 'Utility-Rates.com, Biddeford (2026)', 'url': 'https://utility-rates.com/maine/biddeford',
                         'finding': 'Biddeford sewer: $8.61 per 1,000 gal.'},
                        {'title': 'Data USA / Census ACS, York County ME (2024)', 'url': 'https://datausa.io/profile/geo/york-county-me',
                         'finding': 'Median home value $395,700; median household income $88,333.'},
                        {'title': 'PJM 2025/26 Capacity Auction Report (2024)', 'url': 'https://www.pjm.com/-/media/DotCom/markets-ops/rpm/rpm-auction-info/2025-2026/2025-2026-base-residual-auction-report.ashx',
                         'finding': 'Price jumped $28.92 to $269.92/MW-day; $14.7B cost to customers.'},
                        {'title': 'PJM Market Monitor (2025)', 'url': 'https://www.monitoringanalytics.com/reports/reports/2025/IMM_Analysis_of_the_20252026_RPM_Base_Residual_Auction_Part_G_20250603_Revised.pdf',
                         'finding': 'Data center load added $9.33B to that auction.'},
                        {'title': 'Union of Concerned Scientists (2025)', 'url': 'https://www.ucs.org/about/news/billions-dollars-unreported-data-center-costs-pjm',
                         'finding': '$4.3B of 2024 data center hookups in 7 states; 95%+ paid by ratepayers.'},
                        {'title': "Maryland Office of People's Counsel", 'url': 'https://opc.maryland.gov/Consumer-Learning/Data-Centers',
                         'finding': '~$2B data center transmission costs assigned to MD customers.'},
                        {'title': 'Mintz AG Watch, Maryland (2026)', 'url': 'https://www.mintz.com/sites/default/files/media/documents/2026-10-05/AG-Watch-How-Maryland-Is-Meeting-The-Data-Center-Age_Erek-L.-Barron.pdf',
                         'finding': 'MD advocate: grid backstop deal could add up to $562M to bills over 15 yrs.'},
                        {'title': 'E&E News / POLITICO (2026)', 'url': 'https://www.eenews.net/articles/virginia-mulls-shifting-major-grid-costs-to-data-centers/',
                         'finding': '$2.8B of Dominion power lines since 2021 tied to specific data centers.'},
                        {'title': 'AP via Yahoo Finance (2025)', 'url': 'https://finance.yahoo.com/news/georgia-regulators-approve-huge-electric-195440703.html',
                         'finding': 'Georgia approved $16.3B data-center-driven buildout; customers may pay $50-60B.'},
                        {'title': 'Inside Climate News (2026)', 'url': 'https://insideclimatenews.org/news/07012026/virginia-regulators-approve-new-dominion-rates/',
                         'finding': 'VA approved Dominion hike: +$16/mo per home; $1.2B ask cut to $775.6M.'},
                        {'title': 'Virginia Mercury (2026)', 'url': 'https://virginiamercury.com/2026/02/10/bill-would-put-more-energy-costs-on-data-centers-slash-residential-customerss-rates/',
                         'finding': 'Shifting costs to data centers would cut home bills ~$5.52/mo.'},
                        {'title': 'Harvard Electricity Law Initiative (2025)', 'url': 'https://eelp.law.harvard.edu/extracting-profits-from-the-public-how-utility-ratepayers-are-paying-for-big-techs-power/',
                         'finding': 'Rate structures & secret contracts can shift Big Tech power costs to others.'},
                        {'title': 'Virginia JLARC (2024)', 'url': 'https://jlarc.virginia.gov/pdfs/reports/Rpt598.pdf',
                         'finding': 'Typical data center: ~50 full-time jobs, saves $9-15.5M in sales tax.'},
                        {'title': 'Good Jobs First (2025)', 'url': 'https://goodjobsfirst.org/cloudy-with-a-loss-of-spending-control-how-data-centers-are-endangering-state-budgets/',
                         'finding': 'Texas data center tax break estimate went from $130M to $1B.'},
                        {'title': 'WOSU / Signal Ohio (2026)', 'url': 'https://www.wosu.org/politics-government/2026-05-21/ohio-data-center-tax-break-cost-1-4-billion-more-than-expected-in-2025',
                         'finding': 'Ohio data center tax break cost $1.57B in 2025.'},
                        {'title': 'AP via KNKX (2022)', 'url': 'https://www.knkx.org/business/2022-12-20/oregon-city-drops-fight-to-keep-google-water-use-private',
                         'finding': 'Google data centers in The Dalles, OR used 274.5M gal of water in 2021.'},
                        {'title': 'Southern Oregon Business Journal (2025)', 'url': 'https://southernoregonbusiness.com/google-advances-commitment-to-the-dalles-launching-sustainable-water-storage-system/',
                         'finding': 'The Dalles water system needed a $28M upgrade (Google paid).'},
                        {'title': 'Loudoun County VA', 'url': 'https://www.loudoun.gov/6405/Noise-Air-Quality-Concerns',
                         'finding': 'Noise is a top complaint; 55 dBA limit at homes; generators tested weekly.'},
                        {'title': 'Virginia DEQ bid via HigherGov (2026)', 'url': 'https://www.highergov.com/sl/contract-opportunity/va-data-center-noise-regulation-study-servi-75360980/',
                         'finding': 'State data center noise study: $250K-$900K.'},
                        {'title': 'Virginia DEQ (2026)', 'url': 'https://www.deq.virginia.gov/news-info/shortcuts/permits/air/issued-air-permits-for-data-centers',
                         'finding': 'Data center diesel generators now need Tier 4-level controls.'},
                        {'title': 'Local Memphis (2025)', 'url': 'https://www.localmemphis.com/article/news/local/health-department-approves-permit-for-15-new-xai-gas-turbines/522-02036179-3438-4fd6-8f4d-b84b515346f5',
                         'finding': "Neighbors put up $250K for air monitors near xAI's turbines."},
                        {'title': 'The Straits Times (2025)', 'url': 'https://www.straitstimes.com/asia/east-asia/south-korea-data-centre-fires-ripple-effects-felt-nationwide',
                         'finding': "Battery fire at a S. Korean gov't data center hit services nationwide."},
                        {'title': 'Fire Apparatus Magazine (2026)', 'url': 'https://www.fireapparatusmagazine.com/fire-apparatus/pa-township-data-center-agreement-funds-fire-stations-apparatus/',
                         'finding': 'Swatara Twp, PA deal: $8M fire trucks, $3M training center (developer paid).'},
                        {'title': 'Montana Free Press (2026)', 'url': 'https://montanafreepress.org/2026/10/27/yellowstone-county-signs-deal-for-data-center-developer-to-pay-road-costs/',
                         'finding': 'Yellowstone County made a developer post a $250K road bond.'},
                        {'title': 'Inside INdiana Business (2026)', 'url': 'https://www.insideindianabusiness.com/articles/road-funding-agreements-detailed-for-65-billion-sullivan-county-project',
                         'finding': 'Sullivan County, IN: $250K+ for road review, $500K/mile bond.'},
                        {'title': 'WPBF (2026)', 'url': 'https://www.wpbf.com/article/palm-beach-county-data-center-consultant-options/74219852',
                         'finding': 'Palm Beach County weighed a $199,900 data center rules consultant.'},
                        {'title': 'American Planning Association (2026)', 'url': 'https://www.planning.org/planning/2026/oct/feeding-the-beast-behind-the-ai/',
                         'finding': 'Oklahoma City planners overwhelmed by data center applications.'},
                        {'title': 'U.S. EIA Electric Power Monthly, Table 5.6.B (2026)', 'url': 'https://www.eia.gov/electricity/monthly/epm_table_grapher.php?t=epmt_5_06_b',
                         'finding': 'Home power prices Jan-Aug 2026 vs 2025 in data center states: VA 15.00 to 16.95¢, OH 16.64 to 18.81¢, MD +12.6%.'},
                        {'title': 'PJM Market Monitor (2026)', 'url': 'https://www.monitoringanalytics.com/reports/presentations/2026/IMM_MC_Market_Monitor_Report_20260728.pdf',
                         'finding': 'Data center load added $11.11/MWh (~1.1¢/kWh) to wholesale power in early 2026.'},
                        {'title': 'Virginia State Corporation Commission (2025)', 'url': 'https://scc.virginia.gov/about-the-scc/newsreleases/release/scc-issues-order-on-dev-biennial-review-2025/scc-rules-in-dev-biennial-review-case.html',
                         'finding': 'Dominion order: typical home bill +$11.24/mo in 2026, +$2.36 more in 2027.'},
                        {'title': 'E&E News (2026)', 'url': 'https://www.eenews.net/articles/thirsty-data-centers-fuel-local-angst-over-water-infrastructure/',
                         'finding': 'Columbus, OH raised water 18% and sewer 8% in 2026; residents blame data centers, experts say the link is unclear.'},
                        {'title': 'Yahoo News (2026)', 'url': 'https://ca.news.yahoo.com/utah-towns-183-property-tax-231900676.html',
                         'finding': 'Eagle Mountain, UT gave Meta & QTS tax breaks, then raised its city levy ~0.37 mills (+$99/yr per home), first hike in 15 yrs.'},
                        {'title': 'Loudoun County VA Budget', 'url': 'https://www.loudoun.gov/6409/Tax-Revenues-County-Budget',
                         'finding': 'Other side: fully-taxed data centers helped Loudoun CUT its rate from $1.145 to $0.805 per $100 (2016-2026).'},
                        {'title': 'Good Jobs First, Georgia audit (2025)', 'url': 'https://goodjobsfirst.org/clouded-judgment-data-center-subsidies-dont-add-up/',
                         'finding': 'Georgia lost $433M net in one year to its data center tax break - enough for ~8,000 public jobs.'},
                        {'title': 'St. Louis Public Radio (2026)', 'url': 'https://www.stlpr.org/economy-business/2026-09-10/ferguson-tax-break-plan-data-center-emerson-redevelopment',
                         'finding': 'Ferguson, MO cut 12 city jobs to save $2.2M while weighing a data center tax break; schools fear a $71M loss.'},
                        {'title': 'City of Biddeford FY26 Budget - Municipal Services (2025)', 'url': 'https://www.biddefordmaine.org/DocumentCenter/View/14366/21128---Municipal-Services',
                         'finding': 'City funds McArthur Library $1M, Teen Center $80K, City Theater $36,750, Bon Appetit meals $24K, Historical Society $7,500 & more. Council cut Seeds of Hope to $0.'},
                        {'title': 'City of Biddeford FY26 Budget - General Administration (2025)', 'url': 'https://www.biddefordmaine.org/DocumentCenter/View/14359/21111---General-Administration',
                         'finding': 'City pays $280,000/yr in BSOOB Transit (ShuttleBus) dues.'},
                        {'title': 'City of Biddeford FY26 Budget - Health & Welfare (2025)', 'url': 'https://www.biddefordmaine.org/DocumentCenter/View/14364/21125---Health-and-Welfare',
                         'finding': 'General Assistance food/grocery vouchers: $60,000/yr.'}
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
                }
            ]
        }
