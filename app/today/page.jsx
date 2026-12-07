import { Heart } from 'lucide-react';
import { GoodNewsBoard } from '../../components/board';

export const metadata = { title: '좋은 소식 게시판' };

export default function TodayPage() {
  return (
    <div className="shell inner-page">
      <div className="section-banner rose-banner">
        <span className="banner-icon"><Heart size={34} aria-hidden="true" /></span>
        <div>
          <h1>좋은 소식 게시판</h1>
          <p>집, 학교, 동네에서 만난 좋은 일을 전해요. 소식이 모이면 나무가 자라요.</p>
        </div>
      </div>
      <GoodNewsBoard />
    </div>
  );
}
