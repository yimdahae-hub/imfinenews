import { createReadStream } from 'node:fs';
import { mkdir, readFile, stat } from 'node:fs/promises';
import { createServer } from 'node:http';
import { extname, resolve, sep } from 'node:path';
import { Readable } from 'node:stream';
import { fileURLToPath } from 'node:url';
import { DatabaseSync } from 'node:sqlite';
import worker from '../worker/index.mjs';

const root = fileURLToPath(new URL('../out', import.meta.url));
const data = new URL('../.local/', import.meta.url);
const migrations = new URL('../drizzle/', import.meta.url);
const port = Number(process.env.GOOD_NEWS_PORT || 3000);
await mkdir(data, { recursive: true });
const sqlite = new DatabaseSync(fileURLToPath(new URL('good-news.sqlite', data)));
const { entries } = JSON.parse(await readFile(new URL('meta/_journal.json', migrations), 'utf8'));
sqlite.exec('CREATE TABLE IF NOT EXISTS applied_migrations (tag TEXT PRIMARY KEY)');
for (const { tag } of entries) {
  if (sqlite.prepare('SELECT tag FROM applied_migrations WHERE tag = ?').get(tag)) continue;
  const sql = await readFile(new URL(tag + '.sql', migrations), 'utf8');
  sqlite.exec('BEGIN');
  try {
    sqlite.exec(sql);
    sqlite.prepare('INSERT INTO applied_migrations (tag) VALUES (?)').run(tag);
    sqlite.exec('COMMIT');
  } catch (error) {
    sqlite.exec('ROLLBACK');
    throw error;
  }
}

const db = {
  prepare(sql) {
    return {
      bind(...params) {
        const statement = sqlite.prepare(sql);
        return {
          run() {
            if (statement.columns().length) return { results: statement.all(...params) };
            return { meta: statement.run(...params) };
          },
        };
      },
    };
  },
  batch(statements) {
    sqlite.exec('BEGIN');
    try {
      const results = statements.map((statement) => statement.run());
      sqlite.exec('COMMIT');
      return results;
    } catch (error) {
      sqlite.exec('ROLLBACK');
      throw error;
    }
  },
};

const types = {
  '.css': 'text/css', '.html': 'text/html', '.js': 'text/javascript', '.svg': 'image/svg+xml',
  '.txt': 'text/plain', '.webp': 'image/webp', '.woff2': 'font/woff2',
};
const assets = {
  async fetch(request) {
    const url = new URL(request.url);
    let file = resolve(root, '.' + decodeURIComponent(url.pathname));
    if (file !== root && !file.startsWith(root + sep)) return new Response(null, { status: 404 });
    const meta = await stat(file).catch(() => null);
    if (meta?.isDirectory() && !url.pathname.endsWith('/')) {
      url.pathname += '/';
      return Response.redirect(url, 308);
    }
    if (meta?.isDirectory()) file = resolve(file, 'index.html');
    let status = 200;
    if (!(await stat(file).catch(() => null))?.isFile()) {
      status = 404;
      file = resolve(root, '404.html');
    }
    const headers = { 'Content-Type': types[extname(file)] || 'application/octet-stream' };
    const body = request.method === 'HEAD' ? null : Readable.toWeb(createReadStream(file));
    return new Response(body, { status, headers });
  },
};

createServer(async (incoming, outgoing) => {
  try {
    const origin = 'http://' + (incoming.headers.host || '127.0.0.1:' + port);
    const hasBody = incoming.method !== 'GET' && incoming.method !== 'HEAD';
    const request = new Request(new URL(incoming.url, origin), {
      method: incoming.method,
      headers: incoming.headers,
      ...(hasBody && { body: Readable.toWeb(incoming), duplex: 'half' }),
    });
    const response = await worker.fetch(request, { DB: db, ASSETS: assets });
    outgoing.writeHead(response.status, Object.fromEntries(response.headers));
    if (response.body) Readable.fromWeb(response.body).pipe(outgoing);
    else outgoing.end();
  } catch (error) {
    console.error(error);
    outgoing.writeHead(500).end();
  }
}).listen(port, '127.0.0.1', () => {
  console.log('Local preview: http://127.0.0.1:' + port);
});
