// Vercel에서만 쓰는 게시판 주소예요. next.config.mjs가 Vercel 빌드에서만 이 파일을 읽어요.
import worker from '../../../../worker/index.mjs';
import { getBoardDatabase } from '../../../../lib/vercel-db';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

// 게시판은 같은 사이트에서 온 요청만 받아요. 사이트 주소를 브라우저가 연 주소와 맞춰서 넘겨요.
function publicRequest(request) {
  const host = request.headers.get('x-forwarded-host') || request.headers.get('host');
  if (!host) return request;
  const url = new URL(request.url);
  url.host = host;
  url.protocol = (request.headers.get('x-forwarded-proto') || url.protocol).replace(/:?$/, ':');
  return new Request(url, request);
}

async function handle(request) {
  const db = getBoardDatabase();
  return worker.fetch(publicRequest(request), db ? { DB: db } : {});
}

export { handle as GET, handle as POST, handle as PATCH, handle as DELETE };
