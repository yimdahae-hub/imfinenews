import Image from 'next/image';
import { BookOpen, CalendarDays, ChevronRight, Heart, MessagesSquare, PencilLine, Search, Snowflake } from 'lucide-react';
import { StoryGrid } from '../components/story-grid';
import { issue, stories } from '../lib/news';

const routine = [
  { icon: BookOpen, title: '읽어요', text: '내 눈높이에 맞는 글로 읽어요.' },
  { icon: Search, title: '살펴봐요', text: '누가 전한 소식인지 찾아봐요.' },
  { icon: PencilLine, title: '생각해요', text: '내 생각을 먼저 적어요.' },
  { icon: MessagesSquare, title: '이야기해요', text: '저녁에 가족과 나눠요.' },
];

export default function Home() {
  const term = issue.solarTerm;
  return (
    <div className="shell home">
      <section className="hero">
        <div className="hero-copy">
          <p className="issue-label"><CalendarDays size={17} aria-hidden="true" /> {issue.year}.{issue.start} ~ {issue.end} 주간호</p>
          <h1>이번 주 뉴스, <em>같이 읽어요</em></h1>
          <p className="hero-description">마음이 가는 이야기부터 골라 읽어요. 다 읽으면 내 생각도 남겨 봐요.</p>
          <a href="#weekly" className="button primary large"><BookOpen size={20} aria-hidden="true" />읽을 기사 고르기</a>
        </div>
        <div className="hero-collage">
          {stories.map((story) => (
            <a key={story.slug} href={'/news/' + story.slug + '/'} className={'collage-card collage-' + story.image} aria-label={story.title + ' 기사 읽기'}>
              <Image src={'/images/' + story.image + '.webp'} alt={story.imageAlt} fill priority sizes="(max-width: 760px) 50vw, 280px" />
            </a>
          ))}
          <span className="hero-caption">이번 주 기사 다섯 편 · AI로 만든 삽화</span>
        </div>
      </section>

      <ol className="routine" aria-label="뉴스를 읽는 순서">
        {routine.map(({ icon: Icon, title, text }, index) => (
          <li key={title}>
            <span className="routine-icon"><Icon size={22} aria-hidden="true" /></span>
            <div><strong>{index + 1}. {title}</strong><span>{text}</span></div>
          </li>
        ))}
      </ol>

      <StoryGrid />

      {term && (
        <section className="weekly-term" aria-labelledby="weekly-term-title">
          <span className="weekly-term-icon"><Snowflake size={26} aria-hidden="true" /></span>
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

      <section className="more-activities" aria-labelledby="more-title">
        <h2 id="more-title">뉴스를 읽고 더 해 봐요</h2>
        <div className="activity-grid">
          <a href="/today/" className="activity-link board-link">
            <span className="activity-icon"><Heart size={28} aria-hidden="true" /></span>
            <div><h3>좋은 소식 게시판</h3><p>내 주변의 좋은 소식을 올리면 나무에 잎이 한 장 달려요.</p></div>
            <ChevronRight size={24} aria-hidden="true" />
          </a>
          <a href="/lab/" className="activity-link lab-link">
            <span className="activity-icon"><Search size={28} aria-hidden="true" /></span>
            <div><h3>뉴스 돋보기</h3><p>퍼진 사진이 진짜인지, AI 요약이 맞는지 미션으로 확인해요.</p></div>
            <ChevronRight size={24} aria-hidden="true" />
          </a>
        </div>
      </section>
    </div>
  );
}
