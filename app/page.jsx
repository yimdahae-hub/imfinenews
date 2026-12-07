import Image from 'next/image';
import { BookOpen, CalendarDays, Heart, Search, Snowflake, Sparkles } from 'lucide-react';
import { StoryGrid } from '../components/story-grid';
import { issue, stories } from '../lib/news';

export default function Home() {
  const featured = stories[0];
  const term = issue.solarTerm;
  return (
    <div className="shell home">
      <section className="hero">
        <div className="hero-copy">
          <p className="issue-label"><CalendarDays size={16} aria-hidden="true" /> {issue.year}.{issue.start} – {issue.end} 주간호</p>
          <h1><span>이번 주 뉴스,</span> <em>같이 읽어요</em></h1>
          <p className="hero-description"><span>마음이 가는 이야기부터 읽어 볼래?</span> <span>읽고 나면 네 생각도 들려줘.</span></p>
          <a href="#weekly" className="button primary"><BookOpen size={18} aria-hidden="true" />한 편 골라 보기</a>
          <Sparkles className="hero-sparkles" size={43} strokeWidth={1.35} aria-hidden="true" />
        </div>
        <a href={'/news/' + featured.slug + '/'} className="hero-image" aria-label={featured.title + ' 기사 읽기'}>
          <Image src="/images/island.webp" alt={featured.imageAlt} fill priority sizes="(max-width: 720px) 100vw, 630px" />
          <span className="hero-caption"><span /> 거문도 생물 탐사 · AI로 만든 삽화</span>
        </a>
      </section>

      {term && (
        <section className="weekly-term" aria-labelledby="weekly-term-title">
          <span className="weekly-term-icon"><Snowflake size={25} aria-hidden="true" /></span>
          <div className="weekly-term-copy">
            <span>이번 주 절기</span>
            <h2 id="weekly-term-title">{term.title}</h2>
            <p>{term.note}</p>
          </div>
          <div className="weekly-term-calendar">
            <p><strong>{term.previous.name}</strong> <time dateTime={term.previous.date}>{term.previous.label}</time> <span aria-hidden="true">·</span> <strong>{term.next.name}</strong> <time dateTime={term.next.date}>{term.next.label}</time></p>
            <a href={term.calendarUrl} target="_blank" rel="noreferrer">절기 달력<span className="sr-only"> (새 탭)</span></a>
            <a href={term.meaningUrl} target="_blank" rel="noreferrer">소설 이야기<span className="sr-only"> (새 탭)</span></a>
          </div>
        </section>
      )}
      <StoryGrid />

      <section className="more-activities" aria-label="뉴스를 읽고 더 해 볼 활동">
        <a href="/today/" className="activity-link board-link">
          <span className="activity-icon"><Heart size={25} aria-hidden="true" /></span>
          <div><h2>오늘 나의 좋은 소식</h2><p>좋은 소식 한 편이 나무의 잎 한 장이 돼요.</p></div>
          <span className="activity-action">게시판 열기</span>
        </a>
        <a href="/lab/" className="activity-link lab-link">
          <span className="activity-icon"><Search size={25} aria-hidden="true" /></span>
          <div><h2>뉴스 돋보기</h2><p>사진 속 이야기가 사실인지 알아보고, AI 요약의 근거도 찾아봐요.</p></div>
          <span className="activity-action">미션 열기</span>
        </a>
      </section>
    </div>
  );
}
