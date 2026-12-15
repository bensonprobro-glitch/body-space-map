// =====================================================================
// 時空身體地圖・空間篇｜共用引擎：設定讀取、計分（含規則追蹤）、照片處理、AI 點位、使用紀錄
// =====================================================================
const QN = {LU:'左上',RU:'右上',LD:'左下',RD:'右下'};
const QUADS = ['LU','RU','LD','RD'];
const DEMO_LM = { earL:[481,222,1], earR:[554,233,1], shL:[379,395,1], shR:[648,412,1], wrL:[349,780,.74], wrR:[683,801,.88], idxL:[344,824,.61], idxR:[680,845,.78], hipL:[429,774,1], hipR:[575,774,1], knL:[417,1075,.94], knR:[587,1084,.98], anL:[394,1359,.95], anR:[607,1361,.97], heL:[399,1407,.91], heR:[594,1406,.95],
  nkL:[455,332,1], nkR:[557,336,1], stL:[368,360,1], stR:[645,367,1], uoL:[345,410,1], uoR:[672,415,1],
  umL:[358,540,1], umR:[650,540,1], olL:[348,610,1], olR:[657,628,1], fmL:[341,720,1], fmR:[667,720,1],
  wcL:[349,782,1], wcR:[683,801,1], hcL:[346,806,1], hcR:[682,825,1], icL:[393,680,1], icR:[618,680,1],
  piL:[458,1082,1], poL:[407,1083,1], koL:[373,1083,1], piR:[543,1088,1], poR:[613,1088,1], koR:[642,1090,1],
  a1L:[392,1285,1], a2L:[390,1375,1], hbL:[392,1417,1], a1R:[594,1285,1], a2R:[595,1380,1], hbR:[587,1425,1],
  h1L:[357,800,1], h2L:[356,840,1], h1R:[675,818,1], h2R:[676,858,1] };
const PT_KEYS = Object.keys(DEMO_LM);
const PT_NAME = {h1:'手刀內側（上）',h2:'手刀內側（下）',eo:'手肘外緣',ei:'手肘內緣',ki:'腿內緣',f2:'前臂中線',f4:'前臂中線',tw:'腰的中間',ear:'耳',sh:'肩',wr:'手腕',idx:'手指',hip:'屁股',kn:'膝',an:'腳踝',he:'腳跟',
  nk:'頸肩交界',st:'肩頂',uo:'上臂外緣',um:'上臂中段',ol:'肘尖',fm:'下臂中段',wc:'手腕中心',hc:'手掌中心',ic:'髂骨嵴',pi:'橫紋內端',po:'橫紋外端',ko:'腿外緣',a1:'跟腱上段',a2:'跟腱下端',hb:'腳跟底'};
// 量測點（依黃醫師《點選說明 逐題確認稿》2026-11-16）
const MK = ['nk','st','uo','ol','h1','h2','pi','po','a1','a2','hb'];
const MK_DESC = {nk:'沿脖子輪廓往下，脖子線開始轉成肩膀線的轉彎點',st:'沿肩膀線往外，肩膀最高、最外上的那一點',uo:'肩膀下方，上臂外側輪廓開始變直的地方（點在手臂邊緣）',
  um:'上臂中段，左右兩邊的正中間',ol:'手肘後面最凸的那一點（鷹嘴突），點在骨頭尖端，不是皺摺',h1:'手掌小指那一側（手刀）靠手心那條邊的上端',h2:'同一條邊的下端，兩點連起來要貼著那條邊',fm:'下臂中段，左右兩邊的正中間',wc:'手腕（手掌和手臂交界）的正中間',hc:'手掌的正中間；被大腿擋住就放在看得到的那一段',
  ic:'腰側骨盆骨頭的最上緣，腰側輪廓開始往外鼓的地方',pi:'膝蓋後面那條橫紋，靠身體中間的那一端',po:'同一條橫紋，靠外側的那一端（照它真正的位置，不用點成水平）',ko:'和橫紋同一高度，腿外側的邊緣（腿和背景交界）',
  a1:'跟腱（腳踝上方那條最凸的筋）上段，點在最凸的那條線上',a2:'同一條跟腱線的下端，接到腳跟骨頭的地方',hb:'腳跟最下面、貼地的正中間（不一定是直的，照真實位置點）'};
const MLINES = [{k:['nk','st'],c:'#e7b86f'},{k:['st','uo'],c:'#e7b86f'},{k:['um','ol'],c:'#7fb0de'},{k:['ol','fm'],c:'#7fb0de'},{k:['f4','f2'],c:'#7fb0de',ext:.6,dash:true},{k:['h1','h2'],c:'#e7b86f'},{k:['eo','ei'],c:'#ffffff',dash:true},{k:['ko','ki'],c:'#ffffff',dash:true},
  {k:['ic','ic'],c:'#e7b86f',pair:true},{k:['pi','po'],c:'#e7b86f'},{k:['a1','a2'],c:'#4682c8',ext:1,dashExt:true},{k:['a2','hb'],c:'#c85a3c'}];
function drawMLines(g, P, lm, keep, W){ g.save(); g.lineCap='round'; MLINES.forEach(m=>{ if(keep&&!m.k.every(k=>keep.includes(k))) return; (m.pair?[['L','R']]:[['L','L'],['R','R']]).forEach(([s1,s2])=>{ const a=lm[m.k[0]+s1], b=lm[m.k[1]+s2]; if(!a||!b) return;
    const A=P(a), B=P(b); g.strokeStyle=m.c; g.lineWidth=Math.max(2,W/170); g.setLineDash(m.dash?[6,6]:[]); g.beginPath(); g.moveTo(A[0],A[1]); g.lineTo(B[0],B[1]); g.stroke();
    if(m.ext){ g.strokeStyle='rgba(255,255,255,.85)'; g.setLineDash([5,6]); g.lineWidth=Math.max(1.5,W/260); g.beginPath(); g.moveTo(B[0],B[1]); g.lineTo(B[0]+(B[0]-A[0])*m.ext,B[1]+(B[1]-A[1])*m.ext); g.stroke(); } }); }); g.setLineDash([]); g.restore(); }
function estimateMK(lm, E){ const Hb=Math.max(lm.heL[1],lm.heR[1])-Math.min(lm.earL[1],lm.earR[1]), mid=(lm.shL[0]+lm.shR[0])/2, mix=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,.5], o={};
  ['L','R'].forEach(s=>{ const out=s==='L'?-1:1, sh=lm['sh'+s], el=(E&&E['el'+s])||mix(sh,lm['wr'+s],.48), wr=lm['wr'+s], kn=lm['kn'+s], an=lm['an'+s], he=lm['he'+s], hip=lm['hip'+s];
    o['nk'+s]=[sh[0]+(mid-sh[0])*.55, sh[1]-Hb*.035,.5]; o['st'+s]=[sh[0]+out*Hb*.005, sh[1]-Hb*.02,.5]; o['uo'+s]=[sh[0]+out*Hb*.03, sh[1]+Hb*.035,.5];
    o['um'+s]=mix(sh,el,.5); o['ol'+s]=[el[0],el[1],.5]; o['fm'+s]=mix(el,wr,.5); o['wc'+s]=[wr[0],wr[1],.5]; o['hc'+s]=mix(wr,(E&&E['hd'+s])||lm['idx'+s],.55);
    o['ic'+s]=[hip[0]+out*Hb*.02, hip[1]-Hb*.075,.5]; o['pi'+s]=[kn[0]-out*Hb*.025, kn[1]+Hb*.005,.5]; o['po'+s]=[kn[0]+out*Hb*.02, kn[1]+Hb*.005,.5]; o['ko'+s]=[kn[0]+out*Hb*.045, kn[1]+Hb*.005,.5];
    o['h1'+s]=[wr[0]-out*Hb*.006, wr[1]+Hb*.012,.5]; o['h2'+s]=[wr[0]-out*Hb*.007, wr[1]+Hb*.04,.5]; o['a1'+s]=[an[0], an[1]-Hb*.06,.5]; o['a2'+s]=[(an[0]+he[0])/2, he[1]-Hb*.03,.5]; o['hb'+s]=[he[0], he[1]+Hb*.008,.5]; }); return o; }
