import { Search } from 'lucide-react';
import { NewsMissions } from '../../components/media-lab';

export const metadata = { title: '뉴스 돋보기' };

export default function LabPage() {
  return (
    <div className="shell inner-page">
      <div className="section-banner mint-banner">
        <span className="banner-icon"><Search size={34} aria-hidden="true" /></span>
        <div><h1>뉴스 돋보기</h1><p>퍼진 사진은 누가 처음 올렸을까요? AI가 한 말은 어디서 확인할까요? 미션으로 알아봐요.</p></div>
      </div>
      <NewsMissions />
    </div>
  );
}
