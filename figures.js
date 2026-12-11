/* The same figures are shared by review and reference. All coordinates are local SVG. */
(()=>{
const h=React.createElement;
const wrap=(viewBox,children)=>h('svg',{viewBox,role:'presentation','aria-hidden':'true',strokeLinecap:'round',strokeLinejoin:'round'},children);
const p=(d,fill='none',stroke='var(--ink)',sw=1.8,extra={})=>h('path',{d,fill,stroke,strokeWidth:sw,...extra});
const r=(x,y,w,ht,fill,stroke='none',sw=1,extra={})=>h('rect',{x,y,width:w,height:ht,rx:0,fill,stroke,strokeWidth:sw,...extra});
const c=(x,y,rad,fill,stroke='none',sw=1)=>h('circle',{cx:x,cy:y,r:rad,fill,stroke,strokeWidth:sw});
const g=(transform,...children)=>h('g',{transform},...children);
const w='var(--water)', b='var(--blue)', a='var(--sand)', e='var(--earth)', m='var(--metal)', ink='var(--ink)', salt='var(--salt)';
const vessel=(x,y,oil=false)=>g(`translate(${x} ${y})`,p('M2 24 H50 V65 Q50 72 43 72 H9 Q2 72 2 65Z',w,'none'),oil?r(2,24,48,16,a):null,p(oil?'M2 24 H50 M2 40 H50':'M2 24 H50','none',oil?e:b,1.5),p('M0 7 V65 Q0 74 9 74 H43 Q52 74 52 65 V7'));
const arrow=(x,y,len)=>p(`M${x} ${y} h${len} m-5 -5 l5 5 -5 5`);
const drop=(x,y)=>p(`M${x} ${y} q-6 8 0 10 q6 -2 0 -10Z`,b,'none');
function Art({kind}){
 let out, vb='0 0 88 88';
 switch(kind){
 case 'pure':case 'air':{
 const xy=[[27,39,25],[49,34,-35],[62,46,65],[41,53,-40],[25,66,75],[61,68,20],[44,73,-20]];
 out=[p('M32 16 V26 Q13 31 13 45 V75 Q13 82 20 82 H68 Q75 82 75 75 V45 Q75 31 56 26 V16'),r(30,8,28,9,m,ink,1,{rx:1.5}),...xy.map(([x,y,ang],i)=>{const isN=kind==='air'&&i!==2&&i!==5;return g(`translate(${x} ${y}) rotate(${ang})`,c(isN?-2.7:-3.4,0,isN?3.1:3.9,isN?a:b,isN?e:b,1),c(isN?2.7:3.4,0,isN?3.1:3.9,isN?a:b,isN?e:b,1));})];break;}
 case 'solution':case 'layers':out=[g('translate(16 2)',vessel(0,0,kind==='layers'))];break;
 case 'dissolve':{vb='0 0 136 88';out=[g('translate(3 12)',vessel(0,0)),...[[17,7],[25,17],[35,10]].map(([x,y])=>r(x,y,7,7,salt,ink,1.2,{rx:.5})),arrow(60,50,17),g('translate(81 12)',vessel(0,0))];break;}
 case 'gravel':out=[p('M6 67 Q22 32 44 26 Q67 36 82 67 Q44 82 6 67Z',a,e,1.5),...[[16,60],[29,37],[45,35],[63,56],[27,70],[49,66],[69,71],[36,51],[52,40]].map(([x,y])=>c(x,y,1.5,e)),p('M17 50 L27 38 L40 45 L35 58 L22 57Z M46 54 L56 42 L69 49 L67 63 L54 65Z M29 67 L38 56 L51 63 L46 75 L34 75Z',m,ink,1.3)];break;
 case 'solid':out=[p('M8 33 L24 19 H80 L64 33Z','#d2dae4',ink,1.2),p('M64 33 L80 19 V55 L64 69Z','#8796a8',ink,1.2),r(8,33,56,36,m,ink,1.2),...[[18,44],[33,42],[49,46],[23,58],[40,58],[55,60]].map(([x,y],i)=>c(x,y,3,i%2?a:b))];break;
 case 'magnet':out=[p('M23 41 V27 A21 21 0 0 1 65 27 V41','none',m,12),p('M23 35 V43','none',b,12,{strokeLinecap:'butt'}),p('M65 35 V43','none','var(--magnet-red)',12,{strokeLinecap:'butt'}),...[[19,46,65],[24,46,80],[28,46,100],[60,46,55],[65,46,85],[70,46,110]].map(([x,y,ang])=>g(`translate(${x} ${y}) rotate(${ang})`,p('M-4 0 H4','none',ink,2.4))),p('M9 77 Q44 54 79 77Z',a,e,1.5),...[[18,74],[29,69],[44,65],[56,70],[68,74]].map(([x,y])=>c(x,y,1.6,e))];break;
 case 'sieve':out=[p('M6 27 L12 43 M68 27 L62 43 M68 35 H84'),...[12,22,32,42,52].map(x=>p(`M${x} 43 h6`,'none',ink,2.4,{strokeLinecap:'butt'})),...[20,37,54].map(x=>c(x,34.7,8.3,m,ink,1.4)),...[[19,53],[39,53],[49,62],[29,67],[16,79],[43,79],[59,73],[35,58]].map(([x,y])=>c(x,y,1.5,a,e,0.8))];break;
 case 'settle':case 'float':{
 vb='0 0 136 84';const st=kind==='settle';
 const first=st?[[12,32],[34,31],[43,44],[22,47],[14,59],[35,59],[42,67],[23,67]]:[[14,35],[35,37],[24,49],[41,56],[15,66],[32,66]];
 const second=st?[[7,67],[17,67],[27,67],[37,67],[46,67],[12,60],[22,60],[32,60]]:[];
 out=[g('translate(3 4)',vessel(0,0),...first.map(([x,y])=>c(x,y,st?3.1:3.7,a,e,.8))),arrow(60,44,17),g('translate(81 4)',vessel(0,0),...(st?second.map(([x,y])=>c(x,y,3.1,a,e,.8)):[r(2,24,48,6,a),p('M2 24 H50 M2 30 H50','none',e,1.5)]))];break;}
 case 'filter':out=[p('M9 6 H79 L50 38 V46 H38 V38Z'),p('M16 11 L44 37 L72 11Z','var(--paper)',m,1.7),p('M25 19 H63 L44 36Z',w,'none'),...[[34,21],[44,21],[54,21],[40,27],[48,27],[44,32]].map(([x,y])=>c(x,y,2.7,a,e,.8)),drop(44,48),r(27,74,34,10,w),p('M25 63 V86 H63 V63'),p('M27 74 H61','none',b,1.5)];break;
 case 'evap':vb='0 0 136 84';out=[p('M3 49 H55 Q29 81 3 49Z',w),...[15,29,43].map(x=>p(`M${x} 41 V12 m-4 5 l4 -5 4 5`,'none',b,1.9)),arrow(60,57,16),p('M81 49 H133 Q107 81 81 49Z'),...[[97,52],[105,58],[115,52],[108,49]].map(([x,y])=>r(x,y,7,7,salt,ink,1.2,{rx:.4}))];break;
 case 'distill':{
 // Compact apparatus, redrawn for the shared illustration column. Not a scaled-down wide diagram.
 vb='0 0 100 88';
 const flask=[p('M7 43 H37 A15 15 0 0 1 7 43Z',w,'none'),p('M17 7 V29 A15 15 0 1 0 27 29 V18 M27 12 V7'),p('M7 43 H37','none',b,1.7),r(15,3,14,5,m,ink,1.3,{rx:1})];
 const pipe=g('translate(27 15) rotate(32)',r(9,-6.5,39,13,w,b,1.7,{rx:1}),p('M15 -6.5 V-15 m-3 4 l3 -4 3 4 M42 15 V6.5 m-3 4 l3 -4 3 4','none',b,1.7),r(0,-2.5,62,5,'var(--paper)','none'),p('M0 -2.5 H62 M0 2.5 H62','none',ink,1.7));
 out=[...flask,pipe,p('M80 54 Q74 62 80 64 Q86 62 80 54Z',b,'none'),r(67,77,26,8,w),p('M65 68 V85 H95 V68'),p('M67 77 H93','none',b,1.7),...[14,22,30].map(x=>p(`M${x} 74 q-3 -3 0 -6 q3 -3 0 -6`,'none',e,1.7))];break;}
 default:return null;
 }
 return wrap(vb,React.Children.toArray(out));
}
window.Art=Art;
})();