// ---------- v2.0 身體輪廓（MediaPipe 分割遮罩，只在瀏覽器裡）----------
let SEG=null; // {w,h,m:Uint8Array, edge:canvas}
// 導向濾波（guided filter）：用照片本身的邊緣把模型的粗遮罩修貼身，輪廓才不會往外膨脹
function guidedRefine(f, cvs){ const w=cvs.width, h=cvs.height, d=cvs.getContext('2d').getImageData(0,0,w,h).data, N=w*h, I=new Float32Array(N);
  for(let i=0;i<N;i++) I[i]=(d[i*4]*.299+d[i*4+1]*.587+d[i*4+2]*.114)/255;
  const r=Math.max(4,Math.round(Math.max(w,h)/220)), eps=.0008;
  const box=src=>{ const S=new Float64Array((w+1)*(h+1)); for(let y=0;y<h;y++){ let row=0; for(let x=0;x<w;x++){ row+=src[y*w+x]; S[(y+1)*(w+1)+x+1]=S[y*(w+1)+x+1]+row; } }
    const o=new Float32Array(N); for(let y=0;y<h;y++){ const y0=Math.max(0,y-r), y1=Math.min(h,y+r+1); for(let x=0;x<w;x++){ const x0=Math.max(0,x-r), x1=Math.min(w,x+r+1); o[y*w+x]=(S[y1*(w+1)+x1]-S[y0*(w+1)+x1]-S[y1*(w+1)+x0]+S[y0*(w+1)+x0])/((x1-x0)*(y1-y0)); } } return o; };
  const II=new Float32Array(N), Ip=new Float32Array(N); for(let i=0;i<N;i++){ II[i]=I[i]*I[i]; Ip[i]=I[i]*f[i]; }
  const mI=box(I), mp=box(f), mII=box(II), mIp=box(Ip), A=new Float32Array(N), B=new Float32Array(N);
  for(let i=0;i<N;i++){ const v=mII[i]-mI[i]*mI[i], c=mIp[i]-mI[i]*mp[i]; A[i]=c/(v+eps); B[i]=mp[i]-A[i]*mI[i]; }
  const mA=box(A), mB=box(B), q=new Float32Array(N); for(let i=0;i<N;i++) q[i]=Math.max(0,Math.min(1,mA[i]*I[i]+mB[i])); return q; }
function setSeg(seg){ SEG=seg; if(seg&&!seg.lines) seg.lines=contourLines(seg); }
// 從模型的柔和遮罩（0~1）用 marching squares 找 0.5 的等高線，得到次像素精度、平滑的輪廓線段
function contourLines(seg){ const {w,h}=seg, f=seg.f||Float32Array.from(seg.m), T=.5, out=[]; const v=(x,y)=>f[y*w+x];
  for(let y=0;y<h-1;y++) for(let x=0;x<w-1;x++){ const a=v(x,y),b=v(x+1,y),c=v(x+1,y+1),d=v(x,y+1), k=(a>T?8:0)|(b>T?4:0)|(c>T?2:0)|(d>T?1:0); if(k===0||k===15) continue;
    const top=[x+(T-a)/(b-a),y], right=[x+1,y+(T-b)/(c-b)], bot=[x+(T-d)/(c-d),y+1], left=[x,y+(T-a)/(d-a)];
    const S={1:[left,bot],2:[bot,right],3:[left,right],4:[top,right],5:[left,top,bot,right],6:[top,bot],7:[left,top],8:[left,top],9:[top,bot],10:[left,bot,top,right],11:[top,right],12:[left,right],13:[bot,right],14:[left,bot]}[k];
    for(let i=0;i<S.length;i+=2) out.push(S[i][0],S[i][1],S[i+1][0],S[i+1][1]); }
  return new Float32Array(out); }
let cv_css_w=0;
function drawContour(g, x0, y0, sc, W, H){ if(!SEG||!SEG.lines) return; const L=SEG.lines, path=new Path2D(), x1=x0+W/sc, y1=y0+H/sc;
  for(let i=0;i<L.length;i+=4){ const ax=L[i],ay=L[i+1]; if(ax<x0-2||ax>x1+2||ay<y0-2||ay>y1+2) continue; path.moveTo((ax-x0)*sc,(ay-y0)*sc); path.lineTo((L[i+2]-x0)*sc,(L[i+3]-y0)*sc); }
  g.save(); g.lineCap='round'; g.lineJoin='round'; const px=Math.max(1,W/(cv_css_w||W)); g.strokeStyle='rgba(20,14,10,.35)'; g.lineWidth=3.2*px; g.stroke(path); g.strokeStyle='#ffd84a'; g.lineWidth=1.6*px; g.stroke(path); g.restore(); }
const segAt=(x,y)=>{ if(!SEG) return 0; x=Math.round(x); y=Math.round(y); return x<0||y<0||x>=SEG.w||y>=SEG.h?0:SEG.m[y*SEG.w+x]; };
function edgeScan(p, dir, max){ if(!SEG||!segAt(p[0],p[1])) return null; for(let t=1;t<max;t++){ const x=p[0]+dir[0]*t, y=p[1]+dir[1]*t; if(!segAt(x,y)) return [x-dir[0],y-dir[1],1]; } return null; }
function across(p, axis, max){ const n=Math.hypot(axis[0],axis[1])||1, u=[-axis[1]/n, axis[0]/n], a=edgeScan(p,u,max), b=edgeScan(p,[-u[0],-u[1]],max); return a&&b?[a,b]:null; }
// 用兩側輪廓算中線、手肘內外緣、膝蓋內外緣、腰的中間（v2.0 依黃醫師：不讓使用者點中線，系統自己算）
function deriveMK(lm){ const Hb=Math.max(lm.heL[1],lm.heR[1])-Math.min(lm.earL[1],lm.earR[1]), cx=(lm.hipL[0]+lm.hipR[0])/2, mix=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,1];
  const outer=(a,b)=>Math.abs(a[0]-cx)>Math.abs(b[0]-cx)?[a,b]:[b,a];
  ['L','R'].forEach(s=>{ const wr=lm['wc'+s]||lm['wr'+s], el=lm['ol'+s], ax=[el[0]-wr[0],el[1]-wr[1]], L=Math.hypot(ax[0],ax[1])||1;
    [[.4,'f2'],[.8,'f4']].forEach(([t,k])=>{ const p=mix(wr,el,t), e=across(p,ax,L*.6); lm[k+s]=e?[(e[0][0]+e[1][0])/2,(e[0][1]+e[1][1])/2,1]:p; });
    const e=across(el,ax,L*.6); if(e){ const [o,i]=outer(e[0],e[1]); lm['eo'+s]=o; lm['ei'+s]=i; } else { const out=s==='L'?-1:1; lm['eo'+s]=[el[0]+out*Hb*.02,el[1],.5]; lm['ei'+s]=[el[0]-out*Hb*.02,el[1],.5]; }
    const m=[(lm['pi'+s][0]+lm['po'+s][0])/2,(lm['pi'+s][1]+lm['po'+s][1])/2], k=across(m,[0,1],Hb*.15); if(k){ const [o,i]=outer(k[0],k[1]); lm['ko'+s]=o; lm['ki'+s]=i; } else if(!lm['ki'+s]){ const out=s==='L'?-1:1; lm['ki'+s]=[m[0]-out*Hb*.045,m[1],.5]; } });
  const y=(lm.hipL[1]+lm.hipR[1])/2-Hb*.07, t=across([cx,y],[0,1],Hb*.3), tx=t?(t[0][0]+t[1][0])/2:cx; lm.twL=[tx,y,1]; lm.twR=[tx,y,1]; return lm; }
