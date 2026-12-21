from flask import Flask, render_template, jsonify, request, session
import os
from datetime import datetime
from core.plugin_loader import PluginLoader
from core.store import Store, DEFAULT_PRIMARY_COLOR, DEFAULT_SECONDARY_COLOR
from core.admin import HEX, color_text, make_admin

HERE = os.path.dirname(os.path.abspath(__file__))

# built-in pages live in core/, everything course-specific lives in plugins/<name>/
app = Flask(__name__,
            template_folder=os.path.join(HERE, 'core', 'templates'),
            static_folder=os.path.join(HERE, 'core', 'static'))

# admin login, course overrides and site config all persist through here (data/ + plugins/config.json)
store = Store(HERE)
app.config['SECRET_KEY'] = store.secret_key()
# Using flask's built-in session instead of flask-session to avoid dependency issues
app.config['SESSION_PERMANENT'] = False
app.config['SESSION_TYPE'] = 'null'
app.config['SESSION_COOKIE_SAMESITE'] = 'Lax'
app.config['SESSION_COOKIE_HTTPONLY'] = True

# Load courses from plugins (also registers their game pages)
loader = PluginLoader(os.path.join(HERE, 'plugins'))
loader.load_plugins(app)
PLUGINS = loader.get_all_plugins()


def all_courses():
    # plugin data + whatever the admin changed, hidden ones included
    return store.merged(loader.get_all_courses())


def courses():
    # what visitors actually get
    return {cid: c for cid, c in all_courses().items() if not c['hidden']}


app.register_blueprint(make_admin(store, loader, all_courses))


@app.context_processor
def theme_stuff():
    t = store.config.get('theme', {})
    colors = {}
    for key, default in (('primary_color', DEFAULT_PRIMARY_COLOR),
                         ('secondary_color', DEFAULT_SECONDARY_COLOR)):
        value = t.get(key, default)
        if not isinstance(value, str) or not HEX.fullmatch(value):
            app.logger.warning('Invalid theme color for %s; using default', key)
            value = default
        colors[key] = value
    return {
        'theme': t.get('default', 'light'),
        'show_toggle': t.get('show_toggle', True),
        'theme_colors': colors,
        'theme_text_color': color_text(colors['secondary_color']),
    }


@app.route('/')
def index():
    return render_template('index.html')


@app.route('/course/<course_id>')
def course(course_id):
    c = courses().get(course_id)
    if not c:
        return "Course not found", 404
    
    return render_template('course.html', course=c)


@app.route('/api/config')
def get_config():
    return jsonify(store.config)


@app.route('/api/courses')
def api_courses():
    result = []
    for cid, cdata in courses().items():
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
    c = courses().get(course_id)
    if not c:
        return jsonify({'error': 'nope'}), 404
    return jsonify(c)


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


loader.load_addons(app, store)


if __name__ == '__main__':
    app.run(debug=True, port=5000)
