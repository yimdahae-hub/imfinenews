import 'pretendard/dist/web/variable/pretendardvariable-dynamic-subset.css';
import './globals.css';
import './activities.css';
import { SiteFooter, SiteHeader } from '../components/site';

export const metadata = {
  title: { default: '괜찮은뉴스', template: '%s | 괜찮은뉴스' },
  description: '초등학생을 위한 주간 뉴스. 내 눈높이로 읽고, 출처를 살피고, 내 생각을 남겨요.',
};

export default function RootLayout({ children }) {
  return (
    <html lang="ko">
      <body>
        <a className="skip-link" href="#main">본문 바로가기</a>
        <SiteHeader />
        <main id="main">{children}</main>
        <SiteFooter />
      </body>
    </html>
  );
}