function midShift(lm){ if(!lm.twL||!lm.stL) return null; const sx=(lm.stL[0]+lm.stR[0])/2, w=Math.abs(lm.stR[0]-lm.stL[0])||1, d=lm.twL[0]-sx; return {side:d<0?'L':'R', pct:Math.round(Math.abs(d)/w*100)}; }
// 量測：依《象限判讀法 v0.4》，數值越大＝線索越明顯
function measureCues(lm){ lm=deriveMK(clone(lm)); const V=(a,b)=>[b[0]-a[0],b[1]-a[1]], len=v=>Math.hypot(v[0],v[1]), ang=(u,v)=>{ const c=(u[0]*v[0]+u[1]*v[1])/(len(u)*len(v)||1); return Math.acos(Math.max(-1,Math.min(1,c)))*180/Math.PI; },
    off=(p,a,b)=>{ const d=V(a,b), n=len(d)||1; return Math.abs((p[0]-a[0])*d[1]-(p[1]-a[1])*d[0])/n; }, has=(...k)=>k.every(x=>lm[x+'L']&&lm[x+'R']), out={};
  const side=f=>({L:f('L'),R:f('R')});
  if(has('nk','st','uo')) out.U8=side(s=>{ const a=ang(V(lm['st'+s],lm['nk'+s]),V(lm['st'+s],lm['uo'+s])); return {raw:a, v:90/Math.max(a-90,1), txt:a.toFixed(0)+'°'}; });
  if(has('st')){ const t=Math.atan2(lm.stR[1]-lm.stL[1], lm.stR[0]-lm.stL[0])*180/Math.PI; out.U1={tilt:Math.abs(t), high:lm.stL[1]<lm.stR[1]?'L':'R'}; }
  if(has('ol','eo','ei')) out.U3=side(s=>{ const r=len(V(lm['ol'+s],lm['eo'+s]))/(len(V(lm['eo'+s],lm['ei'+s]))||1); return {raw:r, v:1/Math.max(r,.05), txt:'離外緣 '+Math.round(r*100)+'%'}; });
  if(has('f2','f4','h1','h2')) out.U4a=side(s=>{ const a=ang(V(lm['f4'+s],lm['f2'+s]),V(lm['h1'+s],lm['h2'+s])); return {raw:a, v:Math.max(a,3), txt:a.toFixed(0)+'°'}; });
  if(has('ic')){ const t=Math.atan2(lm.icR[1]-lm.icL[1], lm.icR[0]-lm.icL[0])*180/Math.PI; out.L5={tilt:Math.abs(t), high:lm.icL[1]<lm.icR[1]?'L':'R'}; }
  if(has('pi','po','ko','ki')) out.L2=side(s=>{ const r=len(V(lm['po'+s],lm['ko'+s]))/(len(V(lm['ko'+s],lm['ki'+s]))||1); return {raw:r, v:1/Math.max(r,.03), txt:'外端離邊 '+Math.round(r*100)+'%'}; });
  if(has('pi','po','a1','a2')) out.L3=side(s=>{ const m=[(lm['pi'+s][0]+lm['po'+s][0])/2,(lm['pi'+s][1]+lm['po'+s][1])/2], o=off(m,lm['a1'+s],lm['a2'+s])/(len(V(lm['pi'+s],lm['po'+s]))||1)*100; return {raw:o, v:Math.max(o,3), txt:o.toFixed(0)+'%'}; });
  if(has('pi','po','a1','a2','hb')) out.L6=side(s=>{ const m=[(lm['pi'+s][0]+lm['po'+s][0])/2,(lm['pi'+s][1]+lm['po'+s][1])/2], a=ang(V(m,lm['hb'+s]),V(lm['a1'+s],lm['a2'+s])); return {raw:a, v:Math.max(a,3), txt:a.toFixed(0)+'°'}; });
  if(has('a1','a2','hb')) out.L1=side(s=>{ const a=ang(V(lm['a1'+s],lm['a2'+s]),V(lm['a2'+s],lm['hb'+s])); return {raw:a, v:Math.max(a,3), txt:a.toFixed(0)+'°'}; });
  return out; }
function gradeMeasure(M, mz){ const g={}, side={L:'左',R:'右'};
  Object.entries(M.cues).forEach(([id,c])=>{ const d=mz[id]; if(!c.on||!d||c.half==='C'||!c.w) return;
    if(d.tilt!=null){ const t=d.tilt, gr=Math.min(M.tiltMax, t>=M.tilt2?2:t>=M.tilt1?1:0); g[id]={L:0,R:0,why:`傾斜 ${t.toFixed(1)}°，${side[d.high]}邊高`}; g[id][d.high]=gr; return; }
    const big=Math.max(d.L.v,d.R.v), small=Math.min(d.L.v,d.R.v), r=big/(small||1e-6), s=d.L.v>d.R.v?'L':'R', gr=r>=M.ratio2?2:r>=M.ratio1?1:0;
    g[id]={L:0,R:0,why:`左 ${d.L.txt}／右 ${d.R.txt}（比 ${r.toFixed(2)}）`}; g[id][s]=gr; });
  if(g.U1&&M.cues.U1){ const hi=g.U1.L?'L':g.U1.R?'R':null; g.U1.half=!hi?M.cues.U1.half:(!g.U8?'U':(g.U8[hi]>=1?'U':'D')); if(hi) g.U1.why+=g.U8?(g.U8[hi]>=1?'；那邊頸肩接近直角 → 算上半身':'；那邊頸肩不像直角 → 視為被下方頂上來，算下半身'):''; }
  return g; }
