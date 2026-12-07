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
          <h2>기사 한 편으로 나누는 대화</h2>
          <ol>
            <li>이 소식을 누가 전했어? 처음 알린 사람도 찾을 수 있을까?</li>
            <li>어느 문장에서 그 사실을 확인했어? 다른 출처는 뭐라고 해?</li>
            <li>이 일에 참여한 사람과 도움을 받은 사람은 각각 무엇을 중요하게 여길까?</li>
            <li>AI의 답에서 확인하고 싶은 부분이 있어? 어떤 자료가 더 있으면 좋을까?</li>
          </ol>
        </section>
        <section className="content-panel">
          <h2>함께 쓰고 살펴보기</h2>
          <p>아이에게 편한 읽기 단계를 고르게 해 주세요. 생각 카드를 쓴 뒤에는 처음 떠올린 생각과 질문 뒤 달라진 생각을 이야기해 보세요.</p>
          <p><a href="/today/">좋은 소식 게시판</a>에 내 주변에서 본 일을 글로 전해 보세요. 서로 같은 일을 봤다면 어떤 점을 다르게 기억하는지도 이야기할 수 있어요.</p>
          <p><a href="/lab/">뉴스 돋보기</a>에서 아이가 처음 살핀 점과 기사에서 확인한 내용을 함께 보세요. 퍼진 게시물의 사진을 처음 올린 곳과 AFP의 팩트체크를 연결했습니다.</p>
          <p>뉴스1의 AI 요약을 읽은 뒤에는 발표 기관을 찾고, 보도자료와 다른 기사에서 같은 숫자와 장소를 찾아보세요. “어느 말에서 그걸 알았어?”라고 물어 판단의 이유를 들어 보세요.</p>
          <p>좋은 소식 게시판에는 방문자들이 이번 주에 올린 글이 함께 모여요. 아이와 공개해도 괜찮은 내용인지 확인하고, 잎을 눌러 다른 사람이 쓴 소식을 읽어 보세요.</p>
        </section>
        <section className="content-panel guide-wide">
          <h2>기사와 기록을 다루는 방식</h2>
          <p>출처와 보도일을 확인할 수 있는 주간 자료 다섯 편을 어린이 눈높이로 다시 썼습니다. 기사에는 주제를 설명하는 AI 삽화가 들어 있습니다.</p>
          <p>생각 카드는 작성한 브라우저에 저장됩니다. AI 질문은 준비된 예시로 연습합니다. 공개 게시판에 올린 글은 서버에 저장되며, 이번 주 글을 사이트 방문자가 읽을 수 있습니다. 아이가 자신이나 다른 사람을 알아볼 수 있는 정보를 빼고 쓰도록 도와주세요.</p>
        </section>
      </div>
    </div>
  );
}
