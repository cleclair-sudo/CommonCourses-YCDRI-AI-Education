// admin dashboard - talks to /admin/api/*

let state = null;

// ---- helpers ----

async function api(url, method = 'GET', body) {
    const opts = { method, headers: {} };
    if (body !== undefined) {
        opts.headers['Content-Type'] = 'application/json';
        opts.body = JSON.stringify(body);
    }
    const res = await fetch(url, opts);
    if (res.status === 401) {
        location.href = '/admin/login';
        return;
    }
    let data = {};
    try { data = await res.json(); } catch (e) { /* no body, whatever */ }
    if (!res.ok) throw new Error(data.error || `${res.status} error`);
    return data;
}

let toastTimer;
function toast(msg, kind = 'ok') {
    const el = document.getElementById('toast');
    el.textContent = msg;
    el.className = `adm-toast show ${kind}`;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), 2800);
}

function fail(err) {
    console.error(err);
    toast(err.message || 'Something broke', 'err');
}

function showTab(name) {
    document.querySelectorAll('.adm-tab').forEach(t => t.classList.toggle('active', t.dataset.tab === name));
    document.querySelectorAll('.adm-panel').forEach(p => p.classList.toggle('active', p.dataset.panel === name));
    history.replaceState(null, '', `#${name}`);
}

// generic html5 drag sorting for a list of children, calls done(ids) after a drop
function sortable(container, itemSel, idAttr, done) {
    let dragged = null;

    container.addEventListener('dragstart', e => {
        // nearest draggable thing has to be one of ours, otherwise a module drag
        // bubbling up would also grab its parent course
        const item = e.target.closest('[draggable="true"]');
        if (!item || !item.matches(itemSel) || item.parentElement !== container) return;
        dragged = item;
        item.classList.add('dragging');
        e.dataTransfer.effectAllowed = 'move';
        e.dataTransfer.setData('text/plain', item.dataset[idAttr]);
    });

    container.addEventListener('dragover', e => {
        if (!dragged) return;
        e.preventDefault();
        const over = e.target.closest(itemSel);
        if (!over || over === dragged || over.parentElement !== container) return;
        const box = over.getBoundingClientRect();
        const before = e.clientY < box.top + box.height / 2;
        container.insertBefore(dragged, before ? over : over.nextSibling);
    });

    container.addEventListener('dragend', () => {
        if (!dragged) return;
        dragged.classList.remove('dragging');
        dragged = null;
        const ids = [...container.querySelectorAll(`:scope > ${itemSel}`)].map(el => el.dataset[idAttr]);
        done(ids);
    });
}

// ---- courses ----

function renderCourses() {
    const list = document.getElementById('courseList');
    list.innerHTML = '';
    document.getElementById('noCourses').hidden = state.courses.length > 0;

    for (const c of state.courses) {
        list.appendChild(buildCourse(c));
    }
}

