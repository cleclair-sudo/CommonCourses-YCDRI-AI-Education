"""/admin - login + the json api the dashboard talks to"""
import re
import time
from functools import wraps

from flask import (Blueprint, abort, jsonify, redirect, render_template,
                   request, session, url_for)

from core.store import DEFAULT_PRIMARY_COLOR, DEFAULT_SECONDARY_COLOR

HEX = re.compile(r'^#[0-9a-fA-F]{6}$')

# too many bad logins from one ip and they sit out for a bit
MAX_FAILS = 5
LOCKOUT_SECS = 60


def color_luminance(color):
    channels = [int(color[i:i + 2], 16) / 255 for i in (1, 3, 5)]
    linear = [c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4
              for c in channels]
    return 0.2126 * linear[0] + 0.7152 * linear[1] + 0.0722 * linear[2]


def color_text(background):
    return '#000000' if color_luminance(background) > 0.179 else '#ffffff'


def make_admin(store, loader, all_courses):
    bp = Blueprint('admin', __name__, url_prefix='/admin')
    fails = {}  # ip -> [count, last_attempt]

    def logged_in():
        return session.get('admin') == store.username()

    def need_login(fn):
        @wraps(fn)
        def wrapper(*a, **kw):
            if not logged_in():
                if request.path.startswith('/admin/api/'):
                    return jsonify({'error': 'login required'}), 401
                return redirect(url_for('admin.login', next=request.path))
            return fn(*a, **kw)
        return wrapper

    def need_json(fn):
        # poor man's csrf: browsers won't send json cross-site without a preflight
        @wraps(fn)
        def wrapper(*a, **kw):
            if not request.is_json:
                return jsonify({'error': 'json only'}), 415
            return fn(*a, **kw)
        return wrapper

    def locked_out(ip):
        count, last = fails.get(ip, (0, 0))
        if count >= MAX_FAILS and time.time() - last < LOCKOUT_SECS:
            return True
        if time.time() - last >= LOCKOUT_SECS:
            fails.pop(ip, None)
        return False

    # ---- pages ----

    @bp.route('/login', methods=['GET', 'POST'])
    def login():
        if logged_in():
            return redirect(url_for('admin.dashboard'))

        err = None
        if request.method == 'POST':
            ip = request.remote_addr or '?'
            if locked_out(ip):
                err = 'Too many attempts, wait a minute and try again.'
            elif store.check_login(request.form.get('username', '').strip(), request.form.get('password', '')):
                fails.pop(ip, None)
                session.clear()
                session['admin'] = store.username()
                nxt = request.args.get('next', '')
                if not nxt.startswith('/admin'):
                    nxt = url_for('admin.dashboard')
                return redirect(nxt)
            else:
                count, _ = fails.get(ip, (0, 0))
                fails[ip] = (count + 1, time.time())
                err = 'Wrong username or password.'

        return render_template('admin/login.html', error=err)

    @bp.route('/logout', methods=['POST'])
    def logout():
        session.pop('admin', None)
        return redirect(url_for('admin.login'))

    @bp.route('/')
    @need_login
    def dashboard():
        return render_template('admin/dashboard.html',
                               username=store.username(),
                               default_pw=store.using_default_password())

    # ---- api ----

    @bp.route('/api/state')
    @need_login
    def state():
        raw = loader.get_all_courses()
        courses = []
        for cid, c in all_courses().items():
            orig = raw[cid]
            courses.append({
                'id': cid,
                'title': c['title'],
                'subtitle': c['subtitle'],
                'description': c['description'],
                'color': c['color'],
                'icon': c['icon'],
                'hidden': c['hidden'],
                'modules': [{'id': m.get('id'), 'title': m.get('title')} for m in c['modules']],
                # the plugin's own values, so the ui can show what "reset" goes back to
                'defaults': {k: orig.get(k) for k in ('title', 'subtitle', 'description', 'color', 'icon')},
                'default_modules': {m.get('id'): m.get('title') for m in orig.get('modules', [])},
                'customized': bool(store.course_overrides(cid)),
            })

        loaded_plugins = loader.get_all_plugins()
        plugins = []
        for cid in store.sorted_ids(loaded_plugins):
            plugin = loaded_plugins[cid]
            plugins.append({
                'id': cid,
                'name': plugin.get_name(),
                'version': plugin.get_version(),
                'games': list(plugin.get_games().keys()),
            })

        return jsonify({
            'courses': courses,
            'config': store.config,
            'plugins': plugins,
            'account': {'username': store.username(), 'default_password': store.using_default_password()},
        })

    @bp.route('/api/courses/order', methods=['PUT'])
    @need_login
    @need_json
    def set_order():
        ids = request.json.get('order', [])
        known = loader.get_all_courses()
        if not isinstance(ids, list) or any(i not in known for i in ids):
            return jsonify({'error': 'unknown course in order'}), 400
        store.set_order(ids)
        return jsonify({'ok': True})

    @bp.route('/api/courses/<cid>', methods=['PUT'])
    @need_login
    @need_json
    def set_course(cid):
        if cid not in loader.get_all_courses():
            abort(404)
        data = request.json or {}
        color = (data.get('color') or '').strip()
        if color and not HEX.match(color):
            return jsonify({'error': 'color should look like #1a2b3c'}), 400
        for k in ('title', 'subtitle', 'description', 'icon'):
            if k in data and not isinstance(data[k], str):
                return jsonify({'error': f'{k} must be text'}), 400
        store.set_course(cid, data)
        return jsonify({'ok': True})

    @bp.route('/api/courses/<cid>', methods=['DELETE'])
    @need_login
    def reset_course(cid):
        if cid not in loader.get_all_courses():
            abort(404)
        store.reset_course(cid)
        return jsonify({'ok': True})

    @bp.route('/api/courses/<cid>/modules', methods=['PUT'])
    @need_login
    @need_json
    def set_modules(cid):
        course = loader.get_all_courses().get(cid)
        if not course:
            abort(404)
        data = request.json or {}
        mids = {m.get('id') for m in course.get('modules', [])}

        order = data.get('order')
        if order is not None and (not isinstance(order, list) or any(m not in mids for m in order)):
            return jsonify({'error': 'unknown module in order'}), 400

        titles = data.get('titles')
        if titles is not None and (not isinstance(titles, dict) or any(m not in mids for m in titles)):
            return jsonify({'error': 'unknown module id'}), 400

        store.set_modules(cid, order=order, titles=titles)
        return jsonify({'ok': True})

    @bp.route('/api/config', methods=['PUT'])
    @need_login
    @need_json
    def set_config():
        data = request.json or {}
        cfg = dict(store.config)
        proj = dict(cfg.get('project', {}))
        for k in ('title', 'subtitle', 'description', 'hero_tip'):
            if k in data.get('project', {}):
                proj[k] = str(data['project'][k])
        cfg['project'] = proj

        theme = dict(cfg.get('theme', {}))
        t = data.get('theme', {})
        if not isinstance(t, dict):
            return jsonify({'error': 'theme must be an object'}), 400
        if t.get('default') in ('light', 'dark'):
            theme['default'] = t['default']
        if 'show_toggle' in t:
            theme['show_toggle'] = bool(t['show_toggle'])
        for key in ('primary_color', 'secondary_color'):
            if key in t:
                color = t[key]
                if not isinstance(color, str) or not HEX.fullmatch(color):
                    return jsonify({'error': f'{key} should look like #800000'}), 400
                theme[key] = color.lower()
        primary = theme.get('primary_color', DEFAULT_PRIMARY_COLOR)
        secondary = theme.get('secondary_color', DEFAULT_SECONDARY_COLOR)
        if not all(isinstance(c, str) and HEX.fullmatch(c) for c in (primary, secondary)):
            return jsonify({'error': 'Theme colors must be six-digit hex colors.'}), 400
        light, dark = sorted((color_luminance(primary), color_luminance(secondary)), reverse=True)
        if (light + 0.05) / (dark + 0.05) < 4.5:
            return jsonify({'error': 'Choose primary and secondary colors with more contrast.'}), 400
        cfg['theme'] = theme

        store.save_config(cfg)
        return jsonify({'ok': True, 'text_color': color_text(secondary)})

    @bp.route('/api/account', methods=['PUT'])
    @need_login
    @need_json
    def set_account():
        data = request.json or {}
        if not store.check_login(store.username(), data.get('current_password', '')):
            return jsonify({'error': 'current password is wrong'}), 403

        user = (data.get('username') or store.username()).strip()
        pw = data.get('password') or ''
        if len(user) < 3:
            return jsonify({'error': 'username needs at least 3 characters'}), 400
        if pw and len(pw) < 6:
            return jsonify({'error': 'password needs at least 6 characters'}), 400
        if not pw and user == store.username():
            return jsonify({'error': 'nothing to change'}), 400

        if not pw:
            pw = data.get('current_password')
        store.set_login(user, pw)
        session['admin'] = user
        return jsonify({'ok': True, 'default_password': store.using_default_password()})

    @bp.route('/api/reload', methods=['POST'])
    @need_login
    def reload():
        return jsonify(loader.reload_courses())

    return bp
