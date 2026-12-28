(function(){
var box=document.getElementById('buscar'),inp=document.getElementById('q'),res=document.getElementById('res'),btn=document.querySelector('.lupa'),data=null;
if(!box||!btn)return;
function nc(c){return c.normalize('NFD').charAt(0).toLowerCase()}
function norm(s){var o='';for(var i=0;i<s.length;i++)o+=nc(s.charAt(i));return o}
function load(cb){if(data)return cb();fetch('buscador-indice.json').then(function(r){return r.json()}).then(function(d){data=d;cb()}).catch(function(){res.innerHTML='<li>No se pudo cargar el buscador.</li>'})}
function esc(s){return s.replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function terms(q){return norm(q).split(/\s+/).filter(function(x){return x.length>1})}
function search(){var q=inp.value.trim(),ts=terms(q);res.innerHTML='';if(!ts.length)return;
 var out=[];data.forEach(function(e){var n=norm(e.s+' '+e.t),sc=0;for(var i=0;i<ts.length;i++){var k=n.split(ts[i]).length-1;if(!k)return;sc+=k}out.push([sc,e])});
 out.sort(function(a,b){return b[0]-a[0]});
 if(!out.length){res.innerHTML='<li>Sin resultados para «'+esc(q)+'».</li>';return}
 out.slice(0,12).forEach(function(r){var e=r[1],n=norm(e.t),p=Math.max(0,n.indexOf(ts[0])-40),sn=esc(e.t.substr(p,150));
  var li=document.createElement('li');li.innerHTML='<a href="'+e.u+'?q='+encodeURIComponent(q)+(e.a?'#'+e.a:'')+'">'+esc(e.s)+'</a><small>'+esc(e.p)+'</small>'+(p?'…':'')+sn+'…';res.appendChild(li)})}
function open_(){box.classList.add('on');inp.focus();load(search)}
function close_(){box.classList.remove('on')}
btn.addEventListener('click',open_);
box.addEventListener('click',function(e){if(e.target===box)close_()});
document.addEventListener('keydown',function(e){if(e.key==='Escape')close_()});
inp.addEventListener('input',function(){load(search)});
// resaltado al llegar con ?q=
var m=location.search.match(/[?&]q=([^&]*)/);
if(m){var ts=terms(decodeURIComponent(m[1].replace(/\+/g,' '))),main=document.querySelector('main'),marks=[];
 if(main&&ts.length){var w=document.createTreeWalker(main,NodeFilter.SHOW_TEXT),nodes=[],x;while(x=w.nextNode())nodes.push(x);
  nodes.forEach(function(nd){var s=nd.nodeValue,n=norm(s),ranges=[];
   ts.forEach(function(t){var i=-1;while((i=n.indexOf(t,i+1))>-1)ranges.push([i,i+t.length])});
   if(!ranges.length)return;ranges.sort(function(a,b){return a[0]-b[0]});
   var merged=[];ranges.forEach(function(r){var l=merged[merged.length-1];if(l&&r[0]<=l[1])l[1]=Math.max(l[1],r[1]);else merged.push(r)});
   var f=document.createDocumentFragment(),pos=0;
   merged.forEach(function(r){f.appendChild(document.createTextNode(s.slice(pos,r[0])));var mk=document.createElement('mark');mk.textContent=s.slice(r[0],r[1]);f.appendChild(mk);marks.push(mk);pos=r[1]});
   f.appendChild(document.createTextNode(s.slice(pos)));nd.parentNode.replaceChild(f,nd)});
  if(marks.length){var cur=-1,bar=document.createElement('div');bar.id='hits';
   bar.innerHTML='<span></span><button type="button" aria-label="Anterior">↑</button><button type="button" aria-label="Siguiente">↓</button><button type="button" aria-label="Quitar marcas">✕</button>';document.body.appendChild(bar);
   var lab=bar.querySelector('span'),bs=bar.querySelectorAll('button');
   function go(d){if(marks[cur])marks[cur].classList.remove('on');cur=(cur+d+marks.length)%marks.length;marks[cur].classList.add('on');marks[cur].scrollIntoView({block:'center'});lab.textContent=(cur+1)+' de '+marks.length}
   bs[0].onclick=function(){go(-1)};bs[1].onclick=function(){go(1)};
   bs[2].onclick=function(){marks.forEach(function(k){k.replaceWith(document.createTextNode(k.textContent))});bar.remove()};
   go(1)}}}
})();
