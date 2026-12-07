'use client';

import { usePathname } from 'next/navigation';
import { HeartHandshake, Newspaper, Search } from 'lucide-react';

const navigation = [
  { path: '/', name: '이번 주 뉴스', icon: Newspaper },
  { path: '/today/', name: '좋은 소식', icon: HeartHandshake },
  { path: '/lab/', name: '뉴스 돋보기', icon: Search },
];

function Brand() {
  return (
    <a href="/" className="brand" aria-label="괜찮은뉴스 홈">
      <span className="brand-mark" aria-hidden="true">
        <svg width="28" height="28" viewBox="0 0 40 40" fill="none">
          <path d="M11.1 14.5c.7-1.5 1.8-2.1 2.7-1.2m12.5-1c1.3-.2 2.3.5 2.5 2.1" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round"/>
          <path d="M10.3 22.3c2.4 6.4 7.6 9 11.5 8.5 4.2-.5 7.6-3.4 9.1-7.4" stroke="currentColor" strokeWidth="3" strokeLinecap="round"/>
          <path d="M9 26c-.8-.8-1.2-1.6-1.5-2.2m25.3 1.8.7-1.6" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
        </svg>
      </span>
      <span>괜찮은뉴스<span className="brand-period">.</span></span>
    </a>
  );
}

export function SiteHeader() {
  const pathname = usePathname();
  return (
    <header className="site-header">
      <div className="shell header-inner">
        <Brand />
        <nav aria-label="주 메뉴">
          {navigation.map(({ path, name, icon: Icon }) => {
            const current = path === '/' ? pathname === '/' || pathname.startsWith('/news/') : pathname.startsWith(path.slice(0, -1));
            return (
              <a key={path} href={path} aria-current={current ? 'page' : undefined}>
                <Icon size={20} aria-hidden="true" /><span>{name}</span>
              </a>
            );
          })}
        </nav>
        <a className="guide-link" href="/guide/">보호자·교사 안내</a>
      </div>
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="shell footer-inner">
        <div><Brand /><p>어린이가 읽고, 살피고, 생각하는 주간 뉴스</p></div>
        <div className="footer-right">
          <a href="/guide/">보호자·교사 안내</a>
          <p>디지털 리터러시 수업 프로젝트</p>
        </div>
      </div>
    </footer>
  );
}
