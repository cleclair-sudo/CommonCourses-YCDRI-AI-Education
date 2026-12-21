"""Everything the admin panel can change lives here, saved as json under data/"""
import copy
import json
import os
import secrets

from werkzeug.security import check_password_hash, generate_password_hash

DEFAULT_USER = 'admin'
DEFAULT_PASS = 'admin'
DEFAULT_PRIMARY_COLOR = '#800000'
DEFAULT_SECONDARY_COLOR = '#ffffff'

# fields on a course the admin is allowed to override
COURSE_FIELDS = ('title', 'subtitle', 'description', 'color', 'icon')


class Store:

    def __init__(self, root):
        self.data_dir = os.path.join(root, 'data')
        os.makedirs(self.data_dir, exist_ok=True)

        self.admin_path = os.path.join(self.data_dir, 'admin.json')
        self.overrides_path = os.path.join(self.data_dir, 'overrides.json')
        self.config_path = os.path.join(root, 'plugins', 'config.json')
        example = os.path.join(root, 'plugins', 'config.example.json')

        self.admin = self._read(self.admin_path) or self._fresh_admin()
        self.overrides = self._read(self.overrides_path) or {'order': [], 'courses': {}}
        self.overrides.setdefault('order', [])
        self.overrides.setdefault('courses', {})
        self.config = self._read(self.config_path) or self._read(example) or {}

    # ---- file helpers ----

    def _read(self, path):
        if not os.path.exists(path):
            return None
        with open(path, 'r', encoding='utf-8') as f:
            return json.load(f)

    def _write(self, path, data):
        tmp = path + '.tmp'
        with open(tmp, 'w', encoding='utf-8') as f:
            json.dump(data, f, indent=2, ensure_ascii=False)
        os.replace(tmp, path)

    # ---- login ----

    def _fresh_admin(self):
        # first boot: admin/admin + a random secret so sessions aren't forgeable
        data = {
            'username': DEFAULT_USER,
            'password_hash': generate_password_hash(DEFAULT_PASS),
            'default_password': True,
            'secret_key': secrets.token_hex(32),
        }
        self._write(self.admin_path, data)
        return data

    def secret_key(self):
        return self.admin['secret_key']

    def username(self):
        return self.admin['username']

    def using_default_password(self):
        return bool(self.admin.get('default_password'))

    def check_login(self, user, pw):
        if user != self.admin['username']:
            return False
        return check_password_hash(self.admin['password_hash'], pw or '')

    def set_login(self, user, pw):
        self.admin['username'] = user
        self.admin['password_hash'] = generate_password_hash(pw)
        self.admin['default_password'] = (user == DEFAULT_USER and pw == DEFAULT_PASS)
        self._write(self.admin_path, self.admin)

    # ---- site config ----

    def save_config(self, cfg):
        self.config = cfg
        self._write(self.config_path, cfg)

    # ---- course overrides ----

    def _save_overrides(self):
        self._write(self.overrides_path, self.overrides)

    def set_order(self, ids):
        self.overrides['order'] = list(ids)
        self._save_overrides()

    def set_course(self, cid, fields):
        ov = self.overrides['courses'].setdefault(cid, {})
        for k in COURSE_FIELDS:
            if k in fields:
                val = (fields[k] or '').strip()
                if val:
                    ov[k] = val
                else:
                    ov.pop(k, None)  # blank = go back to the plugin's value
        if 'hidden' in fields:
            ov['hidden'] = bool(fields['hidden'])
        self._save_overrides()

    def set_modules(self, cid, order=None, titles=None):
        ov = self.overrides['courses'].setdefault(cid, {})
        if order is not None:
            ov['module_order'] = list(order)
        if titles is not None:
            mods = ov.setdefault('modules', {})
            for mid, title in titles.items():
                title = (title or '').strip()
                if title:
                    mods[mid] = {'title': title}
                else:
                    mods.pop(mid, None)
        self._save_overrides()

    def reset_course(self, cid):
        self.overrides['courses'].pop(cid, None)
        self._save_overrides()

    def course_overrides(self, cid):
        return self.overrides['courses'].get(cid, {})

    # ---- merging ----

    def sorted_ids(self, raw):
        # pinned order first, anything new tacks onto the end
        ids = [i for i in self.overrides['order'] if i in raw]
        ids += [i for i in raw if i not in ids]
        return ids

    def merged(self, raw):
        """plugin course data with admin overrides layered on top, in display order"""
        out = {}
        for cid in self.sorted_ids(raw):
            c = copy.deepcopy(raw[cid])
            ov = self.overrides['courses'].get(cid, {})
            for k in COURSE_FIELDS:
                if ov.get(k):
                    c[k] = ov[k]
            c['hidden'] = bool(ov.get('hidden'))
            c['modules'] = self._merge_modules(c.get('modules', []), ov)
            out[cid] = c
        return out

    def _merge_modules(self, mods, ov):
        titles = ov.get('modules', {})
        for m in mods:
            t = titles.get(m.get('id'), {}).get('title')
            if t:
                m['title'] = t

        order = ov.get('module_order')
        if not order:
            return mods
        by_id = {m.get('id'): m for m in mods}
        sorted_mods = [by_id[i] for i in order if i in by_id]
        sorted_mods += [m for m in mods if m.get('id') not in order]
        return sorted_mods
