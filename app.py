from flask import Flask, render_template, jsonify, request, session
from flask_session import Session
import os
from datetime import datetime

app = Flask(__name__)
app.config['SECRET_KEY'] = 'ai-education-event-2027'
app.config['SESSION_TYPE'] = 'filesystem'
Session(app)

# Course content - built this out as we went
COURSES = {
    'identifying_ai': {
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
    },
    'disabling_ai': {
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
    },
    'using_ai_safely': {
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
}


@app.route('/')
def index():
    return render_template('index.html')


@app.route('/course/<course_id>')
def course(course_id):
    if course_id not in COURSES:
        return "Course not found", 404
    
    # Special handling for the resource simulator (path 3)
    if course_id == 'using_ai_safely':
        data = COURSES[course_id]
        mod = data['modules'][0]
        return render_template('resource_simulator.html', course=data, current_module=mod)
    
    return render_template('course.html', course=COURSES[course_id])


@app.route('/api/courses')
def api_courses():
    result = []
    for cid, cdata in COURSES.items():
        result.append({
            'id': cdata['id'],
            'title': cdata['title'],
            'subtitle': cdata['subtitle'],
            'description': cdata['description'],
            'color': cdata['color'],
            'icon': cdata['icon'],
            'modules_count': len(cdata['modules'])
        })
    return jsonify(result)


@app.route('/api/course/<course_id>')
def api_course(course_id):
    if course_id not in COURSES:
        return jsonify({'error': 'nope'}), 404
    return jsonify(COURSES[course_id])


@app.route('/api/progress', methods=['POST'])
def save_progress():
    data = request.json
    
    # Init session if needed
    if 'progress' not in session:
        session['progress'] = {}
    if 'user_id' not in session:
        session['user_id'] = 'guest_' + str(datetime.now().timestamp())
    
    course = data.get('course_id')
    module = data.get('module_id')
    
    # Track completed modules per course
    if course not in session['progress']:
        session['progress'][course] = []
    
    if module not in session['progress'][course]:
        session['progress'][course].append(module)
    
    session.modified = True
    
    return jsonify({'saved': True})


@app.route('/api/progress/<course_id>')
def get_progress(course_id):
    if 'progress' not in session:
        return jsonify({})
    return jsonify({'completed': session['progress'].get(course_id, [])})


if __name__ == '__main__':
    app.run(debug=True, port=5000)
