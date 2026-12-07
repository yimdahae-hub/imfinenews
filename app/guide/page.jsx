import { MessagesSquare } from 'lucide-react';

export const metadata = { title: '보호자·교사 안내' };

export default function GuidePage() {
  return (
    <div className="shell inner-page">
      <div className="section-banner">
        <span className="banner-icon"><MessagesSquare size={34} aria-hidden="true" /></span>
        <div><h1>보호자·교사 안내</h1><p>아이의 생각을 먼저 듣고, 그 생각이 어디서 왔는지 함께 살펴봐요.</p></div>
      </div>
      <div className="guide-grid">
        <section className="content-panel">
          <h2>오늘 저녁, 질문 하나로 시작해요</h2>
          <p>기사마다 ‘오늘 저녁, 함께 사는 어른과 이야기해 봐요’ 질문이 하나씩 있어요. 아이와 어른이 각자 답할 수 있는 질문이에요. 아이가 먼저 말하고, 어른도 자기 답을 들려주세요.</p>
          <p>어른이 정답을 알려 주기보다 함께 쓰고 함께 배울 때 아이는 미디어를 더 깊이 이해해요. 이 활동은 부모와 아이가 디지털 미디어를 함께 쓰며 배우는 ‘참여적 학습’ 연구를 참고했어요. <a href="https://onlinelibrary.wiley.com/doi/full/10.1111/j.1468-2885.2011.01391.x" target="_blank" rel="noreferrer">Clark, 2011<span className="sr-only"> (새 탭)</span></a></p>
        </section>
        <section className="content-panel">
          <h2>기사 한 편으로 나누는 대화</h2>
          <p>아이에게 이렇게 물어볼 수 있어요.</p>
          <ol>
            <li>이 소식을 누가 전했어? 처음 알린 사람도 찾을 수 있을까?</li>
            <li>어느 문장에서 그 사실을 확인했어? 다른 출처는 뭐라고 해?</li>
            <li>이 일에 참여한 사람과 도움을 받은 사람은 각각 무엇을 중요하게 여길까?</li>
            <li>AI의 답에서 확인하고 싶은 부분이 있어? 어떤 자료가 더 있으면 좋을까?</li>
          </ol>
        </section>
        <section className="content-panel">
          <h2>AI가 도왔는지, 대신했는지 돌아봐요</h2>
          <p>아이는 AI의 답을 읽은 뒤 ‘내가 생각하는 데 도움을 줬어요’, ‘AI가 내 생각까지 대신했어요’, ‘아직 잘 모르겠어요’ 가운데 하나를 골라요. 이어서 AI의 답을 보고 나서도 자기가 직접 정한 것이 무엇인지 적어요.</p>
          <p>어떤 답을 골라도 괜찮아요. 고른 이유를 물어보고, 생각 카드에 처음 쓴 글과 지금 생각이 어떻게 달라졌는지 함께 이야기해 보세요.</p>
        </section>
        <section className="content-panel">
          <h2>함께 쓰고 살펴보기</h2>
          <p>아이가 읽기 편한 단계를 스스로 고르게 해 주세요. <a href="/today/">좋은 소식 게시판</a>에는 주변에서 본 좋은 일을 글로 전해요. 같은 일을 봤다면 서로 어떤 점을 다르게 기억하는지도 이야기할 수 있어요.</p>
          <p><a href="/lab/">뉴스 돋보기</a>에서는 퍼진 사진을 처음 올린 곳과 AFP의 팩트체크를 찾아보고, 뉴스1의 AI 요약에 나온 숫자와 장소를 발표 자료와 다른 기사에서 확인해요. “어느 말에서 그걸 알았어?”라고 물어 판단한 이유를 들어 보세요.</p>
        </section>
        <section className="content-panel guide-wide">
          <h2>기사와 기록을 다루는 방식</h2>
          <p>출처와 보도일을 확인할 수 있는 이번 주 기사 다섯 편을 어린이 눈높이로 다시 썼어요. 기사에는 주제를 설명하는 AI 삽화가 들어 있어요. AI와 나누는 대화는 미리 준비한 예시로 연습해요.</p>
          <p>생각 카드와 AI 돌아보기에 쓴 글은 작성한 브라우저에만 저장돼요. 좋은 소식 게시판에 올린 글은 서버에 저장되고, 이번 주 글은 사이트를 찾은 누구나 읽을 수 있어요. 아이가 자신이나 다른 사람을 알아볼 수 있는 정보를 빼고 쓰도록 도와주세요.</p>
        </section>
      </div>
    </div>
  );
}
