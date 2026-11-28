import {useEffect,useRef,useState} from 'react'

type Result = ArrayLike<{transcript:string}> & {isFinal:boolean}
type Mic = {
  lang:string; interimResults:boolean; continuous:boolean; start():void; abort():void
  onresult:((e:{results:ArrayLike<Result>})=>void)|null
  onstart:(()=>void)|null; onspeechstart:(()=>void)|null; onspeechend:(()=>void)|null
  onerror:((event?:{error:string})=>void)|null; onend:(()=>void)|null
}
export type Turn={prompt:string;reply:string}
const topics=[
  {ask:'어느 연령대이신가요?',example:'“60대예요”처럼 말씀해 주세요. 이 질문은 건너뛰셔도 돼요.',match:/[4-9]0\s*대|[4-9]\d\s*(살|세)|마흔|쉰|예순|일흔|여든|오십|육십|칠십/},
  {ask:'오늘 어떤 시작을 원하세요?',example:'“취미를 찾고 싶어요”나 “부수입을 준비하고 싶어요”처럼요.',match:/부수입|부업|취미를? 찾|성취감|소통|새로운 기술|AI를? 배우/i},
  {ask:'어떤 일을 할 때 즐거우세요?',example:'“꽃 사진을 찍을 때 즐거워요”처럼 작은 즐거움도 좋아요.',match:/좋아해|좋아하|즐거|즐겨|취미는/},
  {ask:'지금까지 어떤 일을 해오셨나요?',example:'“가게를 운영했어요”나 “가족을 돌봤어요”도 소중한 경험이에요.',match:/일했|운영했|돌봤|해봤|해 봤|근무|일해 왔|해왔|직장/},
  {ask:'그중 어떤 일을 주로 하셨나요?',example:'“손님을 맞았어요”나 “주문을 정리했어요”처럼 자주 맡았던 일을 들려주세요.',match:/주로|담당|맡았|손님을 맞|주문을 정리/},
  {ask:'앞으로 어떤 활동을 해보고 싶으세요?',example:'“내 사진으로 엽서를 만들고 싶어요”처럼 떠오르는 바람을 들려주세요.',match:/(만들|가르치|나누|팔아|배워|해보)고 싶|공예 활동|강의 활동|봉사 활동/},
  {ask:'누구와 함께하면 편할까요?',example:'“혼자가 편해요”나 “친구 한 명과 하고 싶어요”도 좋아요.',match:/혼자|소수|여럿|친구.{0,8}(함께|같이|하고)|상관없/},
  {ask:'어떤 조건이 중요하세요?',example:'“집에서 하고 싶어요”나 “비용이 적게 들면 좋겠어요”처럼 말씀해 주세요.',match:/집에서|가까운|무료|비용|시간|오전|오후|동네에서/}
]
function fullPrompt(topic:typeof topics[number]){return topic.ask+' '+topic.example}
export const opening=fullPrompt(topics[0])
export function nextPrompt(turns:Turn[]){
  const story=turns.map(t=>t.reply).join(' ')
  const next=topics.find(topic=>!turns.some(t=>t.prompt.startsWith(topic.ask))&&!topic.match.test(story))
  return next?fullPrompt(next):''
}
function exampleFor(prompt:string){
  return topics.find(topic=>prompt.startsWith(topic.ask))?.example||'좋아하는 일 한 가지부터 말씀해 주세요.'
}
type Props={turns:Turn[];start:number;save:(i:number,text:string)=>void;append:(prompt:string)=>void;finish:()=>void}
export function VoiceExperiment({turns,start,save,append,finish}:Props) {
  const [step,setStep]=useState(start)
  const latest=useRef(turns)
  latest.current=turns
  const [line,setLine]=useState(turns[start].prompt)
  const topicIndex=topics.findIndex(topic=>turns[step].prompt.startsWith(topic.ask))
  const promptedForSilence=useRef(-1)
  const [status,setStatus]=useState('말로 대화하려면 음성 대화 시작을 눌러 주세요.')
  const [running,setRunning]=useState(false)
  const [visible,setVisible]=useState<number|null>(null)
  const advanceTimer=useRef<number>()
  const mic=useRef<Mic|null>(null), generation=useRef(0)
  const timer=useRef<number>(), log=useRef<HTMLDivElement>(null)
  const browser=window as Window & {SpeechRecognition?:new()=>Mic;webkitSpeechRecognition?:new()=>Mic}
  const Recognition=browser.SpeechRecognition||browser.webkitSpeechRecognition
  const replies=turns.map(t=>t.reply)
  function stop(){
    generation.current++
    window.clearTimeout(advanceTimer.current)
    window.clearInterval(timer.current)
    if(mic.current){mic.current.onend=null;mic.current.onresult=null;mic.current.onerror=null;mic.current.abort();mic.current=null}
    window.speechSynthesis?.cancel()
  }
  useEffect(()=>()=>stop(),[])
  useEffect(()=>{if(log.current)log.current.scrollTop=log.current.scrollHeight},[step,visible,replies[step]])
  function pause(message:string){
    stop();setRunning(false);setVisible(null);setStatus(message)
  }
  function listen(i:number,token:number){
    if(token!==generation.current)return
    window.clearInterval(timer.current)
    setVisible(null)
    if(!Recognition){pause('이 브라우저에서는 글로 답하거나 키보드의 받아쓰기를 사용해 주세요.');return}
    let prefix=latest.current[i]?.reply.trim()||''
    setRunning(true)
    let ready=false
    let restarts=0
    function waitForMore(){
      window.clearTimeout(advanceTimer.current)
      advanceTimer.current=window.setTimeout(()=>{
        if(token!==generation.current||!ready)return
        const prompt=i===latest.current.length-1?nextPrompt(latest.current):''
        if(prompt){
          append(prompt);setStep(i+1);guide(i+1,prompt)
        }else pause('이야기를 잘 들었어요. 더 들려주시거나 이야기 확인하기를 눌러 주세요.')
      },5500)
    }
    const MicSession=Recognition
    function openMic(){
      let session:Mic
      try{session=new MicSession()}catch{pause('음성 인식을 시작할 수 없어요. 글로 답하거나 키보드 받아쓰기를 사용해 주세요.');return}
      mic.current=session
      session.lang='ko-KR';session.interimResults=true;session.continuous=true
      let current=''
      const active=()=>token===generation.current&&mic.current===session
      setStatus('마이크를 연결하고 있어요. 권한 창이 뜨면 허용해 주세요.')
      session.onstart=()=>{if(active())setStatus('듣고 있어요. 지금 말씀해 주세요.')}
      session.onspeechstart=()=>{
        if(!active())return
        ready=false
        window.clearTimeout(advanceTimer.current)
      }
      session.onresult=e=>{
        if(!active())return
        const results=Array.from(e.results)
        current=results.map(result=>result[0]?.transcript.trim()).filter(Boolean).join(' ')
        if(!current)return
        restarts=0
        save(i,[prefix,current].filter(Boolean).join(' '))
        window.clearTimeout(advanceTimer.current)
        ready=results.every(result=>result.isFinal)
        if(ready)waitForMore()
      }
      session.onspeechend=()=>{if(active()&&ready)waitForMore()}
      session.onend=()=>{
        if(!active())return
        mic.current=null
        if(current){
          prefix=[prefix,current].filter(Boolean).join(' ')
          if(!ready){ready=true;waitForMore()}
        }
        if(restarts<1){
          restarts++
          openMic()
        }else if(!ready){
          if(!prefix&&promptedForSilence.current!==i){
            promptedForSilence.current=i
            guide(i,'천천히 생각하셔도 괜찮아요. '+exampleFor(latest.current[i]?.prompt||''))
          }else pause('마이크로 답하기를 눌러 이어가거나, 지금까지의 이야기를 확인해 주세요.')
        }
      }
      session.onerror=event=>{
        if(!active()||event?.error==='no-speech')return
        const messages:Record<string,string>={
          'not-allowed':'마이크 사용이 차단됐어요. 주소창의 사이트 설정에서 마이크를 허용한 뒤 다시 눌러 주세요.',
          'service-not-allowed':'브라우저에서 음성 인식 서비스를 사용할 수 없어요. 키보드 받아쓰기나 글 입력으로 이어가세요.',
          'audio-capture':'마이크 입력을 찾지 못했어요. 컴퓨터의 입력 장치를 확인해 주세요.',
          network:'음성 인식 서비스에 연결하지 못했어요. 연결을 확인한 뒤 마이크로 답하기를 다시 눌러 주세요.'
        }
        pause(messages[event?.error||'']||'음성 인식이 중단됐어요. 마이크로 답하기를 눌러 이어 말씀해 주세요.')
      }
      try{session.start()}catch{session.onerror()}
    }
    openMic()
  }
  function guide(i:number,text:string){
    stop();const token=generation.current
    setStep(i);setRunning(true);setVisible(0)
    setLine(text)
    if(!window.speechSynthesis||!window.SpeechSynthesisUtterance){listen(i,token);return}
    const utterance=new SpeechSynthesisUtterance(text)
    utterance.lang='ko-KR';utterance.rate=.9
    setStatus('질문을 읽고 있어요. 안내가 끝나면 말씀해 주세요.')
    utterance.onstart=()=>{
      if(token!==generation.current)return
      timer.current=window.setInterval(()=>setVisible(n=>Math.min(text.length,(n??0)+1)),115)
    }
    utterance.onboundary=e=>{
      if(token!==generation.current)return
      window.clearInterval(timer.current)
      const end=e.charIndex+(e.charLength||text.slice(e.charIndex).match(/^\S+/)?.[0].length||1)
      setVisible(n=>Math.min(text.length,Math.max(n??0,end)))
    }
    utterance.onend=utterance.onerror=()=>listen(i,token)
    try{window.speechSynthesis.speak(utterance)}catch{listen(i,token)}
  }
  function hearExample(){
    const text=exampleFor(turns[step].prompt)
    guide(step,text)
  }
  return <main className="wrap page experimentPage">
    <span className="sectionKicker">대화로 이어가기{topicIndex>=0&&` · ${topicIndex+1} / 8단계`}</span>
    <h1>나를 알아가는 대화</h1>
    <div className="questionCard">
      <div className="voiceLog" ref={log} role="region" aria-label="대화 기록" tabIndex={0}>
        {turns.map((turn,i)=><div className="voiceTurn" key={i}>
          <div className="voiceBubble"><strong>안내</strong><p>{i===step?(visible!==null?line.slice(0,visible):line):turn.prompt}</p></div>
          {replies[i]&&<div className="voiceBubble voiceReply"><strong>내 답변</strong><p>{replies[i]}</p></div>}
        </div>)}
      </div>
      <p role="status">{status}</p>
      <div className="actions"><button className="primary" onClick={()=>running?pause('대화를 멈췄어요. 답변을 확인하거나 수정해 주세요.'):guide(step,turns[step].prompt)}>{running?'대화 잠시 멈추기':'음성 대화 시작'}</button>{(!running||visible!==null)&&Recognition&&<button className="secondary" onClick={()=>{stop();listen(step,generation.current)}}>{running?'지금 답하기':'마이크로 답하기'}</button>}<button className="secondary" onClick={hearExample}>예시 듣기</button></div>
      <label className="directLabel">글로 답하거나 수정하기<textarea className="input" value={replies[step]||''} onChange={e=>{if(running)pause('글로 답변을 수정하고 있어요.');save(step,e.target.value)}} placeholder="여기에 답을 적어 주세요."/></label>
    </div>
    <div className="footerButtons">{step===turns.length-1&&nextPrompt(turns)&&<button className="secondary" onClick={()=>{
      const prompt=nextPrompt(turns)
      append(prompt)
      if(running)guide(step+1,prompt)
      else {pause('말이나 글로 편하게 답해 주세요.');setStep(step+1);setLine(prompt)}
    }}>{replies[step]?.trim()?'다음 이야기':'이 질문 건너뛰기'}</button>}<button className="primary" onClick={()=>{stop();finish()}}>이야기 확인하기</button></div></main>
}
