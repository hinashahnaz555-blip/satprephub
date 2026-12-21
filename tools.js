/* SAT tools: calculator (docked on the left, same tab) + Math formula (reference) sheet.
   Add with <script src="tools.js"></script>
   The calculator has two tabs: DESMOS (loads from desmos.com when the site can reach it)
   and BUILT-IN (a small graphing calculator that works everywhere, also offline). */
(function(){
if(window.__satTools)return;window.__satTools=1;
var dark=function(){try{return localStorage.getItem('sat_theme')==='dark'}catch(e){return false}};
var css=document.createElement('style');
css.textContent='\
.st-fab{position:fixed;right:14px;bottom:64px;z-index:99990;display:flex;gap:8px;font-family:system-ui,Segoe UI,Arial,sans-serif}\
.st-fab button{border:1px solid #1a1a1a;background:#fff;color:#111;border-radius:22px;padding:9px 15px;font-weight:700;font-size:13px;cursor:pointer;box-shadow:0 2px 8px rgba(0,0,0,.25)}\
.st-fab button:hover{background:#f1f1f1}\
.st-fab button[aria-pressed=true]{background:#1b4fd8;color:#fff;border-color:#1b4fd8}\
.st-dk .st-fab button{background:#22262e;color:#eee;border-color:#555}\
.st-dk .st-fab button[aria-pressed=true]{background:#1b4fd8;color:#fff}\
.st-pan{position:fixed;z-index:99991;background:#fff;color:#111;border:1px solid #222;border-radius:10px;box-shadow:0 8px 30px rgba(0,0,0,.35);display:none;flex-direction:column;font-family:system-ui,Segoe UI,Arial,sans-serif;overflow:hidden}\
.st-dk .st-pan{background:#1d2027;color:#eee;border-color:#666}\
.st-hd{display:flex;align-items:center;justify-content:space-between;padding:8px 12px;background:#111;color:#fff;font-weight:700;font-size:13px;cursor:move;user-select:none}\
.st-hd button{background:none;border:0;color:#fff;font-size:18px;cursor:pointer;line-height:1}\
.st-bd{flex:1;overflow:auto;position:relative}\
#st-ref{right:20px;top:70px;width:min(540px,96vw);max-height:88vh;border:3px solid #14212b;border-radius:0;box-shadow:6px 6px 0 #14212b;background:#fdf7dd;color:#14212b}\
#st-ref .st-hd{background:#17577e;color:#fff;font:700 12px/1 "Space Mono",ui-monospace,Consolas,monospace;letter-spacing:.05em;text-transform:uppercase;padding:12px 14px}\
#st-ref .st-hd small{font-weight:400;opacity:.9;margin-left:6px;font-size:11px}\
#st-ref .st-hd button{border:2px solid #fff;width:34px;height:34px;font-size:22px;border-radius:0}\
#st-ref .st-bd{min-height:0}\
.st-ref{padding:14px 20px 18px}\
.st-rg{display:grid;grid-template-columns:repeat(3,1fr);gap:16px 10px}\
.st-rg figure{margin:0;text-align:center}\
.st-rg svg{width:100%;max-width:116px;height:auto;color:#14212b}\
.st-rg figcaption{font:italic 14px/1.3 Georgia,"Times New Roman",serif;margin-top:2px;min-height:36px}\
.st-rg sup{font-size:.7em;line-height:0}\
.stf{display:inline-flex;flex-direction:column;align-items:center;line-height:1.05;vertical-align:middle;font-size:.82em}.stf>i{font-style:normal;padding:0 2px}.stf>i:first-child{border-bottom:1px solid currentColor}\
.st-rl{border:0;border-top:2px solid #14212b;margin:14px 0 12px}\
.st-rf{font:13px/1.6 "Space Mono",ui-monospace,Consolas,monospace;margin:0 0 6px}\
.st-dk #st-ref{background:#1d2027;color:#e6ecf2;border-color:#6f8296;box-shadow:6px 6px 0 #000}.st-dk .st-rg svg{color:#e6ecf2}.st-dk .st-rl{border-color:#6f8296}\
html.st-calcon [data-st=calc],html.st-calcon #cb2,html.st-refon [data-st=ref],html.st-refon #rf{background:#17577e!important;color:#fff!important;border-color:#14212b!important}\
/* docked calculator */\
#st-calc{position:fixed;left:0;top:0;bottom:0;width:var(--stw,460px);z-index:99991;background:#fff;color:#111;border-right:3px solid #111;display:none;flex-direction:column;font-family:system-ui,Segoe UI,Arial,sans-serif}\
.st-dk #st-calc{background:#1d2027;color:#eee;border-color:#666}\
html.st-dockon body{margin-left:var(--stw,460px)!important;width:auto!important}\
#st-calc .st-ch{display:flex;align-items:center;gap:8px;padding:8px 10px;background:#145a82;color:#fff;font-weight:700;font-size:12px;letter-spacing:.06em;text-transform:uppercase}\
#st-calc .st-ch .sp{flex:1}\
#st-calc .st-seg{display:flex;border:1px solid #fff;border-radius:3px;overflow:hidden}\
#st-calc .st-seg button{background:#e7dcc3;color:#1a1a1a;border:0;padding:6px 10px;font-weight:700;font-size:11px;cursor:pointer;letter-spacing:.04em}\
#st-calc .st-seg button[aria-pressed=true]{background:#fff;box-shadow:inset 0 -3px #145a82}\
#st-calc .st-x{background:none;border:0;color:#fff;font-size:22px;cursor:pointer;line-height:1;padding:0 4px}\
#st-calc .st-body{flex:1;position:relative;min-height:0}\
#st-calc .st-body>div{position:absolute;inset:0}\
#st-rz{position:absolute;right:-6px;top:0;bottom:0;width:10px;cursor:col-resize;z-index:3}\
/* built-in calculator */\
.bi{display:flex;flex-direction:column;height:100%;font-size:14px}\
.bi-top{flex:0 0 auto;max-height:46%;overflow:auto;border-bottom:2px solid #145a82}\
.bi-row{display:flex;align-items:stretch;border-bottom:1px solid #ddd;min-height:44px}\
.st-dk .bi-row{border-color:#444}\
.bi-no{width:30px;flex:0 0 30px;display:flex;align-items:center;justify-content:center;font-size:12px;color:#fff;font-weight:700}\
.bi-main{flex:1;min-width:0;padding:4px 8px}\
.bi-in{width:100%;border:0;outline:0;background:transparent;color:inherit;font:16px ui-monospace,Consolas,Menlo,monospace;padding:6px 2px}\
.bi-out{font-size:12px;color:#555;padding:0 2px 4px;word-break:break-all}\
.st-dk .bi-out{color:#aaa}.bi-out.er{color:#b3261e}\
.bi-del{width:30px;border:0;background:none;color:#888;font-size:18px;cursor:pointer}\
.bi-sl{width:100%;margin:2px 0 4px}\
.bi-keys{display:flex;flex-wrap:wrap;gap:4px;padding:6px 8px;border-bottom:1px solid #ddd}\
.bi-keys button{border:1px solid #999;background:#f4f4f4;color:#111;border-radius:5px;padding:5px 9px;font-size:13px;cursor:pointer;min-width:32px}\
.st-dk .bi-keys button{background:#2a2e38;color:#eee;border-color:#555}\
.bi-gr{flex:1;position:relative;min-height:160px;background:#fff;touch-action:none}\
.bi-gr canvas{position:absolute;inset:0;width:100%;height:100%}\
.bi-zm{position:absolute;right:8px;top:8px;display:flex;flex-direction:column;gap:4px;z-index:2}\
.bi-zm button{width:34px;height:34px;border:1px solid #999;background:#fff;color:#111;border-radius:6px;font-size:18px;cursor:pointer}\
.bi-rd{position:absolute;left:6px;bottom:6px;background:rgba(255,255,255,.9);color:#111;border:1px solid #999;border-radius:5px;padding:2px 7px;font:12px ui-monospace,Consolas,monospace;pointer-events:none}\
.bi-note{padding:6px 10px;background:#fff8d6;color:#333;font-size:12px}\
@media (max-width:760px){#st-calc{width:100vw!important}html.st-dockon body{margin-left:0!important}}\
';
document.head.appendChild(css);

/* ---------------- tiny math engine for the built-in calculator ---------------- */
var FN={sin:Math.sin,cos:Math.cos,tan:Math.tan,asin:Math.asin,acos:Math.acos,atan:Math.atan,arcsin:Math.asin,arccos:Math.acos,arctan:Math.atan,sinh:Math.sinh,cosh:Math.cosh,tanh:Math.tanh,sqrt:Math.sqrt,cbrt:Math.cbrt,abs:Math.abs,ln:Math.log,log:function(a,b){return b===undefined?Math.log10(a):Math.log(a)/Math.log(b)},exp:Math.exp,floor:Math.floor,ceil:Math.ceil,round:Math.round,sign:Math.sign,min:Math.min,max:Math.max,mod:function(a,b){return((a%b)+b)%b},nCr:function(n,r){var v=1;for(var i=1;i<=r;i++)v=v*(n-r+i)/i;return Math.round(v)},nPr:function(n,r){var v=1;for(var i=0;i<r;i++)v*=(n-i);return v},fact:function(n){var v=1;for(var i=2;i<=n;i++)v*=i;return v}};
var CONST={pi:Math.PI,e:Math.E,tau:2*Math.PI};
function tokenize(src){
 src=src.replace(/\u03c0/g,'pi').replace(/\u221a/g,'sqrt').replace(/\u00d7|\u00b7/g,'*').replace(/\u00f7/g,'/').replace(/\u2212/g,'-').replace(/\u2264/g,'<=').replace(/\u2265/g,'>=').replace(/\u00b2/g,'^2').replace(/\u00b3/g,'^3').replace(/\s+/g,'');
 var t=[],i=0,m;
 while(i<src.length){
  var r=src.slice(i);
  if((m=/^(\d+\.?\d*|\.\d+)(e[+-]?\d+)?/i.exec(r))&&!/^\d+\.?\d*e(?![+-]?\d)/i.test(r)){t.push({k:'n',v:parseFloat(m[0])});i+=m[0].length;continue}
  if((m=/^\d+\.?\d*|^\.\d+/.exec(r))){t.push({k:'n',v:parseFloat(m[0])});i+=m[0].length;continue}
  if((m=/^[A-Za-z]+/.exec(r))){t.push({k:'w',v:m[0]});i+=m[0].length;continue}
  var c=r[0];
  if('+-*/^(),|%'.indexOf(c)>=0){t.push({k:'o',v:c});i++;continue}
  throw new Error('Unexpected "'+c+'"');
 }
 return t;
}
/* parse tokens to an AST. ctx.fns = user functions {name:true}. */
function parse(tokens,ctx){
 var p=0,bars=0;
 function pk(){return tokens[p]}
 function isO(v){var t=tokens[p];return t&&t.k==='o'&&t.v===v}
 function expr(){return add()}
 function add(){var a=mul();while(isO('+')||isO('-')){var o=tokens[p++].v;var b=mul();a={t:'b',o:o,a:a,b:b}}return a}
 function startsOperand(){var t=pk();if(!t)return false;if(t.k==='n'||t.k==='w')return true;if(t.k==='o'&&t.v==='(')return true;if(t.k==='o'&&t.v==='|'&&bars%2===0)return true;return false}
 function mul(){
  var a=unary();
  for(;;){
   if(isO('*')||isO('/')){var o=tokens[p++].v;var b=unary();a={t:'b',o:o,a:a,b:b}}
   else if(startsOperand()){var b2=unary();a={t:'b',o:'*',a:a,b:b2}}
   else break;
  }
  return a;
 }
 function unary(){
  if(isO('-')){p++;return {t:'u',a:unary()}}
  if(isO('+')){p++;return unary()}
  return pow();
 }
 function pow(){
  var a=postfix();
  if(isO('^')){p++;var b=unary();return {t:'b',o:'^',a:a,b:b}}
  return a;
 }
 function postfix(){var a=primary();while(isO('%')){p++;a={t:'b',o:'/',a:a,b:{t:'n',v:100}}}return a}
 function args(){var l=[];if(isO(')')){p++;return l}for(;;){l.push(expr());if(isO(',')){p++;continue}if(isO(')')){p++;break}throw new Error('Missing )')}return l}
 function primary(){
  var t=tokens[p++];
  if(!t)throw new Error('Unfinished expression');
  if(t.k==='n')return {t:'n',v:t.v};
  if(t.k==='o'&&t.v==='('){var e=expr();if(!isO(')'))throw new Error('Missing )');p++;return e}
  if(t.k==='o'&&t.v==='|'){bars++;var e2=expr();if(!isO('|'))throw new Error('Missing |');p++;bars--;return {t:'f',n:'abs',a:[e2]}}
  if(t.k==='w'){
   var w=t.v;
   if(FN[w]||ctx.fns[w]){
    if(isO('(')){p++;return {t:'f',n:w,a:args()}}
    /* sinx, sin2x : function without brackets takes the next power-term */
    var arg=unary();return {t:'f',n:w,a:[arg]};
   }
   if(CONST[w]!==undefined)return {t:'c',v:CONST[w]};
   if(w.length===1)return {t:'v',n:w};
   /* split a word like xy or ab into letters, or a known function followed by letters */
   var m=/^(sin|cos|tan|sqrt|ln|log|abs|exp)(.+)$/.exec(w);
   if(m){tokens.splice(p,0,{k:'w',v:m[2]});p--;tokens[p]={k:'w',v:m[1]};return primary()}
   var letters=w.split('');tokens.splice.apply(tokens,[p,0].concat(letters.slice(1).map(function(c){return{k:'w',v:c}})));return {t:'v',n:letters[0]};
  }
  throw new Error('Unexpected "'+t.v+'"');
 }
 var r=expr();
 if(p<tokens.length)throw new Error('Unexpected "'+tokens[p].v+'"');
 return r;
}
function ev(n,env){
 switch(n.t){
  case 'n':case 'c':return n.v;
  case 'v':{var v=env.vars[n.n];if(v===undefined)throw new Error('"'+n.n+'" is not defined');return v}
  case 'u':return -ev(n.a,env);
  case 'b':{var a=ev(n.a,env),b=ev(n.b,env);switch(n.o){case '+':return a+b;case '-':return a-b;case '*':return a*b;case '/':return a/b;default:return Math.pow(a,b)}}
  case 'f':{
   var args=n.a.map(function(x){return ev(x,env)});
   var u=env.fns[n.n];
   if(u){var vars=Object.create(env.vars);vars[u.p]=args[0];return ev(u.ast,{vars:vars,fns:env.fns})}
   return FN[n.n].apply(null,args);
  }
 }
}
function usesVar(n,name){
 if(!n)return false;
 if(n.t==='v')return n.n===name;
 if(n.t==='u')return usesVar(n.a,name);
 if(n.t==='b')return usesVar(n.a,name)||usesVar(n.b,name);
 if(n.t==='f')return n.a.some(function(x){return usesVar(x,name)});
 return false;
}
function fmt(v){
 if(typeof v!=='number'||!isFinite(v))return String(v);
 if(Math.abs(v)>=1e9||(Math.abs(v)<1e-6&&v!==0))return v.toExponential(6).replace(/\.?0+e/,'e');
 return String(parseFloat(v.toPrecision(10)));
}

/* ---------------- built-in graphing calculator ---------------- */
var COLORS=['#c74440','#2d70b3','#388c46','#6042a6','#000000','#fa7e19'];
var KEY='st_calc_v1';
function Built(host){
 var self=this;
 var st={rows:[{s:''}],view:{cx:0,cy:0,sc:40}};
 try{var sv=JSON.parse(localStorage.getItem(KEY)||'null');if(sv&&sv.rows&&sv.rows.length){st.rows=sv.rows.slice(0,30);if(sv.view&&sv.view.sc>0)st.view=sv.view}}catch(e){}
 host.innerHTML='<div class="bi"><div class="bi-top" id="bi-top"></div><div class="bi-keys" id="bi-keys"></div><div class="bi-gr" id="bi-gr"><canvas></canvas><div class="bi-zm"><button data-z="in" title="Zoom in">+</button><button data-z="out" title="Zoom out">&minus;</button><button data-z="home" title="Reset view" style="font-size:14px">&#8962;</button></div><div class="bi-rd" id="bi-rd">x, y</div></div></div>';
 var top=host.querySelector('#bi-top'),keys=host.querySelector('#bi-keys'),gr=host.querySelector('#bi-gr'),cv=gr.querySelector('canvas'),rd=host.querySelector('#bi-rd'),ctx=cv.getContext('2d');
 var KEYS=['x','y','^','\u221a(','\u03c0','(',')','|','<','>','abs(','sin(','cos(','tan(','ln('];
 keys.innerHTML=KEYS.filter(function(k){return k!=='<'&&k!=='>'}).map(function(k){return '<button type="button" data-k="'+k.replace(/"/g,'&quot;')+'">'+k+'</button>'}).join('');
 var focusIdx=0,compiled=[],params={};
 function save(){try{localStorage.setItem(KEY,JSON.stringify({rows:st.rows.map(function(r){return{s:r.s}}),view:st.view}))}catch(e){}}
 function paramVal(name){return params[name]===undefined?1:params[name]}
 /* compile all rows */
 function compile(){
  var fns={},vars={},out=[];
  var ctx0={fns:fns};
  st.rows.forEach(function(r,i){out[i]={kind:'empty',msg:''}});
  /* pass 1: definitions */
  st.rows.forEach(function(r,i){
   var s=(r.s||'').trim();if(!s)return;
   try{
    var mf=/^([a-zA-Z])\(([a-zA-Z])\)=(.+)$/.exec(s.replace(/\s+/g,''));
    if(mf){fns[mf[1]]={p:mf[2],ast:null,src:mf[3]};}
   }catch(e){}
  });
  st.rows.forEach(function(r,i){
   var s=(r.s||'').trim();if(!s)return;
   try{
    var clean=s.replace(/\s+/g,'');
    var mf=/^([a-zA-Z])\(([a-zA-Z])\)=(.+)$/.exec(clean);
    if(mf&&fns[mf[1]]){fns[mf[1]].ast=parse(tokenize(mf[3]),ctx0);out[i]={kind:'fn',name:mf[1],p:mf[2],ast:fns[mf[1]].ast};return}
    var mp=/^\(([^,()]+(?:\([^()]*\))*[^,()]*),([^,()]+(?:\([^()]*\))*[^,()]*)\)$/.exec(clean);
    if(mp){out[i]={kind:'pt',ax:parse(tokenize(mp[1]),ctx0),ay:parse(tokenize(mp[2]),ctx0)};return}
    if(/[<>]/.test(clean)){out[i]={kind:'err',msg:'Inequalities are only in the Desmos tab.'};return}
    var parts=clean.split('=');
    if(parts.length>2)throw new Error('Only one = is allowed');
    if(parts.length===1){
     var a=parse(tokenize(parts[0]),ctx0);
     if(usesVar(a,'x')||usesVar(a,'y')){out[i]={kind:usesVar(a,'x')&&!usesVar(a,'y')?'yx':'imp',ast:usesVar(a,'y')?{t:'b',o:'-',a:{t:'v',n:'y'},b:a}:a};if(out[i].kind==='imp')out[i].ast=a;return}
     out[i]={kind:'val',ast:a};return;
    }
    var L=parse(tokenize(parts[0]),ctx0),Rr=parse(tokenize(parts[1]),ctx0);
    if(L.t==='v'&&L.n==='y'&&!usesVar(Rr,'y')){out[i]={kind:'yx',ast:Rr};return}
    if(L.t==='v'&&L.n==='x'&&!usesVar(Rr,'x')&&!usesVar(Rr,'y')){out[i]={kind:'vx',ast:Rr};return}
    if(L.t==='v'&&L.n!=='x'&&L.n!=='y'&&!usesVar(Rr,'x')&&!usesVar(Rr,'y')){out[i]={kind:'param',name:L.n,ast:Rr};return}
    out[i]={kind:'imp',ast:{t:'b',o:'-',a:L,b:Rr}};
   }catch(e){out[i]={kind:'err',msg:e.message}}
  });
  return {rows:out,fns:fns};
 }
 function envFor(c,x,y){var v=Object.create(null);for(var k in params)v[k]=params[k];c.rows.forEach(function(r){if(r&&r.kind==='param'&&params[r.name]===undefined){try{v[r.name]=ev(r.ast,{vars:v,fns:c.fns})}catch(e){}}});v.x=x;v.y=y;return {vars:v,fns:c.fns}}
 function renderRows(){
  var h='';
  st.rows.forEach(function(r,i){
   h+='<div class="bi-row" data-i="'+i+'"><div class="bi-no" style="background:'+COLORS[i%COLORS.length]+'">'+(i+1)+'</div><div class="bi-main"><input class="bi-in" data-i="'+i+'" value="'+(r.s||'').replace(/&/g,'&amp;').replace(/"/g,'&quot;')+'" placeholder="'+(i===0?'Type here, e.g. y=2x+1':'')+'" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="Expression '+(i+1)+'"><div class="bi-out" id="bi-o'+i+'"></div><div id="bi-s'+i+'"></div></div><button class="bi-del" data-d="'+i+'" title="Delete">&times;</button></div>';
  });
  top.innerHTML=h;
  update();
 }
 var cc=null;
 function update(){
  cc=compile();
  st.rows.forEach(function(r,i){
   var o=document.getElementById('bi-o'+i),sl=document.getElementById('bi-s'+i),c=cc.rows[i];if(!o)return;
   o.className='bi-out';o.textContent='';sl.innerHTML='';
   if(c.kind==='err'){o.className='bi-out er';o.textContent=c.msg}
   else if(c.kind==='val'){try{o.textContent='= '+fmt(ev(c.ast,envFor(cc,0,0)))}catch(e){o.className='bi-out er';o.textContent=e.message}}
   else if(c.kind==='param'){try{var v=params[c.name]!==undefined?params[c.name]:ev(c.ast,envFor(cc,0,0));params[c.name]=v;o.textContent=c.name+' = '+fmt(v);sl.innerHTML='<input type="range" class="bi-sl" min="'+Math.min(-10,Math.floor(v)-5)+'" max="'+Math.max(10,Math.ceil(v)+5)+'" step="0.1" value="'+v+'" data-p="'+c.name+'">'}catch(e){o.className='bi-out er';o.textContent=e.message}}
   else if(c.kind==='fn'){o.textContent=c.name+'('+c.p+') defined'}
  });
  draw();save();
 }
 /* graph */
 function size(){var r=gr.getBoundingClientRect(),d=window.devicePixelRatio||1;var w=Math.max(10,Math.round(r.width)),h=Math.max(10,Math.round(r.height));if(cv.width!==w*d||cv.height!==h*d){cv.width=w*d;cv.height=h*d}ctx.setTransform(d,0,0,d,0,0);return {w:w,h:h}}
 function X(x,s){return s.w/2+(x-st.view.cx)*st.view.sc}
 function Y(y,s){return s.h/2-(y-st.view.cy)*st.view.sc}
 function nice(span,target){var raw=span/target,p=Math.pow(10,Math.floor(Math.log10(raw))),f=raw/p;return (f<1.5?1:f<3.5?2:f<7.5?5:10)*p}
 function draw(){
  var s=size(),w=s.w,h=s.h,v=st.view;
  ctx.fillStyle=dark()?'#fff':'#fff';ctx.fillRect(0,0,w,h);
  var x0=v.cx-w/2/v.sc,x1=v.cx+w/2/v.sc,y0=v.cy-h/2/v.sc,y1=v.cy+h/2/v.sc;
  var step=nice(w/v.sc,8);
  ctx.lineWidth=1;ctx.font='11px system-ui,Arial';
  for(var gx=Math.ceil(x0/step)*step;gx<=x1;gx+=step){var px=Math.round(X(gx,s))+.5;ctx.strokeStyle=Math.abs(gx)<step/1e6?'#222':'#e1e1e1';ctx.beginPath();ctx.moveTo(px,0);ctx.lineTo(px,h);ctx.stroke()}
  for(var gy=Math.ceil(y0/step)*step;gy<=y1;gy+=step){var py=Math.round(Y(gy,s))+.5;ctx.strokeStyle=Math.abs(gy)<step/1e6?'#222':'#e1e1e1';ctx.beginPath();ctx.moveTo(0,py);ctx.lineTo(w,py);ctx.stroke()}
  var ax=Math.min(Math.max(X(0,s),0),w),ay=Math.min(Math.max(Y(0,s),0),h);
  ctx.strokeStyle='#222';ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(0,Math.round(ay)+.5);ctx.lineTo(w,Math.round(ay)+.5);ctx.moveTo(Math.round(ax)+.5,0);ctx.lineTo(Math.round(ax)+.5,h);ctx.stroke();
  ctx.fillStyle='#333';ctx.lineWidth=1;
  for(var lx=Math.ceil(x0/step)*step;lx<=x1;lx+=step){if(Math.abs(lx)<step/1e6)continue;var tx=X(lx,s);ctx.textAlign='center';ctx.fillText(fmt(lx),tx,Math.min(h-4,Math.max(12,ay+13)))}
  for(var ly=Math.ceil(y0/step)*step;ly<=y1;ly+=step){if(Math.abs(ly)<step/1e6)continue;var ty=Y(ly,s);ctx.textAlign='left';var lxp=Math.min(w-30,Math.max(4,ax+5));ctx.fillText(fmt(ly),lxp,ty-3)}
  ctx.textAlign='left';
  if(!cc)return;
  cc.rows.forEach(function(r,i){
   if(!r)return;
   var col=COLORS[i%COLORS.length];ctx.strokeStyle=col;ctx.fillStyle=col;ctx.lineWidth=2.4;
   try{
    if(r.kind==='yx'||r.kind==='fn'){
     var isFn=r.kind==='fn';
     ctx.beginPath();var pen=false,lastY=null;
     for(var k=0;k<=w;k+=1){
      var xv=v.cx+(k-w/2)/v.sc,yv;
      try{var en=envFor(cc,xv,0);if(isFn)en.vars[r.p]=xv;yv=ev(r.ast,en)}catch(e){yv=NaN}
      if(!isFinite(yv)||Math.abs(Y(yv,s))>h*20){pen=false;lastY=null;continue}
      var py2=Y(yv,s);
      if(pen&&lastY!==null&&Math.abs(py2-lastY)>h*3){pen=false}
      if(!pen){ctx.moveTo(k,py2);pen=true}else ctx.lineTo(k,py2);
      lastY=py2;
     }
     ctx.stroke();
    }else if(r.kind==='vx'){
     var vx=ev(r.ast,envFor(cc,0,0)),pxx=X(vx,s);ctx.beginPath();ctx.moveTo(pxx,0);ctx.lineTo(pxx,h);ctx.stroke();
    }else if(r.kind==='pt'){
     var e0=envFor(cc,0,0),pxv=ev(r.ax,e0),pyv=ev(r.ay,e0);ctx.beginPath();ctx.arc(X(pxv,s),Y(pyv,s),5,0,7);ctx.fill();ctx.fillStyle='#222';ctx.fillText('('+fmt(pxv)+', '+fmt(pyv)+')',X(pxv,s)+8,Y(pyv,s)-8);
    }else if(r.kind==='imp'){
     /* marching squares on a coarse grid */
     var cell=Math.max(4,Math.round(Math.min(w,h)/110)),nx=Math.ceil(w/cell)+1,ny=Math.ceil(h/cell)+1,vals=new Array(nx*ny);
     for(var a=0;a<ny;a++)for(var b=0;b<nx;b++){var xx=v.cx+(b*cell-w/2)/v.sc,yy=v.cy-(a*cell-h/2)/v.sc,val;try{val=ev(r.ast,envFor(cc,xx,yy))}catch(e){val=NaN}vals[a*nx+b]=val}
     ctx.beginPath();
     for(var a2=0;a2<ny-1;a2++)for(var b2=0;b2<nx-1;b2++){
      var f00=vals[a2*nx+b2],f10=vals[a2*nx+b2+1],f01=vals[(a2+1)*nx+b2],f11=vals[(a2+1)*nx+b2+1];
      if(!isFinite(f00)||!isFinite(f10)||!isFinite(f01)||!isFinite(f11))continue;
      var pts=[];
      function ed(fa,fb,xa,ya,xb,yb){if((fa<0)!==(fb<0)){var t=fa/(fa-fb);pts.push([xa+(xb-xa)*t,ya+(yb-ya)*t])}}
      var bx=b2*cell,by=a2*cell;
      ed(f00,f10,bx,by,bx+cell,by);ed(f10,f11,bx+cell,by,bx+cell,by+cell);ed(f01,f11,bx,by+cell,bx+cell,by+cell);ed(f00,f01,bx,by,bx,by+cell);
      if(pts.length>=2){ctx.moveTo(pts[0][0],pts[0][1]);ctx.lineTo(pts[1][0],pts[1][1]);if(pts.length===4){ctx.moveTo(pts[2][0],pts[2][1]);ctx.lineTo(pts[3][0],pts[3][1])}}
     }
     ctx.stroke();
    }
   }catch(e){}
  });
 }
 /* typing */
 top.addEventListener('input',function(e){
  var t=e.target;
  if(t.classList.contains('bi-in')){var i=+t.dataset.i;st.rows[i].s=t.value;focusIdx=i;/* keep focus: only update outputs */update()}
  else if(t.dataset.p){params[t.dataset.p]=parseFloat(t.value);var o=t.parentNode.previousSibling;update2(t.dataset.p)}
 });
 function update2(name){
  /* slider moved: refresh the label and graph only */
  st.rows.forEach(function(r,i){var c=cc.rows[i];if(c&&c.kind==='param'&&c.name===name){var o=document.getElementById('bi-o'+i);if(o)o.textContent=name+' = '+fmt(params[name])}});
  st.rows.forEach(function(r,i){var c=cc.rows[i];if(c&&c.kind==='val'){var o=document.getElementById('bi-o'+i);try{o.textContent='= '+fmt(ev(c.ast,envFor(cc,0,0)))}catch(e){}}});
  draw();
 }
 top.addEventListener('focusin',function(e){if(e.target.classList.contains('bi-in'))focusIdx=+e.target.dataset.i});
 top.addEventListener('keydown',function(e){
  if(e.target.classList.contains('bi-in')){
   var i=+e.target.dataset.i;
   if(e.key==='Enter'){e.preventDefault();if(i===st.rows.length-1&&st.rows.length<30){st.rows.push({s:''});renderRows()}focusRow(i+1)}
   else if(e.key==='ArrowDown'){focusRow(i+1)}else if(e.key==='ArrowUp'){focusRow(i-1)}
   else if(e.key==='Backspace'&&e.target.value===''&&st.rows.length>1){e.preventDefault();st.rows.splice(i,1);renderRows();focusRow(Math.max(0,i-1))}
  }
  e.stopPropagation();
 });
 top.addEventListener('keyup',function(e){e.stopPropagation()});top.addEventListener('keypress',function(e){e.stopPropagation()});
 function focusRow(i){var el=top.querySelector('.bi-in[data-i="'+Math.max(0,Math.min(i,st.rows.length-1))+'"]');if(el){el.focus();var n=el.value.length;try{el.setSelectionRange(n,n)}catch(e){}}}
 top.addEventListener('click',function(e){
  var d=e.target.closest('[data-d]');
  if(d){var i=+d.dataset.d;if(st.rows.length>1)st.rows.splice(i,1);else st.rows[0].s='';renderRows();return}
 });
 keys.addEventListener('mousedown',function(e){e.preventDefault()});
 keys.addEventListener('click',function(e){
  var b=e.target.closest('[data-k]');if(!b)return;
  var el=top.querySelector('.bi-in[data-i="'+focusIdx+'"]')||top.querySelector('.bi-in');if(!el)return;
  var k=b.dataset.k,a=el.selectionStart==null?el.value.length:el.selectionStart,z=el.selectionEnd==null?a:el.selectionEnd;
  el.value=el.value.slice(0,a)+k+el.value.slice(z);var p=a+k.length;el.focus();try{el.setSelectionRange(p,p)}catch(e){}
  st.rows[+el.dataset.i].s=el.value;update();
 });
 /* pan, zoom, readout */
 var drag=null,pts={};
 gr.addEventListener('pointerdown',function(e){if(e.target.closest('.bi-zm'))return;gr.setPointerCapture(e.pointerId);pts[e.pointerId]={x:e.clientX,y:e.clientY};if(Object.keys(pts).length===1)drag={x:e.clientX,y:e.clientY,cx:st.view.cx,cy:st.view.cy};else{drag=null;pinch0=null}});
 var pinch0=null;
 gr.addEventListener('pointermove',function(e){
  var r=gr.getBoundingClientRect();
  if(pts[e.pointerId]){pts[e.pointerId]={x:e.clientX,y:e.clientY}}
  var ids=Object.keys(pts);
  if(ids.length===2){
   var a=pts[ids[0]],b=pts[ids[1]],dd=Math.hypot(a.x-b.x,a.y-b.y);
   if(!pinch0)pinch0={d:dd,sc:st.view.sc};else{st.view.sc=Math.min(1e5,Math.max(0.01,pinch0.sc*dd/pinch0.d));draw();save()}
   return;
  }
  if(drag&&ids.length===1){st.view.cx=drag.cx-(e.clientX-drag.x)/st.view.sc;st.view.cy=drag.cy+(e.clientY-drag.y)/st.view.sc;draw()}
  var mx=st.view.cx+(e.clientX-r.left-r.width/2)/st.view.sc,my=st.view.cy-(e.clientY-r.top-r.height/2)/st.view.sc;
  var txt=fmt(+mx.toFixed(4))+', '+fmt(+my.toFixed(4));
  /* when near a curve, show its exact y at this x */
  if(cc){for(var i=0;i<cc.rows.length;i++){var c=cc.rows[i];if(c&&(c.kind==='yx')){try{var yy=ev(c.ast,envFor(cc,mx,0));if(isFinite(yy)&&Math.abs(yy-my)*st.view.sc<14){txt='x = '+fmt(+mx.toFixed(4))+', y = '+fmt(+yy.toFixed(5));break}}catch(e){}}}}
  rd.textContent=txt;
 });
 function end(e){delete pts[e.pointerId];if(Object.keys(pts).length<2)pinch0=null;if(!Object.keys(pts).length){drag=null;save()}}
 gr.addEventListener('pointerup',end);gr.addEventListener('pointercancel',end);
 function zoomAt(f,px,py){var r=gr.getBoundingClientRect();px=px===undefined?r.width/2:px;py=py===undefined?r.height/2:py;var mx=st.view.cx+(px-r.width/2)/st.view.sc,my=st.view.cy-(py-r.height/2)/st.view.sc;st.view.sc=Math.min(1e5,Math.max(0.01,st.view.sc*f));st.view.cx=mx-(px-r.width/2)/st.view.sc;st.view.cy=my+(py-r.height/2)/st.view.sc;draw();save()}
 gr.addEventListener('wheel',function(e){e.preventDefault();var r=gr.getBoundingClientRect();zoomAt(e.deltaY<0?1.15:1/1.15,e.clientX-r.left,e.clientY-r.top)},{passive:false});
 gr.querySelector('.bi-zm').addEventListener('click',function(e){var b=e.target.closest('[data-z]');if(!b)return;if(b.dataset.z==='in')zoomAt(1.4);else if(b.dataset.z==='out')zoomAt(1/1.4);else{st.view={cx:0,cy:0,sc:40};draw();save()}});
 if(window.ResizeObserver)new ResizeObserver(function(){draw()}).observe(gr);
 this.redraw=draw;
 this.focus=function(){focusRow(focusIdx)};
 renderRows();
}

/* ---------------- docked calculator panel ---------------- */
var built=null,desmosState=0,mode='desmos',stw=460;
try{var m0=localStorage.getItem('st_calc_mode');if(m0==='built')mode='built';var w0=parseInt(localStorage.getItem('st_calc_w'),10);if(w0>=300&&w0<=900)stw=w0}catch(e){}
function setW(w){stw=Math.max(300,Math.min(Math.round(window.innerWidth*0.7),w));document.documentElement.style.setProperty('--stw',stw+'px');try{localStorage.setItem('st_calc_w',stw)}catch(e){}}
function showMode(m){
 mode=m;try{localStorage.setItem('st_calc_mode',m)}catch(e){}
 var c=document.getElementById('st-calc');
 c.querySelectorAll('.st-seg button').forEach(function(b){b.setAttribute('aria-pressed',b.dataset.m===m?'true':'false')});
 document.getElementById('st-dm').style.display=m==='desmos'?'block':'none';
 document.getElementById('st-bi').style.display=m==='built'?'block':'none';
 if(m==='desmos')loadDesmos();else{if(!built)built=new Built(document.getElementById('st-bi'));else built.redraw()}
}
function openCalc(open){
 var c=document.getElementById('st-calc'),b=document.getElementById('st-bc');
 c.style.display=open?'flex':'none';
 document.documentElement.classList.toggle('st-calcon',!!open);
 document.querySelectorAll('[data-st=calc],#cb2').forEach(function(x){x.setAttribute('aria-pressed',open?'true':'false')});
 document.documentElement.classList.toggle('st-dockon',!!open&&window.innerWidth>760);
 b.setAttribute('aria-pressed',open?'true':'false');
 if(open){setW(stw);th();showMode(mode);window.dispatchEvent(new Event('resize'))}else window.dispatchEvent(new Event('resize'));
}
function mk(){
 if(document.getElementById('st-fab'))return;
 var d=document.createElement('div');d.className='st-fab';d.id='st-fab';
 d.innerHTML='<button id="st-bc" aria-pressed="false" title="Graphing calculator">Calculator</button><button id="st-br" aria-pressed="false" title="SAT Math reference sheet">Reference</button>';
 document.body.appendChild(d);
 var c=document.createElement('div');c.id='st-calc';
 c.innerHTML='<div class="st-ch"><span>Graphing calculator</span><span class="sp"></span><span class="st-seg"><button type="button" data-m="desmos" aria-pressed="false">Desmos</button><button type="button" data-m="built" aria-pressed="true">Built-in</button></span><button class="st-x" type="button" title="Close" aria-label="Close calculator">&times;</button></div><div class="st-body"><div id="st-dm" style="display:none"></div><div id="st-bi"></div></div><div id="st-rz" title="Drag to change the width"></div>';
 document.body.appendChild(c);
 var r=document.createElement('div');r.className='st-pan';r.id='st-ref';
 r.innerHTML='<div class="st-hd"><span>Reference<small>&middot; drag to move</small></span><button data-x aria-label="Close reference">&times;</button></div><div class="st-bd"><div class="st-ref">'+REF+'</div></div>';
 document.body.appendChild(r);
 [r].forEach(function(p){
  p.querySelector('[data-x]').onclick=function(){toggleRef(false)};
  var h=p.querySelector('.st-hd'),sx,sy,ox,oy,mv=false;
  h.addEventListener('pointerdown',function(e){if(e.target.closest('button,a'))return;mv=true;var b=p.getBoundingClientRect();sx=e.clientX;sy=e.clientY;ox=b.left;oy=b.top;h.setPointerCapture(e.pointerId)});
  h.addEventListener('pointermove',function(e){if(!mv)return;p.style.left=Math.max(0,ox+e.clientX-sx)+'px';p.style.top=Math.max(0,oy+e.clientY-sy)+'px';p.style.right='auto'});
  h.addEventListener('pointerup',function(){mv=false});
 });
 c.querySelector('.st-x').onclick=function(){openCalc(false)};
 c.querySelectorAll('.st-seg button').forEach(function(b){b.onclick=function(){showMode(b.dataset.m)}});
 /* drag the right edge to change the width */
 var rz=document.getElementById('st-rz'),rx=0,rw=0,rm=false;
 rz.addEventListener('pointerdown',function(e){rm=true;rx=e.clientX;rw=stw;rz.setPointerCapture(e.pointerId);e.preventDefault()});
 rz.addEventListener('pointermove',function(e){if(rm){setW(rw+e.clientX-rx);if(built)built.redraw()}});
 rz.addEventListener('pointerup',function(){rm=false;window.dispatchEvent(new Event('resize'))});
 document.getElementById('st-br').onclick=function(){toggleRef()};
 document.getElementById('st-bc').onclick=function(){openCalc(c.style.display!=='flex')};
 window.addEventListener('resize',function(){if(c.style.display==='flex')document.documentElement.classList.toggle('st-dockon',window.innerWidth>760)});
}
function th(){document.documentElement.classList.toggle('st-dk',dark());document.body.classList.toggle('st-dk',dark())}
/* Desmos: the College Board test version is shown in a frame. If the site cannot reach desmos.com, the built-in calculator is used. */
function loadDesmos(){
 var box=document.getElementById('st-dm');
 if(desmosState===2||desmosState===1)return;
 if(desmosState===3){showMode('built');return}
 desmosState=1;
 box.innerHTML='<div class="bi-note" id="st-dn">Loading Desmos...</div>';
 var done=false,URL_='https://www.desmos.com/testing/digital-sat/graphing',ctl=window.AbortController?new AbortController():null;
 function fail(){if(done)return;done=true;desmosState=3;box.innerHTML='';showFallback()}
 function showFallback(){
  var c=document.getElementById('st-calc');
  if(c&&c.style.display==='flex'&&mode==='desmos'){showMode('built');var n=document.createElement('div');n.className='bi-note';n.textContent='Desmos cannot load here, so the built-in calculator is shown. It works the same way for lines, curves and points.';var top=document.querySelector('#st-bi .bi');if(top)top.insertBefore(n,top.firstChild);setTimeout(function(){n.remove();if(built)built.redraw()},9000)}
 }
 var t=setTimeout(function(){if(ctl)try{ctl.abort()}catch(e){}fail()},6000);
 fetch(URL_,{mode:'no-cors',signal:ctl?ctl.signal:undefined}).then(function(){
  if(done)return;clearTimeout(t);done=true;desmosState=2;box.innerHTML='';
  var f=document.createElement('iframe');f.src=URL_;f.title='Desmos graphing calculator';f.setAttribute('allow','fullscreen');
  f.style.cssText='position:absolute;inset:0;width:100%;height:100%;border:0;background:#fff';box.appendChild(f);
 }).catch(function(){clearTimeout(t);fail()});
}
var L='fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"',DS='fill="none" stroke="currentColor" stroke-width="1.2" stroke-dasharray="3 2"';
function T(x,y,t,a){return '<text x="'+x+'" y="'+y+'" font-size="10" font-style="italic" font-family="Georgia,serif" fill="currentColor"'+(a?' text-anchor="'+a+'"':'')+'>'+t+'</text>'}
function SV(b){return '<svg viewBox="0 0 100 76" aria-hidden="true">'+b+'</svg>'}
function fr(n,d){return '<span class="stf"><i>'+n+'</i><i>'+d+'</i></span>'}
var F=[
[SV('<circle cx="50" cy="38" r="28" '+L+'/><circle cx="50" cy="38" r="2" fill="currentColor"/><path d="M50 38H78" '+L+'/>'+T(62,34,'r')),'A = &pi;r<sup>2</sup><br>C = 2&pi;r'],
[SV('<rect x="14" y="22" width="72" height="36" '+L+'/>'+T(50,17,'&#8467;','middle')+T(92,44,'w')),'A = &#8467;w'],
[SV('<polygon points="50,8 14,62 86,62" '+L+'/><path d="M50 8V62" '+DS+'/>'+T(54,38,'h')+T(50,74,'b','middle')),'A = '+fr(1,2)+'bh'],
[SV('<polygon points="16,10 16,62 84,62" '+L+'/><path d="M16 54H24V62" '+L+'/>'+T(7,40,'b')+T(50,74,'a','middle')+T(56,32,'c')),'c<sup>2</sup> = a<sup>2</sup> + b<sup>2</sup>'],
[SV('<polygon points="10,62 88,62 88,18" '+L+'/><path d="M80 62V54H88" '+L+'/>'+T(34,36,'2x')+T(93,44,'x')+T(50,74,'x&#8730;3','middle')+'<text x="22" y="58" font-size="8" fill="currentColor">30&deg;</text><text x="64" y="30" font-size="8" fill="currentColor">60&deg;</text>'),'Special right triangle'],
[SV('<polygon points="14,62 70,62 14,6" '+L+'/><path d="M14 54H22V62" '+L+'/>'+T(6,36,'s')+T(42,74,'s','middle')+T(46,28,'s&#8730;2')+'<text x="52" y="58" font-size="8" fill="currentColor">45&deg;</text><text x="18" y="22" font-size="8" fill="currentColor">45&deg;</text>'),'Special right triangle'],
[SV('<rect x="12" y="30" width="46" height="32" '+L+'/><polygon points="12,30 30,16 76,16 58,30" '+L+'/><polygon points="58,30 76,16 76,48 58,62" '+L+'/>'+T(35,74,'&#8467;','middle')+T(70,64,'w')+T(82,38,'h')),'V = &#8467;wh'],
[SV('<ellipse cx="50" cy="16" rx="24" ry="7" '+L+'/><path d="M26 16V60M74 16V60" '+L+'/><path d="M26 60A24 7 0 0 0 74 60" '+L+'/><path d="M26 60A24 7 0 0 1 74 60" '+DS+'/><path d="M50 16H74" '+DS+'/>'+T(58,13,'r')+T(80,42,'h')),'V = &pi;r<sup>2</sup>h'],
[SV('<circle cx="50" cy="38" r="28" '+L+'/><path d="M22 38A28 8 0 0 0 78 38" '+L+'/><path d="M22 38A28 8 0 0 1 78 38" '+DS+'/><path d="M50 38H78" '+DS+'/><circle cx="50" cy="38" r="1.8" fill="currentColor"/>'+T(62,34,'r')),'V = '+fr(4,3)+'&pi;r<sup>3</sup>'],
[SV('<path d="M50 6L22 60M50 6L78 60" '+L+'/><path d="M22 60A28 8 0 0 0 78 60" '+L+'/><path d="M22 60A28 8 0 0 1 78 60" '+DS+'/><path d="M50 6V60M50 60H78" '+DS+'/>'+T(54,36,'h')+T(62,57,'r')),'V = '+fr(1,3)+'&pi;r<sup>2</sup>h'],
[SV('<path d="M46 6L12 60M46 6L62 60M46 6L84 46M12 60H62L84 46" '+L+'/><path d="M12 60L34 46H84M46 6L34 46M46 6V54" '+DS+'/>'+T(37,73,'&#8467;','middle')+T(80,62,'w')+T(40,34,'h')),'V = '+fr(1,3)+'&#8467;wh']
];
var REF='<div class="st-rg">'+F.map(function(f){return '<figure>'+f[0]+'<figcaption>'+f[1]+'</figcaption></figure>'}).join('')+'</div><hr class="st-rl"><p class="st-rf">The number of degrees of arc in a circle is 360.</p><p class="st-rf">The number of radians of arc in a circle is 2&pi;.</p><p class="st-rf">The sum of the measures in degrees of the angles of a triangle is 180.</p>';
function toggleRef(open){
 var p=document.getElementById('st-ref');if(!p)return;
 var on=open===undefined?p.style.display!=='flex':!!open;
 p.style.display=on?'flex':'none';th();
 document.documentElement.classList.toggle('st-refon',on);
 document.querySelectorAll('[data-st=ref],#rf,#st-br').forEach(function(x){x.setAttribute('aria-pressed',on?'true':'false')});
}
/* any button with data-st="calc" or data-st="ref" works the same on every page; links to desmos.com/calculator open the docked calculator instead of a new tab */
document.addEventListener('click',function(e){
 var t=e.target;if(!t||!t.closest)return;
 var a=t.closest('a[href*="desmos.com/calculator"]');
 if(a){e.preventDefault();e.stopPropagation();openCalc(true);return}
 var b=t.closest('[data-st]');
 if(b){e.preventDefault();var c=document.getElementById('st-calc');if(b.dataset.st==='calc')openCalc(!c||c.style.display!=='flex');else if(b.dataset.st==='ref')toggleRef()}
},true);
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',function(){mk();th()});else{mk();th()}
window.addEventListener('storage',th);window.addEventListener('focus',th);
window.__stRef={open:function(){toggleRef(true)},close:function(){toggleRef(false)},toggle:function(){toggleRef()},isOpen:function(){var p=document.getElementById('st-ref');return !!p&&p.style.display==='flex'}};
window.__stCalc={open:function(){openCalc(true)},close:function(){openCalc(false)},isOpen:function(){var c=document.getElementById('st-calc');return !!c&&c.style.display==='flex'},toggle:function(){var c=document.getElementById('st-calc');if(c)openCalc(c.style.display!=='flex')}};
})();
