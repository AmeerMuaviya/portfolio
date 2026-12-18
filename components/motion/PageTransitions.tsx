// Parser-blocking head script: registers pageswap/pagereveal before the first frame
// so cross-document view transitions name only the active project card and page.
const script = `(function(){
var named=[];
function setName(el,v){if(el){el.style.viewTransitionName=v;named.push(el);}}
function clear(){while(named.length)named.pop().style.viewTransitionName="";}
function addType(vt,t){try{if(vt&&vt.types&&vt.types.add)vt.types.add(t);}catch(e){}}
function pathOf(u){try{return new URL(u,location.href).pathname;}catch(e){return"";}}
function slugOf(p){var m=/^\\/projects\\/([^/]+)\\/?$/.exec(p);return m?m[1]:"";}
function nameCard(slug,vis){
  var c=document.getElementById(slug);
  if(!c||!c.hasAttribute("data-card")||c.hasAttribute("data-covered"))return false;
  var h=c.querySelector("h3"),s=h&&h.querySelector("span"),i=h&&h.previousElementSibling;
  if(!s)return false;
  if(vis){
    var r=s.getBoundingClientRect();
    if((r.width===0&&r.height===0)||r.bottom<=0||r.top>=innerHeight||r.right<=0||r.left>=innerWidth)return false;
  }
  setName(s,"project-name");setName(i,"project-icon");return true;
}
function nameDetail(){
  var h=document.getElementById("name"),s=h&&h.querySelector("span"),i=h&&h.querySelector("svg");
  if(!s)return false;
  setName(s,"project-name");setName(i,"project-icon");return true;
}
function pagerDir(path,rev){
  var p=document.querySelector("nav[data-pager]");if(!p)return"";
  var a=p.querySelector('a[data-dir="previous"]'),b=p.querySelector('a[data-dir="next"]');
  if(a&&pathOf(a.href)===path)return rev?"forward":"back";
  if(b&&pathOf(b.href)===path)return rev?"back":"forward";
  return"";
}
addEventListener("pageswap",function(e){try{
  var vt=e&&e.viewTransition,to=e&&e.activation&&e.activation.entry&&e.activation.entry.url;
  if(!vt||!to)return;
  var fp=location.pathname,tp=pathOf(to),fs=slugOf(fp),ts=slugOf(tp);
  if(fp==="/"&&ts){if(nameCard(ts,false))addType(vt,"to-project");}
  else if(fs&&tp==="/"){if(nameDetail())addType(vt,"to-home");}
  else if(fs&&ts&&fs!==ts){var d=pagerDir(tp,false);if(d)addType(vt,d);}
  if(vt.finished)vt.finished.then(clear,clear);
}catch(err){}});
addEventListener("pagereveal",function(e){try{
  clear();
  var vt=e&&e.viewTransition,act=window.navigation&&navigation.activation,from=act&&act.from&&act.from.url;
  if(!vt||!from)return;
  var fp=pathOf(from),tp=location.pathname,fs=slugOf(fp),ts=slugOf(tp);
  if(fp==="/"&&ts){if(nameDetail())addType(vt,"to-project");}
  else if(tp==="/"&&fs){addType(vt,"to-home");nameCard(fs,true);}
  else if(fs&&ts&&fs!==ts){var d=pagerDir(fp,true);if(d)addType(vt,d);}
  if(vt.finished)vt.finished.then(clear,clear);
}catch(err){}});
addEventListener("pageshow",function(e){if(e&&e.persisted)clear();});
})();`;

export function PageTransitions() {
  return <script dangerouslySetInnerHTML={{ __html: script }} />;
}
