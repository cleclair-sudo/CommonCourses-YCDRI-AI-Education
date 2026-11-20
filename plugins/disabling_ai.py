"""Disabling AI - Course Plugin"""
from plugin_base import CoursePlugin


class DisablingAIPlugin(CoursePlugin):
    
    def get_id(self):
        return 'disabling_ai'
    
    def get_name(self):
        return 'Disabling AI'
    
    def get_course(self):
        return {
            'id': 'disabling_ai',
            'title': 'Disabling AI',
            'subtitle': 'Know When to Turn It Off',
            'description': 'Understand AI limitations and learn when you should disable or not rely on AI.',
            'color': '#4ECDC4',
            'icon': '🔌',
            'modules': [
                {
                    'id': 'module_1',
                    'title': 'When AI Gets It Wrong',
                    'content': 'AI isn\'t perfect. It makes mistakes, especially with unusual situations.',
                    'activity_type': 'scenario',
                    'question': 'Which situation might make AI fail?',
                    'options': [
                        {'text': 'Identifying a person in formal clothes it\'s never seen before', 'correct': True, 'explanation': 'AI struggles with data it hasn\'t learned from.'},
                        {'text': 'Recognizing a common object like a dog', 'correct': False, 'explanation': 'AI is very good at this common task.'},
                        {'text': 'Understanding sarcasm in text', 'correct': True, 'explanation': 'AI often misses nuance and context in language.'},
                        {'text': 'Detecting fraud in bank transactions', 'correct': False, 'explanation': 'AI excels at finding patterns in financial data.'}
                    ]
                },
                {
                    'id': 'module_2',
                    'title': 'Bias in AI',
                    'content': 'AI learns from data. If that data is biased, the AI will be biased too.',
                    'activity_type': 'scenario',
                    'question': 'Why might a hiring AI discriminate?',
                    'options': [
                        {'text': 'Because it\'s programmed to', 'correct': False, 'explanation': 'Usually it\'s not intentional.'},
                        {'text': 'If the training data reflects past discrimination', 'correct': True, 'explanation': 'AI mirrors the patterns in its training data.'},
                        {'text': 'AI always treats everyone equally', 'correct': False, 'explanation': 'Unfortunately, AI can inherit human biases.'},
                        {'text': 'It\'s a software bug', 'correct': False, 'explanation': 'It\'s more complex than a simple bug.'}
                    ]
                },
                {
                    'id': 'module_3',
                    'title': 'When to Disable AI',
                    'content': 'Medical decisions, legal advice, and financial choices often need human judgment.',
                    'activity_type': 'scenario',
                    'question': 'When should you NOT rely solely on AI?',
                    'options': [
                        {'text': 'Medical diagnosis', 'correct': True, 'explanation': 'Always consult a doctor, not just an AI.'},
                        {'text': 'Getting movie recommendations', 'correct': False, 'explanation': 'AI recommendations for entertainment are fine.'},
                        {'text': 'Detecting spam', 'correct': False, 'explanation': 'AI spam filters are very reliable.'},
                        {'text': 'Legal advice', 'correct': True, 'explanation': 'You need a real lawyer for legal matters.'}
                    ]
                }
            ]
        }
