// 기본 빌드는 정적 파일(out/)과 Cloudflare 워커로 배포해요.
// Vercel에서 빌드할 때(VERCEL 환경변수)는 게시판 주소를 Next.js 서버 함수로 함께 만들어요.
const onVercel = Boolean(process.env.VERCEL);

const nextConfig = onVercel
  ? { pageExtensions: ['vercel.js', 'jsx', 'js'], images: { unoptimized: true } }
  : { output: 'export', trailingSlash: true, images: { unoptimized: true } };

export default nextConfig;
