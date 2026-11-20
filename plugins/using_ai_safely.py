"""Using AI Safely - Course Plugin"""
from plugin_base import CoursePlugin


class UsingAISafelyPlugin(CoursePlugin):
    
    def get_id(self):
        return 'using_ai_safely'
    
    def get_name(self):
        return 'Using AI Safely'
    
    def get_course(self):
        return {
            'id': 'using_ai_safely',
            'title': 'Using AI Responsibly',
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
                    'title': 'AI and Creativity',
                    'content': 'You can use AI tools, but your original thinking matters most. Don\'t just copy AI output.',
                    'activity_type': 'scenario',
                    'question': 'What\'s the best way to use AI for writing an essay?',
                    'options': [
                        {'text': 'Copy-paste the entire AI response', 'correct': False, 'explanation': 'That\'s plagiarism and defeats learning.'},
                        {'text': 'Use AI to brainstorm, then write your own ideas', 'correct': True, 'explanation': 'AI is a tool for inspiration, not replacement.'},
                        {'text': 'Use AI to check grammar while you do the thinking', 'correct': True, 'explanation': 'This is using AI as a helpful tool.'},
                        {'text': 'Ask AI to write it, then change a few words', 'correct': False, 'explanation': 'That\'s still essentially plagiarism.'}
                    ]
                },
                {
                    'id': 'module_3',
                    'title': 'Responsible AI Use',
                    'content': 'Think critically. Question AI outputs. Use AI to enhance, not replace, your judgment.',
                    'activity_type': 'scenario',
                    'question': 'Which is responsible AI use?',
                    'options': [
                        {'text': 'Believing everything AI tells you', 'correct': False, 'explanation': 'Always think critically.'},
                        {'text': 'Using AI as one input, then verifying information', 'correct': True, 'explanation': 'AI is a tool, not an authority.'},
                        {'text': 'Never using AI because it\'s dangerous', 'correct': False, 'explanation': 'AI is a tool—used wisely, it\'s helpful.'},
                        {'text': 'Using AI without thinking about consequences', 'correct': False, 'explanation': 'Always consider the impact.'}
                    ]
                }
            ]
        }
