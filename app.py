from flask import Flask, render_template, jsonify, request, session
import os
import json
from datetime import datetime
from plugin_loader import PluginLoader

app = Flask(__name__)
app.config['SECRET_KEY'] = 'ai-education-event-2027'
# Using flask's built-in session instead of flask-session to avoid dependency issues
app.config['SESSION_PERMANENT'] = False
app.config['SESSION_TYPE'] = 'null'

# Load configuration
with open('config.json', 'r') as f:
    CONFIG = json.load(f)

# Load courses from plugins
loader = PluginLoader('plugins')
loader.load_plugins()
COURSES = loader.get_all_courses()
PLUGINS = loader.get_all_plugins()


@app.route('/')
def index():
    return render_template('index.html')


@app.route('/course/<course_id>')
def course(course_id):
    if course_id not in COURSES:
        return "Course not found", 404
    
    # Special handling for the resource simulator (module 1 of using_ai_safely)
    if course_id == 'using_ai_safely':
        data = COURSES[course_id]
        mod = data['modules'][0]
        return render_template('resource_simulator.html', course=data, current_module=mod)
    
    return render_template('course.html', course=COURSES[course_id])


@app.route('/game/mayor')
def game_mayor():
    return render_template('game.html')


@app.route('/api/config')
def get_config():
    return jsonify(CONFIG)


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
