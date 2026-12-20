/* Report a problem: saves a note on this device. The home page lists all notes. */
(function(){
if(window.__satReport)return;window.__satReport=1;
var K='sat_reports';
function load(){try{return JSON.parse(localStorage.getItem(K)||'[]')}catch(e){return[]}}
function save(a){try{localStorage.setItem(K,JSON.stringify(a.slice(-300)))}catch(e){}}
function ctx(){
  var t=(document.body.innerText||'');var m=t.match(/\bID\s+([A-Za-z0-9]{5,12})\b/);if(m)return m[1];
  var c=document.querySelector('.qh .chip');if(c&&/Q\d+/.test(c.textContent))return c.textContent.trim();
  return '';
}
var css=document.createElement('style');
css.textContent='#rpb{position:fixed;left:14px;bottom:14px;z-index:9000;border:1.5px solid #111;background:#fff;color:#111;border-radius:20px;padding:7px 13px;font:600 13px system-ui,Arial,sans-serif;cursor:pointer;opacity:.85}#rpb:hover{opacity:1}'+
'#rpm{position:fixed;inset:0;background:rgba(0,0,0,.45);z-index:9100;display:none;align-items:center;justify-content:center;padding:14px}#rpm.on{display:flex}'+
'#rpm .bx{background:#fff;color:#111;border-radius:10px;padding:16px;max-width:460px;width:100%;font:15px/1.45 system-ui,Arial,sans-serif}#rpm textarea{width:100%;height:110px;font:inherit;padding:8px;border:1.5px solid #999;border-radius:6px}#rpm .r{display:flex;gap:8px;margin-top:10px;justify-content:flex-end}#rpm button{font:700 13px system-ui,Arial;border:1.5px solid #111;background:#fff;color:#111;padding:7px 14px;border-radius:6px;cursor:pointer}#rpm button.p{background:#1b4fd8;border-color:#1b4fd8;color:#fff}';
document.head.appendChild(css);
var b=document.createElement('button');b.id='rpb';b.type='button';b.textContent='Report a problem';
var m=document.createElement('div');m.id='rpm';m.innerHTML='<div class="bx"><b>Report a problem</b><p style="margin:6px 0;font-size:13px;color:#555" id="rpc"></p><textarea id="rpt" placeholder="What is wrong? For example: the answer is wrong, the picture is cut, the skill is wrong."></textarea><div class="r"><button type="button" id="rpx">Cancel</button><button type="button" class="p" id="rps">Save report</button></div></div>';
document.body.appendChild(b);document.body.appendChild(m);
function pageName(){var p=location.pathname.replace(/\/$/,'').split('/').slice(-2).join('/');return p||'home'}
b.onclick=function(){var c=ctx();m.dataset.q=c;document.getElementById('rpc').textContent='Page: '+pageName()+(c?' · Question: '+c:'');document.getElementById('rpt').value='';m.classList.add('on');document.getElementById('rpt').focus()};
document.getElementById('rpx').onclick=function(){m.classList.remove('on')};
m.onclick=function(e){if(e.target===m)m.classList.remove('on')};
document.getElementById('rps').onclick=function(){
  var n=document.getElementById('rpt').value.trim();if(!n){alert('Write a short note first.');return}
  var a=load();a.push({t:Date.now(),page:pageName(),hash:location.hash,q:m.dataset.q||'',note:n});save(a);m.classList.remove('on');
  b.textContent='Saved. See it on the home page';setTimeout(function(){b.textContent='Report a problem'},2500);
};
})();

/* Downloads inside the Claude artifact viewer need the 'downloads' capability. Outside it, normal downloads are untouched. */
(function(){
  var D=null,orig=HTMLAnchorElement.prototype.click;
  function isFile(a){return a&&a.download&&/^(blob:|data:)/.test(a.href||'')}
  function go(a){fetch(a.href).then(function(r){return r.blob()}).then(function(b){return D.save({filename:a.download,data:b})}).catch(function(e){if(e&&e.code==='declined')return;alert('This file could not be saved here. Open the site in a normal browser to download it.')})}
  HTMLAnchorElement.prototype.click=function(){if(D&&isFile(this)){go(this);return}return orig.apply(this,arguments)};
  document.addEventListener('click',function(e){var a=e.target.closest&&e.target.closest('a[download]');if(D&&isFile(a)){e.preventDefault();go(a)}},true);
  try{if(window.claude&&claude.use)claude.use('downloads').then(function(d){D=d||null}).catch(function(){})}catch(e){}
})();