function buildCourse(c) {
    const node = document.getElementById('courseTpl').content.firstElementChild.cloneNode(true);
    node.dataset.id = c.id;
    node.classList.toggle('is-hidden', c.hidden);

    node.querySelector('.adm-swatch').style.background = c.color;
    node.querySelector('.adm-course-icon').textContent = c.icon;
    node.querySelector('.adm-course-title').textContent = c.title;
    node.querySelector('.adm-course-sub').textContent = c.subtitle;
    node.querySelector('.adm-badge-hidden').hidden = !c.hidden;
    node.querySelector('.adm-badge-custom').hidden = !c.customized;

    const form = node.querySelector('.adm-course-form');
    // form.title / form.hidden are real DOM props on the form itself, so go through elements
    const f = form.elements;
    f.title.value = c.title;
    f.subtitle.value = c.subtitle;
    f.description.value = c.description;
    f.icon.value = c.icon;
    f.color.value = c.color;
    f.color_pick.value = c.color;
    f.hidden.checked = c.hidden;

    // placeholders show what the plugin ships with
    for (const k of ['title', 'subtitle', 'description', 'icon', 'color']) {
        f[k].placeholder = c.defaults[k] || '';
    }

    f.color_pick.addEventListener('input', () => f.color.value = f.color_pick.value);
    f.color.addEventListener('input', () => {
        if (/^#[0-9a-fA-F]{6}$/.test(f.color.value)) f.color_pick.value = f.color.value;
    });

    const mods = form.querySelector('.adm-module-list');
    for (const m of c.modules) {
        const li = document.getElementById('moduleTpl').content.firstElementChild.cloneNode(true);
        li.dataset.mid = m.id;
        const inp = li.querySelector('.adm-module-title');
        inp.value = m.title;
        inp.placeholder = c.default_modules[m.id] || '';
        li.querySelector('.adm-module-id').textContent = m.id;
        mods.appendChild(li);
    }
    sortable(mods, '.adm-module', 'mid', () => {});

    node.querySelector('.adm-edit').addEventListener('click', () => {
        form.hidden = !form.hidden;
        node.draggable = form.hidden;  // dragging while typing is annoying
    });
    node.querySelector('.adm-cancel').addEventListener('click', () => {
        form.hidden = true;
        node.draggable = true;
    });
    form.addEventListener('submit', e => {
        e.preventDefault();
        saveCourse(c.id, form).catch(fail);
    });
    node.querySelector('.adm-reset').addEventListener('click', () => {
        if (!confirm(`Reset "${c.title}" back to what the plugin defines?`)) return;
        api(`/admin/api/courses/${c.id}`, 'DELETE')
            .then(() => { toast('Reset'); return refresh(); })
            .catch(fail);
    });

    return node;
}

async function saveCourse(id, form) {
    const f = form.elements;
    const body = {
        title: f.title.value,
        subtitle: f.subtitle.value,
        description: f.description.value,
        icon: f.icon.value,
        color: f.color.value,
        hidden: f.hidden.checked,
    };
    await api(`/admin/api/courses/${id}`, 'PUT', body);

    const items = [...form.querySelectorAll('.adm-module')];
    const titles = {};
    items.forEach(li => titles[li.dataset.mid] = li.querySelector('.adm-module-title').value);
    await api(`/admin/api/courses/${id}/modules`, 'PUT', {
        order: items.map(li => li.dataset.mid),
        titles,
    });

    toast('Saved');
    await refresh();
}

function saveOrder(ids) {
    api('/admin/api/courses/order', 'PUT', { order: ids })
        .then(() => toast('Order saved'))
        .catch(fail);
}

// ---- site ----

function renderSite() {
    const f = document.getElementById('siteForm').elements;
    const p = state.config.project || {};
    const t = state.config.theme || {};
    f.title.value = p.title || '';
    f.subtitle.value = p.subtitle || '';
    f.description.value = p.description || '';
    f.hero_tip.value = p.hero_tip || '';
    f.theme_default.value = t.default || 'light';
    f.show_toggle.checked = t.show_toggle !== false;
    f.primary_color.value = t.primary_color || '#800000';
    f.secondary_color.value = t.secondary_color || '#ffffff';
}

async function saveSite(e) {
    e.preventDefault();
    const f = e.target.elements;
    const result = await api('/admin/api/config', 'PUT', {
        project: {
            title: f.title.value,
            subtitle: f.subtitle.value,
            description: f.description.value,
            hero_tip: f.hero_tip.value,
        },
        theme: {
            default: f.theme_default.value,
            show_toggle: f.show_toggle.checked,
            primary_color: f.primary_color.value,
            secondary_color: f.secondary_color.value,
        },
    });
    document.documentElement.style.setProperty('--brand-primary', f.primary_color.value);
    document.documentElement.style.setProperty('--brand-secondary', f.secondary_color.value);
    document.documentElement.style.setProperty('--brand-text', result.text_color);
    toast('Site settings saved');
}

// ---- plugins ----

function renderPlugins() {
    const tbody = document.getElementById('pluginRows');
    tbody.innerHTML = '';
    for (const p of state.plugins) {
        const tr = document.createElement('tr');
        tr.className = 'adm-plugin-row';
        tr.draggable = true;
        tr.dataset.id = p.id;
        const gripCell = document.createElement('td');
        gripCell.appendChild(document.getElementById('pluginGripTpl').content.firstElementChild.cloneNode(true));
        tr.appendChild(gripCell);
        const cells = [p.id, p.name, p.version, p.games.length ? p.games.join(', ') : '—'];
        for (const text of cells) {
            const td = document.createElement('td');
            td.textContent = text;
            tr.appendChild(td);
        }
        tbody.appendChild(tr);
    }
}

async function reloadPlugins() {
    const r = await api('/admin/api/reload', 'POST');
    let msg = `Reloaded ${r.refreshed.length} course(s)`;
    if (r.needs_restart.length) msg += ` · new: ${r.needs_restart.join(', ')} (restart needed)`;
    if (r.errors.length) msg += ` · errors: ${r.errors.join('; ')}`;
    toast(msg, r.errors.length ? 'err' : 'ok');
    await refresh();
}

// ---- account ----

async function saveAccount(e) {
    e.preventDefault();
    const f = e.target.elements;
    if (f.password.value !== f.confirm.value) {
        toast('Passwords don\'t match', 'err');
        return;
    }
    const r = await api('/admin/api/account', 'PUT', {
        username: f.username.value,
        password: f.password.value,
        current_password: f.current_password.value,
    });
    f.password.value = f.confirm.value = f.current_password.value = '';
    toast('Login updated');
    const warn = document.getElementById('defaultPwWarning');
    if (warn && !r.default_password) warn.remove();
}

// ---- boot ----

async function refresh() {
    state = await api('/admin/api/state');
    renderCourses();
    renderSite();
    renderPlugins();
    document.getElementById('accountForm').elements.username.value = state.account.username;
}

document.addEventListener('DOMContentLoaded', () => {
    document.querySelectorAll('.adm-tab').forEach(t => t.addEventListener('click', () => showTab(t.dataset.tab)));
    document.querySelectorAll('[data-goto]').forEach(b => b.addEventListener('click', () => showTab(b.dataset.goto)));
    if (location.hash) showTab(location.hash.slice(1));

    sortable(document.getElementById('courseList'), '.adm-course', 'id', saveOrder);
    sortable(document.getElementById('pluginRows'), '.adm-plugin-row', 'id', saveOrder);
    document.getElementById('siteForm').addEventListener('submit', e => saveSite(e).catch(fail));
    document.getElementById('accountForm').addEventListener('submit', e => saveAccount(e).catch(fail));
    document.getElementById('reloadBtn').addEventListener('click', () => reloadPlugins().catch(fail));

    refresh().catch(fail);
});
