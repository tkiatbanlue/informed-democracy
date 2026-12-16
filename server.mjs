import { createServer } from "node:http";
import { randomUUID } from "node:crypto";
import { mkdir, readFile, rename, stat, writeFile } from "node:fs/promises";
import { extname, join, normalize, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { seedCommunityNotes } from "./web/data.js";

const rootDir = resolve(fileURLToPath(new URL("./web", import.meta.url)));
const dataDir = resolve(fileURLToPath(new URL("./.data", import.meta.url)));
const notesFile = join(dataDir, "notes.json");
const port = Number(process.env.PORT ?? 4180);

const mimeTypes = {
  ".css": "text/css; charset=utf-8",
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".svg": "image/svg+xml",
};

function sendJson(response, status, payload) {
  response.writeHead(status, {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store",
  });
  response.end(JSON.stringify(payload));
}

async function readNotes() {
  try {
    const raw = await readFile(notesFile, "utf8");
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed.notes)) return parsed.notes;
  } catch {
    // Fall back to the seeded demo notes on first run.
  }
  return structuredClone(seedCommunityNotes);
}

async function writeNotes(notes) {
  await mkdir(dataDir, { recursive: true });
  const tempFile = `${notesFile}.tmp`;
  await writeFile(tempFile, JSON.stringify({ notes }, null, 2), "utf8");
  await rename(tempFile, notesFile);
}

async function readJsonBody(request, maxBytes = 20_000) {
  let body = "";
  for await (const chunk of request) {
    body += chunk;
    if (Buffer.byteLength(body) > maxBytes) {
      const error = new Error("Payload too large");
      error.status = 413;
      throw error;
    }
  }
  try {
    return JSON.parse(body || "{}");
  } catch {
    const error = new Error("Invalid JSON");
    error.status = 400;
    throw error;
  }
}

async function handleNotesApi(request, response, issueId) {
  if (!/^[A-Za-z0-9_-]{1,120}$/.test(issueId)) {
    sendJson(response, 400, { error: "Invalid issue id" });
    return;
  }

  if (request.method === "GET") {
    const notes = (await readNotes()).filter((note) => note.issueId === issueId);
    sendJson(response, 200, { notes });
    return;
  }

  if (request.method === "POST") {
    let payload;
    try {
      payload = await readJsonBody(request);
    } catch (error) {
      sendJson(response, error.status ?? 400, { error: error.message });
      return;
    }

    const body = String(payload.body ?? "").trim();
    const source = String(payload.source ?? "").trim();
    if (!body || body.length > 1000) {
      sendJson(response, 400, { error: "Note must be 1–1000 characters" });
      return;
    }
    if (source.length > 500) {
      sendJson(response, 400, { error: "Source must be 500 characters or fewer" });
      return;
    }

    const notes = await readNotes();
    const note = {
      id: `note-${randomUUID()}`,
      issueId,
      body,
      source,
      createdAt: new Date().toISOString(),
    };
    notes.push(note);
    await writeNotes(notes);
    sendJson(response, 201, { note });
    return;
  }

  sendJson(response, 405, { error: "Method not allowed" });
}

const server = createServer(async (request, response) => {
  try {
    const url = new URL(request.url ?? "/", "http://localhost");
    const notesMatch = url.pathname.match(/^\/api\/issues\/([^/]+)\/notes$/);
    if (notesMatch) {
      await handleNotesApi(
        request,
        response,
        decodeURIComponent(notesMatch[1]),
      );
      return;
    }

    const requestedPath = decodeURIComponent(url.pathname);
    const relativePath = requestedPath === "/" ? "/index.html" : requestedPath;
    const filePath = resolve(
      rootDir,
      normalize(relativePath).replace(/^([/\\])+/, ""),
    );

    if (!filePath.startsWith(rootDir + sep)) {
      response.writeHead(403);
      response.end("Forbidden");
      return;
    }

    const fileStat = await stat(filePath);
    if (!fileStat.isFile()) {
      response.writeHead(404);
      response.end("Not found");
      return;
    }

    const body = await readFile(filePath);
    response.writeHead(200, {
      "Content-Type": mimeTypes[extname(filePath)] ?? "application/octet-stream",
      "Cache-Control": "no-store",
    });
    response.end(body);
  } catch {
    if (!response.headersSent) {
      sendJson(response, 500, { error: "Server error" });
    } else {
      response.end();
    }
  }
});

server.listen(port, () => {
  console.log(`Informed Democracy trial MVP: http://localhost:${port}`);
});
