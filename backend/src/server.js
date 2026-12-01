import "dotenv/config";
import cors from "cors";
import express from "express";
import { createClient } from "@supabase/supabase-js";

const { SUPABASE_URL, SUPABASE_ANON_KEY } = process.env;

if (!SUPABASE_URL || !SUPABASE_ANON_KEY) {
  throw new Error("SUPABASE_URL and SUPABASE_ANON_KEY must be configured.");
}

const app = express();
const allowedOrigins = (process.env.FRONTEND_ORIGINS
  || "http://localhost:5500,http://127.0.0.1:5500")
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

app.use(cors({ origin: allowedOrigins }));
app.use(express.json({ limit: "1mb" }));

function createUserClient(accessToken) {
  return createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
    global: {
      headers: { Authorization: `Bearer ${accessToken}` },
    },
    auth: {
      autoRefreshToken: false,
      persistSession: false,
      detectSessionInUrl: false,
    },
  });
}

async function requireUser(req, res, next) {
  const authorization = req.get("authorization") || "";
  const match = authorization.match(/^Bearer\s+(.+)$/i);

  if (!match) {
    return res.status(401).json({ error: "A valid bearer token is required." });
  }

  const supabase = createUserClient(match[1]);
  const { data, error } = await supabase.auth.getUser(match[1]);

  if (error || !data.user) {
    return res.status(401).json({ error: "The access token is invalid or expired." });
  }

  req.supabase = supabase;
  req.user = data.user;
  next();
}

function validateNoteFields(body, { partial = false } = {}) {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return "The request body must be a JSON object.";
  }

  const allowedFields = ["title", "content"];
  const providedFields = allowedFields.filter((field) => Object.hasOwn(body, field));

  if (providedFields.length === 0 || (!partial && providedFields.length !== allowedFields.length)) {
    return partial
      ? "Provide at least one of title or content."
      : "Both title and content are required.";
  }

  if (Object.hasOwn(body, "title")) {
    if (typeof body.title !== "string" || !body.title.trim() || body.title.trim().length > 200) {
      return "Title must be a non-empty string of at most 200 characters.";
    }
  }

  if (Object.hasOwn(body, "content") && typeof body.content !== "string") {
    return "Content must be a string.";
  }

  return null;
}

function isUuid(value) {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(value);
}

app.get("/api/health", (_req, res) => {
  res.json({ status: "ok" });
});

app.get("/api/notes", requireUser, async (req, res, next) => {
  const { data, error } = await req.supabase
    .from("notes")
    .select("id, title, content, created_at, updated_at")
    .order("updated_at", { ascending: false });

  if (error) return next(error);
  res.json({ notes: data });
});

app.get("/api/notes/:id", requireUser, async (req, res, next) => {
  if (!isUuid(req.params.id)) {
    return res.status(400).json({ error: "Note ID must be a UUID." });
  }

  const { data, error } = await req.supabase
    .from("notes")
    .select("id, title, content, created_at, updated_at")
    .eq("id", req.params.id)
    .maybeSingle();

  if (error) return next(error);
  if (!data) return res.status(404).json({ error: "Note not found." });
  res.json({ note: data });
});

app.post("/api/notes", requireUser, async (req, res, next) => {
  const validationError = validateNoteFields(req.body);
  if (validationError) return res.status(400).json({ error: validationError });

  const { data, error } = await req.supabase
    .from("notes")
    .insert({
      user_id: req.user.id,
      title: req.body.title.trim(),
      content: req.body.content,
    })
    .select("id, title, content, created_at, updated_at")
    .single();

  if (error) return next(error);
  res.status(201).json({ note: data });
});

app.patch("/api/notes/:id", requireUser, async (req, res, next) => {
  if (!isUuid(req.params.id)) {
    return res.status(400).json({ error: "Note ID must be a UUID." });
  }

  const validationError = validateNoteFields(req.body, { partial: true });
  if (validationError) return res.status(400).json({ error: validationError });

  const updates = {};
  if (Object.hasOwn(req.body, "title")) updates.title = req.body.title.trim();
  if (Object.hasOwn(req.body, "content")) updates.content = req.body.content;

  const { data, error } = await req.supabase
    .from("notes")
    .update(updates)
    .eq("id", req.params.id)
    .select("id, title, content, created_at, updated_at")
    .maybeSingle();

  if (error) return next(error);
  if (!data) return res.status(404).json({ error: "Note not found." });
  res.json({ note: data });
});

app.delete("/api/notes/:id", requireUser, async (req, res, next) => {
  if (!isUuid(req.params.id)) {
    return res.status(400).json({ error: "Note ID must be a UUID." });
  }

  const { data, error } = await req.supabase
    .from("notes")
    .delete()
    .eq("id", req.params.id)
    .select("id")
    .maybeSingle();

  if (error) return next(error);
  if (!data) return res.status(404).json({ error: "Note not found." });
  res.status(204).end();
});

app.use((_req, res) => {
  res.status(404).json({ error: "Route not found." });
});

app.use((error, _req, res, _next) => {
  if (error instanceof SyntaxError && "body" in error) {
    return res.status(400).json({ error: "Request body contains invalid JSON." });
  }

  console.error("Backend request failed:", error);
  res.status(500).json({ error: "An unexpected server error occurred." });
});

const port = Number(process.env.PORT) || 3000;
app.listen(port, () => {
  console.log(`Note-teryx backend listening on port ${port}.`);
});
