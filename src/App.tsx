import {officialCourses,daeguCourses} from './officialCourses'
import { createContext, useContext, useEffect, useState } from 'react'
import { VoiceExperiment, opening, type Turn } from './VoiceExperiment'
type Course={id:string;title:string;intro:string;mode:string;region:string;level:string;cost:string;outcome:string;checked:string}
const courses:Course[]=[
  {id:'ai-first',title:'AI 첫걸음',intro:'스마트폰으로 AI 도구의 기본 사용법을 익히는 활동 안내입니다.',mode:'진행 방식 확인 필요',region:'지역 정보 확인 필요',level:'입문',cost:'비용 확인 필요',outcome:'간단한 글과 아이디어 정리',checked:'2026-11-04'},
  {id:'photo-card',title:'사진과 AI 문구로 엽서 만들기',intro:'사진에 어울리는 짧은 문구를 만들고 작은 엽서 결과물을 완성합니다.',mode:'진행 방식 확인 필요',region:'지역 정보 확인 필요',level:'입문',cost:'비용 확인 필요',outcome:'나만의 엽서',checked:'2026-11-04'},
  {id:'custom-cup',title:'나만의 커스텀 컵 만들기',intro:'좋아하는 그림이나 짧은 문구로 컵 도안을 만들고 나만의 컵을 꾸며 봅니다.',mode:'진행 방식 확인 필요',region:'지역 정보 확인 필요',level:'초급',cost:'비용 확인 필요',outcome:'내가 디자인한 컵',checked:'운영 정보 미확인'},
  {id:'recipe',title:'생활 요리 레시피 카드 만들기',intro:'익숙한 반찬의 재료와 조리 순서를 한 장에 정리해요.',mode:'자율 연습',region:'집 등 편한 곳',level:'입문',cost:'보유 도구 사용',outcome:'가족 레시피 카드',checked:'—'},
  {id:'local',title:'동네 이야기 콘텐츠 기획하기',intro:'동네의 기억과 장소를 주제로 작은 콘텐츠를 기획합니다.',mode:'진행 방식 확인 필요',region:'지역 정보 확인 필요',level:'입문',cost:'비용 확인 필요',outcome:'동네 이야기 기획안',checked:'2026-11-04'}
]
type Answer = { nickname:string; gender:string; region:string; activity:string[]; days:string[]; time:string[]; notes:Record<string,string>; age:string; goals:string[]; hobbies:string[]; experience:string[]; skills:string[]; future:string[]; start:string; company:string; support:string; conditions:string[]; avoid:string[]; custom:string }
type Question = { key:Exclude<keyof Answer,'notes'>; title:string; hint:string; options:string[]; single?:boolean; icon:{path:string; color:string} }
type Institution = { ord_cd:string; ins_name:string; organ_addr:string; ins_tel:string; ins_homepage:string; ins_status_cd_name:string }
const empty: Answer = { nickname:'', gender:'', region:'', activity:[], days:[], time:[], notes:{}, age:'', goals:[], hobbies:[], experience:[], skills:[], future:[], start:'', company:'', support:'', conditions:[], avoid:[], custom:'' }
const questions: Question[] = [
  { key:'age', title:'어느 연령대이신가요?', hint:'선택하지 않고 계속하셔도 괜찮아요.', options:['40대','50대','60대','70대','80대 이상'], single:true, icon:{path:'M5 5h22v22H5z M5 11h22 M10 3v5 M22 3v5 M10 16h3 M19 16h3 M10 21h3', color:'#28569c'} },
  { key:'goals', title:'오늘 어떤 시작을 원하세요?', hint:'최대 2개를 고를 수 있어요. 가장 먼저 고른 항목을 우선으로 살펴봐요.', options:['새로운 취미와 성취감','AI와 새로운 기술 배우기','사람들과 소통','나의 경험과 취미 활동','부수입 준비하기','아직 잘 모르겠어요'], icon:{path:'M8 28V5 Q13 2 17 5 T26 5 L24 17 Q19 19 15 16 T8 17', color:'#d14b54'} },
  { key:'hobbies', title:'어떤 일을 할 때 즐거우세요?', hint:'마음이 가는 큰 분야만 골라도 다음으로 갈 수 있어요.', options:['요리·살림','만들기·재봉·공예','글쓰기·독서·이야기','사진·영상·그림','식물·원예·자연','음악·영화·공연','등산·산책·야외활동','대화·봉사·지역 활동','스마트폰·디지털·AI'], icon:{path:'M16 4C9 4 3 9 3 16c0 7 6 12 12 12 3 0 4-2 3-4s0-4 3-4h2c4 0 6-3 6-6 0-6-6-10-13-10z M9 15h.1 M12 10h.1 M18 9h.1 M23 13h.1', color:'#7955bc'} },
  { key:'experience', title:'지금까지 어떤 일을 해오셨나요?', hint:'직장뿐 아니라 살림, 돌봄, 봉사도 소중한 경험이에요.', options:['사무·행정·회계','판매·매장·자영업','음식·외식','교육·상담·돌봄','보건·의료·복지','생산·기술·수리','운송·물류·현장','농업·원예','문화·창작·홍보·마케팅','가사·가족 돌봄','봉사·모임·지역 활동'], icon:{path:'M5 10h22v16H5z M11 10V7q0-2 2-2h6q2 0 2 2v3 M5 15q10 6 22 0 M14 17v3h4v-3', color:'#36789e'} },
  { key:'skills', title:'그중 어떤 일을 주로 하셨나요?', hint:'잘하거나 즐거웠던 일을 골라 주세요.', options:['고객 응대·상담','미용·뷰티 케어','문서·자료 정리','계산·정산','요리','정리','가족·보건의료 돌봄','조립·검사·수리','생산','운송','모임 운영','교육·강사'], icon:{path:'M12 5h13v23H6V5h6 M12 4h7v4h-7z M9 14l1.5 1.5L13 12 M16 14h5 M9 21l1.5 1.5L13 19 M16 21h5', color:'#27867c'} },
  { key:'future', title:'앞으로는 어떤 활동을 해보고 싶으세요?', hint:'앞으로의 바람을 가장 중요하게 반영해요.', options:['공예·체험 만들기','글·사진·영상','강의·교육','봉사·지역 활동','판매·홍보'], icon:{path:'M16 28V16 M16 21C8 22 5 18 5 12c6-1 11 3 11 9z M16 17C15 9 21 5 27 5c0 8-4 13-11 12z', color:'#338552'} },
  { key:'company', title:'누구와 함께하면 편할까요?', hint:'처음 시작할 때 편한 방식을 골라 주세요.', options:['혼자','소수 인원','다수 인원','상관없어요'], single:true, icon:{path:'M18 11a4 4 0 1 1-8 0 4 4 0 0 1 8 0z M5 26v-2a9 7 0 0 1 18 0v2z M22 7c5 0 6 7 1 8 M24 19q5 1 5 7', color:'#4b63ac'} },
  { key:'conditions', title:'어떤 조건이 중요하세요?', hint:'중요한 조건을 모두 골라 주세요.', options:['비용 부담 적게','시간 자유롭게','집에서','가까운 동네','사람들과 함께','쉽게 시작','부수입 창출'], icon:{path:'M4 8h6m6 0h12 M4 16h15m6 0h3 M4 24h3m6 0h15 M16 8a3 3 0 1 1-6 0 3 3 0 0 1 6 0z M25 16a3 3 0 1 1-6 0 3 3 0 0 1 6 0z M13 24a3 3 0 1 1-6 0 3 3 0 0 1 6 0z', color:'#71618e'} }
]
function Robot({small=false}:{small?:boolean}) {return <img className={small?'robotPair miniBot':'bridgeHero'} alt="" src={import.meta.env.BASE_URL+'senior-robots.webp'}/>}
function Header({page,setPage,openSaved}:{page:string;setPage:(p:string)=>void;openSaved:()=>void}) {
  const {ids}=useContext(Shelf)
  return <header className="header wrap">
    <button className="brand" onClick={()=>setPage('home')} aria-label="시니어 AI N잡 브릿지 홈으로 이동">
      <svg width="0" height="0" aria-hidden="true" className="robotClip"><defs>
        <clipPath id="robot-silhouettes" clipPathUnits="objectBoundingBox">
          <path d="M.316 .207L.316 .184Q.287 .158 .315 .125Q.344 .104 .351 .149Q.351 .172 .334 .184L.335 .208Q.362 .21 .38 .249Q.428 .251 .45 .39Q.481 .43 .46 .515Q.448 .556 .416 .58L.371 .601Q.427 .621 .45 .688Q.479 .774 .428 .812L.416 .842Q.32 .867 .23 .84L.216 .812Q.156 .819 .18 .714Q.195 .65 .239 .635L.27 .603Q.195 .601 .17 .557Q.119 .487 .152 .4Q.18 .34 .197 .302Q.245 .215 .316 .207Z"/>
          <path d="M.685 .195L.685 .181Q.661 .147 .687 .12Q.718 .105 .72 .148Q.719 .167 .705 .18L.705 .196Q.73 .203 .744 .248Q.805 .234 .812 .389Q.843 .398 .832 .488Q.826 .511 .803 .516Q.797 .585 .735 .601Q.788 .621 .806 .686Q.847 .782 .8 .81L.78 .814L.77 .842Q.675 .867 .587 .84L.577 .813Q.518 .813 .538 .718Q.552 .65 .6 .633L.629 .601Q.563 .588 .555 .51Q.519 .514 .525 .446Q.524 .399 .551 .389Q.536 .319 .569 .278Q.554 .267 .56 .247Q.58 .276 .604 .242Q.636 .196 .685 .195Z"/>
        </clipPath></defs></svg><Robot small/><span>시니어 AI N잡 브릿지</span>
    </button>
    <nav aria-label="주요 메뉴">
      {page==='courses'?<button onClick={openSaved}>관심 보관함 ({ids.length})</button>:<button onClick={()=>setPage('courses')}>N잡 추천 리스트 바로가기</button>}
    </nav>
  </header>
}
function Icon({name}:{name:'mic'|'check'|'book'|'spark'|'search'}) {
  const paths={
    mic:'M9 5a3 3 0 0 1 6 0v7a3 3 0 0 1-6 0z M5 11v1a7 7 0 0 0 14 0v-1 M12 19v3 M9 22h6',
    check:'M5 12l5 5L19 7',
    book:'M3 5h5a4 4 0 0 1 4 4v12a4 4 0 0 0-4-4H3z M21 5h-5a4 4 0 0 0-4 4v12a4 4 0 0 1 4-4h5z',
    spark:'M12 2c0 6 4 10 10 10-6 0-10 4-10 10 0-6-4-10-10-10 6 0 10-4 10-10z',
    search:'M16 10a6 6 0 1 1-12 0 6 6 0 0 1 12 0z M15 15l5 5',
  }
  return <span className="glassIcon" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round"><path d={paths[name]}/></svg></span>
}
function Home({go}:{go:(x:string)=>void}) {
  return <main className="bridgeHome">
    <img className="bridgeHero" src={import.meta.env.BASE_URL+'senior-robots.webp'} alt="은빛 머리와 안경을 쓴 50대 여성형과 남성형 안내 로봇 두 명" width="1200" height="800"/>
    <div className="bridgeCopy">
      <h1>시니어 AI N잡 브릿지</h1>
      <p>내 경험과 취미에 맞는 새로운 활동을 찾고, 첫걸음을 함께 준비해요.</p>
      <div className="bridgeActions">
        <button className="primary" onClick={()=>go('method')}><Icon name="spark"/><span className="bridgeActionLabel">나에게 맞는 N잡 찾기</span></button>
        <button className="secondary" onClick={()=>go('courses')}><Icon name="book"/><span className="bridgeActionLabel">N잡 추천 리스트 바로가기</span></button>
      </div>
    </div>
  </main>
}
function Method({go}:{go:(page:string)=>void}) {
  const methods = [
    {page:'experiment', title:'대화로 이어가기', description:'질문을 듣고 말로 답해요. 글로도 답할 수 있어요.', path:'M9 5a3 3 0 0 1 6 0v7a3 3 0 0 1-6 0z M5 11v1a7 7 0 0 0 14 0v-1 M12 19v3 M9 22h6'},
    {page:'quiz', title:'선택하며 알아가기', description:'질문을 차례대로 읽고 답을 골라요.', path:'M3 6l2 2 3-4 M11 6h10 M3 14l2 2 3-4 M11 14h10 M11 20h7'}
  ]
  return <main className="wrap page methodPage">
    <h1>어떤 방법이 편하세요?</h1>
    <div className="methodOptions">{methods.map(({page,title,description,path})=>
      <div key={page} className="methodOption">
        <button className="methodAction" aria-describedby={'about-'+page} onClick={()=>go(page)}>
          <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d={path}/></svg>
          {title}
        </button>
        <p id={'about-'+page}>{description}</p>
      </div>
    )}</div>
  </main>
}
type Nav=(page:string)=>void
function Quiz({answers,setAnswers,step,setStep,go,editing}:{answers:Answer;setAnswers:(a:Answer)=>void;step:number;setStep:(n:number)=>void;go:Nav;editing:boolean}){
  const q=questions[step],value=answers[q.key]
  const isGoal=q.key==='goals'
  const other='기타 · 직접 쓰기'
  const options=isGoal?[...q.options,other]:q.options
  function toggle(option:string){
    if(isGoal&&!answers.goals.includes(option)&&answers.goals.length>=2)return
    const next=Array.isArray(value)?(value.includes(option)?value.filter(x=>x!==option):[...value,option]):option
    setAnswers({...answers,[q.key]:next,notes:isGoal&&option===other&&answers.goals.includes(other)?{...answers.notes,goals:''}:answers.notes})
  }
  return <main className="wrap page quizPage"><div className="stepbar"><strong>{step+1} / 8 단계</strong><span>{7-step}개 질문 남음</span></div><div className="bar"><i style={{width:(step+1)*12.5+'%'}}/></div>
  <section className="questionCard"><div className="quizHeading"><span className="quizGlyph" aria-hidden="true" style={{color:q.icon.color}}>
    <svg viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="2.25" strokeLinecap="round" strokeLinejoin="round"><path d={q.icon.path}/></svg>
  </span><div><span className="sectionKicker">나를 알아가는 시간</span><h1>{q.title}</h1></div></div><p>{q.hint}</p><div className="choiceList">{options.map(o=>{
    const selected=Array.isArray(value)?value.includes(o):value===o
    return <button key={o} disabled={isGoal&&!selected&&answers.goals.length>=2} aria-pressed={selected} className={'choice '+(selected?'selected':'')} onClick={()=>toggle(o)}>{o}{selected?(isGoal?' · '+(answers.goals.indexOf(o)+1)+'순위':' ✓'):''}</button>
  })}</div>{step===0&&<fieldset><legend>성별 (선택)</legend>{['여성','남성','응답하지 않음'].map(g=><button key={g} aria-pressed={answers.gender===g} className={'choice '+(answers.gender===g?'selected':'')} onClick={()=>setAnswers({...answers,gender:g})}>{g}</button>)}</fieldset>}
  {(!isGoal||answers.goals.includes(other))&&<label className="directLabel">기타 · 직접 쓰기<input className="input" value={answers.notes[q.key]||''} onChange={e=>setAnswers({...answers,notes:{...answers.notes,[q.key]:e.target.value}})}/></label>}</section>
  <div className="footerButtons"><button className="secondary" disabled={!step} onClick={()=>setStep(step-1)}>이전</button><button className="primary" onClick={()=>editing||step===7?go('review'):setStep(step+1)}>{editing?'수정 완료':step===7?'답변 확인하기':'다음 단계'}</button></div></main>
}
function responses(a:Answer,q:Question){const value=a[q.key];return [...(Array.isArray(value)?value:[value]),q.key==='age'?a.gender:'',a.notes[q.key]].filter(Boolean)}
function Review({a,go,edit}:{a:Answer;go:Nav;edit:(n:number)=>void}){return <main className="wrap page"><span className="sectionKicker">나를 알아가는 시간</span><h1>답변 확인하기</h1><div className="reviewList">{questions.map((q,i)=><article className="card reviewRow" key={q.key}><div><strong>{q.title}</strong><p>{responses(a,q).join(' · ')||'건너뛴 질문'}</p></div><button className="link" aria-label={q.title+' 수정'} onClick={()=>edit(i)}>수정</button></article>)}</div><div className="footerButtons"><button className="primary" onClick={()=>go('results')}>이 내용으로 추천받기</button></div></main>}
const keywords:Record<string,string[]>={
  'sewn-sample':['재봉','바느질','미싱','봉제','자투리 천'],
  'ai-first':['AI','기술','디지털','스마트폰','문서','사무','계산','쉽게'],
  'photo-card':['사진','영상','그림','등산','산책','미용','뷰티','자연','여행'],
  'custom-cup':['공예','컵','그림','디자인','만들기','판매','소품','부수입'],
  recipe:['요리','살림','음식','외식','가사','반찬','레시피'],
  local:['동네','지역','글','독서','봉사','모임','소통','상담','강의','교육','돌봄','사람들']
}
const goalCourses:Record<string,string[]>={
  '새로운 취미와 성취감':['photo-card','recipe','custom-cup'],
  'AI와 새로운 기술 배우기':['ai-first','photo-card'],
  '사람들과 소통':['local'],
  '나의 경험과 취미 활동':['recipe','local','custom-cup'],
  '부수입 준비하기':['custom-cup']
}
const activities=[
  {id:'sewn-sample',title:'자투리 천으로 컵받침 시제품 만들기',ai:'AI에게 “이 천으로 혼자 만들 수 있는 컵받침 모양 두 가지와 재료비 기록표를 만들어 줘”라고 요청해요. 실제 쓴 천과 제작 시간은 내가 적어요.'},
  {id:'ai-first',title:'생활 속 궁금증을 AI 질문 카드로 만들기',ai:'궁금한 일을 말하면 AI가 질문 초안을 제안해요. 원하는 답을 얻도록 표현을 바꿔 보세요.'},
  {id:'photo-card',title:'산책 사진으로 안부 엽서 만들기',ai:'사진 분위기와 받는 사람을 알려주고, AI가 제안한 안부 문구 중 하나를 내 말투로 고쳐요.'},
  {id:'custom-cup',title:'내 문구를 담은 컵 도안 그리기',ai:'좋아하는 색과 선물할 사람을 설명하고 AI에게 짧은 문구와 배치 아이디어를 받아요.'},
  {id:'recipe',title:'우리 집 반찬을 레시피 카드로 남기기',ai:'내가 말한 재료와 조리 순서를 AI로 정리한 뒤, 빠진 재료와 분량을 직접 확인해요.'},
  {id:'local',title:'동네 소식을 짧은 글로 전하기',ai:'직접 본 내용을 AI에게 주고 제목과 글 초안을 받아요. 장소와 날짜를 확인하고 다듬어요.'}
]
function recommendations(a:Answer){
  return activities.map(c=>{
    const storyWords=keywords[c.id].filter(word=>a.custom.toLowerCase().includes(word.toLowerCase()))
    const preferences=[a.custom,...a.conditions,a.company,...a.goals].join(' ')
    const sewing=c.id==='sewn-sample'
    const hasSewing=sewing&&(storyWords.length>0||questions.some(q=>responses(a,q).some(answer=>keywords[c.id].some(word=>answer.includes(word)))))
    let score=storyWords.length
    if(hasSewing)score+=1+['공예','혼자','집에서','부수입'].filter(word=>preferences.includes(word)).length
    let future=false
    const matches=new Set<string>(storyWords)
    for(const q of questions.slice(1))for(const word of keywords[c.id]){
      if(responses(a,q).some(answer=>answer.toLowerCase().includes(word.toLowerCase()))){
        score++
        matches.add(word)
        if(q.key==='future')future=true
      }
    }
    const goalRank=a.goals.findIndex(goal=>goalCourses[goal]?.includes(c.id)||
      (goal==='기타 · 직접 쓰기'&&keywords[c.id].some(word=>a.notes.goals?.toLowerCase().includes(word.toLowerCase()))))
    const reason=hasSewing?[
      '재봉 경험을 살려 작은 천 소품 하나부터 만들 수 있어요.',
      preferences.includes('집에서')||preferences.includes('혼자')?[preferences.includes('집에서')?'집에서':'',preferences.includes('혼자')?'혼자':''].filter(Boolean).join(' ')+' 연습할 수 있어요.':'',
      preferences.includes('부수입')?'부수입을 준비하려면 먼저 재료비와 작업 시간을 기록해 보세요.':''
    ].filter(Boolean).join(' '):matches.size?[...matches].join('·')+'에 관해 들려주신 답변과 연결되는 활동이에요.':goalRank>=0?'선택하신 시작 목적과 연결되는 활동이에요.':'여러 분야를 비교해 볼 수 있도록 함께 제안하는 입문 활동이에요.'
    return {c,score,future,priority:goalRank<0?0:2-goalRank,reason}
  }).filter(x=>x.c.id!=='sewn-sample'||x.score>0).sort((x,y)=>Number(y.future)-Number(x.future)||y.priority-x.priority||y.score-x.score).slice(0,3)
}
const starts:Record<string,string[]>={'sewn-sample':['집에 있는 자투리 천 한 장을 골라 컵을 올려 보고 원하는 크기를 메모해요.','AI와 정한 모양으로 컵받침 한 개를 만들어 봐요.','쓴 재료와 걸린 시간을 기록해 다음 시제품과 비교해요.'],'ai-first':['궁금한 주제 정하기','AI에 한 문장으로 질문하기','답에서 쓸 만한 내용 적기'],'photo-card':['직접 찍은 사진 고르기','안부 한 줄 쓰기','사진과 글을 엽서로 합치기'],'custom-cup':['컵에 담을 그림이나 문구 고르기','종이에 도안을 그리고 위치 정하기','컵 꾸미기 키트의 안내에 따라 완성하기'],recipe:['익숙한 반찬 고르기','재료와 순서 적기','레시피 카드를 만들어 나누기'],local:['동네 장소 하나 고르기','기억에 남은 장면 적기','짧은 동네 소식으로 정리하기']}
function Results({a,go}:{a:Answer;go:Nav}){return <main className="wrap page"><span className="sectionKicker">나에게 맞는 AI N잡 추천</span><h1>이런 시작이 잘 맞겠어요</h1><p>답변을 바탕으로 제안한 활동 아이디어예요. 교육 모집이나 수익을 보장하지 않아요.</p><div className="grid">{recommendations(a).map(({c,reason})=><article className="card" key={c.id}><span className="tag">활동 아이디어</span><h2>{c.title}</h2><strong>추천 이유</strong><p>{reason}</p><strong>AI는 이렇게 사용해요</strong><p>{c.ai}</p><p>준비물 · {practice[c.id][0]}</p><strong>이렇게 시작해요</strong><ol>{starts[c.id].map(x=><li key={x}>{x}</li>)}</ol></article>)}</div><div className="footerButtons"><button className="secondary" onClick={()=>go('review')}>답변 수정</button><button className="primary" onClick={()=>go('recommended-courses')}>관련 교육 리스트 보기</button></div></main>}
const Shelf=createContext({ids:[] as string[],toggle:(_id:string)=>{}})
function Bookmark({id}:{id:string}){const {ids,toggle}=useContext(Shelf);return <button className="secondary bookmark" aria-pressed={ids.includes(id)} onClick={()=>toggle(id)}>{ids.includes(id)?'관심 보관 해제':'관심 보관'}</button>}
const practice:Record<string,[string,string]> = {
  'sewn-sample':['자투리 천, 실, 바늘 또는 재봉틀, 자, 메모장','컵받침 시제품 한 개를 만들어요.'],
  'ai-first':['스마트폰과 메모장','관심 있는 취미를 한 문장으로 쓰고 AI에 물어볼 질문 한 가지를 완성해요.'],
  'photo-card':['직접 찍은 사진과 스마트폰','산책길에서 찍은 꽃 사진에 짧은 안부를 더해 친구에게 보낼 엽서를 만들어요.'],
  'custom-cup':['종이, 색연필, 컵 꾸미기 키트','좋아하는 꽃과 짧은 안부를 담아 친구에게 선물할 컵을 만들어요.'],
  local:['메모장과 동네 이야기 한 가지','자주 가는 시장의 풍경을 세 문장으로 써서 동네 소식 한 편을 만들어요.'],
  recipe:['자주 만드는 요리의 메모와 스마트폰','반찬 한 가지의 재료와 조리 순서를 적어 가족에게 보낼 레시피 카드를 만들어요.']
}
function ActivityInfo({course}:{course:string}) {
  const c=courses.find(item=>item.id===course)!
  return <div><p>난이도 · {c.level}<br/>준비물 · {practice[course][0]}<br/>연습 장소 · 집 등 편한 곳<br/>예상 비용 · {course==='custom-cup'?'키트 가격에 따라 달라요':'보유 도구로 연습 가능'}</p><p className="muted">교육 장소·문의처·수강료는 운영기관 공지 확인이 필요해요.</p></div>
}
function SampleCard({c,go}:{c:Course;go:(x:string)=>void}) { return <article className="card courseCard"><span className="tag">체험용 예시</span><h3>{c.title}</h3><p>{c.intro}</p><p className="muted"><strong>{c.level}</strong> · {c.mode}</p><button className="link courseLink" onClick={()=>go('detail:'+c.id)}>교육 살펴보기</button><Bookmark id={c.id}/></article> }
type OfficialCourse=typeof officialCourses[number]
function OfficialCard({c,go}:{c:OfficialCourse;go:Nav}){
  return <article className="card courseCard"><span className="tag">{c.status}</span><h3><button className="link" onClick={()=>go('detail:'+c.id)}>{c.title}</button></h3><p>{c.provider} · {c.period}</p><button className="link courseLink" onClick={()=>go('detail:'+c.id)}>교육 상세 보기</button><Bookmark id={c.id}/></article>
}
function OfficialDetail({c,back}:{c:OfficialCourse;back:()=>void}){
  return <main className="wrap page"><button className="link" onClick={back}>목록으로</button><h1>{c.title}</h1><span className="tag">{c.status}</span><p>{c.intro}</p><section className="card"><h2>참여 안내</h2><p>{c.provider}<br/>장소 · {c.place}<br/>대상 · {c.audience}<br/>일정 · {c.period} · {c.duration}<br/>비용 · {c.fee}<br/>공고 확인일 · {c.checked}</p><a href={c.url} target="_blank" rel="noreferrer" style={{overflowWrap:'anywhere'}}>공식 원문 · {c.url}</a></section><section className="notice"><h2>활용 사례 예시</h2><p>{c.example}</p></section><div className="footerButtons"><Bookmark id={c.id}/></div></main>
}
function RecommendedCourses({a,go}:{a:Answer;go:Nav}) {
  const related=recommendations(a)
  return <main className="wrap page"><h1>추천 활동과 연결된 교육</h1>{related.map(({c:activity,score,priority})=>{
    const matched=score>0||priority>0
    const official=daeguCourses.filter(course=>matched&&course.activities.includes(activity.id))
    const sample=courses.find(course=>matched&&course.id===activity.id)
    return <section key={activity.id}><h2>{activity.title}</h2>{official.length?<div className="grid">{official.map(c=><OfficialCard key={c.id} c={c} go={go}/>)}</div>:<p>이 활동과 직접 연결되는 공식 교육은 아직 확인되지 않았어요.</p>}{sample&&<div className="grid"><SampleCard c={sample} go={go}/></div>}</section>
  })}<div className="footerButtons"><button className="secondary" onClick={()=>go('results')}>추천 결과로</button><button className="primary" onClick={()=>go('courses')}>교육 전체 보기</button></div></main>
}
function Detail({id,go,fromRecommendation}:{id:string;go:(x:string)=>void;fromRecommendation:boolean}) { const c=courses.find(x=>x.id===id)||courses[0],[tab,setTab]=useState(0),tabs=['취미로 즐기기','우리 동네와 함께하기','부수입 준비하기'];return <main className="wrap page"><button className="link" onClick={()=>go(fromRecommendation?'recommended-courses':'courses')}>돌아가기</button><span className="tag">체험용 교육 예시</span><h1>{c.title}</h1><Bookmark id={id}/><p>{c.intro}</p><div className="grid"><div className="card"><h3>처음 해볼 3단계</h3><ol>{id==='custom-cup'?starts[id].map(step=><li key={step}>{step}</li>):<><li>작게 해볼 주제를 고르기</li><li>교육에서 배운 방식으로 결과물 만들기</li><li>다음 활동 전 조건 확인하기</li></>}</ol></div><div className="card"><h3>교육 정보</h3><ActivityInfo course={id}/><p>배우는 내용: {c.outcome}</p><p>대상: 대상 확인 필요 · {c.level}<br/>방식: {c.mode}<br/>장소: {c.region}<br/>일시: 미확인<br/>운영기관: 미확인<br/>비용: {c.cost}<br/>확인일: {c.checked}</p></div></div><section className="notice"><strong>활용 사례 예시</strong><p>{practice[id][1]}</p></section><div className="tabs">{tabs.map((t,i)=><button className={tab===i?'active':''} onClick={()=>setTab(i)} key={t}>{t}</button>)}</div><div className="notice"><strong>{tabs[tab]}</strong><p>{tab===0?`완성한 결과물을 생활에서 활용한 뒤 다음 활동에 도전해 보세요.`:tab===1?'경험이나 작품을 나누고, 실제 참여 조건을 확인해 보세요.':'결과물을 연습하고 소개 자료를 만든 뒤 비용·판매 조건을 검토해 보세요.'}</p></div></main> }
function Courses({go,query,setQuery,level,setLevel,saved,setSaved}:{go:Nav;query:string;setQuery:(s:string)=>void;level:string;setLevel:(s:string)=>void;saved:boolean;setSaved:(b:boolean)=>void}){
  const {ids}=useContext(Shelf)
  const terms=query.toLowerCase().trim().split(/\s+/).filter(Boolean)
  function matches(c:{id:string;level:string},fields:string[]){
    return (!saved||ids.includes(c.id))&&(!level||c.level===level)&&terms.every(t=>fields.join(' ').toLowerCase().includes(t))
  }
  const list=courses.filter(c=>matches(c,[c.title,c.intro,c.outcome,'체험용 예시']))
  const official=(saved?officialCourses:daeguCourses).filter(c=>matches(c,[c.title,c.intro,c.provider,c.audience,c.place,c.fee,c.status]))
  const ideas=saved?[]:activities.filter(c=>!level&&terms.every(t=>[c.title,c.ai,practice[c.id][1]].join(' ').toLowerCase().includes(t)))
  function reset(){setQuery('');setLevel('');setSaved(false)}
  return <main className="wrap page"><h1>{saved?'관심 보관함':'N잡 추천 리스트'}</h1><div className="footerButtons"><button className="secondary" aria-pressed={!saved} onClick={()=>setSaved(false)}>창작 및 N잡 활동 추천</button></div>
  <div className="card"><label className="directLabel">목록에서 찾기<input type="search" className="input" value={query} placeholder="공예, 영상편집, 달서구 등" onChange={e=>setQuery(e.target.value)}/></label><label className="directLabel">난이도<select className="input" value={level} onChange={e=>setLevel(e.target.value)}><option value="">모든 난이도</option><option>입문</option><option>초급</option></select></label><button className="link" onClick={reset}>검색 초기화</button></div>{ideas.length>0&&<section><h2>추천 활동</h2><div className="grid">{ideas.map(c=>{
    const related=daeguCourses.filter(course=>course.activities.includes(c.id))
    return <article className="card" key={c.id}><span className="tag">활동 아이디어</span><h3>{c.title}</h3><p>{practice[c.id][1]}</p><details><summary>추천 이유와 시작 방법</summary><p><strong>추천 이유</strong><br/>{keywords[c.id].slice(0,2).join('·')}에 관심이 있다면 작은 결과물 하나로 연습할 수 있어요.</p><p><strong>준비물</strong><br/>{practice[c.id][0]}</p><p><strong>AI 활용</strong><br/>{c.ai}</p><strong>활동 내용</strong><ol>{starts[c.id].map(x=><li key={x}>{x}</li>)}</ol><strong>관련 교육 일정</strong>{related.length?related.map(course=><p key={course.id}>{course.period} · {course.duration} · {course.status}<br/><button className="link" onClick={()=>go('detail:'+course.id)}>{course.title}</button></p>):<p>직접 연결되는 공식 교육 일정은 아직 확인되지 않았어요.</p>}</details></article>
  })}</div></section>}<p role="status">공식 교육 {official.length}건 · 체험용 예시 {list.length}건</p>{official.length>0&&<section><h2>{saved?'보관한 공식 교육':'대구 교육·활동'}</h2><div className="grid">{official.map(c=><OfficialCard key={c.id} c={c} go={go}/>)}</div></section>}{list.length>0&&<h2>체험용 교육 예시</h2>}<div className="grid">{list.map(c=><SampleCard key={c.id} c={c} go={go}/>)}</div>{!ideas.length&&!list.length&&!official.length&&<p className="notice">{saved&&!ids.length?'아직 보관한 교육이 없어요. 교육에서 관심 보관을 눌러 주세요.':'조건에 맞는 교육이 없어요. 검색 초기화를 눌러 전체 교육을 확인하세요.'}</p>}</main>
}
const voiceDraftKey='bridge-voice-draft-v1'
function restoreVoice():Turn[] {
  try {
    const stored=JSON.parse(sessionStorage.getItem(voiceDraftKey)||'null')
    if(Array.isArray(stored)&&stored.length&&stored.every(t=>typeof t?.prompt==='string'&&typeof t?.reply==='string'))return stored
    const legacy=questions.map(q=>stored?.[q.key]).filter(x=>typeof x==='string'&&x)
    return [{prompt:opening,reply:legacy.join(' ')}]
  }catch{return [{prompt:opening,reply:''}]}
}
export default function App(){
  const [page,setPage]=useState('home'),[answers,setAnswers]=useState(empty),[voice,setVoice]=useState(restoreVoice),[spoken,setSpoken]=useState(false),[step,setStep]=useState(0),[editing,setEditing]=useState(false),[fromRecommendation,setFromRecommendation]=useState(false)
  useEffect(()=>{try{sessionStorage.setItem(voiceDraftKey,JSON.stringify(voice))}catch{}},[voice])
  const [query,setQuery]=useState(''),[level,setLevel]=useState(''),[saved,setSaved]=useState(false)
  const [ids,setIds]=useState<string[]>(()=>{try{const list=JSON.parse(localStorage.getItem('bridge-course-ids')||'[]');return Array.isArray(list)?list.filter(x=>[...courses,...officialCourses].some(c=>c.id===x)):[]}catch{return []}})
  function toggle(id:string){const next=ids.includes(id)?ids.filter(x=>x!==id):[...ids,id];setIds(next);try{localStorage.setItem('bridge-course-ids',JSON.stringify(next))}catch{}}
  const go=(x:string)=>{if(x.startsWith('detail:'))setFromRecommendation(page==='recommended-courses');if(page==='method'&&(x==='experiment'||x==='quiz')){setSpoken(x==='experiment');setStep(0);setEditing(false)}setPage(x);window.scrollTo(0,0)}
  const active=spoken?{...empty,custom:voice.map(t=>t.reply).join(' ')}:answers
  const edit=(n:number)=>{setStep(n);setEditing(true);go(spoken?'experiment':'quiz')}
  let content
  switch(page){
  case 'home':content=<Home go={go}/>;break
  case 'method':content=<Method go={go}/>;break
  case 'quiz':content=<Quiz answers={answers} setAnswers={setAnswers} step={step} setStep={setStep} go={go} editing={editing}/>;break
  case 'experiment':content=<VoiceExperiment turns={voice} start={editing?step:voice.length-1} save={(i,text)=>setVoice(rows=>rows.map((t,n)=>n===i?{...t,reply:text}:t))} append={prompt=>setVoice(rows=>[...rows,{prompt,reply:''}])} finish={()=>go('review')}/>;break
  case 'review':content=spoken?<main className="wrap page"><h1>내가 들려준 이야기</h1><div className="reviewList">{voice.map((t,i)=>(t.reply||voice.length===1)&&<article className="card reviewRow" key={i}><div><strong>내 이야기</strong><p>{t.reply||'아직 들려주신 이야기가 없어요.'}</p></div><button className="link" onClick={()=>edit(i)}>수정</button></article>)}</div><div className="footerButtons"><button className="primary" onClick={()=>go('results')}>이 내용으로 추천받기</button></div></main>:<Review a={active} go={go} edit={edit}/>;break
  case 'results':content=<Results a={active} go={go}/>;break
  case 'recommended-courses':content=<RecommendedCourses a={active} go={go}/>;break
  case 'courses':content=<Courses {...{go,query,setQuery,level,setLevel,saved,setSaved}}/>;break
  default:{
    const official=officialCourses.find(c=>c.id===page.split(':')[1])
    content=official?<OfficialDetail c={official} back={()=>go(fromRecommendation?'recommended-courses':'courses')}/>:<Detail id={page.split(':')[1]} go={go} fromRecommendation={fromRecommendation}/>
    break
  }}
  return <Shelf.Provider value={{ids,toggle}}><div className="app">{page!=='home'&&<Header page={page} setPage={go} openSaved={()=>{setSaved(true);setQuery('');setLevel('');window.scrollTo(0,0)}}/>} {content}</div></Shelf.Provider>
}
