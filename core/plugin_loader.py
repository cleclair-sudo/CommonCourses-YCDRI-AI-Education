"""Loads course plugins and optional server-side plugin startup hooks."""
import importlib.util
from pathlib import Path

from flask import Blueprint, render_template

from core.plugin_base import CoursePlugin


class PluginLoader:

    def __init__(self, plugins_dir):
        self.dir = Path(plugins_dir)
        self.plugins = {}
        self.courses = {}

    def load_plugins(self, app):
        if not self.dir.exists():
            print(f"[plugins] {self.dir} not found")
            return

        # folders starting with _ are skipped (like _template)
        for folder in self._folders():
            self._load(folder, app)

    def _folders(self):
        if not self.dir.exists():
            return []
        return [f for f in sorted(self.dir.iterdir())
                if f.is_dir() and not f.name.startswith('_') and (f / 'course.py').exists()]

    def load_addons(self, app, store):
        if not self.dir.exists():
            return

        # Underscored folders can provide add-ons without becoming courses.
        for path in sorted(self.dir.glob('*/plugin.py')):
            spec = importlib.util.spec_from_file_location(
                f"plugin_{path.parent.name}_startup", path
            )
            if spec is None or spec.loader is None:
                raise ImportError(f"Cannot load plugin startup hook: {path}")
            mod = importlib.util.module_from_spec(spec)
            spec.loader.exec_module(mod)
            init_app = getattr(mod, 'init_app', None)
            if not callable(init_app):
                raise TypeError(f"{path} must define init_app(app, store, loader)")
            init_app(app, store, self)
            print(f"[plugins] started add-on {path.parent.name}")

    def _import(self, folder):
        # unique module name, otherwise every plugin is just "course"
        spec = importlib.util.spec_from_file_location(f"plugin_{folder.name}", folder / 'course.py')
        mod = importlib.util.module_from_spec(spec)
        spec.loader.exec_module(mod)
        return [thing() for thing in vars(mod).values()
                if isinstance(thing, type) and issubclass(thing, CoursePlugin) and thing is not CoursePlugin]

    def _load(self, folder, app):
        try:
            for p in self._import(folder):
                cid = p.get_id()
                self.plugins[cid] = p
                self.courses[cid] = p.get_course()
                self._hook_games(p, cid, folder, app)
                print(f"[plugins] loaded {p.get_name()} (v{p.get_version()})")

        except Exception as e:
            print(f"[plugins] failed to load {folder.name}: {e}")

    def reload_courses(self):
        """Re-run every course.py and refresh course data in place.
        Flask won't take new blueprints after startup, so brand new plugins
        still need a restart - those get returned so the admin can be told."""
        refreshed, new, broken = [], [], []
        for folder in self._folders():
            try:
                for p in self._import(folder):
                    cid = p.get_id()
                    if cid not in self.plugins:
                        new.append(cid)
                        continue
                    self.plugins[cid] = p
                    # game routes hold a ref to this dict, so mutate rather than replace
                    self.courses[cid].clear()
                    self.courses[cid].update(p.get_course())
                    refreshed.append(cid)
            except Exception as e:
                broken.append(f"{folder.name}: {e}")
        return {'refreshed': refreshed, 'needs_restart': new, 'errors': broken}

    def _hook_games(self, p, cid, folder, app):
        # games/ holds the plugin's html/js/css. js+css get served at /plugins/<id>/...
        games = folder / 'games'
        bp = Blueprint(cid, __name__,
                       template_folder=str(games),
                       static_folder=str(games),
                       static_url_path=f'/plugins/{cid}')

        # game pages get their course passed in, in case they need the module data
        course = self.courses[cid]
        for url, tmpl in p.get_games().items():
            bp.add_url_rule(url, url.strip('/').replace('/', '_').replace('-', '_'),
                            lambda t=tmpl: render_template(t, course=course))

        app.register_blueprint(bp)

    def get_course(self, cid):
        return self.courses.get(cid)

    def get_plugin(self, cid):
        return self.plugins.get(cid)

    def get_all_courses(self):
        return self.courses

    def get_all_plugins(self):
        return self.plugins
