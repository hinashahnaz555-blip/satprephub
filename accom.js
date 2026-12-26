/* SAT Hub accommodations, styled like the Bluebook "Accommodations and Supports" screen. Shared by all test pages. */
(function(){
  var KEY='sathub_accom';
  var DEF={on:false,rs:'',rc:2.5,ms:'',mc:2.5,eb:false,xb:false,pause:false,rl:false,read:false,hide:false,rate:1};
  function raw(){
    var o={};try{o=JSON.parse(localStorage.getItem(KEY)||'{}')}catch(e){}
    if(!('rs' in o)&&('m' in o)){ /* migrate the older single-multiplier format */
      var m=o.m,k=m===1?'':m===1.5?'h':m===2?'d':m===0?'u':'x';
      o.rs=k;o.ms=k;if(k==='x'){o.rc=m;o.mc=m}
      o.on=(m!==1||!!o.pause||!!o.read);delete o.m}
    return Object.assign({},DEF,o)}
  function put(o){try{localStorage.setItem(KEY,JSON.stringify(o))}catch(e){}}
  function val(k,c){return k==='h'?1.5:k==='d'?2:k==='x'?(c>=1?c:2.5):k==='u'?0:1}
  /* effective settings: everything is off when the toggle is off */
  function get(){var o=raw();if(o.on)return o;return Object.assign({},o,{rs:'',ms:'',eb:false,xb:false,pause:false,rl:false,read:false})}
  var A={
    get:get,raw:raw,
    /* multiplier for a section: 'r' = Reading and Writing, 'm' = Math. 1 = normal, 0 = untimed */
    m:function(sub){var o=get();return sub==='m'?val(o.ms,o.mc):val(o.rs,o.rc)},
    /* scale a time limit in seconds. Untimed returns 0 (callers treat 0 as no limit). */
    t:function(sec,sub){var m=A.m(sub);return m===0?0:Math.round(sec*m)},
    label:function(){var r=A.m('r'),m=A.m('m');function f(x){return x===0?'Untimed':x===1?'1x':x+'x'}
      if(r===1&&m===1)return 'Standard time';if(r===m)return f(r)+' time';return 'R '+f(r)+' · M '+f(m)},
    speak:function(text){
      if(!window.speechSynthesis){alert('Your browser cannot read aloud.');return}
      window.speechSynthesis.cancel();if(!text)return;
      var parts=String(text).replace(/\s+/g,' ').match(/[^.!?]{1,220}[.!?]?/g)||[text];
      parts.forEach(function(p){var u=new SpeechSynthesisUtterance(p);u.rate=get().rate||1;u.lang='en-US';window.speechSynthesis.speak(u)})
    },
    stop:function(){if(window.speechSynthesis)window.speechSynthesis.cancel()},
    open:function(){
      var s=raw(),old=document.getElementById('acc-dlg');if(old)old.remove();
      var d=document.createElement('div');d.id='acc-dlg';
      d.style.cssText='position:fixed;inset:0;background:#fafafa;z-index:99999;overflow:auto;font:16px/1.5 Roboto,system-ui,sans-serif;color:#14161f';
      var css='<style>#acc-dlg .ac-card{background:#fff;max-width:560px;margin:24px auto;border-radius:14px;box-shadow:0 2px 12px rgba(0,0,0,.12);padding:26px 28px}'+
      '#acc-dlg h2{margin:0 0 10px;font-size:22px}#acc-dlg h3{margin:22px 0 8px;font-size:17px}'+
      '#acc-dlg select{width:100%;padding:16px 14px;font:inherit;font-size:18px;border:1px solid #8a8f9c;border-radius:12px;background:#fff;color:#14161f}'+
      '#acc-dlg select:focus,#acc-dlg input[type=number]:focus{outline:none;border:2px solid #3347c8}'+
      '#acc-dlg .ac-lab{font-weight:700;margin:18px 0 6px;display:flex;align-items:center;gap:10px}'+
      '#acc-dlg .ac-row{display:flex;align-items:center;gap:12px;margin:12px 0}'+
      '#acc-dlg .ac-row input[type=checkbox]{width:34px;height:34px;border:2px solid #8a8f9c;border-radius:8px;accent-color:#3347c8;flex:none}'+
      '#acc-dlg .ac-i{display:inline-flex;align-items:center;justify-content:center;width:22px;height:22px;border:2px solid #3347c8;border-radius:50%;color:#3347c8;font:700 13px system-ui;background:#fff;cursor:pointer;padding:0;flex:none}'+
      '#acc-dlg .ac-info{display:none;margin:-4px 0 8px 46px;padding:8px 10px;background:#eef0fb;border-radius:8px;font-size:14px;color:#2b2f45}'+
      '#acc-dlg .ac-sw{position:relative;width:72px;height:36px;flex:none}#acc-dlg .ac-sw input{opacity:0;width:100%;height:100%;position:absolute;margin:0;cursor:pointer;z-index:2}'+
      '#acc-dlg .ac-sw span{position:absolute;inset:0;border-radius:36px;background:#b9bdcb;transition:.15s}#acc-dlg .ac-sw span:before{content:"";position:absolute;left:4px;top:4px;width:28px;height:28px;border-radius:50%;background:#fff;transition:.15s}'+
      '#acc-dlg .ac-sw input:checked+span{background:#3347c8}#acc-dlg .ac-sw input:checked+span:before{transform:translateX(36px)}'+
      '#acc-dlg .ac-btn{padding:14px 34px;border:0;border-radius:40px;background:#3347c8;color:#fff;font:700 18px Roboto,system-ui,sans-serif;cursor:pointer}'+
      '#acc-dlg .ac-off{opacity:.45;pointer-events:none}#acc-dlg .ac-ex{margin:8px 0 0;font-size:14px;background:#f3f4fa;padding:8px 10px;border-radius:8px}'+
      '#acc-dlg .ac-cu{margin-top:8px;font-size:14px}#acc-dlg input[type=number]{width:90px;padding:6px;border:1px solid #8a8f9c;border-radius:8px;font:inherit}</style>';
      function info(id,txt){return '<button type="button" class="ac-i" data-i="'+id+'" aria-label="More information">i</button>'}
      function infoBox(id,txt){return '<div class="ac-info" id="ac-info-'+id+'">'+txt+'</div>'}
      function sel(id,sec,cur){return '<select id="'+id+'"><option value="">Select</option><option value="h"'+(cur==='h'?' selected':'')+'>'+sec+': Up to Time and one-half (+50%)</option><option value="d"'+(cur==='d'?' selected':'')+'>'+sec+': Up to Double time (+100%)</option><option value="x"'+(cur==='x'?' selected':'')+'>'+sec+': Up to More than double time (&gt;+100%)</option><option value="u"'+(cur==='u'?' selected':'')+'>Practice only: Untimed (the clock counts up)</option></select><div class="ac-cu" id="'+id+'-cu" style="display:'+(cur==='x'?'block':'none')+'">Times the normal time (more than 2): <input type="number" id="'+id+'-c" min="2.1" max="5" step="0.1" value="'+(id==='ac-rs'?s.rc:s.mc)+'"></div>'}
      function chk(id,label,on,infoId){return '<div class="ac-row"><input type="checkbox" id="'+id+'"'+(on?' checked':'')+'><label for="'+id+'">'+label+'</label>'+info(infoId)+'</div>'+infoBox(infoId,INFO[infoId])}
      var INFO={rd:'Adds extra minutes to every Reading and Writing module. Pick the amount you would have on test day.',
        md:'Adds extra minutes to every Math module. It can be different from Reading and Writing.',
        eb:'Adds a short 5 minute extra break between the two modules of each section (Bluebook full test page).',
        xb:'Makes the main break between Reading and Writing and Math longer: 20 minutes instead of 10 (Bluebook full test page).',
        bn:'Shows a Break / Pause button during a timed test. The clock stops while you rest and starts again when you press Resume.',
        rl:'Shows graphs and figures as bold black and white pictures with strong lines. (On the real test, raised line drawings are printed pages for blind students. This is a close screen version.)',
        tts:'Adds a Listen button that reads the question text aloud. It works on the question banks that show text. Test pages that show questions as pictures cannot be read by the browser.'};
      var h=css+'<div class="ac-card"><h2>Accommodations and Supports</h2>'+
      '<div class="ac-row" style="justify-content:flex-start"><span>I will be testing with accommodations</span><label class="ac-sw"><input type="checkbox" id="acc-on"'+(s.on?' checked':'')+'><span></span></label></div>'+
      '<p style="font-size:14px;line-height:2;margin:14px 0"><b>Note:</b> This is a practice setting that is saved on this device. It applies to the next module or test you start. A test that is already running keeps its old time.</p>'+
      '<div id="ac-body" class="'+(s.on?'':'ac-off')+'">'+
      '<div class="ac-lab">Reading: Extended Time '+info('rd')+'</div>'+infoBox('rd',INFO.rd)+sel('ac-rs','Reading',s.rs)+
      '<div class="ac-lab">Math: Extended Time '+info('md')+'</div>'+infoBox('md',INFO.md)+sel('ac-ms','Math',s.ms)+
      '<div class="ac-ex" id="acc-ex"></div>'+
      '<h3>Breaks</h3>'+chk('acc-eb','Extra Breaks',s.eb,'eb')+chk('acc-xb','Extended Breaks',s.xb,'xb')+chk('acc-p','Breaks as Needed',s.pause,'bn')+
      '<h3>Other</h3>'+chk('acc-rl','Raised Line Drawings',s.rl,'rl')+chk('acc-r','Text-to-Speech for Entire Digital Test (Embedded)',s.read,'tts')+
      '<div style="margin:2px 0 0 46px;font-size:14px">Reading speed: <select id="acc-s" style="width:auto;padding:6px 8px;font-size:14px;border-radius:8px"><option value="0.7">Slow</option><option value="0.85">A bit slow</option><option value="1">Normal</option><option value="1.2">Fast</option></select></div>'+
      '</div>'+
      '<h3>Hub extra</h3><div class="ac-row"><input type="checkbox" id="acc-h"'+(s.hide?' checked':'')+'><label for="acc-h">Hide the clock (less stress)</label></div>'+
      '<div style="margin-top:22px;text-align:right"><button class="ac-btn" id="acc-x">Done</button></div></div>';
      d.innerHTML=h;document.body.appendChild(d);
      var q=function(i){return d.querySelector(i)};
      function save(f){var o=raw();f(o);put(o);A.apply();A.badge();ex();document.dispatchEvent(new Event('acc-change'))}
      function ex(){var r=A.m('r'),m=A.m('m');
        q('#acc-ex').innerHTML=!raw().on?'Accommodations are off. All tests use the normal time.':'Reading &amp; Writing module: <b>'+(r===0?'untimed':Math.round(32*r*10)/10+' min')+'</b> (normal 32). Math module: <b>'+(m===0?'untimed':Math.round(35*m*10)/10+' min')+'</b> (normal 35).'}
      d.querySelectorAll('.ac-i').forEach(function(b){b.onclick=function(){var x=q('#ac-info-'+b.dataset.i);x.style.display=x.style.display==='block'?'none':'block'}});
      q('#acc-on').onchange=function(){var on=this.checked;save(function(o){o.on=on});q('#ac-body').className=on?'':'ac-off'};
      [['ac-rs','rs','rc'],['ac-ms','ms','mc']].forEach(function(a){
        q('#'+a[0]).onchange=function(){var v=this.value;q('#'+a[0]+'-cu').style.display=v==='x'?'block':'none';save(function(o){o[a[1]]=v})};
        q('#'+a[0]+'-c').onchange=function(){var v=parseFloat(this.value);if(!(v>=2.1&&v<=5)){alert('Type a number from 2.1 to 5');v=2.5;this.value=v}save(function(o){o[a[2]]=v})}});
      q('#acc-eb').onchange=function(){var v=this.checked;save(function(o){o.eb=v})};
      q('#acc-xb').onchange=function(){var v=this.checked;save(function(o){o.xb=v})};
      q('#acc-p').onchange=function(){var v=this.checked;save(function(o){o.pause=v})};
      q('#acc-rl').onchange=function(){var v=this.checked;save(function(o){o.rl=v})};
      q('#acc-r').onchange=function(){var v=this.checked;save(function(o){o.read=v})};
      q('#acc-h').onchange=function(){var v=this.checked;save(function(o){o.hide=v})};
      q('#acc-s').value=String(s.rate||1);q('#acc-s').onchange=function(){var v=+this.value;save(function(o){o.rate=v})};
      q('#acc-x').onclick=function(){d.remove()};
      ex();
    },
    apply:function(){var st=document.getElementById('acc-style');if(!st){st=document.createElement('style');st.id='acc-style';document.head.appendChild(st)}
      var o=get(),c='';if(o.hide)c+='#tm{visibility:hidden!important}';
      if(o.rl)c+='img{filter:grayscale(1) contrast(1.9) brightness(.92)!important}';
      st.textContent=c},
    badge:function(){
      var b=document.getElementById('acc-badge');
      if(!b){b=document.createElement('button');b.id='acc-badge';b.type='button';
        b.style.cssText='position:fixed;right:10px;bottom:10px;z-index:9999;padding:7px 12px;border:2px solid #14161f;border-radius:999px;background:#fff;color:#14161f;font:600 13px system-ui,sans-serif;cursor:pointer;box-shadow:0 2px 8px rgba(0,0,0,.2)';
        b.onclick=A.open;document.body.appendChild(b)}
      var on=raw().on;
      b.textContent=(on?'⏱ '+A.label()+' · ':'⏱ ')+'Accommodations';
      b.style.background=(on&&(A.m('r')!==1||A.m('m')!==1))?'#fff7d6':'#fff';
    }
  };

  /* Listen button on text-based question cards (question banks) */
  function listenScan(){
    if(!get().read){var o=document.getElementById('acc-listen');if(o)o.remove();return}
    var card=null;document.querySelectorAll('.card .ch').forEach(function(h){if(/^\s*QUESTION/i.test(h.textContent))card=h.parentNode});
    var ex=document.getElementById('acc-listen');
    if(!card){if(ex)ex.remove();return}
    if(ex&&ex.__card===card)return;
    if(ex)ex.remove();A.stop();
    var b=document.createElement('button');b.id='acc-listen';b.type='button';b.__card=card;b.textContent='🔊 Listen';
    b.style.cssText='margin:8px 12px;padding:7px 14px;border:2px solid #14161f;border-radius:8px;background:#fff;color:#14161f;cursor:pointer;font:600 14px system-ui,sans-serif';
    var on=false;
    b.onclick=function(){if(on){A.stop();on=false;b.textContent='🔊 Listen';return}
      var c=card.cloneNode(true);c.querySelectorAll('.ch,button,#acc-listen,script,style').forEach(function(n){n.remove()});
      on=true;b.textContent='⏹ Stop';A.speak(c.innerText||c.textContent);
      var t=setInterval(function(){if(!window.speechSynthesis.speaking){clearInterval(t);on=false;b.textContent='🔊 Listen'}},500)};
    var h=card.querySelector('.ch');h.parentNode.insertBefore(b,h.nextSibling)}
  function startScan(){var t=null;new MutationObserver(function(){clearTimeout(t);t=setTimeout(listenScan,150)}).observe(document.body,{childList:true,subtree:true});document.addEventListener('acc-change',listenScan);listenScan()}
  if(document.body)startScan();else document.addEventListener('DOMContentLoaded',startScan);
  window.ACC=A;
  function init(){A.apply();A.badge()}
  if(document.body)init();else document.addEventListener('DOMContentLoaded',init);
})();
