/* SAT Hub accommodations: extra time, untimed, pause, hide clock, read aloud. Shared by all test pages. */
(function(){
  var KEY='sathub_accom', DEF={m:1,pause:false,hide:false,read:false,rate:1};
  function get(){try{var o=JSON.parse(localStorage.getItem(KEY)||'{}');return Object.assign({},DEF,o)}catch(e){return Object.assign({},DEF)}}
  function put(o){try{localStorage.setItem(KEY,JSON.stringify(o))}catch(e){}}
  var A={
    get:get,
    /* multiplier: 1 = normal, 0 = untimed */
    m:function(){var v=get().m;return v===0?0:(v>0?v:1)},
    /* scale a time limit in seconds. Untimed returns 0 (callers treat 0 as no limit). */
    t:function(sec){var m=A.m();return m===0?0:Math.round(sec*m)},
    label:function(){var m=A.m();return m===0?'Untimed':m===1?'Standard time':m+'x time'},
    speak:function(text){
      if(!window.speechSynthesis){alert('Your browser cannot read aloud.');return}
      window.speechSynthesis.cancel();if(!text)return;
      var parts=String(text).replace(/\s+/g,' ').match(/[^.!?]{1,220}[.!?]?/g)||[text];
      parts.forEach(function(p){var u=new SpeechSynthesisUtterance(p);u.rate=get().rate||1;u.lang='en-US';window.speechSynthesis.speak(u)})
    },
    stop:function(){if(window.speechSynthesis)window.speechSynthesis.cancel()},
    open:function(){
      var s=get(),old=document.getElementById('acc-dlg');if(old)old.remove();
      var d=document.createElement('div');d.id='acc-dlg';
      d.style.cssText='position:fixed;inset:0;background:rgba(0,0,0,.5);z-index:99999;display:flex;align-items:center;justify-content:center;padding:14px;font:15px/1.5 system-ui,sans-serif';
      var opts=[[1,'Standard (1x)'],[1.25,'1.25x'],[1.5,'1.5x (time and a half)'],[2,'2x (double time)'],[2.5,'2.5x'],[3,'3x'],[0,'Untimed (no limit, clock counts up)']];
      var cur=opts.some(function(o){return o[0]===s.m});
      var h='<div style="background:#fff;color:#14161f;max-width:520px;width:100%;max-height:92vh;overflow:auto;border:2px solid #14161f;border-radius:10px;padding:18px">'+
      '<h2 style="margin:0 0 4px;font-size:20px">Accommodations</h2><p style="margin:0 0 12px;color:#565b6e;font-size:14px">Saved on this device. They apply to the next module or test you start. A test already running keeps its old time.</p>'+
      '<h3 style="margin:10px 0 6px;font-size:16px">Extra time</h3><div id="acc-m" style="display:flex;flex-wrap:wrap;gap:8px">'+
      opts.map(function(o){return '<button data-m="'+o[0]+'" style="padding:8px 12px;border:2px solid #14161f;border-radius:8px;background:'+(s.m===o[0]?'#1d4ed8':'#fff')+';color:'+(s.m===o[0]?'#fff':'#14161f')+';cursor:pointer;font:inherit">'+o[1]+'</button>'}).join('')+'</div>'+
      '<div style="margin-top:8px;font-size:14px">Custom: <input id="acc-c" type="number" min="1" max="5" step="0.05" value="'+(cur?'':s.m)+'" placeholder="e.g. 1.75" style="width:90px;padding:5px"> times the normal time <button id="acc-cs" style="padding:5px 10px;border:2px solid #14161f;border-radius:8px;background:#fff;cursor:pointer;font:inherit">Set</button></div>'+
      '<p id="acc-ex" style="margin:8px 0 0;font-size:14px;background:#f3f4fa;padding:8px;border-radius:6px"></p>'+
      '<h3 style="margin:14px 0 6px;font-size:16px">Other options</h3>'+
      '<label style="display:block;margin:6px 0"><input type="checkbox" id="acc-p"> Allow pause during timed tests (stop the clock)</label>'+
      '<label style="display:block;margin:6px 0"><input type="checkbox" id="acc-h"> Hide the clock (less stress)</label>'+
      '<label style="display:block;margin:6px 0"><input type="checkbox" id="acc-r"> Show "Listen" (read aloud) button where the question is text</label>'+
      '<div style="margin:6px 0;font-size:14px">Reading speed: <select id="acc-s" style="padding:4px"><option value="0.7">Slow</option><option value="0.85">A bit slow</option><option value="1">Normal</option><option value="1.2">Fast</option></select></div>'+
      '<p style="margin:8px 0 0;font-size:13px;color:#565b6e">Listen works on the question banks that show text (Reading &amp; Writing and Math banks). The Bluebook and full-exam pages show questions as pictures, so a browser cannot read them aloud. On those pages use your device screen reader or "Speak screen".</p>'+
      '<div style="margin-top:14px;text-align:right"><button id="acc-x" style="padding:9px 16px;border:2px solid #14161f;border-radius:8px;background:#1d4ed8;color:#fff;cursor:pointer;font:inherit">Done</button></div></div>';
      d.innerHTML=h;document.body.appendChild(d);
      var q=function(i){return d.querySelector(i)};
      function ex(){var m=get().m;q('#acc-ex').innerHTML=m===0?'<b>Untimed.</b> There is no limit. The clock counts up so you can see how long you take.':'<b>'+(m===1?'Standard':m+'x')+'.</b> Reading &amp; Writing module: <b>'+Math.round(32*m*10)/10+' min</b> (normal 32). Math module: <b>'+Math.round(35*m*10)/10+' min</b> (normal 35). Per question in sets: about <b>'+Math.round(71*m)+' s</b> reading, <b>'+Math.round(95*m)+' s</b> math.'}
      function set(v){var o=get();o.m=v;put(o);d.querySelectorAll('#acc-m button').forEach(function(b){var on=(+b.dataset.m===v);b.style.background=on?'#1d4ed8':'#fff';b.style.color=on?'#fff':'#14161f'});ex();A.badge()}
      d.querySelectorAll('#acc-m button').forEach(function(b){b.onclick=function(){q('#acc-c').value='';set(+b.dataset.m)}});
      q('#acc-cs').onclick=function(){var v=parseFloat(q('#acc-c').value);if(!(v>=1&&v<=5)){alert('Type a number from 1 to 5');return}set(v)};
      q('#acc-p').checked=s.pause;q('#acc-h').checked=s.hide;q('#acc-r').checked=s.read;q('#acc-s').value=String(s.rate||1);
      q('#acc-p').onchange=function(){var o=get();o.pause=this.checked;put(o)};
      q('#acc-h').onchange=function(){var o=get();o.hide=this.checked;put(o);A.apply()};
      q('#acc-r').onchange=function(){var o=get();o.read=this.checked;put(o);A.badge();document.dispatchEvent(new Event('acc-change'))};
      q('#acc-s').onchange=function(){var o=get();o.rate=+this.value;put(o)};
      q('#acc-x').onclick=function(){d.remove()};d.onclick=function(e){if(e.target===d)d.remove()};
      ex();
    },
    apply:function(){var st=document.getElementById('acc-style');if(!st){st=document.createElement('style');st.id='acc-style';document.head.appendChild(st)}
      st.textContent=get().hide?'#tm{visibility:hidden!important}':''},
    badge:function(){
      var b=document.getElementById('acc-badge');
      if(!b){b=document.createElement('button');b.id='acc-badge';b.type='button';
        b.style.cssText='position:fixed;right:10px;bottom:10px;z-index:9999;padding:7px 12px;border:2px solid #14161f;border-radius:999px;background:#fff;color:#14161f;font:600 13px system-ui,sans-serif;cursor:pointer;box-shadow:0 2px 8px rgba(0,0,0,.2)';
        b.onclick=A.open;document.body.appendChild(b)}
      b.textContent='⏱ '+A.label()+' · Accommodations';
      b.style.background=A.m()===1?'#fff':'#fff7d6';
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
