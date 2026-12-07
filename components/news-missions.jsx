'use client';

import { useState } from 'react';
import Image from 'next/image';
import { Check, ExternalLink, Lightbulb } from 'lucide-react';
import { stories } from '../lib/news';

const island = stories.find((story) => story.slug === 'island-life');
const afpCheck = 'https://factcheck.afp.com/no-elephant-was-not-photographed-carrying-lion-cub-its-trunk';
const sharedPostCapture = `${afpCheck}#:~:text=Screenshot%20of%20misleading%20Facebook%20post`;
const authorExplanation = 'https://latestsightings.com/single-post/how-to-make-your-april-fools-joke-go-viral';

const investigationChoices = [
  {
    title: '처음 올린 사람과 원래 사진을 찾아봐요',
    note: '처음 올린 사람의 설명과 고치기 전 사진을 보면, 왜 만든 사진인지 알 수 있어요.',
  },
  {
    title: '얼마나 많이 공유됐는지 살펴봐요',
    note: '공유 수는 얼마나 널리 퍼졌는지만 알려 줘요. 실제로 일어난 일인지 알려면 원래 사진과 올린 사람의 설명을 살펴봐야 해요.',
  },
];

const imageChoices = [
  { id: 'ai', label: '왼쪽', image: '/images/beetle-ai.png', sourceType: 'AI로 만든 이미지' },
  { id: 'photo', label: '오른쪽', image: '/images/beetle-photo.jpg', sourceType: '실제로 찍은 사진' },
];
const beetlePhotoSource = 'https://commons.wikimedia.org/wiki/File:Chrysochroa_fulgidissima_01.jpg';

export function SharedPostMission({ onFinish }) {
  const [choice, setChoice] = useState(null);
  const [checked, setChecked] = useState(false);

  function finish() {
    if (choice === null) return;
    setChecked(true);
    onFinish([
      { label: '내가 먼저 살핀 점', text: investigationChoices[choice].title },
      { label: '확인해서 발견한 것', text: '처음 올린 사람이 만우절에 만든 사진이라고 밝혔고, AFP는 따로 찍힌 원래 사진을 찾았어요.' },
    ]);
  }

  return (
    <>
      <div className="mission-fact shared-post">
        <h3>사람들이 페이스북에서 공유한 사진</h3>
        <p>코끼리가 지친 새끼 사자를 코로 들어 물가까지 데려갔다는 이야기가 사진과 함께 퍼졌어요.</p>
        <a href={sharedPostCapture} target="_blank" rel="noreferrer">AFP가 보관한 게시물 화면 보기 <ExternalLink size={14} aria-hidden="true" /><span className="sr-only"> (새 탭)</span></a>
      </div>
      <p className="mission-question">이 일이 정말 있었는지 알려면 무엇부터 찾아볼까요?</p>
      <div className="mission-options" role="group" aria-label="먼저 확인할 단서">
        {investigationChoices.map(({ title }, index) => (
          <button key={title} type="button" aria-pressed={index === choice} onClick={() => { setChoice(index); setChecked(false); }}>{title}</button>
        ))}
      </div>
      <button className="button primary lab-next" type="button" disabled={choice === null || checked} onClick={finish}><Check size={18} aria-hidden="true" /> 결과 보기</button>
      <div aria-live="polite">
        {checked && (
          <div className="mission-result" tabIndex={-1}>
            <Lightbulb size={22} aria-hidden="true" />
            <div>
              <strong>이 사진은 만우절에 여러 사진을 합쳐 만든 것이었어요.</strong>
              <p>{investigationChoices[choice].note}</p>
              <p>처음 올린 곳은 다음 날 장난이었다고 밝혔어요. AFP는 사진으로 검색해 따로 찍힌 코끼리와 사자 사진도 찾았어요.</p>
              <div className="shared-post-links">
                <a href={authorExplanation} target="_blank" rel="noreferrer">처음 올린 곳의 설명<span className="sr-only"> (새 탭)</span></a>
                <a href={afpCheck} target="_blank" rel="noreferrer">AFP 팩트체크 기사<span className="sr-only"> (새 탭)</span></a>
              </div>
            </div>
          </div>
        )}
      </div>
    </>
  );
}

export function ImageMission({ onFinish }) {
  const [choice, setChoice] = useState(null);
  const [checked, setChecked] = useState(false);

  function finish() {
    if (!choice || checked) return;
    setChecked(true);
    onFinish([
      { label: '내가 고른 이미지', text: choice.label + ' · ' + choice.sourceType },
      { label: '사진을 확인한 방법', text: '위키미디어에 있는 원본 기록에서 촬영자와 곤충의 이름을 확인했어요.' },
    ]);
  }

  return (
    <>
      <p className="panel-intro">한 장은 실제 곤충을 찍은 사진이고, 한 장은 AI로 만든 이미지예요. 진짜 사진이라고 생각하는 쪽을 눌러요.</p>
      <div className="mission-materials" role="group" aria-label="비단벌레 이미지 고르기">
        {imageChoices.map((option) => (
          <button className="mission-picture-choice" key={option.id} type="button" aria-pressed={choice?.id === option.id} aria-disabled={checked} onClick={() => { if (!checked) setChoice(option); }}>
            <Image src={option.image} alt={option.label + ' 비단벌레 확대 이미지'} width={800} height={600} />
            <span>{option.label}{checked ? ' · ' + option.sourceType : ''}</span>
          </button>
        ))}
      </div>
      <div className="mission-image-actions">
        <button className="button primary" type="button" disabled={!choice || checked} onClick={finish}><Check size={18} aria-hidden="true" /> 출처 확인하기</button>
      </div>
      <div aria-live="polite">
        {checked && (
          <div className="mission-result" tabIndex={-1}>
            <Lightbulb size={22} aria-hidden="true" />
            <div>
              <strong>오른쪽은 실제 비단벌레를 찍은 사진이에요.</strong>
              <p>겉모습만 봐서는 진짜 사진인지 알기 어려워요. 원본을 열면 누가 찍었고 어떤 곤충인지 확인할 수 있어요.</p>
              <p>오른쪽 사진은 비단벌레과의 한 종을 찍은 예시예요. 거문도에서 발견한 곤충은 관련 기사에서 볼 수 있어요.</p>
              <div className="shared-post-links">
                <a href={beetlePhotoSource} target="_blank" rel="noreferrer">사진 원본 · 촬영 Σ64<span className="sr-only"> (새 탭)</span></a>
                <a href="https://creativecommons.org/licenses/by/3.0/" target="_blank" rel="noreferrer">이용 조건 CC BY 3.0<span className="sr-only"> (새 탭)</span></a>
                <a href={island.source.url} target="_blank" rel="noreferrer">거문도 비단벌레 기사<span className="sr-only"> (새 탭)</span></a>
              </div>
            </div>
          </div>
        )}
      </div>
    </>
  );
}
