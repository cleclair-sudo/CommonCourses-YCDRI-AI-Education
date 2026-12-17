# Admin Panel

The site has a small built-in backend at **`/admin`** for the stuff you'd otherwise have to edit code or json for.

## Logging in

- URL: `http://localhost:5000/admin`
- Default login: **`admin` / `admin`**

The first time the server runs it creates `data/admin.json` with that default login (password is hashed) and a random session secret. The dashboard shows a warning until you change the default password - do that on the **Account** tab. After 5 wrong passwords from one IP, logins are blocked for a minute.

Forgot the password? Stop the server, delete `data/admin.json`, start it again. You're back to `admin` / `admin`.

## What you can do

### Courses tab
- **Reorder** - drag courses up/down. Saves on drop.
- **Rename / re-describe** - click *Edit*, change title, subtitle, description.
- **Icon + color** - any emoji, plus a color picker (or type a hex). The color shows up on the homepage card border/hover and the course progress bar.
- **Hide** - keeps the plugin loaded but takes it off the homepage and 404s its page.
- **Modules** - drag to reorder and rename them inside the course.
- **Reset to plugin defaults** - throws away every override for that course.

Blank fields fall back to whatever the plugin's `course.py` says. Everything is stored as a layer *on top of* the plugin in `data/overrides.json`, so pulling a plugin update won't wipe your changes.

### Site tab
Homepage title, subtitle, description, footer tip, default theme and whether the light/dark toggle shows. This writes `plugins/config.json` (same file described in [CONFIG.md](CONFIG.md)), and the change is live immediately - no restart.

### Plugins tab
Lists loaded plugins with version and game pages. Drag plugins to reorder them; this also changes the course order on the homepage. **Reload course data** re-runs every `course.py` and refreshes course content without a restart. Brand new plugin folders still need a restart because Flask can't register new routes after boot.

### Account tab
Change the admin username and/or password. Current password is required.

## Files

| File | What | In Git? |
|------|------|---------|
| `data/admin.json` | username, password hash, session secret | no |
| `data/overrides.json` | course/plugin order, renames, colors, hidden flags, module order/names | no |
| `plugins/config.json` | homepage text + theme | no |

Back up `data/` if you care about your customizations.

## API

Everything the dashboard does goes through `/admin/api/*` and needs the logged-in session cookie. Mutations must be sent as JSON (`Content-Type: application/json`).

| Method | Path | Body |
|--------|------|------|
| GET | `/admin/api/state` | - |
| PUT | `/admin/api/courses/order` | `{"order": ["id1", "id2"]}` (used by course and plugin reordering) |
| PUT | `/admin/api/courses/<id>` | `{"title", "subtitle", "description", "icon", "color", "hidden"}` (any subset) |
| DELETE | `/admin/api/courses/<id>` | - (reset overrides) |
| PUT | `/admin/api/courses/<id>/modules` | `{"order": [...], "titles": {"mod_id": "New name"}}` |
| PUT | `/admin/api/config` | `{"project": {...}, "theme": {...}}` |
| PUT | `/admin/api/account` | `{"username", "password", "current_password"}` |
| POST | `/admin/api/reload` | - |
