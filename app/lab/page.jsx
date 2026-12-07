import { Search } from 'lucide-react';
import { NewsMissions } from '../../components/media-lab';

export const metadata = { title: '뉴스 돋보기' };

export default function LabPage() {
  return (
    <div className="shell inner-page">
      <div className="section-banner mint-banner">
        <span className="banner-icon"><Search size={34} aria-hidden="true" /></span>
        <div><h1>뉴스 돋보기</h1><p>사진을 누가 처음 올렸는지, AI가 한 말은 어디서 확인할 수 있는지 찾아봐요.</p></div>
      </div>
      <NewsMissions />
    </div>
  );
}
