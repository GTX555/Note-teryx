# Note-teryx

A simple website for creating and managing notes.

## Features

- Create and edit notes
- Keep your notes organized
- all notes saved as md files

## Getting Started

Run the project using the setup instructions for your development environment.

## Backend setup

The backend is an Express API that stores notes in Supabase. It requires a Supabase
project with Authentication enabled.

1. In the Supabase SQL Editor, run [`supabase/schema.sql`](supabase/schema.sql).
2. Copy `backend/.env.example` to `backend/.env` and set your Supabase project URL
   and publishable (or legacy anon) key.
3. In a terminal, run:

   ```powershell
   cd backend
   npm install
   npm start
   ```

The API listens on `http://localhost:3000`. To use it, a user must first sign in
through Supabase Auth and send their access token as
`Authorization: Bearer <access-token>`. The SQL schema restricts each user to
their own notes with Row Level Security. Never put a Supabase service-role key
in the frontend or this backend configuration.

Available routes:

- `GET /api/health` — health check
- `GET /api/notes` — list the signed-in user's notes
- `GET /api/notes/:id` — get one note
- `POST /api/notes` — create a note (`title`, `content`)
- `PATCH /api/notes/:id` — update `title` and/or `content`
- `DELETE /api/notes/:id` — delete a note
