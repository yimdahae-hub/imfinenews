'use client';

import { useState } from 'react';
import Image from 'next/image';
import { ChevronRight, CookingPot, HandHeart, Leaf, Microscope } from 'lucide-react';
import { categories, formatDate, getCategory, stories } from '../lib/news';

const filters = [{ id: 'all', name: '전체' }, ...categories];
const seasonalStory = stories.find((story) => story.season);
const categoryIcons = { nature: Leaf, people: HandHeart, science: Microscope };

export function CategoryBadge({ category }) {
  const Icon = categoryIcons[category];
  return <span className={'category category-' + category}>{Icon && <Icon size={15} aria-hidden="true" />}{getCategory(category).name}</span>;
}

export function StoryGrid() {
  const [filter, setFilter] = useState('all');
  const visibleStories = filter === 'all' ? stories : stories.filter((story) => story.category === filter);

  return (
    <section className="weekly" id="weekly" aria-labelledby="weekly-title">
      <div className="weekly-heading">
        <div>
          <h2 id="weekly-title">어떤 소식부터 읽을까요?</h2>
          <p aria-live="polite">이야기 {visibleStories.length}편</p>
        </div>
        <div className="filter-list" role="group" aria-label="뉴스 주제">
          {filters.map(({ id, name }) => (
            <button key={id} type="button" aria-pressed={filter === id} onClick={() => setFilter(id)}>{name}</button>
          ))}
        </div>
      </div>
      <div className="story-grid">
        {visibleStories.map((story) => (
          <article key={story.slug} className="story-card">
            <a href={'/news/' + story.slug + '/'}>
              <div className={'story-image image-' + story.image}>
                <Image src={'/images/' + story.image + '.webp'} alt={story.imageAlt} fill sizes="(max-width: 560px) 100vw, (max-width: 850px) 50vw, 370px" />
              </div>
              <div className="story-copy">
                <div className="story-meta"><CategoryBadge category={story.category} /><span>{story.source.name}</span><time dateTime={story.source.date}>{formatDate(story.source.date)}</time></div>
                <h3>{story.title}</h3>
                <p>{story.summary}</p>
                <span className="story-read">읽으러 가기 <ChevronRight size={17} aria-hidden="true" /></span>
              </div>
            </a>
          </article>
        ))}
        {seasonalStory && (filter === 'all' || filter === seasonalStory.category) && (
          <aside className="season-card" aria-labelledby="season-title">
            <a href={'/news/' + seasonalStory.slug + '/#season-note'}>
              <span className="season-icon"><CookingPot size={29} aria-hidden="true" /></span>
              <span className="season-label">제철 이야기</span>
              <h3 id="season-title">{seasonalStory.season.title}</h3>
              <p>{seasonalStory.season.teaser}</p>
              <span className="story-read">김장 나눔 기사 읽기 <ChevronRight size={17} aria-hidden="true" /></span>
            </a>
          </aside>
        )}
      </div>
    </section>
  );
}