const PT_DESC = [['ear','耳','耳朵的中間'],['sh','肩','手臂接到身體的關節（不是肩膀最高點）'],['wr','手腕','手腕最細的地方'],['idx','手指','食指的指尖'],['hip','屁股','屁股兩側、大腿接到身體的地方'],['kn','膝','膝蓋正中間'],['an','腳踝','腳踝骨的中間'],['he','腳跟','腳跟最後面、貼地的地方']];
const HOTSPOTS = [['頭頸',45.5,19.5,55.5,19.8],['肩膀',38.5,24.5,61.8,25.6],['上背',43,31.5,57.5,31.8],['手肘手腕',33.5,46,67.5,46.8],['腰',43.5,42.5,57,42.8],['屁股',43,53.5,56.5,53.8],['膝蓋',40.7,70,57.3,70.6],['腳踝腳跟',39,90.5,58.5,90.5]];
const PART_UP = ['頭','頸胸椎','胸椎','頸','上臂','前臂','手腕手掌','頭頸','肩膀','上背','手肘','手腕','手肘手腕'], PART_DOWN = ['腰','腰椎','髖','臀','薦尾椎','大腿','膝蓋','小腿','腳','屁股','腳踝腳跟'];
const $ = s => document.querySelector(s);
const esc = s => String(s??'').replace(/[&<>"]/g, c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
function ls(k,v){ try{ if(v===undefined) return JSON.parse(localStorage.getItem(k)||'null'); if(v===null) localStorage.removeItem(k); else localStorage.setItem(k,JSON.stringify(v)); }catch(e){ return null; } }
const clone = o => JSON.parse(JSON.stringify(o));

// ---------- 設定 ----------
const PREVIEW_KEY = 'sk_cfg_preview';
function migrateCfg(c){ if(!c||!c.sources) return c; const qs=c.sources.questions, i=qs.findIndex(q=>q.type==='bodymap'&&q.zone==null);
  if(i>=0){ const def=window.DEFAULT_CONFIG.sources.questions.filter(q=>q.type==='bodymap'); qs.splice(i,1,...clone(def)); }
  const D=window.DEFAULT_CONFIG; ['points','photoSteps','photoShot','dress'].forEach(k=>{ if(!c.sources[k]) c.sources[k]=clone(D.sources[k]); }); if(!c.sources.dress.calls) c.sources.dress=clone(D.sources.dress); if(c.explain&&!c.explain.levels) c.explain.levels=clone(D.explain.levels);
  if(c.explain&&c.explain.levels&&c.explain.levels[0].name==='還好') c.explain.levels=clone(D.explain.levels);
  ['pre','injuryTodo','scarTodo'].forEach(k=>{ if(c.explain&&c.explain[k]==null) c.explain[k]=clone(D.explain[k]); }); if(!c.sources.stance) c.sources.stance=clone(D.sources.stance);
  (c.sources.compares||[]).forEach(cp=>{ const d=D.sources.compares.find(x=>x.key===cp.key); if(cp.key==='L2'&&cp.ex&&cp.ex.some(e=>/knee_/.test(e[0]))){ delete cp.ex; Object.assign(cp,{ask:d.ask,how:d.how,see:d.see,mean:d.mean}); } if(cp.key==='U4'&&!cp.ex&&d.ex){ cp.ex=clone(d.ex); Object.assign(cp,{ask:d.ask,how:d.how,see:d.see,mean:d.mean}); } });
  if(!c.logic.measure){ c.logic.measure=clone(D.logic.measure); c.logic.aiMeasure.enabled=false; c.sources.points=clone(D.sources.points); (c.sources.compares||[]).forEach(cp=>{ const d=D.sources.compares.find(x=>x.key===cp.key); if(d) cp.enabled=d.enabled; }); }
  if(c.explain&&(!c.explain.axes||!c.explain.axes.intro)) c.explain.axes=clone(D.explain.axes);
  (c.sources.photoSteps||[]).forEach(st=>{ if(st[0]==='../img/feet_par.jpg') st[0]='../img/rec_stand.jpg'; });
  (c.sources.moves||[]).forEach(m=>{ const d=D.sources.moves.find(x=>x.id===m.id); if(m.id==='M3'&&d&&(m.safety==null||m.frames.length<4)){ m.safety=d.safety; m.frames=clone(d.frames); m.ask=d.ask; } });
  (c.sources.compares||[]).forEach(cp=>{ if(cp.ex) cp.ex.forEach(e=>{ if(String(e[0]).startsWith('gen:')||/knee_(level|slant)/.test(e[0])){ cp.ex=[['../img/knee_compare.jpg','範例：左邊斜、右邊平']]; } }); }); return c; }
function levelOf(v, levels){ const L=levels||(window.DEFAULT_CONFIG.explain.levels); return L.find(l=>v<=l.max)||L[L.length-1]; }
function loadCfg(){ const q=new URLSearchParams(location.search); if(q.get('preview')==='1'){ const c=ls(PREVIEW_KEY); if(c&&c.sources) return {cfg:migrateCfg(c), preview:true}; } return {cfg:clone(window.DEFAULT_CONFIG), preview:false}; }

// ---------- 計分（每一筆都留下規則文字，讓醫師看得懂是怎麼算的） ----------
function score(cfg, ans){
  const L=cfg.logic, votes=[], fw=L.feelWeight, maxFeel=Math.max(...Object.values(fw));
  const max={U:0,D:0}, addMax=(half,w)=>{ if(half==='U'||half==='D') max[half]+=w; else { max.U+=w; max.D+=w; } };
  cfg.sources.questions.filter(q=>q.enabled).forEach(q=>{
    const v=(ans.a||{})[q.key], sc=q.score||{mode:'none'};
    if(sc.mode==='quad'){ addMax('both', sc.w); if(v&&QN[v]) votes.push({src:'回答', id:q.id, half:v[1], side:v[0], w:sc.w, label:q.t.replace(/[？?]$/,'')+'：'+QN[v], rule:`${q.id} 回答「${QN[v]}」→ ${QN[v]} +${sc.w}`}); }
    if(sc.mode==='parts'){ addMax('both', sc.w); const seen=new Set(); (Array.isArray(v)?v:[]).forEach(z=>{ const sd=z[0], part=z.slice(2), h=PART_UP.includes(part)?'U':PART_DOWN.includes(part)?'D':null; if((sd==='L'||sd==='R')&&h&&!seen.has(sd+h)){ seen.add(sd+h); votes.push({src:'回答', id:q.id, half:h, side:sd, w:sc.w, label:'受過傷：'+(sd==='L'?'左':'右')+part, rule:`${q.id} 點了「${sd==='L'?'左':'右'}${part}」→ ${QN[sd+h]} +${sc.w}`}); } }); }
    if(sc.mode==='map'){ const mp=sc.map||{}; const halves=new Set(Object.values(mp).filter(Boolean).map(x=>x[1])); halves.forEach(h=>addMax(h, sc.w)); if(v&&mp[v]) votes.push({src:'回答', id:q.id, half:mp[v][1], side:mp[v][0], w:sc.w, label:q.t.replace(/[？?]$/,'')+'：'+v, rule:`${q.id} 回答「${v}」→ ${QN[mp[v]]} +${sc.w}`}); }
  });
  cfg.sources.moves.filter(m=>m.enabled).forEach(m=>{ addMax(m.half, maxFeel*m.w); const v=(ans.mv||{})[m.id];
    if(v&&(v.side==='左邊'||v.side==='右邊')){ const f=fw[v.feel]??Math.min(...Object.values(fw)), w=+(f*m.w).toFixed(2), q=(v.side==='左邊'?'L':'R')+m.half;
      votes.push({src:'動作', id:m.id, half:m.half, side:q[0], w, label:m.name+'：'+v.side+(v.feel?'（'+v.feel+'）':''), rule:`${m.id} ${m.name}「${v.side}${v.feel?'・'+v.feel:''}」→ ${QN[q]} +${f}×${m.w}=${w}`}); }
    if(v&&v.side==='兩邊都很難') [['L','feelL','左'],['R','feelR','右']].forEach(([sd,k,nm])=>{ const f=fw[v[k]]??Math.min(...Object.values(fw)), w=+(f*m.w).toFixed(2), q=sd+m.half; votes.push({src:'動作', id:m.id, half:m.half, side:sd, w, label:m.name+'：'+nm+'邊也很難'+(v[k]?'（'+v[k]+'）':''), rule:`${m.id} ${m.name}「兩邊都很難・${nm}${v[k]?'・'+v[k]:''}」→ ${QN[q]} +${f}×${m.w}=${w}`}); }); });
  const cmpRes={};
  if(ans.cmp) cfg.sources.compares.filter(c=>c.enabled).forEach(c=>{ addMax(c.half, c.w); const v=ans.cmp[c.key]; cmpRes[c.key]=v||'x';
    if(v==='L'||v==='R'){ const q=v+c.half; votes.push({src:'照片', id:c.id, half:c.half, side:v, w:c.w, label:c.name+'：'+(v==='L'?'左邊':'右邊')+'比較明顯', rule:`${c.id} ${c.name}「${v==='L'?'左':'右'}」→ ${QN[q]} +${c.w}`}); } });
  const M=L.measure;
  if(M&&M.enabled&&ans.mz){ const G=gradeMeasure(M, ans.mz); Object.entries(G).forEach(([id,gr])=>{ const c=M.cues[id], half=gr.half||c.half; addMax(half,c.w);
      ['L','R'].forEach(sd=>{ if(gr[sd]>0){ const w=+(c.w*gr[sd]/2).toFixed(2); votes.push({src:'照片', id, half, side:sd, w, label:`${c.name}：${sd==='L'?'左':'右'}邊比較明顯`, rule:`${id} ${c.name}｜${gr.why} → ${QN[sd+half]} +${c.w}×${gr[sd]}/2=${w}`}); } }); }); }
  const A=L.aiMeasure;
  if(A&&A.enabled&&ans.meas){ addMax('U',A.w); addMax('D',A.w);
    [['sh','U','肩膀'],['hip','D','骨盆']].forEach(([k,h,nm])=>{ const d=ans.meas[k]; if(d!=null&&Math.abs(d)>=A.minDeg){ const s=d>0?'L':'R'; votes.push({src:'電腦量', id:'AI', half:h, side:s, w:A.w, label:`電腦量的${nm}：${s==='L'?'左':'右'}邊高 ${Math.abs(d).toFixed(1)}°`, rule:`AI ${nm}傾斜 ${Math.abs(d).toFixed(1)}° ≥ ${A.minDeg}° → ${QN[s+h]} +${A.w}`}); } }); }
  const raw={LU:0,RU:0,LD:0,RD:0}; votes.forEach(v=>raw[v.side+v.half]+=v.w);
  const qs={}; QUADS.forEach(k=>qs[k]=max[k[1]]?Math.min(1,raw[k]/max[k[1]]):0);
  const order=Object.entries(qs).sort((a,b)=>b[1]-a[1]);
  let main=null, second=null; if(order[0][1]>=L.minScore){ main=order[0][0]; if(order[1][1]>=L.minScore) second=order[1][0]; }
  const agree=['回答','動作','照片'].map(s=>{ const t={LU:0,RU:0,LD:0,RD:0}; votes.filter(v=>v.src===s).forEach(v=>t[v.side+v.half]+=v.w); const top=Object.entries(t).sort((a,b)=>b[1]-a[1])[0]; return {src:s, top:top[1]>0?top[0]:null}; });
  const nAgree=main?agree.filter(a=>a.top===main).length:0, lean=main;
  const passScore = order[0][1]>=L.minScore, passAgree = nAgree>=L.minAgree;
  if(main&&!passAgree){ main=null; second=null; }
  const pain=(ans.a||{}).pain||[], pU=pain.some(z=>PART_UP.includes(z.slice(2))), pD=pain.some(z=>PART_DOWN.includes(z.slice(2))), sides=[...new Set(pain.map(z=>z[0]).filter(x=>x==='L'||x==='R'))];
  return {votes, raw, max, qs, main, second, agree, nAgree, lean, passScore, passAgree, cmpRes, pHalf:pU&&pD?'UD':pU?'U':pD?'D':null, pS:sides.length===1?sides[0]:null};
}
function traceText(cfg, r){
  const L=cfg.logic, lines=[];
  lines.push('// 1. 每一個提示加分');
  r.votes.forEach(v=>lines.push('  '+v.rule)); if(!r.votes.length) lines.push('  （沒有任何提示）');
  lines.push('', '// 2. 加總 ÷ 滿分 = 緊繃分數');
  QUADS.forEach(k=>lines.push(`  ${QN[k]}：${r.raw[k].toFixed(2)} ÷ ${r.max[k[1]].toFixed(2)} = ${Math.round(r.qs[k]*100)}`));
  lines.push('', '// 3. 判定規則');
  const top=Object.entries(r.qs).sort((a,b)=>b[1]-a[1])[0];
  lines.push(`  最高分 ${QN[top[0]]} ${Math.round(top[1]*100)} ${r.passScore?'≥':'<'} 門檻 ${Math.round(L.minScore*100)}  ${r.passScore?'✓':'✗'}`);
  lines.push(`  回答／動作／照片中，指向${r.lean?QN[r.lean]:'同一區'}的有 ${r.nAgree} 種 ${r.nAgree>=L.minAgree?'≥':'<'} 需要 ${L.minAgree} 種  ${r.nAgree>=L.minAgree?'✓':'✗'}`);
  lines.push(`    （回答→${r.agree[0].top?QN[r.agree[0].top]:'無'}、動作→${r.agree[1].top?QN[r.agree[1].top]:'無'}、照片→${r.agree[2].top?QN[r.agree[2].top]:'無'}）`);
  lines.push('', `// 結論：${r.main?'最緊繃＝'+QN[r.main]+(r.second?'，第二＝'+QN[r.second]:''):'不明顯（沒有通過上面的規則）'}`);
  return lines.join('\n');
}
function rulesText(cfg){
  const L=cfg.logic, s=cfg.sources, lines=['// 學員的每個答案，怎麼變成分數'];
  s.questions.filter(q=>q.enabled).forEach(q=>{ const sc=q.score||{};
    if(sc.mode==='quad') lines.push(`${q.id} ${q.t}\n   → 點到哪一塊，那一塊 +${sc.w}`);
    else if(sc.mode==='map') lines.push(`${q.id} ${q.t}\n   → ${Object.entries(sc.map||{}).filter(([,x])=>x).map(([o,x])=>`「${o}」→${QN[x]}`).join('、')}，各 +${sc.w}`);
    else lines.push(`${q.id} ${q.t}\n   → 不計分（只用在報告）`); });
  s.moves.filter(m=>m.enabled).forEach(m=>lines.push(`${m.id} ${m.name}（${m.half==='U'?'上半身':'下半身'}）\n   → 選左/右，那一側${m.half==='U'?'上':'下'}方 +（${Object.entries(L.feelWeight).map(([k,v])=>k.slice(0,4)+' '+v).join('／')}）× ${m.w}`));
  s.compares.filter(c=>c.enabled).forEach(c=>lines.push(`${c.id} 照片｜${c.name}（${c.half==='U'?'上半身':'下半身'}）\n   → 選左/右，那一側${c.half==='U'?'上':'下'}方 +${c.w}`));
  if(L.measure&&L.measure.enabled){ const M=L.measure; lines.push('照片量測（依象限判讀法 v0.4，左右比 ≥'+M.ratio2+' 給 2、≥'+M.ratio1+' 給 1；傾斜 ≥'+M.tilt2+'° 給 2、≥'+M.tilt1+'° 給 1，沒有參照物最多給 '+M.tiltMax+'）');
    Object.entries(M.cues).filter(([,c])=>c.on).forEach(([id,c])=>lines.push(`${id} ${c.name}（${id==='U1'?'上半身；高的那邊頸肩不像直角時改算下半身':c.half==='U'?'上半身':'下半身'}）\n   → 明顯的那一側 +${c.w}×(1 或 2)/2`)); }
  if(L.aiMeasure.enabled) lines.push(`AI 電腦量肩膀、骨盆傾斜\n   → 超過 ${L.aiMeasure.minDeg}°，較高那一側 +${L.aiMeasure.w}`);
  lines.push('', '// 判定', `緊繃分數 = 該區加分 ÷ 該半身滿分`, `最高分要 ≥ ${Math.round(L.minScore*100)}`, `回答、動作、照片三種來源，至少 ${L.minAgree} 種指向同一區`, `→ 通過才說「這一區最緊繃」，否則顯示「不明顯」`);
  return lines.join('\n');
}

// ---------- 圖片 ----------
function imgFromSrc(src){ return new Promise((res,rej)=>{ const im=new Image(); im.onload=()=>res(im); im.onerror=rej; im.src=src; }); }
let DEMO_IMG=null; const demoP=imgFromSrc('../img/demo_back.jpg').then(im=>{ const c=document.createElement('canvas'); c.width=im.width; c.height=im.height; c.getContext('2d').drawImage(im,0,0); DEMO_IMG=c; return c; });
function bodyBox(lm,W0,H0){ const xs=PT_KEYS.map(k=>lm[k][0]), ys=PT_KEYS.map(k=>lm[k][1]), pad=(Math.max(...ys)-Math.min(...ys))*.12; return [Math.max(0,Math.min(...xs)-pad*1.5), Math.max(0,Math.min(...ys)-pad*1.7), Math.min(W0,Math.max(...xs)+pad*1.5), Math.min(H0,Math.max(...ys)+pad*.5)]; }
// 不同人上傳的照片大小、遠近都不一樣：一律用身體範圍裁切，再補邊成固定比例（預設 3:5），讓每張身體圖大小、位置一致
function fitBox(box, aspect){ let [x0,y0,x1,y1]=box, w=x1-x0, h=y1-y0, cx=(x0+x1)/2, cy=(y0+y1)/2; if(w/h<aspect) w=h*aspect; else h=w/aspect; return [cx-w/2, cy-h/2, cx+w/2, cy+h/2]; }
function drawCrop(g, img, box, W, H, bg='#e9e3da'){ const [x0,y0,x1,y1]=box, sx=W/(x1-x0), sy=H/(y1-y0); g.fillStyle=bg; g.fillRect(0,0,W,H);
  const ix0=Math.max(0,x0), iy0=Math.max(0,y0), ix1=Math.min(img.width,x1), iy1=Math.min(img.height,y1); if(ix1>ix0&&iy1>iy0) g.drawImage(img, ix0,iy0,ix1-ix0,iy1-iy0, (ix0-x0)*sx,(iy0-y0)*sy,(ix1-ix0)*sx,(iy1-iy0)*sy); }
function partBox(lm, part){ const L=lm, top=Math.min(L.earL[1],L.earR[1]), hipY=(L.hipL[1]+L.hipR[1])/2, heel=Math.max(L.heL[1],L.heR[1]), Hb=heel-top, xs=PT_KEYS.map(k=>L[k][0]), xl=Math.min(...xs)-Hb*.08, xr=Math.max(...xs)+Hb*.08;
  if(part==='up') return fitBox([xl, top-Hb*.1, xr, hipY+Hb*.06], .9); if(part==='down') return fitBox([xl, hipY-Hb*.06, xr, heel+Hb*.05], .7); return fitBox(bodyBox(L,1e9,1e9), .6); }
function quadPhoto(img, lm, qs, main, W=520, labels=true, pts=false){
  const [x0,y0,x1,y1]=fitBox(bodyBox(lm,1e9,1e9), .6), sc=W/(x1-x0), H=Math.round((y1-y0)*sc), c=document.createElement('canvas'); c.width=W; c.height=H; const g=c.getContext('2d'); drawCrop(g,img,[x0,y0,x1,y1],W,H);
  const P=p=>[(p[0]-x0)*sc,(p[1]-y0)*sc], midX=(P(lm.shL)[0]+P(lm.shR)[0]+P(lm.hipL)[0]+P(lm.hipR)[0])/4, hipY=(P(lm.hipL)[1]+P(lm.hipR)[1])/2;
  g.fillStyle='rgba(43,32,24,.18)'; g.fillRect(0,0,W,H);
  const R={LU:[0,0,midX,hipY],RU:[midX,0,W-midX,hipY],LD:[0,hipY,midX,H-hipY],RD:[midX,hipY,W-midX,H-hipY]};
  Object.entries(R).forEach(([q,[a,b,w,h]])=>{ const v=Math.min(1,(qs[q]||0)/.8); g.fillStyle=`rgba(122,86,56,${(v*.62).toFixed(3)})`; g.fillRect(a,b,w,h); });
  g.strokeStyle='rgba(255,255,255,.7)'; g.lineWidth=Math.max(1,W/360); g.setLineDash([5,5]); g.beginPath(); g.moveTo(midX,0); g.lineTo(midX,H); g.moveTo(0,hipY); g.lineTo(W,hipY); g.stroke(); g.setLineDash([]);
  if(pts){ drawMLines(g,P,lm,null,W); const pr=Math.max(3,W/130); PT_KEYS.filter(k=>MK.includes(k.slice(0,-1))&&lm[k]).forEach(k=>{ const [x,y]=P(lm[k]); g.beginPath(); g.arc(x,y,pr*1.8,0,7); g.lineWidth=Math.max(1.2,W/600); g.strokeStyle='rgba(255,255,255,.85)'; g.stroke(); g.beginPath(); g.arc(x,y,pr,0,7); g.fillStyle='#f1d9b3'; g.fill(); }); }
  if(main){ const [a,b,w,h]=R[main]; g.strokeStyle='#f1d9b3'; g.lineWidth=Math.max(2,W/180); g.strokeRect(a+2,b+2,w-4,h-4); }
  if(labels){ const fs=Math.round(W/12), lv=Array.isArray(labels)?labels:null, fs2=Math.round(fs*.72);
    Object.entries(R).forEach(([q,[a,b,w,h]])=>{ const v=Math.round((qs[q]||0)*100), t=QN[q]+' '+v; g.font=`500 ${fs}px "Noto Sans TC",sans-serif`; let tw=g.measureText(t).width; const L=lv?levelOf(v,lv):null;
      if(L){ g.font=`500 ${fs2}px "Noto Sans TC",sans-serif`; tw=Math.max(tw,g.measureText(L.name).width); }
      const bh=L?fs+fs2+18:fs+10, tx=q[0]==='L'?a+8:a+w-tw-16, ty=q[1]==='U'?b+10:b+h-bh-10;
      g.fillStyle=L?L.color:(q===main?'rgba(122,86,56,.95)':'rgba(43,39,36,.65)'); g.globalAlpha=L?.94:1; g.fillRect(tx,ty,tw+12,bh); g.globalAlpha=1; g.fillStyle='#fff';
      g.font=`500 ${fs}px "Noto Sans TC",sans-serif`; g.fillText(t,tx+6,ty+fs+1); if(L){ g.font=`500 ${fs2}px "Noto Sans TC",sans-serif`; g.fillText(L.name,tx+6,ty+fs+fs2+8); } }); }
  return c.toDataURL('image/jpeg',.88);
}
function measure(lm){ const t=(a,b)=>Math.atan2(lm[b][1]-lm[a][1],lm[b][0]-lm[a][0])*180/Math.PI; return {sh:t('shL','shR'), hip:t('hipL','hipR')}; }
function makeCrops(img, lm){
  const Hb=Math.hypot((lm.heL[0]+lm.heR[0])/2-(lm.shL[0]+lm.shR[0])/2,(lm.heL[1]+lm.heR[1])/2-(lm.shL[1]+lm.shR[1])/2)*1.25, mix=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];
  const box=(x0,y0,x1,y1,draw)=>{ const w=x1-x0,h=y1-y0,W=680,H=Math.round(W*h/w),c=document.createElement('canvas'); c.width=W; c.height=H; const g=c.getContext('2d');
    g.fillStyle='#e9e3da'; g.fillRect(0,0,W,H); g.drawImage(img,x0,y0,w,h,0,0,W,H); const P=(x,y)=>[(x-x0)*W/w,(y-y0)*H/h];
    g.setLineDash([10,8]); g.lineWidth=3; g.strokeStyle='rgba(255,255,255,.95)'; g.shadowColor='rgba(0,0,0,.5)'; g.shadowBlur=4; draw(g,P,W,H); g.setLineDash([]); g.shadowBlur=0;
    g.font='500 24px "Noto Sans TC",sans-serif'; [['你的左邊',14,'left'],['你的右邊',W-14,'right']].forEach(([t,x,al])=>{ g.textAlign=al; const tw=g.measureText(t).width; g.fillStyle='rgba(43,32,24,.78)'; g.fillRect(al==='left'?x-6:x-tw-6,H-46,tw+12,34); g.fillStyle='#fff'; g.fillText(t,x,H-20); }); g.textAlign='left';
    return c.toDataURL('image/jpeg',.88); };
  const one=(cx,cy,size)=>{ const c=document.createElement('canvas'); c.width=c.height=360; const g=c.getContext('2d'); g.fillStyle='#e9e3da'; g.fillRect(0,0,360,360); g.drawImage(img,cx-size/2,cy-size/2,size,size,0,0,360,360); return c.toDataURL('image/jpeg',.85); };
  const crops={}, regions={};
  { const pad=Hb*.12, x0=lm.shL[0]-pad, x1=lm.shR[0]+pad, y0=Math.min(lm.earL[1],lm.earR[1])-Hb*.04, y1=Math.max(lm.shL[1],lm.shR[1])+Hb*.09, ly=Math.min(lm.shL[1],lm.shR[1])-Hb*.016;
    crops.U8={one:box(x0,y0,x1,y1,(g,P,W)=>{ const y=P(0,ly)[1]; g.beginPath(); g.moveTo(0,y); g.lineTo(W,y); g.stroke(); })}; regions.U8=['L','R'].map(s=>{ const p=mix(lm['sh'+s],lm['ear'+s],.3); return [p[0],p[1],Hb*.16]; }); }
  { const reg=s=>{ const p=mix(lm['wr'+s],lm['idx'+s],.45); return [p[0],p[1],Hb*.13]; }, l=reg('L'), r=reg('R'); crops.U4={L:one(l[0],l[1],l[2]), R:one(r[0],r[1],r[2])}; regions.U4=[l,r]; }
  { const pad=Hb*.1, x0=lm.knL[0]-pad, x1=lm.knR[0]+pad, yc=(lm.knL[1]+lm.knR[1])/2, y0=yc-Hb*.08, y1=yc+Hb*.08;
    crops.L2={one:box(x0,y0,x1,y1,(g,P)=>{ ['knL','knR'].forEach(k=>{ const [x,y]=P(lm[k][0],lm[k][1]), hw=(Hb*.055)*680/(x1-x0); g.beginPath(); g.moveTo(x-hw,y); g.lineTo(x+hw,y); g.stroke(); }); })}; regions.L2=[[lm.knL[0],lm.knL[1],Hb*.13],[lm.knR[0],lm.knR[1],Hb*.13]]; }
  { const pad=Hb*.09, x0=lm.heL[0]-pad, x1=lm.heR[0]+pad, y0=Math.min(lm.anL[1],lm.anR[1])-Hb*.12, y1=Math.max(lm.heL[1],lm.heR[1])+Hb*.04;
    crops.L1={one:box(x0,y0,x1,y1,(g,P,W,H)=>{ ['L','R'].forEach(s=>{ const x=P((lm['an'+s][0]+lm['he'+s][0])/2,0)[0]; g.beginPath(); g.moveTo(x,10); g.lineTo(x,H-56); g.stroke(); }); })}; regions.L1=['L','R'].map(s=>{ const p=mix(lm['an'+s],lm['he'+s],.55); return [p[0],p[1],Hb*.12]; }); }
  return {crops, regions};
}
async function kneeExample(kind){ await demoP; const L=DEMO_LM, Hb=L.heL[1]-L.earL[1], x0=L.knL[0]-Hb*.1, x1=L.knR[0]+Hb*.1, yc=(L.knL[1]+L.knR[1])/2, y0=yc-Hb*.06, y1=yc+Hb*.06, W=480, H=Math.round(W*(y1-y0)/(x1-x0));
  const c=document.createElement('canvas'); c.width=W; c.height=H; const g=c.getContext('2d'); g.drawImage(DEMO_IMG,x0,y0,x1-x0,y1-y0,0,0,W,H); const P=(x,y)=>[(x-x0)*W/(x1-x0),(y-y0)*H/(y1-y0)], hw=Hb*.045*W/(x1-x0);
  g.lineWidth=5; g.lineCap='round'; g.strokeStyle='#e0a35c'; [['knL',kind==='tilt'?.32:0],['knR',0]].forEach(([k,ang])=>{ const [x,y]=P(L[k][0],L[k][1]-Hb*.004); g.beginPath(); g.moveTo(x-hw*Math.cos(ang),y+hw*Math.sin(ang)); g.lineTo(x+hw*Math.cos(ang),y-hw*Math.sin(ang)); g.stroke(); });
  return c.toDataURL('image/jpeg',.85); }
// ---------- AI 點位（MediaPipe，在瀏覽器裡跑，照片不上傳） ----------
let poseP=null;
function getPose(){ if(poseP) return poseP; poseP=(async()=>{ const V='https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14'; const vision=await import(V+'/vision_bundle.mjs');
  const fileset={wasmLoaderPath:V+'/wasm/vision_wasm_internal.js', wasmBinaryPath:new URL('../mp/vision_wasm_internal.wasm',location.href).href};
  const b64=(await (await fetch(new URL('../mp/pose_model_b64.txt',location.href).href)).text()).replace(/\s/g,''); const bin=atob(b64), buf=new Uint8Array(bin.length); for(let i=0;i<bin.length;i++) buf[i]=bin.charCodeAt(i);
  return vision.PoseLandmarker.createFromOptions(fileset,{baseOptions:{modelAssetBuffer:buf,delegate:'CPU'},runningMode:'IMAGE',numPoses:1,outputSegmentationMasks:true}); })(); return poseP; }
const withTimeout=(p,ms)=>Promise.race([p,new Promise((_,rej)=>setTimeout(()=>rej(new Error('timeout')),ms))]);
async function fileToCanvas(file){ const im=await imgFromSrc(URL.createObjectURL(file)), scale=Math.min(1,2000/Math.max(im.width,im.height)), c=document.createElement('canvas'); c.width=Math.round(im.width*scale); c.height=Math.round(im.height*scale); c.getContext('2d').drawImage(im,0,0,c.width,c.height); return c; }
async function detect(c){
  try{ const pose=await withTimeout(getPose(),45000), out=pose.detect(c), p=out.landmarks&&out.landmarks[0]; if(!p) throw new Error('no person');
    let seg=null; try{ const mk=out.segmentationMasks&&out.segmentationMasks[0]; if(mk){ const f=mk.getAsFloat32Array(), m=new Uint8Array(f.length); for(let i=0;i<f.length;i++) m[i]=f[i]>.5?1:0; let ff=new Float32Array(f); if(mk.width===c.width&&mk.height===c.height){ try{ ff=guidedRefine(ff,c); for(let i=0;i<ff.length;i++) m[i]=ff[i]>.5?1:0; }catch(e){} } seg={w:mk.width,h:mk.height,m,f:ff}; mk.close&&mk.close(); } }catch(e){}
    const P=i=>[p[i].x*c.width,p[i].y*c.height,p[i].visibility??1], pair=(a,b)=>{ const A=P(a),B=P(b); return A[0]<=B[0]?[A,B]:[B,A]; };
    const [toeL,toeR]=pair(31,32), [hL0,hR0]=pair(29,30), ang=(t,h)=>Math.atan2(t[0]-h[0], Math.max(1,h[1]-t[1]))*180/Math.PI, outL=-ang(toeL,hL0), outR=ang(toeR,hR0), fv=Math.min(toeL[2],toeR[2],hL0[2],hR0[2]);
    const [elL,elR]=pair(13,14), [pkL,pkR]=pair(17,18), [ixL,ixR]=pair(19,20);
    const [shL,shR]=pair(11,12),[earL,earR]=pair(7,8),[wrL,wrR]=pair(15,16),[idxL,idxR]=pair(19,20),[hipL,hipR]=pair(23,24),[knL,knR]=pair(25,26),[anL,anR]=pair(27,28),[heL,heR]=pair(29,30);
    const lm={earL,earR,shL,shR,wrL,wrR,idxL,idxR,hipL,hipR,knL,knR,anL,anR,heL,heR}, mid=(a,b)=>[(a[0]+b[0])/2,(a[1]+b[1])/2]; Object.assign(lm, estimateMK(lm,{elL,elR,hdL:mid(pkL,ixL),hdR:mid(pkR,ixR)}));
    return {lm, ai:'ok', seg, feet:{outL,outR,vis:fv}};
  }catch(err){ const W=c.width,H=c.height,cx=W/2,top=H*.06,h=H*.89,at=(dx,fy)=>[cx+dx*h,top+fy*h,.3];
    const lm={earL:at(-.03,.09),earR:at(.03,.09),shL:at(-.09,.19),shR:at(.09,.19),wrL:at(-.1,.47),wrR:at(.1,.47),idxL:at(-.1,.53),idxR:at(.1,.53),hipL:at(-.06,.5),hipR:at(.06,.5),knL:at(-.045,.72),knR:at(.045,.72),anL:at(-.04,.93),anR:at(.04,.93),heL:at(-.04,.96),heR:at(.04,.96)}; Object.assign(lm, estimateMK(lm)); return {lm, ai:'fail', seg:null}; }
}
function groupBox(lm, keys){ const ks=keys.flatMap(k=>[k+'L',k+'R']), Hb=Math.max(lm.heL[1],lm.heR[1])-Math.min(lm.earL[1],lm.earR[1]), xs=ks.map(k=>lm[k][0]), ys=ks.map(k=>lm[k][1]), pad=Hb*.06, px=Hb*.12;
  return fitBox([Math.min(...xs)-px, Math.min(...ys)-pad, Math.max(...xs)+px, Math.max(...ys)+pad], 1.15); }
// v2.0 點位編輯：畫布用螢幕實際解析度、放大以選到的點為中心、拖曳時顯示放大鏡、放大後可以拖背景平移
function drawPointsOn(cv, img, lm, onDrag, part='all', zoom=1, show=[]){
  const grp=Array.isArray(part)&&part.length?part:null, KEYS=grp?Object.keys(lm).filter(k=>grp.includes(k.replace(/[LR]$/,''))):[];
  if(SEG) deriveMK(lm);
  const PST=window._PST||(window._PST={}), st=PST[String(part)]||(PST[String(part)]={sel:KEYS[0]||null,pan:[0,0]}); if(zoom<=1) st.pan=[0,0];
  let base=grp?groupBox(lm,grp.concat(show)):fitBox(bodyBox(lm,1e9,1e9),.6), bw=base[2]-base[0], bh=base[3]-base[1];
  let cx=(base[0]+base[2])/2, cy=(base[1]+base[3])/2; if(zoom>1&&st.sel&&lm[st.sel]){ cx=lm[st.sel][0]; cy=lm[st.sel][1]; } cx+=st.pan[0]; cy+=st.pan[1];
  const hw=bw/2/zoom, hh=bh/2/zoom, x0=cx-hw, y0=cy-hh, x1=cx+hw, y1=cy+hh;
  const boxW=(cv.parentElement&&cv.parentElement.clientWidth)||360, maxH=Math.min(innerHeight*.56,560), asp=(y1-y0)/(x1-x0), cssW=Math.min(boxW, maxH/asp), dpr=Math.min(3,window.devicePixelRatio||1), W=Math.round(cssW*dpr), sc=W/(x1-x0), H=Math.round((y1-y0)*sc);
  cv_css_w=cssW; cv.width=W; cv.height=H; cv.style.width=cssW+'px'; cv.style.height=(cssW*asp)+'px'; const g=cv.getContext('2d'); g.imageSmoothingQuality='high'; drawCrop(g,img,[x0,y0,x1,y1],W,H);
  drawContour(g,x0,y0,sc,W,H);
  const P=k=>[(lm[k][0]-x0)*sc,(lm[k][1]-y0)*sc], r=Math.max(5*dpr,W/90);
  g.lineWidth=Math.max(2,W/300); drawMLines(g,(p)=>[(p[0]-x0)*sc,(p[1]-y0)*sc],lm,grp?grp.concat(show):['tw'],W);
  if(!grp){ if(lm.twL&&lm.stL){ const a=P('twL'), sx=((lm.stL[0]+lm.stR[0])/2-x0)*sc, sy=((lm.stL[1]+lm.stR[1])/2-y0)*sc; g.setLineDash([8*dpr,6*dpr]); g.strokeStyle='#7fd0ff'; g.lineWidth=2.5*dpr; g.beginPath(); g.moveTo(sx,sy); g.lineTo(a[0],a[1]); g.stroke(); g.setLineDash([]); } return; }
  show.forEach(k=>['L','R'].forEach(sd=>{ if(!lm[k+sd]) return; const [x,y]=P(k+sd); g.beginPath(); g.arc(x,y,r*.7,0,7); g.fillStyle='#4fa3e0'; g.fill(); g.lineWidth=1.5*dpr; g.strokeStyle='#fff'; g.stroke(); }));
  const dot=(k,big)=>{ const [x,y]=P(k), rr=big?r*1.25:r; g.strokeStyle='rgba(255,255,255,.95)'; g.lineWidth=1.2*dpr; g.beginPath(); g.moveTo(x-rr*2.6,y); g.lineTo(x-rr*1.3,y); g.moveTo(x+rr*1.3,y); g.lineTo(x+rr*2.6,y); g.moveTo(x,y-rr*2.6); g.lineTo(x,y-rr*1.3); g.moveTo(x,y+rr*1.3); g.lineTo(x,y+rr*2.6); g.stroke();
    g.beginPath(); g.arc(x,y,rr,0,7); g.fillStyle=k===st.sel?'#e8442f':'#c0392b'; g.fill(); g.lineWidth=(k===st.sel?2.5:1.5)*dpr; g.strokeStyle='#fff'; g.stroke();
    const n=String(grp.indexOf(k.replace(/[LR]$/,''))+1); g.font=`600 ${Math.round(r*1.25)}px "Noto Sans TC",sans-serif`; g.textAlign='center'; g.textBaseline='middle'; const tx=x+(k.endsWith('L')?-1:1)*rr*3.4; g.fillStyle='rgba(43,32,24,.85)'; g.beginPath(); g.arc(tx,y,r*1.05,0,7); g.fill(); g.fillStyle='#fff'; g.fillText(n,tx,y+1); g.textAlign='left'; g.textBaseline='alphabetic'; };
  KEYS.forEach(k=>{ const [x,y]=P(k); if(x<-r||y<-r||x>W+r||y>H+r) return; dot(k,false); });
  if(st.drag&&st.lp){ const [px,py]=P(st.drag), R0=Math.round(W*.2), M=3, lx=px<W/2?W-R0-10*dpr:R0+10*dpr, ly=R0+10*dpr;
    g.save(); g.beginPath(); g.arc(lx,ly,R0,0,7); g.clip(); const s2=sc*M, sx0=lm[st.drag][0]-R0/s2, sy0=lm[st.drag][1]-R0/s2; drawCrop(g,img,[sx0,sy0,sx0+2*R0/s2,sy0+2*R0/s2],2*R0,2*R0,'#e9e3da'); g.restore();
    g.save(); g.beginPath(); g.arc(lx,ly,R0,0,7); g.clip(); g.translate(lx-R0,ly-R0); drawContour(g,sx0,sy0,s2,2*R0,2*R0); g.restore();
    g.strokeStyle='#fff'; g.lineWidth=3*dpr; g.beginPath(); g.arc(lx,ly,R0,0,7); g.stroke(); g.strokeStyle='#e8442f'; g.lineWidth=1.5*dpr; g.beginPath(); g.moveTo(lx-R0*.35,ly); g.lineTo(lx+R0*.35,ly); g.moveTo(lx,ly-R0*.35); g.lineTo(lx,ly+R0*.35); g.stroke(); }
  if(!onDrag) return;
  const pos=ev=>{ const b=cv.getBoundingClientRect(); return [x0+(ev.clientX-b.left)*(x1-x0)/b.width, y0+(ev.clientY-b.top)*(y1-y0)/b.height, (x1-x0)/b.width]; };
  const redraw=()=>drawPointsOn(cv,img,lm,onDrag,part,zoom,show);
  cv.onpointerdown=ev=>{ const [x,y,s]=pos(ev); let best=null,bd=1e9; KEYS.forEach(k=>{ const d=Math.hypot(lm[k][0]-x,lm[k][1]-y); if(d<bd){bd=d;best=k;} });
    cv.setPointerCapture(ev.pointerId); ev.preventDefault(); if(best&&bd<36*s){ st.drag=best; st.sel=best; st.off=[lm[best][0]-x,lm[best][1]-y]; st.lp=true; } else { st.panFrom=[ev.clientX,ev.clientY,st.pan[0],st.pan[1],s]; } redraw(); };
  cv.onpointermove=ev=>{ if(st.drag){ const [x,y]=pos(ev); lm[st.drag]=[x+st.off[0],y+st.off[1],1]; redraw(); } else if(st.panFrom&&zoom>1){ const [a,b,p0,p1,s]=st.panFrom; st.pan=[p0-(ev.clientX-a)*s, p1-(ev.clientY-b)*s]; redraw(); } };
  cv.onpointerup=cv.onpointercancel=()=>{ const was=st.drag; st.drag=null; st.lp=false; st.panFrom=null; redraw(); if(was) onDrag&&onDrag(); };
}

// ---------- 後端與使用紀錄 ----------
function api(payload, beacon){
  const url=window.BACKEND; if(!url||url.startsWith('REPLACE')) return Promise.resolve(false);
  const body=JSON.stringify(payload);
  if(beacon&&navigator.sendBeacon){ try{ return Promise.resolve(navigator.sendBeacon(url, new Blob([body],{type:'text/plain'}))); }catch(e){} }
  return fetch(url,{method:'POST',mode:'no-cors',headers:{'Content-Type':'text/plain;charset=utf-8'},body,keepalive:body.length<60000}).then(()=>true).catch(()=>false);
}
const Tele = {
  sid:null, role:'', ver:'', q:[], cur:null, t0:0, timer:null,
  init(ver, role){ this.ver=ver; this.role=role||ls('sk_role')||''; this.sid=sessionStorage.getItem('sk_sid')||('s'+Date.now().toString(36)+Math.random().toString(36).slice(2,6)); try{ sessionStorage.setItem('sk_sid',this.sid); }catch(e){}
    this.ev('open',{k:location.pathname.split('/').pop()||'index', d:{w:innerWidth,h:innerHeight,ref:document.referrer.slice(0,120)}});
    document.addEventListener('visibilitychange',()=>{ if(document.visibilityState==='hidden'){ this.leave('hidden'); this.flush(true); } else { this.t0=Date.now(); this.ev('back',{n:this.cur}); } });
    addEventListener('pagehide',()=>{ this.leave('pagehide'); this.flush(true); });
    this.timer=setInterval(()=>this.flush(false), 8000); },
  setRole(r){ this.role=r; ls('sk_role',r); this.ev('role',{k:r}); },
  ev(t,o={}){ this.q.push({t, n:o.n??this.cur, ms:o.ms, k:o.k, d:o.d, at:Date.now()}); if(this.q.length>=30) this.flush(false); },
  screen(n){ if(this.cur===n) return; this.leave('next'); this.cur=n; this.t0=Date.now(); this.ev('view',{n}); },
  leave(why){ if(this.cur&&this.t0){ this.ev('leave',{n:this.cur, ms:Date.now()-this.t0, k:why}); this.t0=0; } },
  flush(beacon){ if(!this.q.length) return; const events=this.q.splice(0); api({type:'events', sid:this.sid, role:this.role, ver:this.ver, ua:navigator.userAgent.slice(0,160), events}, beacon); }
};
