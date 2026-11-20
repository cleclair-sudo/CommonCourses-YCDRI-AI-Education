"""Identifying AI - Course Plugin"""
from plugin_base import CoursePlugin


class IdentifyingAIPlugin(CoursePlugin):
    
    def get_id(self):
        return 'identifying_ai'
    
    def get_name(self):
        return 'Identifying AI'
    
    def get_course(self):
        return {
            'id': 'identifying_ai',
            'title': 'Identifying AI',
            'subtitle': 'Spot AI in Everyday Life',
            'description': 'Learn to recognize artificial intelligence all around you—from social media to your phone.',
            'color': '#FF6B6B',
            'icon': '🔍',
            'modules': [
                {
                    'id': 'module_1',
                    'title': 'What Is AI?',
                    'content': 'AI powers many things you use daily. It learns patterns and makes decisions based on data.',
                    'activity_type': 'scenario',
                    'question': 'Which of these is using AI right now?',
                    'options': [
                        {'text': 'Netflix recommending your next show', 'correct': True, 'explanation': 'Netflix uses machine learning to predict what you\'ll enjoy.'},
                        {'text': 'Your microwave heating food', 'correct': False, 'explanation': 'Microwaves follow a preset program, not AI.'},
                        {'text': 'Your phone\'s face unlock', 'correct': True, 'explanation': 'Face recognition uses AI to identify you.'},
                        {'text': 'A stoplight changing color on a timer', 'correct': False, 'explanation': 'Basic timers aren\'t AI—though some newer traffic systems do use AI.'}
                    ]
                },
                {
                    'id': 'module_2',
                    'title': 'AI in Social Media',
                    'content': 'Your feed isn\'t random. Algorithms decide what you see based on what keeps you engaged.',
                    'activity_type': 'scenario',
                    'question': 'Why might Instagram show you certain posts first?',
                    'options': [
                        {'text': 'To show newer posts', 'correct': False, 'explanation': 'Instagram prioritizes engagement, not just recency.'},
                        {'text': 'Because AI predicts what you\'ll engage with', 'correct': True, 'explanation': 'The AI learns your preferences and shows similar content.'},
                        {'text': 'Randomly', 'correct': False, 'explanation': 'Nothing is random—it\'s all algorithmic.'},
                        {'text': 'Because friends posted it first', 'correct': False, 'explanation': 'Timing helps, but AI prediction is the main factor.'}
                    ]
                },
                {
                    'id': 'module_3',
                    'title': 'AI Spotting Challenge',
                    'content': 'You\'ve learned the basics. Now spot AI in the real world!',
                    'activity_type': 'scenario',
                    'question': 'Which uses AI technology?',
                    'options': [
                        {'text': 'Google Maps traffic predictions', 'correct': True, 'explanation': 'Google uses historical data and ML to predict traffic.'},
                        {'text': 'Email spam filter', 'correct': True, 'explanation': 'Spam filters use AI to learn what\'s unwanted.'},
                        {'text': 'Your calculator app', 'correct': False, 'explanation': 'Calculators do math, not learning or prediction.'},
                        {'text': 'ChatGPT generating responses', 'correct': True, 'explanation': 'ChatGPT is a large language AI model.'}
                    ]
                }
            ]
        }
