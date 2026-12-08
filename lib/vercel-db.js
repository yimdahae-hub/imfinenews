// Vercel용 게시판 저장소. Cloudflare D1과 같은 모양(prepare·bind·run·batch)으로 Turso(libSQL)를 감싸요.
import { createClient } from '@libsql/client';

const schema = [
  'CREATE TABLE IF NOT EXISTS good_news_posts (id text PRIMARY KEY NOT NULL, author_hash text NOT NULL, created_at integer NOT NULL, title text NOT NULL, message text NOT NULL, deleted_at integer)',
  'CREATE INDEX IF NOT EXISTS good_news_visible ON good_news_posts (created_at DESC, id DESC) WHERE deleted_at IS NULL',
  'CREATE INDEX IF NOT EXISTS good_news_author ON good_news_posts (author_hash, created_at)',
];

let database;

function toResult(set) {
  if (!set.columns.length) return { meta: { changes: set.rowsAffected } };
  return { results: set.rows.map((row) => Object.fromEntries(set.columns.map((name, index) => [name, row[index]]))) };
}

export function getBoardDatabase() {
  const url = process.env.TURSO_DATABASE_URL;
  if (!url) return null;
  if (database) return database;
  const client = createClient({ url, authToken: process.env.TURSO_AUTH_TOKEN });
  const ready = client.batch(schema, 'write');
  database = {
    prepare(sql) {
      return {
        bind(...args) {
          const statement = { sql, args };
          return { statement, async run() { await ready; return toResult(await client.execute(statement)); } };
        },
      };
    },
    async batch(statements) {
      await ready;
      const sets = await client.batch(statements.map(({ statement }) => statement), 'write');
      return sets.map(toResult);
    },
  };
  ready.catch(() => { database = undefined; });
  return database;
}
