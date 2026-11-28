const onlineCourses = [
  {
    place:'온라인', status:'확인 필요', example:'사진에 어울리는 글을 골라 동네 소식 포스터를 만들어 보세요.', id:'gseek-creative', title:'경기도민을 위한 AI 활용 콘텐츠 창작 교육',
    intro:'생성형 AI로 문서와 포스터, 이미지, 음악을 만드는 실습입니다.',
    provider:'경기콘텐츠진흥원', duration:'9차시 · 총 1시간 32분', audience:'경기도민 대상 안내',
    period:'신청일부터 30일', fee:'원문 미기재', checked:'2026-11-27',
    level:'초급', url:'https://icheon.gseek.kr/course/online/digital/it-technology/gyeonggi-ai-content-creation',
    activities:['photo-card','local']
  },
  {
    place:'온라인', status:'확인 필요', example:'같은 질문을 두 AI에 입력하고 답변을 비교해 보세요.', id:'gseek-generative', title:'생성형AI 활용하기',
    intro:'생성형 AI의 원리를 살펴보고 용도에 맞는 서비스를 골라 실습합니다.',
    provider:'AI디지털배움터', duration:'3차시 · 총 48분', audience:'원문 미기재',
    period:'신청일부터 30일', fee:'원문 미기재', checked:'2026-11-27',
    level:'초급', url:'https://www.gseek.kr/course/online/digital/it-technology/generative-ai-practice',
    activities:['ai-first']
  }
]

const namgu={
  provider:'대구 남구 평생학습관', place:'대구 남구 평생학습관 생활문화홀', audience:'대구 남구 주민',
  status:'접수 종료', checked:'2026-11-27',level:'원문 미기재',fee:'수강료 무료 (기관 강좌 목록 기준)'
}
const namguUrl=(id:number)=>'https://www.nam.daegu.kr/lll/edusat/view.do?edu_idx='+id+'&prepage=/lll//edusat/list.do'
export const daeguCourses=[
  {...namgu,id:'nam-508',title:'토탈공예 지도사',intro:'남구 평생학습관의 공예 자격증 과정입니다.',duration:'월요일 14:00~16:00',period:'2026.10.26~12.28',fee:'수강료 무료 · 재료비 60,000원',url:namguUrl(508),activities:[],example:'직접 만든 공예품 한 점의 재료와 제작 순서를 기록해 나만의 작품 설명서를 만들어 보세요.'},
  {...namgu,id:'nam-513',title:'스마트폰 영상편집',intro:'스마트폰으로 영상을 편집하는 대면 교육입니다.',duration:'월요일 10:00~12:00',period:'2026.10.19~12.28',url:namguUrl(513),activities:[],example:'직접 찍은 공예 작업 장면 세 개를 이어 붙여 짧은 제작 영상을 만들어 보세요.'},
  {...namgu,id:'nam-512',title:'AI활용 기술 기초과정',intro:'AI 활용 기초를 다루는 대면 교육입니다.',duration:'목요일 14:00~16:00',period:'2026.10.22~12.24',audience:'대구 남구 주민 · 3분기 수강생 수업 제한',url:namguUrl(512),activities:['ai-first'],example:'AI에 내가 만든 소품의 특징을 알려주고, 처음 보는 사람에게 들려줄 소개 문장을 만들어 보세요.'},
  {id:'dge-7343',title:'주말 학부모(지역주민) AI·SW 체험 교실 4기',intro:'학부모 AI 교실과 가족을 위한 스마트 에듀테크 활용반으로 운영 예정입니다.',provider:'대구인공지능AI교육센터',place:'대구 달서구 서당로 30, 대구인공지능교육센터',audience:'일반·학부모(지역주민), 교직원',period:'2026.12.05',duration:'토요일 09:30~12:30',fee:'원문 미기재',level:'원문 미기재',status:'접수 마감',checked:'2026-11-27',activities:['ai-first'],example:'가족이 궁금해하는 주제로 AI에 질문하고, 받은 답을 함께 확인해 보세요.',url:'https://www.dge.go.kr/yeyak/selectResveInfo.do?mi=4232&resveSe=EDU&resveSn=7343'}
]
export const officialCourses=[...daeguCourses,...onlineCourses]
