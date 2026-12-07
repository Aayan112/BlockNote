# Blocknote: Note Management System

A neo-brutalist note manager. Plain HTML, CSS and JavaScript, with Supabase for sign-in and storage.

## Files

- `index.html`: the whole app
- `config.js`: your Supabase URL and publishable key
- `schema.sql`: tables, triggers and Row Level Security policies

## Setup

1. Create a project at https://supabase.com.
2. Open **SQL Editor**, paste all of `schema.sql`, and run it.
3. Open **Project Settings > API**. Copy the **Project URL** and the **publishable (anon) key** into `config.js`.
4. Open **Authentication > URL Configuration**. Set **Site URL** to where the app is hosted, and add that address under **Redirect URLs**. For local testing, use `http://localhost:8000/index.html`.
5. Optional: under **Authentication > Providers > Email**, turn off "Confirm email" if you want to skip email confirmation while testing.
6. Serve the folder, for example `python3 -m http.server 8000`, then open `http://localhost:8000`. Opening `index.html` straight from disk can break the email links.

To deploy, upload the three files to any static host (Netlify, Vercel, Cloudflare Pages, GitHub Pages).

## Security

- Only the publishable key goes in `config.js`. Never use the `service_role` or secret key in this app.
- Row Level Security is on for every table. Each user can only read and write their own rows, and a note can only be attached to a category the user owns.
- The browser stores only the Supabase session and your light/dark choice. Notes and categories live in Supabase.

## Features

- Email and password sign up, sign in, password toggle, forgot and reset password, sign out, persistent sessions
- Categories: create, rename, delete with confirmation, note counts
- Notes: title-only cards that expand and collapse, three-dot menu (Edit, Rename, Delete), autosave while editing, Copy all text
- Search across titles and content in every category
- Notes reload when you return to the tab, so changes from another device appear
- Light and dark mode, mobile-first layout
