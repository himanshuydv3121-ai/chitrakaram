# Chitrakaram (चित्रकार्म)

Free photo editor plus poster designer, made in India. Thousands of templates, fonts in 30+ scripts, text effects, and an owner account for managing the site.

- Static website (HTML, CSS, JavaScript). No build step.
- Backend: [Supabase](https://supabase.com) (login, saved designs, contact form, owner tools).
- Hosting: any static host. `render.yaml` is included for Render.

## Quick start
1. Create a Supabase project and run `supabase/schema.sql` in its SQL Editor.
2. Put the project URL and **anon** key in `js/config.js`. Never use the `service_role` key in this repo.
3. Deploy the folder as a static site.

Full steps are in [SETUP.md](SETUP.md).

## Structure
- `*.html`: pages (`index`, `templates`, `editor`, `login`, `dashboard`, `admin`, `contact`, `about`, `privacy`, `terms`)
- `js/`: editor, template engine, fonts, Supabase client, owner text editing
- `supabase/`: database schema and the optional email-alert function
