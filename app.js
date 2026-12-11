(()=>{
'use strict';
const h=React.createElement,{useState,useEffect,useRef}=React,{topics,pages,reference,questions,drawExam,finishExam,explanation,reviewAfterError}=Lesson;
const title='Смеси', version='1.0.27';
const modes=[['review','Теория'],['sheet','Конспект'],['test','Практика']];
const appURL=new URL('./',document.baseURI).href;
const icons={menu:'M4 6h16M4 12h16M4 18h16',close:'m6 6 12 12M18 6 6 18',left:'m15 18-6-6 6-6',right:'m9 18 6-6-6-6',share:'M12 15V3m-4 4 4-4 4 4M5 11v9h14v-9',download:'M12 3v12m-4-4 4 4 4-4M4 17v4h16v-4',copy:'M8 8h12v12H8z M16 8V4H4v12h4',qr:'M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h3v3h-3z M21 14v3M14 21h3m4-4v4',plus:'M4 4h16v16H4z M12 8v8M8 12h8',check:'m5 12 4 4 10-10',toggle:'M7 6h10a6 6 0 0 1 0 12H7A6 6 0 0 1 7 6z M17 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z',more:'M12 5h.01M12 12h.01M12 19h.01'};
function Icon({name}){return h('svg',{viewBox:'0 0 24 24',width:22,height:22,fill:'none',stroke:'currentColor',strokeWidth:name==='more'?3:1.75,strokeLinecap:'round',strokeLinejoin:'round','aria-hidden':true},h('path',{d:icons[name]||icons.right}));}
const btn=(label,fn,props={})=>h('button',{type:'button',onClick:fn,...props},label);
const ib=(name,label,fn)=>btn(h(Icon,{name}),fn,{className:'icon-button','aria-label':label});
function Tabs({items,value,onChange,className='',label}){return h('div',{className:'tabs '+className,role:'group','aria-label':label},items.map(([v,t])=>btn(t,()=>onChange(v),{key:v,'aria-pressed':v===value,className:v===value?'on':''})));}
const textLines=value=>value.split('\n').map((line,i)=>h(React.Fragment,{key:i},i>0&&h('br'),line));
function LessonItem({item,method=false,type=false,children=null}){const [sourceKind,name,body,example]=item;const kind=name==='Твёрдое + жидкость'?'dissolve':sourceKind;return h('article',{className:'lesson-item '+(kind==='alloy'?'formula':type?'classification-type':'')},kind==='alloy'?h(React.Fragment,null,h('h3',null,name),h('p',null,textLines(body)),kind==='alloy'?h('div',{className:'alloy-formula'},h('span',null,'Медь'),h('span',{'aria-hidden':true},'+'),h('span',null,'Олово'),h('span',{'aria-hidden':true},'→'),h('strong',null,'Бронза')):null,example&&h('p',{className:kind==='filter'&&!type?'key-terms':'example'},example)):h(React.Fragment,null,h('div',{className:'figure '+(['settle','float','evap','dissolve','distill'].includes(kind)?'figure-pair':'')},h(Art,{kind})),h('div',{className:'item-copy'},h('h3',null,name),method?h(React.Fragment,null,h('p',null,h('span',{className:'muted'},'Когда: '),body),h('p',null,h('span',{className:'muted'},'Итог: '),example)):h(React.Fragment,null,body&&h('p',null,textLines(body)),example&&h('p',{className:kind==='filter'&&!type?'key-terms':'example'},example),children))));}
function LessonPage({p}){const page=pages[p];return h('section',{className:'lesson-page','aria-label':page.group||topics[page.topic]},page.items.map(item=>h(LessonItem,{key:item[0],item})),page.note&&h('p',{className:'lesson-note'},textLines(page.note)));}
function ReferenceSheet(){
 const rows=items=>items.map(item=>h(LessonItem,{key:item[0],item,type:true}));
 const section=(title,...children)=>h('section',{className:'sheet-section'},h('div',{className:'lesson-page'},h('h2',null,title),...children));
 const pair=items=>h('div',{className:'recall-pair'},...rows(items));
 const note=value=>h('p',{className:'example recall-note'},value);
 return h(React.Fragment,null,
  section('Что это',pair(reference.concepts.slice(0,2)),pair(reference.concepts.slice(2)),note(reference.conceptNote)),
  section('Какие бывают смеси',...rows(reference.types.slice(0,2)),h(LessonItem,{item:reference.types[2],type:true},h('div',{className:'recall-alloy'},h('p',{className:'example'},reference.alloy[0]),h('p',null,reference.alloy[1])))),
  section('Как разделить',...rows(reference.methods),note(reference.methodNote)));
}
function QR({url}){try{const q=new QRCode(-1,0);q.addData(url);q.make();const n=q.getModuleCount();let path='';for(let y=0;y<n;y++)for(let x=0;x<n;x++)if(q.isDark(y,x))path+=`M${x+4} ${y+4}h1v1h-1z`;return h('svg',{className:'qr',viewBox:`0 0 ${n+8} ${n+8}`,role:'img','aria-label':'QR-код ссылки на приложение',shapeRendering:'crispEdges'},h('rect',{width:n+8,height:n+8,fill:'#fff'}),h('path',{d:path,fill:'#000'}));}catch{return h('p',{role:'status'},'QR-код недоступен. Скопируйте адрес.');}}
const welcomeKey='matthew.edu.mixtures.welcome.seen';
const isIOS=()=>/iPhone|iPad|iPod/i.test([navigator.userAgent,navigator.platform,navigator.userAgentData?.platform].join(' '))||(/Mac/i.test(navigator.platform)&&navigator.maxTouchPoints>1)||/iOS/i.test(navigator.userAgentData?.platform||'');
const isStandalone=()=>window.matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;
const isMobile=()=>isIOS()||/Android|Mobile/i.test(navigator.userAgent)||navigator.userAgentData?.mobile===true;
function shouldWelcome(){if(isStandalone()||!isMobile())return false;try{return localStorage.getItem(welcomeKey)!=='1';}catch{return true;}}
function markSeen(){try{localStorage.setItem(welcomeKey,'1');}catch{/* browser storage unavailable; continue anyway */}}
function InstallGuide({installPrompt,clearPrompt,installed}){
 const [device,setDevice]=useState(()=>isIOS()?'ios':'android'),[busy,setBusy]=useState(false);
 async function install(){if(!installPrompt||busy)return;setBusy(true);try{await installPrompt.prompt();await installPrompt.userChoice;}catch{/* manual steps stay visible */}finally{clearPrompt();setBusy(false);}}
 const steps=device==='ios'?[['share','Нажми «Поделиться»'],['plus','Выбери «На экран „Домой“»'],['check','Если есть, включи «Открывать как веб-приложение». Нажми «Добавить»']]:[['more','Открой меню Chrome'],['download','Выбери «Установить и создать ярлык» или «Добавить на главный экран»'],['check','Нажми «Установить» и подтверди']];
 return installed?null:h('div',{className:'install-guide'},h(Tabs,{items:[['android','Android'],['ios','iPhone']],value:device,onChange:setDevice,label:'Устройство'}),device==='android'&&installPrompt&&btn('Установить приложение',install,{className:'outline full',disabled:busy}),h('ol',{className:'install-steps'},steps.map(([ic,t])=>h('li',{key:ic},h(Icon,{name:ic}),h('span',null,t)))));
}
function Welcome({onStart,installPrompt,clearPrompt,installed}){
 return h('main',{className:'welcome'},h('header',{className:'welcome-identity'},h('img',{src:'./assets/icon-rounded.svg',alt:'',width:64,height:64}),h('h1',null,title),h('p',null,'Подготовка к контрольной')),h('section',{className:'welcome-install','aria-labelledby':'welcome-install-heading'},h('h2',{id:'welcome-install-heading'},'Установка на телефон'),h(InstallGuide,{installPrompt,clearPrompt,installed})),btn('Начать',onStart,{className:'primary full welcome-start'}));
}
function Menu({close,screen,setScreen,installPrompt,clearPrompt,installed,anchor}){
 const [status,setStatus]=useState(''),[showAddress,setShowAddress]=useState(false),[showQR,setShowQR]=useState(false);const ref=useRef(null);
 const dismiss=()=>{close();anchor.current?.focus({preventScroll:true});};
 React.useLayoutEffect(()=>{
  const panel=ref.current, trigger=anchor.current;
  if(!panel||!trigger)return;
  const position=()=>{
   const v=window.visualViewport, x=v?.offsetLeft||0, y=v?.offsetTop||0;
   const right=x+(v?.width||window.innerWidth)-8, bottom=y+(v?.height||window.innerHeight)-8;
   const a=trigger.getBoundingClientRect(), header=trigger.closest('.app-header').getBoundingClientRect();
   const left=Math.max(x+8,header.left), edge=Math.min(right,header.right);
   if(a.top<y-1||a.bottom>bottom+8||a.right<x||a.left>right){close();return;}
   const width=Math.min(screen==='root'?280:340,edge-left);
   const below=bottom-a.bottom-6, above=a.top-y-14;
   const up=below<120&&above>below;
   Object.assign(panel.style,{width:Math.max(0,width)+'px',left:Math.max(left,Math.min(a.right-width,edge-width))+'px',top:up?'auto':(a.bottom+6)+'px',bottom:up?(window.innerHeight-a.top+6)+'px':'auto',maxHeight:Math.max(0,up?above:below)+'px'});
  };
  position();
  const v=window.visualViewport;
  window.addEventListener('resize',position);window.addEventListener('scroll',position,{passive:true});
  v?.addEventListener('resize',position);v?.addEventListener('scroll',position);
  return()=>{window.removeEventListener('resize',position);window.removeEventListener('scroll',position);v?.removeEventListener('resize',position);v?.removeEventListener('scroll',position);};
 },[screen]);
 useEffect(()=>{
  const escape=e=>{if(e.key==='Escape'){e.preventDefault();dismiss();}};
  const layer=document.querySelector('.menu-dismiss-layer');
  const blockScroll=e=>e.preventDefault();
  layer?.addEventListener('wheel',blockScroll,{passive:false});
  const focusOutside=e=>{if(!ref.current?.contains(e.target)&&!anchor.current?.contains(e.target))close();};
  document.addEventListener('keydown',escape);document.addEventListener('focusin',focusOutside);
  return()=>{layer?.removeEventListener('wheel',blockScroll);document.removeEventListener('keydown',escape);document.removeEventListener('focusin',focusOutside);};
 },[]);
 React.useLayoutEffect(()=>{ref.current.scrollTop=0;ref.current.querySelector('button')?.focus({preventScroll:true});},[screen]);
 useEffect(()=>{setStatus('');setShowAddress(false);setShowQR(false);},[screen]);
 async function copy(){try{await navigator.clipboard.writeText(appURL);setStatus('Ссылка скопирована.');}catch{setShowAddress(true);setStatus('Выделите адрес и скопируйте его.');}}
 async function share(){if(navigator.share){try{await navigator.share({title,url:appURL});}catch(e){if(e.name!=='AbortError')await copy();}}else await copy();}
 const head=screen==='root'?null:h('header',{className:'menu-detail-head'},ib('left','Назад',()=>setScreen('root')),h('h2',null,screen==='share'?'Поделиться':'Установка'));
 const menuRow=(name,txt,fn)=>btn([h(Icon,{key:'i',name}),h('span',{key:'t'},txt),h(Icon,{key:'r',name:'right'})],fn,{className:'menu-row'});
 return h(React.Fragment,null,h('div',{className:'menu-dismiss-layer','aria-hidden':true,onClick:dismiss}),h('section',{ref,id:'app-menu',className:'menu-popover '+(screen==='root'?'menu-root':'menu-detail'),'aria-label':screen==='root'?'Меню':screen==='share'?'Поделиться':'Установка'},head,
 screen==='root'?h(React.Fragment,null,menuRow('share','Поделиться',()=>setScreen('share')),!installed&&menuRow('download','Как установить',()=>setScreen('install')),h('footer',{className:'menu-footer'},h('img',{src:'./assets/logo-wordmark.svg',alt:'Matthew EDU'}))):screen==='share'?h('div',{className:'menu-detail-body'},btn([h(Icon,{key:'i',name:'share'}),'Отправить ссылку'],share,{className:'primary full'}),h('div',{className:'split'},btn([h(Icon,{key:'i',name:'copy'}),'Копировать'],copy,{className:'outline'}),btn([h(Icon,{key:'i',name:'qr'}),'QR-код'],()=>setShowQR(!showQR),{className:'outline','aria-expanded':showQR})),showQR&&h(QR,{url:appURL}),btn(showAddress?'Скрыть адрес':'Показать адрес',()=>setShowAddress(!showAddress),{className:'ghost full','aria-expanded':showAddress}),showAddress&&h('input',{className:'address',readOnly:true,value:appURL,'aria-label':'Адрес приложения',onFocus:e=>e.target.select()}),status&&h('p',{className:'status',role:'status'},status)):h('div',{className:'menu-detail-body'},h(InstallGuide,{installPrompt,clearPrompt,installed}),!installed&&h('p',{className:'muted fine'},'Первый раз открой с новой иконки при включённом интернете.')),status&&h('p',{role:'status'},status)));
}
function App(){
 const [mode,setMode]=useState('review'),[page,setPage]=useState(0),[mini,setMini]=useState([0,0,0,0,0]),[local,setLocal]=useState({}),[exam,setExam]=useState([]),[pos,setPos]=useState(0),[answers,setAnswers]=useState({}),[finished,setFinished]=useState(false),[menu,setMenu]=useState(''),[prompt,setPrompt]=useState(null),[installed,setInstalled]=useState(isStandalone),[welcome,setWelcome]=useState(shouldWelcome);
 const [reviewOrder,setReviewOrder]=useState(()=>questions.map(q=>q.map((_,i)=>i)));
 const main=useRef(null), menuTrigger=useRef(null);
 const examHistory=useRef(null);
 const examHistoryKey='matthew.edu.mixtures.exam-history.v3';
 useEffect(()=>{try{examHistory.current=JSON.parse(localStorage.getItem(examHistoryKey)||'null');}catch{/* keep in-memory history */}},[]);
 useEffect(()=>{const onPrompt=e=>{e.preventDefault();setPrompt(e);};const onInstalled=()=>{setPrompt(null);setInstalled(true);setMenu(m=>m==='install'?'root':m);markSeen();setWelcome(false);};window.addEventListener('beforeinstallprompt',onPrompt);window.addEventListener('appinstalled',onInstalled);return()=>{window.removeEventListener('beforeinstallprompt',onPrompt);window.removeEventListener('appinstalled',onInstalled);};},[]);
 const goTop=()=>window.scrollTo({top:0,behavior:'instant'});
 function changeMode(m){setMenu('');setMode(m);goTop();}function goPage(p){setMenu('');setPage(p);goTop();}
 function saveHistory(){try{localStorage.setItem(examHistoryKey,JSON.stringify(examHistory.current));}catch{/* session history still works */}}
 function complete(){examHistory.current=finishExam(examHistory.current,exam,answers);saveHistory();setFinished(true);}
 function start(){const drawn=drawExam(Math.random,examHistory.current);examHistory.current=drawn.history;try{localStorage.setItem(examHistoryKey,JSON.stringify(drawn.history));}catch{/* session history still works */}setExam(drawn.exam);setPos(0);setAnswers({});setFinished(false);changeMode('test');}
 const reviewId=reviewOrder[page][mini[page]],key=`${page}:${reviewId}`,q=mode==='review'?questions[page][reviewId]:mode==='test'&&!finished?exam[pos]?.q:null;
 const chosen=mode==='review'?local[key]:answers[pos];const has=chosen!==undefined;
 const score=exam.filter((x,i)=>answers[i]===x.q[2]).length;const wrong=[...new Set(exam.filter((x,i)=>answers[i]!==x.q[2]).map(x=>x.p))].sort((a,b)=>a-b);
 const revealNext=useRef(false);
 React.useLayoutEffect(()=>{
  if(!revealNext.current)return;
  revealNext.current=false;
  const next=main.current?.querySelector('.bottom-nav .next');
  if(!next)return;
  const view=window.visualViewport;
  const bottom=view?view.offsetTop+view.height:window.innerHeight;
  const gap=parseFloat(getComputedStyle(next).scrollMarginBottom)||0;
  const delta=next.getBoundingClientRect().bottom+gap-bottom;
  if(delta>0)window.scrollBy({top:Math.ceil(delta),behavior:'instant'});
 });
 function choose(i){if(has)return;revealNext.current=true;if(mode==='review'){setLocal(a=>a[key]===undefined?({...a,[key]:i}):a);if(i!==q[2])setReviewOrder(a=>a.map((o,p)=>p===page?reviewAfterError(p,o,mini[page]):o));}else setAnswers(a=>a[pos]===undefined?({...a,[pos]:i}):a);}
 function nextMini(){if(mini[page]<questions[page].length-1)setMini(a=>a.map((n,i)=>i===page?n+1:n));else{setReviewOrder(a=>a.map((o,p)=>p===page?questions[p].map((_,i)=>i):o));setLocal(a=>{const o={...a};questions[page].forEach((_,i)=>delete o[`${page}:${i}`]);return o;});setMini(a=>a.map((n,i)=>i===page?0:n));}}
 const header=h('header',{className:'app-header'},h('div',{className:'title-row'},h('h1',null,title),btn(h(Icon,{name:menu?'close':'menu'}),()=>setMenu(m=>m?'':'root'),{className:'menu-trigger',ref:menuTrigger,'aria-label':menu?'Закрыть меню':'Меню','aria-controls':menu?'app-menu':undefined,'aria-expanded':Boolean(menu)})),menu&&h(Menu,{close:()=>setMenu(''),screen:menu,setScreen:setMenu,installPrompt:prompt,clearPrompt:()=>setPrompt(null),installed,anchor:menuTrigger}),h(Tabs,{items:modes,value:mode,onChange:changeMode,label:'Режим'}));
 const nav=mode==='review'?h('div',{className:'topic-nav'},h('div',{className:'select-wrap'},h('span',{className:'select-label','aria-hidden':true},topics[pages[page].topic]),h('select',{'aria-label':'Тема',value:String(pages[page].topic),onChange:e=>goPage(Number(e.target.value))},topics.map((t,i)=>h('option',{key:i,value:String(i)},t))),h('svg',{viewBox:'0 0 24 24',width:18,height:18,'aria-hidden':true},h('path',{d:'m6 9 6 6 6-6',fill:'none',stroke:'currentColor',strokeWidth:1.7,strokeLinecap:'round'}))),page>=3&&h(Tabs,{items:[[3,'Твёрдые смеси'],[4,'Смеси с жидкостью']],value:page,onChange:goPage,className:'sub-tabs',label:'Группа методов'})):null;
 const check=q&&h('section',{className:'check-section'},mode==='review'?h('h2',null,'Проверь себя'):h('div',{className:'progress-wrap'},h('span',null,`${pos+1} из ${exam.length}`),h('div',{className:'progress',role:'progressbar','aria-label':'Отвечено','aria-valuenow':Object.keys(answers).length,'aria-valuemin':0,'aria-valuemax':exam.length},exam.map((x,i)=>h('span',{key:i,className:answers[i]===undefined?(i===pos?'current':''):answers[i]===x.q[2]?'correct':'incorrect'})))),h('p',{className:'question'},q[0]),h('div',{className:'options',role:'group','aria-label':'Варианты ответа'},q[1].map((t,i)=>btn([h('span',{key:'icon',className:'option-indicator'},has&&(i===q[2]||i===chosen)?h(Icon,{name:i===q[2]?'check':'close'}):h('span',{className:'option-circle'})),h('span',{key:'text'},t)],()=>choose(i),{key:i,className:`option ${has&&i===q[2]?'correct':has&&i===chosen?'incorrect':''}`,disabled:has,'aria-pressed':i===chosen}))),has&&h('div',{className:'feedback',role:'status'},h('p',{className:chosen===q[2]?'good':'bad'},chosen===q[2]?'Верно.':'Неверно.'),chosen!==q[2]&&h('p',{className:'answer-explanation'},explanation(q,chosen)),mode==='review'&&btn(mini[page]<questions[page].length-1?'Ещё вопрос':'Повторить вопросы',nextMini,{className:'ghost full'})),h('nav',{className:'bottom-nav','aria-label':'Переход'},(mode==='review'?page>0:pos>0)&&btn([h(Icon,{key:'i',name:'left'}),'Назад'],()=>mode==='review'?goPage(page-1):(setPos(pos-1),goTop()),{className:'ghost'}),btn([mode==='review'?(page===4?'К практике':'Дальше'):(pos===exam.length-1?'Результат':'Дальше'),h(Icon,{key:'i',name:'right'})],()=>{if(mode==='review'){if(page===4)changeMode('test');else goPage(page+1);}else{if(pos===exam.length-1)complete();else setPos(pos+1);goTop();}},{className:'primary next',disabled:mode==='test'&&!has})));
 if(welcome)return h(Welcome,{onStart:()=>{markSeen();setWelcome(false);goTop();},installPrompt:prompt,clearPrompt:()=>setPrompt(null),installed});
 return h(React.Fragment,null,header,h('main',{ref:main,id:'main'},nav,mode==='review'&&h(LessonPage,{p:page}),mode==='sheet'&&h(ReferenceSheet),check,mode==='test'&&!exam.length&&h('section',{className:'test-start'},h('h2',null,'12 вопросов'),h('p',{className:'muted'},'По всей теме'),btn('Начать',start,{className:'primary full'})),mode==='test'&&finished&&h('section',{className:'results'},h('div',{className:'score'},h('strong',null,`${score} из ${exam.length}`),h('p',{className:'muted'},'Правильных ответов')),wrong.length>0&&h(React.Fragment,null,h('h2',null,'Что повторить'),wrong.map(p=>btn([h('span',{key:'t'},pages[p].group||topics[pages[p].topic]),h(Icon,{key:'i',name:'right'})],()=>{setPage(p);changeMode('review');},{key:p,className:'menu-row'})),h('h2',{className:'errors-heading'},'Ошибки'),exam.map((x,i)=>answers[i]!==x.q[2]&&h('article',{key:i,className:'error-item'},h('h3',null,x.q[0]),h('p',{className:'wrong-answer'},h(Icon,{name:'close'}),x.q[1][answers[i]]),h('p',{className:'right-answer'},h(Icon,{name:'check'}),x.q[1][x.q[2]])))),btn('Пройти ещё раз',start,{className:'primary full'}))));
}
ReactDOM.createRoot(document.getElementById('root')).render(h(App));
if('serviceWorker' in navigator&&location.protocol!=='file:')window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js').catch(e=>console.error('Service worker:',e)));
})();
