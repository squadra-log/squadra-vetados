
var LOGO = "img/logo.svg";
var ICON = "img/icono.svg";
var MES = ["ene","feb","mar","abr","may","jun","jul","ago","sep","oct","nov","dic"];
var COLORS = ["#5B6170","#7A5C48","#3F5E73","#6B5B7A","#4F6B57","#7A4F55","#55606B","#6E6448","#45566E","#5E6E4A","#6A4E6E","#4D5F70"];
function iso(d){return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0")}
var TODAY = iso(new Date());
function parse(s){var p=s.split("-");return new Date(+p[0],+p[1]-1,+p[2])}
function fmt(s){if(!s)return "—";var d=parse(s);return String(d.getDate()).padStart(2,"0")+" "+MES[d.getMonth()]+" "+d.getFullYear()}
function addMonths(s,m){var d=parse(s);var day=d.getDate();d.setDate(1);d.setMonth(d.getMonth()+m);var last=new Date(d.getFullYear(),d.getMonth()+1,0).getDate();d.setDate(Math.min(day,last));return iso(d)}
function nm(p){return p.name&&p.name.trim()?p.name:"Vetado el "+fmt(last(p).desde)}
function named(p){return !!(p.name&&p.name.trim())}
function faceTxt(p){return p.thumb?"":(p.name&&p.name.trim()?esc(ini(p.name)):IC.person)}
function span(n){n=Math.abs(n);if(n===0)return "hoy";if(n===1)return "1 día";if(n<14)return n+" días";if(n<60){var w=Math.round(n/7);return w+(w===1?" semana":" semanas")}var m=Math.round(n/30.4);if(m<12)return m+(m===1?" mes":" meses");var y=Math.floor(n/365),r=Math.round((n-y*365)/30.4);return y+(y===1?" año":" años")+(r?" y "+r+(r===1?" mes":" meses"):"")}
function norm(t){return String(t||"").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g,"").replace(/\s+/g," ").trim()}
function days(a,b){return Math.round((parse(b)-parse(a))/864e5)}
function lugares(){var seen={},out=VENUES.slice();VENUES.forEach(function(x){seen[norm(x)]=1});S.people.forEach(function(p){p.vetos.forEach(function(v){var k=norm(v.lugar);if(k&&!seen[k]){seen[k]=1;out.push(v.lugar)}})});return '<datalist id="lugares">'+out.sort().map(function(x){return '<option value="'+esc(x)+'"></option>'}).join("")+'</datalist>'}
function esc(t){return String(t==null?"":t).replace(/[&<>"']/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]})}
function ini(n){return n.trim().split(/\s+/).slice(0,2).map(function(w){return w[0]}).join("").toUpperCase()}
var L = "";

function roleTag(c){return c.off?'<span class="tag r">Desactivada</span>':c.role==="supremo"?'<span class="tag" style="background:var(--gold);color:var(--goldtext)">Soporte</span>':c.role==="admin"?'<span class="tag" style="background:var(--navy);color:#fff">Admin</span>':'<span class="tag" style="background:var(--chip);color:var(--fg)">Consulta</span>'}
var S = {people:[],accounts:[],photoCache:{},ready:false,busy:"",offline:false,menu:false,me:null,share:false,acc:null,confirmDel:false,role:null,view:"start",tab:"vetados",q:"",id:null,photo:0,form:null,err:""};

function last(p){return p.vetos[p.vetos.length-1]}
var LOCALES=[
  {k:"solar",t:"Solar",full:"Solar"},
  {k:"sunsed",t:"Sunsed",full:"Sunsed"},
  {k:"tremenda",t:"Tremenda",full:"Tremenda"},
  {k:"delirio",t:"Delirio",full:"Delirio"},
  {k:"escobar",t:"Escobar",full:"Escobar"},
  {k:"once",t:"Once Once",full:"Once Once"},
  {k:"otros",t:"Otros",full:"Otros locales"}];
var DEFAULT_LOCALES=LOCALES.map(function(o){return {k:o.k,t:o.t}});
var VENUES=[];
function setLocales(list){
  var src=list&&list.length?list:DEFAULT_LOCALES;
  LOCALES=src.map(function(o){return {k:o.k,t:o.t,full:o.k==="otros"?"Otros locales":o.t}});
  VENUES=LOCALES.filter(function(o){return o.k!=="otros"}).map(function(o){return o.t});
  if(S.loc!=="todos"&&!LOCALES.some(function(o){return o.k===S.loc}))S.loc="todos";
}
setLocales(null);
var MESES=["Enero","Febrero","Marzo","Abril","Mayo","Junio","Julio","Agosto","Septiembre","Octubre","Noviembre","Diciembre"];
function locs(v){var l=v&&v.locales;if(!l||!l.length)return ["todos"];var out=[];l.forEach(function(k){(k==="trio"?["tremenda","delirio","escobar"]:[k]).forEach(function(x){if(out.indexOf(x)<0)out.push(x)})});return out}
function inLocal(p,k){if(k==="todos")return true;var l=locs(last(p));return l.indexOf("todos")>=0||l.indexOf(k)>=0}
function locText(v,short){var l=locs(v);if(l.indexOf("todos")>=0)return "Todos los locales";return l.map(function(k){var o=LOCALES.filter(function(x){return x.k===k})[0];return o?(short?o.t:o.full):k}).join(", ")}
var LOGOIMG={solar:"data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAEgAAABICAYAAABV7bNHAAAFgElEQVR42u2be2iVZRzHd3bRrZyma7W1ImlhZDdYkEFEC7OitJv+UVZ2IQ0poqJItAuEkV0giFCyWEZEZrQMSbtoJGRXJ1Fg1HBd1tjF5tp2pjvbzjl9n/y89vDybGl/7Kz2+8GHc973fd7ned7v+3t+v99zxhLZbDbPbHjLNwlMIBPIBDKBTCATyAQygcxMIBPIBDKBTCATyAQygcxMIBPIBDKBTCATyAQaB1Y4RuaRYC4TOU6JQRPooJ0m5okzxQmcaxbfiM1iT05n5/70nAMS4mxRLwazBy0tOiDNuQGxQczknlGfayIHf5svENeLJ0WF+ExsFNtEJ23KxGxxnThf/CZWiA0i/X/2IPdCbhRtol3cLaaN0P5YcZ/YR/sbRtuT3GCrpNM+cUC0i/3EgBTn3WeGoJkioBZxnDnC9zFTbBHFYqmoj3lWOvDd2e3iWfGHuFJ8f5ieesgPvLkmSAZFZPESMVUcjUcfJY4Xk0WpE2ikNTZAx91iq7hLnCUeEU+Jj8UEguzpsQntRfQmsYPzTpC54n7xgtd+AiK8zfF8Ucf4kT3AsnxDLCLB1IopYhNtJ9H/qeJEr4xx839F7Kb9anEp7QsQK5xeEegXsYoYUCrKue6UnS56xA9ijVggXhV3irViuXgsMEgGgdaLxaKaN/8FseV3HtKNlUS8/V6av4lY5IQeop0TcBYCuDm9L2bgmX2Ieg39JvDy3TyD6+cCxlpK9uzmmbO0bfZi4EPuvijNF6N4HzdEwdK5WYP4lc5SgfrlDDwg5OJOwKc5vgIR6xEnj+PVvJRzxTGcbxPv4BULEWgv917IMlvP/UXMw5UJF8deVBcv1XnneXx+Ij6FUpaWbzt4UfP/Ejb7t7mU2h8gKTrFZjFVLKL9EgLZJaIpG7ZGMUcUipdFRtTEAuESxo5bkoDut63h2ouiTOwUPaJC1IquWB8Zrg9xPEibTkgGnneeKBEfuRsiD/pZPENQHs7acM+4bWXZNQSuuaVwD6m8iv7bPe+5FQ8JFazOq28jWL/FZwdzqBjGa501EgIGvPi2kGVYT7waGuE5vwxV0i6SnxRwt3hMyQ8ssed4kJANIs5w/bll08uEQzGsl2WS9faO/1T9u7j0ROzcZAR6XuwUV4uTh7n/FjGNZHRoMJfWlnmN+mNpNsma/TDQ4S5iVypw7XPuiwLgZYzVQv8biTuzAwI50d4VH3jnqvCslliGc/ajWIkAI1kpWXQWfQzyoosDDpD2l9hKL3h2xR54gCDd451zD3ocdc0WvC8R8LApLM9dHNfyPc9Ly074i7wgvQdhXfmwzuuvls+GWM3kvOMnr66azktLkklDm+M+Ml4vfcwhc5WwTB93evjuWsRmcbL33V+CLYgY2b0MEE20nIEzsSWxnVjzHkK7ePUay6sPl45qpCRjpikjfK8qR7AUm9goNRexBelm/HyvDltHlgxZVNtF9hVe+zDH3zoKPcXXBFx8iMDay+AFFH5vet7UT/CMCsT2mPc1eTv018XN4g6KviwiuXm8xH4sjyWXjvWzmFTtap1W7nEFa6XXZhLxI/Lk7/jcToztQNRGBIo/bxS7VlCQLnCF4jLyfidLq5nGSUTIQNrbahR4pXv2CLYcM/CkMirjusO8L9pqtFMDNf3L35ui7DWRcweG+QnocpxmWy42q9ey8XQb0OWifIS2VeJR2raIuePl546r2MtVU3dsosJtpU0lVbGrZs9hSTxIMkiPhx/MHNWijurVr3wz3rG7tlackqt5JsbAP7NUsk+r8QpVF/++Jv235vTH8jH03z4FXqGWGfWl9B8QyP4uZgKZQCaQmQlkAplAJpAJZAKZQCaQmQlkAplAJpAJZAKZQCaQCWRmAplAJlCO7E+dx9eQjOOcCAAAAABJRU5ErkJggg==",sunsed:"data:image/png;base64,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",tremenda:"data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAEgAAABICAYAAABV7bNHAAAFRElEQVR42u1cbYhUVRg+d3bW3VXHNresXaUkCNdCpf5I0q/+iFT0Bf2KRISwH5lGJFHGktIH+IEWImhgUUGIfyqotrJ+RKBClKCWSV8KupWxm+5OzezM7Xm5z9J1mLt7z51zZmfm3Bce7g5777nnPuee97xf53q+7ysLcgPwAY/bgZeBkmpCyVhocwEwACwFuoEHeGxKyRpubxawA3iQv8eBo8DfCdubC9wNnAW+Bgp1Z0immAHMBbYCB4AR/385BPQkbDMH7GE70uZiQ33VgqmGBvwrpQgcBm5K2J5Hwktsbxjonw6CTOmgj4DPgcv8/T1wL/BTwvbagBXUkf8CjwA/WpxIOdtK+ij1zgH+7gVm1NCerHjfAOeB54GPLa2C8vwvAEeAQ8CiuEq6kwrX07zhUOjvq9kBUdTtVc4tU+n6oc528G/p6B3AZ8BbFlfBecBjwHygH/gO2BLqk/Kq2EHXcyW6JeLBJhuNG4Eu3uACcBEY5mpUKTJ1/gSK/N3FDsugLARm8n+/hM4xLT2he0p/7gM+meoNuh94mHogqXicZr01PoAM0M11WMwvAW8Ag3F0kKfcE1lgNoWnlk1LuhnlnygjNCVoGnyxlKCUoFRSglKCUoKmJ2AmRuLsmMZigQ6k+E95XlOiy1CqaH+URlgnLfQCndlsFf+sRNeizDbH6RdmQt79RBvj/NvjNR4hfRhj3zpMRxS7YxAkoYeNjBTO4rGNnczxmKGrIG39RYJyvOcYfS0haTmwAfgK2M2HzpOoCUJ62E6WZLfzOEG0R2PP4zVzgBFet5mOrxGC5CHOcfSifLHfgXXAF9VM84TTvEzHddBCWEMc5reT+nS6OkgCYs8Ahw2RcyvwEkdcPOm7LKgRiVU9wTcxSuaYIEimzevAO4Y6LiGQPSRJcfqttuiMPj1J0L/dBEHvM040rswEqnYCd1YMwDFLBEmf93OAixHTsCaCTgDPAn8Y6Oy1wKsqiDNnKlbF05Y9dpnOn+qoh0xMJbcGOGOgk9dxJB+tcm9Z1VZZNmsucvU9aYogWZ7X8tX3DSQV9wH3RNy3bOgNnUpOU9edT0pQMRQz3sEcuzKQq39TBVnSqEHJM7tQD/mWttelimeOZSjKEv6eCnJbr3Fka1XIrwAPTXFeJ/P5g3UgSGytg7ynvNHvRp3oWaruCFvlu6oo5Cg5yISBM87qcxrkFJihdcqbX6pxjyLdGKcIWqBxrnjgy1wjSKf9Qg3FDk4EzDKNmLS0SdBVQJ/SSzPflr5B0eIbCqG0LEEFWrgpQREiseMnU4LUpCUzt7tEULdm++Lz7XWJoGsS2EHHLdRut5QOGqCz6rlA0JBmbaHHYspljUSQ7XDHKRVUj8aVPI3L4XSKVZcvG4kc2wTNYBxax5L+2TU7yNecXk4FzAosUmjqcpxGC3d0uEbQBY1zR5lJcYqgUU1Dsc81ghYqvczrWpcIamc5n44l3eMSQbM193lJtvND1eK7nicMxCXAShWkcpRmyKPlCVrEnYLdDdKfhptiw6wLLCSoAvvNBYLOsSBzg2a5nrw9ixvtLbIZ7pjPcEdO45oRbo3cnMBNaRodpEIlw+UEycbHuaJtUw1QzGBzmR9LGNvpYsnu6la3g4px6wAjjMZNJKqtlV2NIVXbnvYXVfDtoVwa7oiebk+pYCtBZ0qQivzQiXy/Y73mlyCc2lDXxUr/VSlBatJU9j5+jKStVQgqW/hay/YYNddNQ9AJQ7uDVChLkq1n3Mh2ZrWPflkvH8xjprWfIdYsN5j8qoKcWD6G8fmDCuJG+XoQ9B/bm8mwtXaTwAAAAABJRU5ErkJggg==",delirio:"data:image/png;base64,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",escobar:"data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAEgAAABICAYAAABV7bNHAAADwklEQVR42u2aa2iOYRjH341tWSTncphDxuYsPgw5FWkoZCLHOZRjGWlJYs0hx1ZbauKDohH54IND++CDkMJ8MGlMfHDKxgwzO9jrf+X/5uppb2NfJP+rfj29z30/930/v/t67vt564kJh8MhRfSIlQIJkiAJkiAJkiAJkiCFBEmQBEmQBEmQBEmQQoIkSIIkSIIkSIIkSCFBEiRBEvSvCUoFHSQoev2tYML/IigG3wcV4NgtcP4D6A7s46HdoCNYyXojQTW4y/NF4BKYDFaDwdYuqAKNoAtoANvBLdAZzGb9tqAOXAXFoCYwDhvDUV7zhRP0GvRgubV/HxSCWnddH7AfxLHc2mhy5UkgByS6dqqchwaO50IIgrJAXfhnfAd5YDBYB96Bxzxa3AOpYCAYxDqLQBJ4zzr14CjbSAYrwHOwEKSAm6AWnGE7d8EXcA70sA+6HPHgMMdl0QB2gO3gm+tvG4jlNXbMDv+Kt2B0oN1EUOjqVIFlIN/19QnMtxm8A76CeGbMS3IStAGbndkBYAt4zDrFPK7mLIc4E2dBGX8/40zNAzvBUGbYC1DO8rEgA7wFWW6m68Ejzr5lz3fwFDwH2SCBWZLC8iZmdYZrw8Y+Fzxw5+x+H7rfdeznM1hLF+1BT7OZRoOR+AByne0l4ehRAU6AUnfuDRgVmDFjWODavTx/zp1718x1mcycSIZfBtfdTFsGLXX1J4LGQF/loF2g3Y2u3DK6CJQEPIz5nUX6PLgReIYj0RWsYVa0FJW/USeuFeto2K0/9kSsAh+JX3PmtNBOPTMr8tGmrXXlQUGWwvvAQXa2wjU+nel3hI+FH2BjYKdr6zcCMI6PWakbQHPRDuSBYyC5mXJbPE9xwa/mOXsc0tlnEidyBBjlHqs4ikuI0q+1lQ/2UJTFQDDDbibNreZ2M71BL7AcHACHwALwBlwHJ7huRQZ8GszizmfRiUKTyWJe05ft3AbfQD8whAOp4U6YzvobuGYlMjsjE9mGbU4J7EBP+DuTN/uaa2OZk2C75ni2ZXWHu7JE7r7vuQ6FKDM92jZfwRtt4qwPZ/qZwEmctTvctou4ME/mAFN4I5XMli7cotdzgY1s81O5Xb8CV9w2b21M48TYC+km9hvLYwLHEuL4SrjN9+c7mi3guczGHE5MJGzLL+Drg9/mQ5S8ixM0k/cYF/OH30nbII+Di+Da//Ki2Jq/Gi9dKkqQ/qwqJEiCJEiCJEiCJEiCFBIkQRIkQRIkQRIkQQoJkiAJkiAJkiAJkiAJUkiQBEnQX4ofns6wDowCYv4AAAAASUVORK5CYII=",once:"data:image/png;base64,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"};
var LOGO={solar:"#B8479B",sunsed:"#1E2A6B",tremenda:"#2A2140",delirio:"#C2410C",escobar:"#1C1917",once:"#C81E1E"};
function lgo(k,t){if(k==="todos")return '<span class="lgo" style="background:#B42318">★</span>';
  return LOGO[k]&&LOGOIMG[k]?'<span class="lgo" style="background:'+LOGO[k]+'"><img alt="" src="'+LOGOIMG[k]+'"></span>':'<span class="lgo" style="background:#2F5682">'+esc(String(t||k).slice(0,2))+'</span>'}
function locChips(sel,attr){var all=sel.indexOf("todos")>=0;
  return '<div class="lgrid">'+'<button type="button" class="lgb all" '+attr+'="todos" aria-pressed="'+all+'">'+lgo("todos")+'<span>Todos los locales</span></button>'+LOCALES.map(function(o){return '<button type="button" class="lgb" '+attr+'="'+o.k+'" aria-pressed="'+(!all&&sel.indexOf(o.k)>=0)+'">'+lgo(o.k,o.t)+'<span>'+o.t+'</span></button>'}).join("")+'</div>'}
function nFotos(n){return n===1?"1 foto":n+" fotos"}
function whoLog(tipo,detalle){return {tipo:tipo,detalle:detalle,usuario:S.me?S.me.user:"",nombre:S.me?S.me.name:""}}
function loadLog(pid){if(!S.me||S.me.role!=="supremo"||!pid)return;S.logs=S.logs||{};
  Backend.getLog(pid).then(function(l){S.logs[pid]=l;render()},function(){S.logs[pid]="error";render()})}
function fmtTime(ms){var d=new Date(ms),h=d.getHours(),m=String(d.getMinutes()).padStart(2,"0");return fmt(iso(d))+", "+((h%12)||12)+":"+m+(h<12?" a. m.":" p. m.")}
function vLog(pid){
  if(!S.me||S.me.role!=="supremo")return "";
  var l=S.logs&&S.logs[pid];
  return '<div class="card" style="gap:8px"><span class="lbl">Historial · solo Soporte</span>'+
   (l===undefined?'<span class="tsub">Cargando…</span>':l==="error"?'<span class="tsub">No se pudo cargar. Revise que las reglas nuevas estén publicadas en Firebase.</span>':
    l.length?l.map(function(x){return '<div style="display:flex;flex-direction:column;gap:2px;padding:8px 0;border-top:1px solid var(--line)"><span style="font-weight:600;font-size:14px">'+esc(x.detalle)+'</span><span class="tsub">Por <b style="color:var(--fg)">'+esc(x.nombre||"—")+'</b> ('+esc(x.usuario||"—")+') · '+(x.cuando?fmtTime(x.cuando):"ahora")+'</span></div>'}).join(""):'<span class="tsub">Sin movimientos registrados todavía.</span>')+'</div>'}
function isSop(){return !!(S.me&&S.me.role==="supremo")}
function quickVetos(p){var nv=p.vetos.map(function(x){return Object.assign({},x)}),lv=nv[nv.length-1];lv.hasta=TODAY<lv.desde?lv.desde:TODAY;lv.limpio=true;return nv}
function quickLog(){return whoLog("rapido","Desvetado total por Soporte (sin fecha a la vista)")}
function quickDesvetar(ids){
  var ps=ids.map(find).filter(function(p){return p&&active(p)});if(!ps.length)return;
  var n=ps.length;S.selMode=false;S.sel={};
  save(n===1?"Desvetando…":"Desvetando "+n+" personas…",Promise.all(ps.map(function(p){return Backend.setVetos(p.id,quickVetos(p),quickLog())})),function(){
    ps.forEach(function(p){if(S.logs)delete S.logs[p.id]});if(S.view==="detail")loadLog(S.id);
    notify(n===1?"Desvetado: "+nm(ps[0]):n+" personas desvetadas")})}
function partText(v){return (v.parciales||[]).map(function(x){return "Desvetado en "+locText({locales:x.locales},true)+" el "+fmt(x.fecha)})}
function curLocKeys(v){var l=locs(v);return l.indexOf("todos")>=0?LOCALES.map(function(o){return o.k}):l.filter(function(k){return LOCALES.some(function(o){return o.k===k})})}
function toggleLoc(arr,k){if(k==="todos")return ["todos"];var a=arr.filter(function(x){return x!=="todos"});var i=a.indexOf(k);if(i>=0)a.splice(i,1);else a.push(k);return a.length?a:["todos"]}
try{S.loc=localStorage.getItem("squadra.loc")||"todos"}catch(_){S.loc="todos"}
if(S.loc==="trio")S.loc="tremenda";
function active(p){var v=last(p);return !v.limpio&&(!v.hasta || v.hasta>TODAY)}
function face(p){return p.thumb?"background-image:url("+p.thumb+")":"background:"+p.color}
function find(id){return S.people.filter(function(p){return p.id===id})[0]}

var IC={
 back:'<svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="m15 18-6-6 6-6"/></svg>',
 close:'<svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M18 6 6 18M6 6l12 12"/></svg>',
 hist:'<svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/><path d="M12 7v5l3 2"/></svg>',
 exit:'<svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="m16 17 5-5-5-5"/><path d="M21 12H9"/></svg>',
 plus:'<svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>',
 search:'<svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#B9C7DA" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>',
 eye:'<svg aria-hidden="true" width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>',
 lock:'<svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>',
 cam:'<svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/></svg>',
 users:'<svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0"/><path d="M16 4.5a3.5 3.5 0 0 1 0 7"/><path d="M18 14.5a6.5 6.5 0 0 1 3.5 5.5"/></svg>',
 share:'<svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="m8.6 13.5 6.8 4M15.4 6.5l-6.8 4"/></svg>',
 person:'<svg aria-hidden="true" width="46%" height="46%" viewBox="0 0 24 24" fill="currentColor" opacity=".75"><circle cx="12" cy="8" r="4.5"/><path d="M3 21.5c0-4.7 4-8 9-8s9 3.3 9 8z"/></svg>',
 rot:'<svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 11a8 8 0 1 0-2.3 5.7"/><path d="M20 4v7h-7"/></svg>',
 phone:'<svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="6" y="2" width="12" height="20" rx="2.5"/><path d="M11 18h2"/></svg>',
 pc:'<svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4"/></svg>',
 pencil:'<svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20h4L19 9l-4-4L4 16z"/><path d="m13.5 6.5 4 4"/></svg>',
 pin:'<svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/></svg>'
};

function go(view,extra){S.view=view;S.confirmQuick=null;if(view!=="list"){S.selMode=false;S.sel={}}S.err="";S.share=false;S.zoom=false;if(extra)for(var k in extra)S[k]=extra[k];render();var ph=document.getElementById("phone");window.scrollTo(0,0);}
function notify(t){var n=document.getElementById("notif");document.getElementById("notiftext").textContent=t;n.classList.add("show");clearTimeout(notify.t);notify.t=setTimeout(function(){n.classList.remove("show")},3800)}
function header(title,backView,backLabel){return '<div class="top"><div class="row between"><div class="row"><button class="iconbtn" data-go="'+backView+'" aria-label="'+(backLabel||"Volver")+'">'+(backLabel==="Cancelar"?IC.close:IC.back)+'</button><h1>'+esc(title)+'</h1></div><img class="logo sm" alt="Squadra" src="'+ICON+'\"></div></div>'}

function vStart(){
  if(S.booting||(S.busy&&S.view==="start"))return bootScreen(S.busy||"Cargando…");
  var setup=S.setup;
  var strip=["solar","sunsed","tremenda","delirio","escobar","once"].map(function(k){return lgo(k)}).join("");
  return '<form class="start dark" id="'+(setup?"setupf":"loginf")+'" novalidate>'+
   '<div class="shero"><img alt="Squadra Servicios Logísticos" src="'+LOGO+'"><h1>Vetados</h1><span class="ssub">Squadra Servicios Logísticos</span><div class="sstrip">'+strip+'</div></div>'+
   (setup?'<div style="background:#0B3966;border-radius:12px;padding:12px 14px;font-size:13px;line-height:1.45;color:#D5DEEA"><b style="color:#fff">Configuración inicial.</b> Cree la primera cuenta de <b style="color:#fff">Soporte</b>.</div><label class="field" for="sname">Nombre<input id="sname" type="text" autocomplete="off"></label>':'')+
   '<label class="field" for="lu">Usuario<input id="lu" type="text" autocomplete="username" autocapitalize="none" spellcheck="false"></label><label class="field" for="pw">Contraseña<input id="pw" type="password" autocomplete="'+(setup?"new-password":"current-password")+'" placeholder="'+(setup?"Mínimo 6 caracteres":"••••••")+'"></label>'+
   (setup?'<label class="field" for="pw2">Repita la contraseña<input id="pw2" type="password" autocomplete="new-password"></label>':'')+
   (S.err?'<span class="err" style="color:#FFB4A9">'+S.err+'</span>':'')+
   '<button class="btn red" type="submit" style="margin-top:4px">'+(setup?"Crear cuenta de Soporte":"Entrar")+'</button>'+
   (Backend.isNative()||setup?'':'<a href="SquadraVetados.apk" style="color:#8FA0B8;font-size:13px;text-align:center">Descargar la app para Android</a>')+'</form>'}
function vLogin(){return vStart()}
function pin6(){var a=new Uint32Array(1);try{crypto.getRandomValues(a)}catch(_){a[0]=Math.floor(Math.random()*1e9)}return String(100000+a[0]%900000)}
function slug(t){return norm(t).replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"")||"local"}
function syncLoc(){document.querySelectorAll(".locin").forEach(function(el){var i=+el.dataset.i;if(S.locEdit[i])S.locEdit[i].t=el.value})}
function vLocales(){
  var L=S.locEdit||[];
  var uses=function(k){return k?S.people.filter(function(p){return p.vetos.some(function(v){return locs(v).indexOf(k)>=0})}).length:0};
  return header("Locales","list","Cancelar")+'<div class="body" style="gap:10px">'+
   L.map(function(o,i){var n=uses(o.k);return '<div class="card" style="flex-direction:row;align-items:center;gap:8px;padding:10px 12px">'+
     '<input class="locin" data-i="'+i+'" type="text" value="'+esc(o.t)+'" placeholder="Nombre del local" aria-label="Nombre del local '+(i+1)+'" style="flex:1;min-width:0;height:44px;border-radius:10px;border:1px solid var(--line);background:var(--card);padding:0 12px;font-weight:600">'+
     '<button type="button" class="iconbtn" data-locup="'+i+'" aria-label="Subir" style="background:var(--chip);color:var(--fg);width:40px;height:40px"'+(i===0?' disabled':'')+'>↑</button>'+
     '<button type="button" class="iconbtn" data-locdown="'+i+'" aria-label="Bajar" style="background:var(--chip);color:var(--fg);width:40px;height:40px"'+(i===L.length-1?' disabled':'')+'>↓</button>'+
     '<button type="button" data-locdel="'+i+'" aria-label="Quitar" style="border:1.5px solid var(--red);background:'+(S.locDel===i?'var(--red)':'transparent')+';color:'+(S.locDel===i?'#fff':'var(--redtext)')+';border-radius:10px;height:40px;padding:0 10px;font-weight:700;font-size:12px">'+(S.locDel===i?(n?'¿Quitar? '+n+' con veto':'¿Quitar?'):'Quitar')+'</button></div>'}).join("")+
   '<button type="button" class="btn" data-locadd="1" style="background:var(--chip);color:var(--fg);height:48px;font-size:15px">'+IC.plus+'Agregar local</button>'+
   (S.err?'<span class="err">'+S.err+'</span>':'')+
   '<button type="button" class="btn navy" data-locsave="1">Guardar locales</button>'+
   '</div>'}
function saveLocales(){
  var L=S.locEdit.map(function(o){return {k:o.k,t:(o.t||"").trim()}}).filter(function(o){return o.t});
  var seen={};for(var i=0;i<L.length;i++){var n=norm(L[i].t);if(seen[n]){S.err="El local "+L[i].t+" está repetido.";render();return}seen[n]=1}
  if(!L.length){S.err="Tiene que haber al menos un local.";render();return}
  var used={};L.forEach(function(o){if(o.k)used[o.k]=1});
  L.forEach(function(o){if(!o.k){var k=slug(o.t),b=k,n=2;while(used[k]){k=b+"-"+n++}o.k=k;used[k]=1}});
  save("Guardando locales…",Backend.saveLocales(L),function(){setLocales(L);go("list");notify("Locales guardados")});
}
function bootScreen(t){return '<div class="boot" role="status"><img alt="Squadra Servicios Logísticos" src="'+LOGO+'"><div class="bootbar"></div><span>'+esc(t)+'</span></div>'}

function vList(){
  var admin=S.role==="admin", q=norm(S.q.trim());
  var ps=S.people.filter(function(p){return inLocal(p,S.loc)&&(!q||norm(p.name||"").indexOf(q)>=0)});
  var soon=S.people.filter(function(p){var v=last(p);return active(p)&&v.hasta&&days(TODAY,v.hasta)<=7}).length;
  if(S.tab==="vetados")ps=ps.filter(active).sort(function(a,b){return last(b).desde<last(a).desde?-1:1});
  else if(S.tab==="desvetados")ps=ps.filter(function(p){return !active(p)}).sort(function(a,b){var la=!!last(a).limpio,lb=!!last(b).limpio;if(la!==lb)return la?1:-1;return last(b).hasta<last(a).hasta?-1:1});
  else ps=ps.slice().sort(function(a,b){return last(b).desde<last(a).desde?-1:1});
  var sortLbl=S.tab==="desvetados"?"fecha de desveto":"fecha de veto";
  var h=(S.offline?'<div class="offline">Sin internet: está viendo lo último que se cargó.</div>':'')+'<div class="top"><div class="row between"><div class="row"><img class="logo" alt="Squadra Servicios Logísticos" src="'+ICON+'\"><div><div class="eyebrow">Squadra · Control de ingreso</div><h1>Vetados</h1></div></div><div class="row" style="gap:8px">'+(S.me&&S.me.role==="supremo"?'<button class="iconbtn" data-go="accounts" aria-label="Cuentas">'+IC.users+'</button>':'')+'<button class="iconbtn" data-menu="1" aria-label="Mi cuenta">'+IC.exit+'</button><button class="iconbtn" data-go="historial" aria-label="Ver historial">'+IC.hist+'</button></div></div>'+
   (admin?'<span class="role admin">'+(S.me.role==="supremo"?"Soporte":"Administrador")+' · '+esc(S.me.name)+'</span>':'<span class="role view">Consulta · '+esc(S.me.name)+'</span>')+
   '<label class="search" for="q">'+IC.search+'<input id="q" type="search" placeholder="Buscar por nombre" value="'+esc(S.q)+'"></label></div>';
  h+='<div class="locs" role="group" aria-label="Local">'+LOCALES.concat([{k:"todos",t:"Todos"}]).map(function(o){var n=S.people.filter(function(p){return inLocal(p,o.k)&&active(p)}).length;return '<button class="loc" data-loc="'+o.k+'" aria-pressed="'+(S.loc===o.k)+'"><span class="lt">'+lgo(o.k,o.t)+o.t+' <span class="ln">'+n+'</span></span></button>'}).join("")+'</div>';
  var selOn=isSop()&&S.selMode&&S.tab==="vetados";
  h+='<div class="tabs" role="group" aria-label="Estado">'+["vetados","desvetados","todos"].map(function(t){return '<button class="tab" data-tab="'+t+'" aria-pressed="'+(S.tab===t)+'">'+t[0].toUpperCase()+t.slice(1)+'</button>'}).join("")+'</div>';
  var word=S.tab==="todos"?(ps.length===1?"persona":"personas"):(ps.length===1?S.tab.slice(0,-1):S.tab);
  if(isSop()&&S.tab==="vetados"&&S.ready&&ps.length)h+='<div class="selline">'+(selOn?'<span>Toque las fotos para marcar</span><button class="lnk" data-selmode="0">Cancelar</button>':'<button class="lnk" data-selmode="1">Seleccionar</button>')+'</div>';
  h+='<div class="count">'+ps.length+' '+word+(S.loc!=="todos"?' en <b>'+esc(LOCALES.filter(function(o){return o.k===S.loc})[0].full)+'</b>':'')+(S.tab==="vetados"&&soon&&!q?'<br><span style="color:var(--greentext);font-weight:600">'+soon+(soon===1?" se desveta":" se desvetan")+' en los próximos 7 días</span>':'')+'</div><div class="grid">';
  if(!S.ready)h+='<div class="empty"><div class="spin" style="margin:0 auto 10px"></div>Cargando…</div>';else if(!ps.length)h+='<div class="empty">'+(q?"Nadie con ese nombre en esta lista."+(S.tab!=="todos"?' <br><button class="tab" data-tab="todos" style="margin-top:10px">Buscar en Todos</button>':''):"No hay personas en esta lista.")+'</div>';
  var lastMonth="";
  ps.forEach(function(p){var a=active(p),v=last(p),n=p.vetos.length;
    var md=(S.tab==="desvetados"?v.hasta:v.desde)||"",mk=md.slice(0,7);
    if(S.tab==="desvetados"&&v.limpio){mk="";if(lastMonth!=="L"){lastMonth="L";h+='<div class="month"><span>Desvetados</span><span class="mc">'+ps.filter(function(x){return last(x).limpio}).length+'</span></div>'}}
    if(mk&&mk!==lastMonth){lastMonth=mk;var cnt=ps.filter(function(x){var y=last(x);return ((S.tab==="desvetados"?y.hasta:y.desde)||"").slice(0,7)===mk}).length;
      h+='<div class="month"><span>'+MESES[+mk.slice(5,7)-1]+' '+mk.slice(0,4)+'</span><span class="mc">'+cnt+'</span></div>'}
    var picked=selOn&&S.sel&&S.sel[p.id];
    h+='<button class="tile'+(selOn?' pick':'')+(picked?' picked':'')+'" '+(selOn?'data-qpick="'+p.id+'" aria-pressed="'+!!picked+'"':'data-open="'+p.id+'"')+'>'+(selOn?'<span class="chk">'+(picked?'✓':'')+'</span>':'')+'<span class="face" style="'+face(p)+'">'+faceTxt(p)+(n>1&&a?'<span class="nth">'+n+'° veto</span>':'')+'<span class="badge '+(a?"r":"g")+'">'+(a?"Vetado":"Desvetado")+'</span></span><span class="tname">'+(named(p)?esc(p.name):'&nbsp;')+'</span><span class="tsub">'+(a?"desde "+fmt(v.desde):v.limpio?"desvetado":"desde "+fmt(v.hasta))+'</span>'+(a&&v.hasta&&days(TODAY,v.hasta)<=7?'<span class="tsub" style="color:var(--greentext);font-weight:600">sale en '+span(days(TODAY,v.hasta))+'</span>':'')+(S.loc==="todos"&&a?'<span class="tloc">'+esc(locText(v,true))+'</span>':'')+'</button>'});
  h+='</div>';
  if(selOn){var ns=Object.keys(S.sel||{}).length;
    h+='<div class="selbar"><button class="btn green" data-quick="sel"'+(ns?'':' disabled')+'>'+(ns?(S.confirmQuick==="sel"?'Toque otra vez para confirmar':'Desvetar ('+ns+')'):'Desvetar')+'</button></div>'}
  else if(admin)h+='<button class="fab" data-new="1">'+IC.plus+'Nuevo veto</button>';
  return h;
}

function vDetail(){
  var p=find(S.id), admin=S.role==="admin", a=active(p), v=last(p), n=p.vetos.length;
  var ph=p.photos.length?p.photos:(p.thumb?[p.thumb]:[]), i=Math.min(S.photo,Math.max(ph.length-1,0));
  var h='<div class="detail"><div class="top"><div class="row between"><button class="iconbtn" data-go="list" aria-label="Volver">'+IC.back+'</button><img class="logo sm" alt="Squadra" src="'+ICON+'\"></div>'+
   (ph.length?'<button class="hero" data-zoom="1" aria-label="Ver foto en grande" style="border:0;width:100%;padding:0;color:#fff;background-image:url('+ph[i]+')"><span class="ctr">'+(p.photos.length?(i+1)+' / '+ph.length+' · ampliar':'Cargando fotos…')+'</span></button>':'<div class="hero" style="background:'+p.color+';color:#fff">'+faceTxt(p)+'<span class="ctr">Sin fotos</span></div>');
  if(ph.length||admin){h+='<div class="thumbs">'+ph.map(function(src,k){return '<button class="thumb" data-photo="'+k+'" aria-label="Foto '+(k+1)+'" aria-current="'+(k===i)+'" style="background-image:url('+src+')"></button>'}).join("")+(admin?'<label class="addthumb" for="addph" aria-label="Agregar foto">'+IC.plus+'<input id="addph" type="file" accept="image/*" multiple hidden></label>':'')+'</div>'}
  h+='<div style="display:flex;flex-direction:column;gap:6px"><div class="row" style="gap:6px;flex-wrap:wrap">'+(a?'<span class="pill r">Vetado</span>':'<span class="pill g">Desvetado · puede ingresar</span>')+(n>1&&!(v.limpio&&!isSop())?'<span class="pill w">'+(a?n+"° veto":n+" vetos antes")+'</span>':'')+'</div><h1 style="font-size:26px">'+esc(nm(p))+'</h1>'+'</div></div>';
  h+='<div class="body">';
  if(a&&admin)h+='<button class="btn" data-share="1" style="height:48px;font-size:15px;background:#25D366;color:#063A1C">'+IC.share+'Compartir ficha</button>';
  if(admin)h+='<button class="btn navy" data-edit="1" style="height:48px;font-size:15px">'+IC.pencil+'Editar</button>';
  if(a){
    var dd=days(v.desde,TODAY);
    h+='<div class="two"><div class="card"><span class="tsub">Fecha de veto</span><span class="big">'+fmt(v.desde)+'</span><span class="tsub">'+(dd===0?"hoy":"lleva "+span(dd)+" de veto")+'</span></div>'+
      (v.hasta?'<div class="card ok"><span class="tsub" style="color:inherit">Se desveta el</span><span class="big">'+fmt(v.hasta)+'</span><span class="tsub" style="color:inherit">faltan '+span(days(TODAY,v.hasta))+'</span></div>':'<div class="card dashed"><span class="tsub">Fecha de desveto</span><span class="big" style="color:var(--muted)">Sin definir</span></div>')+'</div>';
    h+='<div class="card"><span class="lbl">Vetado en</span><span style="font-weight:600">'+esc(locText(v))+'</span>'+partText(v).map(function(t){return '<span class="tsub" style="color:var(--greentext);font-weight:600">'+esc(t)+'</span>'}).join("")+'</div>';
    h+='<div class="card"><span class="lbl">Motivo</span><span style="line-height:1.45'+(v.motivo?'':';color:var(--muted)')+'">'+(v.motivo?esc(v.motivo):'Sin motivo registrado')+'</span></div>';
    if(v.lugar)h+='<div class="card" style="flex-direction:row;align-items:center;gap:12px"><span style="color:var(--muted)">'+IC.pin+'</span><span style="display:flex;flex-direction:column;gap:2px"><span class="lbl">Lugar del problema</span><span>'+esc(v.lugar||"")+'</span></span></div>';
  } else if(v.limpio){
    h+='<div class="card ok" style="align-items:center;text-align:center;padding:18px"><span class="big">Desvetado</span><span class="tsub" style="color:inherit">Puede ingresar a todos los locales</span></div>';
  } else {
    h+='<div class="two"><div class="card"><span class="tsub">Último veto</span><span class="big">'+fmt(v.desde)+'</span></div><div class="card ok"><span class="tsub" style="color:inherit">Desvetado el</span><span class="big">'+fmt(v.hasta)+'</span></div></div>';
  }
  var list=p.vetos.map(function(x,k){return {x:x,k:k}}).reverse();
  h+=vLog(p.id);
  if(!(v.limpio&&!isSop()))h+='<div class="card" style="gap:12px"><span class="lbl">Vetos de esta persona ('+n+')</span>'+list.map(function(o){var on=a&&o.k===n-1;return '<div class="vrow"><span class="num'+(on?" on":"")+'">'+(o.k+1)+'°</span><span style="display:flex;flex-direction:column;gap:2px"><span class="t">'+fmt(o.x.desde)+' → '+(o.x.limpio?"desvetado":o.x.hasta?fmt(o.x.hasta):"sin definir")+'</span><span class="s">Duración: '+(o.x.limpio?"—":o.x.hasta?span(days(o.x.desde,o.x.hasta)):(days(o.x.desde,TODAY)===0?"sin definir (empezó hoy)":"sin definir (lleva "+span(days(o.x.desde,TODAY))+")"))+'</span><span class="s">Vetado en: '+esc(locText(o.x,true))+'</span>'+partText(o.x).map(function(t){return '<span class="s" style="color:var(--greentext)">'+esc(t)+'</span>'}).join("")+''+(o.x.motivo?'<span class="s">Motivo: '+esc(o.x.motivo)+'</span>':'')+(o.x.lugar?'<span class="s">Lugar: '+esc(o.x.lugar)+'</span>':'')+'</span></div>'}).join("")+'</div>';
  if(admin&&a){
    var cur=curLocKeys(v),dsel=S.dsel&&S.dselFor===p.id?S.dsel:["todos"],dall=dsel.indexOf("todos")>=0;
    h+='<div class="card" style="gap:10px"><span class="lbl">Desvetar</span>'+
      (cur.length>1?'<span style="font-size:13px;font-weight:600">¿En qué locales se desveta?</span><div class="chips"><button type="button" class="chipb" data-dloc="todos" aria-pressed="'+dall+'">Todos los locales</button>'+cur.map(function(k){var o=LOCALES.filter(function(x){return x.k===k})[0];return '<button type="button" class="chipb" data-dloc="'+k+'" aria-pressed="'+(!dall&&dsel.indexOf(k)>=0)+'">'+esc(o?o.t:k)+'</button>'}).join("")+'</div>'+
        (dall?'':'<span class="tsub" style="font-size:12px">Sigue vetado en: '+esc(cur.filter(function(k){return dsel.indexOf(k)<0}).map(function(k){var o=LOCALES.filter(function(x){return x.k===k})[0];return o?o.t:k}).join(", ")||"ninguno")+'</span>'):'')+
      '<label class="field" for="dv">Fecha de desveto<input id="dv" type="date" value="'+(v.hasta||TODAY)+'"></label>'+(S.err?'<span class="err">'+S.err+'</span>':'')+'<button class="btn green" data-desvetar="1">'+(dall?'Desvetar en todos':'Desvetar en los locales marcados')+'</button>'+(isSop()?'<button class="lnk" data-quick="one" style="align-self:center;margin-top:2px">'+(S.confirmQuick==="one"?'Toque otra vez para confirmar':'Desvetar total, sin fecha')+'</button>':'')+'</div>';
  } else if(admin&&!a){
    h+='<button class="btn red" data-revetar="1">Volver a vetar</button>';
  } else {
    h+='';
  }
  return h+'</div></div>';
}

function photoBox(list,delAttr,inputId,note){
  return '<div style="display:flex;flex-direction:column;gap:8px"><span style="font-size:13px;font-weight:600">Fotos <span style="color:var(--redtext)">(obligatorio, mínimo una)</span></span><div class="thumbs" style="gap:12px">'+list.map(function(o,k){return '<span style="position:relative"><span class="thumb" style="display:block;width:76px;height:76px;border-radius:14px;background-image:url('+o.src+')"></span>'+(o.del?'<button type="button" '+delAttr+'="'+o.k+'" aria-label="Quitar foto" style="position:absolute;top:-8px;right:-8px;width:28px;height:28px;border-radius:14px;border:2px solid var(--bg);background:var(--red);color:#fff;font-weight:700;line-height:1;padding:0">×</button>':'')+'</span>'}).join("")+
   '<label for="'+inputId+'" style="width:76px;height:76px;border-radius:14px;border:2px dashed var(--line);background:var(--card);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;color:var(--muted);font-size:11px;font-weight:600;cursor:pointer">'+IC.cam+'Agregar<input id="'+inputId+'" type="file" accept="image/*" multiple hidden></label></div><span class="tsub" style="font-size:12px">'+note+'</span></div>'}
function lugarSel(id,val){
  var cur=LOCALES.filter(function(o){return o.t===val})[0];
  var shown=val?(cur?lgo(cur.k,cur.t):'<span class="lgo" style="background:#2F5682">•</span>')+'<span>'+esc(val)+'</span>':'<span class="ph">Escoger el lugar</span>';
  return '<div class="field"><span>Lugar del problema <span class="opt">(opcional)</span></span><input type="hidden" id="'+id+'" value="'+esc(val||"")+'"><details class="dd"><summary>'+shown+'</summary><div class="ddl"><button type="button" class="ddo" data-ddfor="'+id+'" data-ddval=""><span class="lgo" style="background:#2F5682">–</span><span>Sin definir</span></button>'+
   LOCALES.map(function(o){return '<button type="button" class="ddo" data-ddfor="'+id+'" data-ddval="'+esc(o.t)+'">'+lgo(o.k,o.t)+'<span>'+esc(o.t)+'</span></button>'}).join("")+'</div></details></div>'}
function vetoFields(o,ids,extra){
  return '<div style="display:flex;flex-direction:column;gap:8px"><span style="font-size:13px;font-weight:600">¿En qué locales queda vetado?</span>'+locChips(locs(o),ids[0]==="fmot"?"data-floc":"data-eloc")+'</div>'+
   lugarSel(ids[1],o.lugar)+
   '<label class="field" for="'+ids[0]+'"><span>Motivo <span class="opt">(opcional)</span></span><textarea id="'+ids[0]+'" rows="2" placeholder="Qué pasó">'+esc(o.motivo)+'</textarea></label>'+(extra||'')}
function vForm(){
  var f=S.form, p=f.pid?find(f.pid):null, nth=p?p.vetos.length+1:1;
  var h=header(p?"Volver a vetar":"Registrar veto",p&&f.fromDetail?"detail":"list","Cancelar")+'<form class="body" id="vform" novalidate>';
  if(!f.fromDetail){
    h+='<div class="seg" role="group" aria-label="Tipo de persona"><button type="button" data-mode="nueva" aria-pressed="'+(f.mode==="nueva")+'">Persona nueva</button><button type="button" data-mode="antes" aria-pressed="'+(f.mode==="antes")+'">Ya fue vetada antes</button></div>';
  }
  if(f.mode==="antes"&&!p){
    var q=norm(f.pq||"");
    var opts=S.people.filter(function(x){return !active(x)&&(!q||norm(x.name||"").indexOf(q)>=0)}).sort(function(a,b){return last(b).hasta<last(a).hasta?-1:1});
    h+='<span style="font-size:13px;font-weight:600">Toque la cara de la persona</span>'+
      '<label class="search" for="pq" style="background:var(--card);border:1px solid var(--line)">'+IC.search.replace('#B9C7DA','currentColor')+'<input id="pq" type="search" placeholder="Filtrar por nombre (si se sabe)" value="'+esc(f.pq||"")+'" style="color:var(--fg)"></label>'+
      '<div class="grid" style="padding:4px 0 8px">'+(opts.length?opts.map(function(x){return '<button type="button" class="tile" data-pick="'+x.id+'"><span class="face" style="'+face(x)+'">'+faceTxt(x)+'<span class="badge g">Desvetado</span></span><span class="tname">'+(named(x)?esc(x.name):'&nbsp;')+'</span><span class="tsub">'+x.vetos.length+(x.vetos.length>1?" vetos":" veto")+' · desvetado el '+fmt(last(x).hasta)+'</span></button>'}).join(""):'<div class="empty">No hay desvetados que coincidan.</div>')+'</div>';
  }
  if(p){h+='<div class="card" style="flex-direction:row;align-items:center;gap:12px"><span class="hface" style="'+face(p)+'">'+faceTxt(p)+'</span><span style="flex:1;display:flex;flex-direction:column;gap:2px;min-width:0"><b>'+esc(nm(p))+'</b><span class="tsub">Desvetado el '+fmt(last(p).hasta)+'</span>'+(f.fromDetail?'':'<button type="button" data-pick="" style="align-self:flex-start;border:0;background:none;padding:4px 0;color:var(--navy3);font-weight:600;font-size:13px;text-decoration:underline">Cambiar persona</button>')+'</span><span class="tag r" style="font-size:11px">Será '+nth+'° veto</span></div>'}
  if(f.mode==="nueva"||p){
    var list=(p?(p.photos.length?p.photos:(p.thumb?[p.thumb]:[])).map(function(src){return {src:src,del:false}}):[]).concat(f.photos.map(function(src,k){return {src:src,del:true,k:k}}));
    h+=photoBox(list,"data-delfph","fph","");
    if(!p)h+='<label class="field" for="fname"><span>Nombre <span class="opt">(opcional)</span></span><input id="fname" type="text" value="'+esc(f.name)+'"></label>';
    h+=vetoFields(f,["fmot","flug"],'<label class="field" for="fdes">Fecha de veto<input id="fdes" type="date" max="'+TODAY+'" value="'+f.desde+'"></label>');
    var durs=[["0","Sin definir"],["w1","1 semana"],["w2","2 semanas"],["w3","3 semanas"],["1","1 mes"],["2","2 meses"],["3","3 meses"],["6","6 meses"],["otra","Otra fecha"]];
    h+='<div style="display:flex;flex-direction:column;gap:8px"><span style="font-size:13px;font-weight:600">Duración del veto</span><div class="chips">'+durs.map(function(d){return '<button type="button" class="chipb" data-dur="'+d[0]+'" aria-pressed="'+(f.dur===d[0])+'">'+d[1]+'</button>'}).join("")+'</div>';
    if(f.dur==="otra")h+='<label class="field" for="fhas">Fecha de desveto<input id="fhas" type="date" value="'+(f.otra||"")+'"></label>';
    var hasta=untilOf(f);
    h+=hasta?'<div class="result"><span>Se desveta el</span><b>'+fmt(hasta)+'</b></div>':'<div class="result none"><span>Fecha de desveto</span><b>Sin definir</b></div>';
    h+='</div>';
    if(S.err)h+='<span class="err">'+S.err+'</span>';
    h+='<button class="btn red" type="submit">'+(p?"Guardar "+nth+"° veto":"Guardar veto")+'</button>';
  }
  return h+'</form>';
}
function vEdit(){
  var E=S.edit, v=E.vetos[E.vk];
  var h=header("Editar","detail","Cancelar")+'<form class="body" id="eform" novalidate>';
  h+=photoBox(E.photos.map(function(src,k){return {src:src,del:true,k:k}}),"data-delph","eph","");
  h+='<label class="field" for="ename"><span>Nombre <span class="opt">(opcional)</span></span><input id="ename" type="text" value="'+esc(E.name)+'"></label>';
  if(E.vetos.length>1){h+='<div style="display:flex;flex-direction:column;gap:8px"><span style="font-size:13px;font-weight:600">¿Cuál veto quiere editar?</span><div class="chips">'+E.vetos.map(function(x,k){return '<button type="button" class="chipb" data-vk="'+k+'" aria-pressed="'+(E.vk===k)+'">'+(k+1)+'° veto</button>'}).join("")+'</div></div>'}
  h+='<div class="card" style="gap:12px"><span class="lbl">'+(E.vk+1)+'° veto</span>'+vetoFields(v,["emot","elug"])+
   '<div class="two"><label class="field" for="edes">Fecha de veto<input id="edes" type="date" max="'+TODAY+'" value="'+v.desde+'"></label><label class="field" for="ehas">Fecha de desveto<input id="ehas" type="date" value="'+(v.hasta||"")+'"></label></div>'+'</div>';
  if(S.err)h+='<span class="err">'+S.err+'</span>';
  h+='<button class="btn navy" type="submit">Guardar cambios</button>';
  if(S.me&&S.me.role==="supremo")h+='<button type="button" class="btn" data-delperson="1" style="background:'+(S.confirmDel?"var(--red)":"transparent")+';color:'+(S.confirmDel?"#fff":"var(--redtext)")+';border:1.5px solid var(--red);height:48px;font-size:15px">'+(S.confirmDel?"Toque otra vez para borrar todo el registro":"Borrar registro (solo si fue un error)")+'</button>';
  return h+'</form>';
}
function syncEdit(){var E=S.edit;if(!E)return;var v=E.vetos[E.vk];var g=function(id){var el=document.getElementById(id);return el?el.value:null};
  if(g("ename")!==null)E.name=g("ename");if(g("emot")!==null)v.motivo=g("emot");if(g("elug")!==null)v.lugar=g("elug");if(g("edes")!==null)v.desde=g("edes");if(g("ehas")!==null)v.hasta=g("ehas")||null}

function shareText(p){var v=last(p),n=p.vetos.length;
  var L2=["*VETADO · Squadra Servicios Logísticos*"];
  if(p.name&&p.name.trim())L2.push("Nombre: "+p.name.trim());
  L2.push("Vetado desde: "+fmt(v.desde),"Se desveta: "+(v.hasta?fmt(v.hasta):"Sin definir"));
  if(n>1)L2.push("Veces vetado: "+n);
  L2.push("Vetado en: "+locText(v));if(v.motivo)L2.push("Motivo: "+v.motivo);if(v.lugar)L2.push("Lugar: "+v.lugar);
  L2.push("","¿Aún sigue vetado?");return L2.join("\n")}
function vShare(){
  return '<div class="overlay" data-closeshare="1"><div class="sheet" role="dialog" aria-label="Compartir ficha">'+
   '<div class="row between"><b style="font-size:16px">Compartir ficha</b><button class="iconbtn" data-closeshare="1" aria-label="Cerrar" style="background:var(--chip);color:var(--fg)">'+IC.close+'</button></div>'+
   (S.shareImg?'<img src="'+S.shareImg+'" alt="Imagen de la ficha de veto" style="width:100%;border-radius:14px;display:block">':'<div class="empty"><div class="spin" style="margin:0 auto 10px"></div>Preparando la imagen…</div>')+
   '<button class="btn" data-sharepic="1" style="background:#25D366;color:#063A1C"'+(S.shareImg?'':' disabled')+'>'+IC.share+'Compartir foto</button>'+
   (S.shareImg&&!Backend.isNative()?'<a class="btn" href="'+S.shareImg+'" download="ficha-veto.png" style="background:var(--chip);color:var(--fg);text-decoration:none;height:48px;font-size:15px">Descargar imagen</a>':'')+
  '</div></div>'}

function vAccounts(){
  return header("Cuentas","list")+'<div class="body" style="gap:10px">'+
   (S.accLoading?'<div class="empty"><div class="spin" style="margin:0 auto 10px"></div>Cargando cuentas…</div>':'')+S.accounts.map(function(c){if(c.user==="soporte")return '<div class="hrow" style="cursor:default"><span class="hface" style="background:var(--navy)">'+esc(ini(c.name))+'</span><span class="info"><span style="font-size:15px;font-weight:600">'+esc(c.name)+'</span></span></div>';return '<button class="hrow" data-accopen="'+esc(c.uid)+'"><span class="hface" style="background:var(--navy)">'+esc(ini(c.name))+'</span><span class="info"><span style="font-size:15px;font-weight:600">'+esc(c.name)+(S.me.uid===c.uid?' <span style="font-weight:500;color:var(--muted)">(usted)</span>':'')+'</span><span class="why">Usuario: '+esc(c.user)+(S.devices?' · '+devsOf(c.uid).length+(devsOf(c.uid).length===1?' dispositivo':' dispositivos')+(function(n){return n?' · '+n+' en línea':''})(devsOf(c.uid).filter(function(d){return d.enLinea&&Date.now()-d.ultimoUso<7*60000}).length):'')+'</span></span>'+roleTag(c)+'</button>'}).join("")+
   '<button class="btn navy" data-accnew="1" style="margin-top:6px">'+IC.plus+'Crear cuenta</button>'+
   '</div>'}
function vAccForm(){
  var A=S.acc, own=A.orig&&A.orig===S.me.uid;
  var h=header(A.orig?"Editar cuenta":"Crear cuenta","accounts","Cancelar")+'<form class="body" id="aform" novalidate>'+
   '<label class="field" for="aname">Nombre<input id="aname" type="text" value="'+esc(A.name)+'"></label>'+
   (A.orig?'<div class="card" style="gap:6px"><span class="tsub">Usuario</span><b>'+esc(A.user)+'</b>'+(S.claves&&S.claves[A.orig]&&!(S.newPass&&S.newPass.user===A.user)?'<span class="tsub" style="margin-top:6px">Clave</span><b style="font-size:20px;letter-spacing:.1em">'+esc(S.claves[A.orig])+'</b>':'')+
     (S.newPass&&S.newPass.user===A.user?'<div style="background:var(--greensoft);color:var(--greentext);border-radius:12px;padding:12px;display:flex;flex-direction:column;gap:4px"><span style="font-size:12px;font-weight:600">Clave nueva — entréguesela a la persona</span><span style="font-family:var(--display);font-size:32px;font-weight:800;letter-spacing:.12em">'+esc(S.newPass.pass)+'</span><span style="font-size:12px">Las sesiones abiertas con la clave anterior se cerraron.</span></div>':'')+
     (own?'':
      '<button type="button" class="btn" data-resetpass="1" style="height:46px;font-size:14px;background:'+(S.confirmReset?'var(--navy)':'var(--chip)')+';color:'+(S.confirmReset?'#fff':'var(--fg)')+'">'+(S.confirmReset?'Toque otra vez: se cierran sus sesiones':'Generar clave nueva (6 números)')+'</button>')+'</div>':
   '<label class="field" for="auser">Usuario<input id="auser" type="text" autocapitalize="none" spellcheck="false" placeholder="Ej. filtro.norte" value="'+esc(A.user)+'"></label>'+
   '<div style="display:flex;gap:8px;align-items:flex-end"><label class="field" for="apass" style="flex:1">Contraseña<input id="apass" type="text" inputmode="numeric" autocomplete="off" placeholder="Mínimo 6 caracteres" value="'+esc(A.pass)+'"></label><button type="button" class="btn navy" data-genpass="1" style="width:auto;padding:0 16px;height:48px;font-size:14px">Generar</button></div>')+
   '<div style="display:flex;flex-direction:column;gap:8px"><span style="font-size:13px;font-weight:600">Tipo de cuenta</span><div class="seg" role="group" aria-label="Tipo de cuenta" style="grid-template-columns:repeat(3,minmax(0,1fr))"><button type="button" data-arole="consulta" aria-pressed="'+(A.role==="consulta")+'">Consulta</button><button type="button" data-arole="admin" aria-pressed="'+(A.role==="admin")+'">Admin</button><button type="button" data-arole="supremo" aria-pressed="'+(A.role==="supremo")+'">Soporte</button></div>'+
   '</div>';
  if(A.orig&&!own)h+='<button type="button" class="btn" data-aoff="1" style="height:48px;font-size:15px;background:'+(A.off?"var(--green)":"var(--chip)")+';color:'+(A.off?"#fff":"var(--fg)")+'">'+(A.off?"Activar cuenta otra vez":"Desactivar cuenta (quitar acceso)")+'</button>'+(A.off?'<span class="err">Esta cuenta está desactivada: no puede entrar.</span>':'');
  if(A.orig)h+=vDevices(A.orig);
  if(S.err)h+='<span class="err">'+S.err+'</span>';
  h+='<button class="btn navy" type="submit">'+(A.orig?"Guardar cambios":"Crear cuenta")+'</button>';
  if(A.orig&&!own)h+='<button type="button" class="btn" data-delacc="1" style="background:'+(S.confirmDel?"var(--red)":"transparent")+';color:'+(S.confirmDel?"#fff":"var(--redtext)")+';border:1.5px solid var(--red);height:48px;font-size:15px">'+(S.confirmDel?"Toque otra vez para borrar la cuenta":"Borrar cuenta")+'</button>';
  return h+'</form>'}
function syncAcc(){var A=S.acc;if(!A)return;["aname:name","auser:user","apass:pass"].forEach(function(x){var q=x.split(":"),el=document.getElementById(q[0]);if(el)A[q[1]]=el.value})}

function untilOf(f){if(f.dur==="0")return null;if(f.dur==="otra")return f.otra||null;if(!f.desde)return null;if(f.dur.charAt(0)==="w"){var d=parse(f.desde);d.setDate(d.getDate()+7*(+f.dur.slice(1)));return iso(d)}return addMonths(f.desde,+f.dur)}

function vHist(){
  var rows=[];S.people.forEach(function(p){p.vetos.forEach(function(v,k){if(v.limpio&&!isSop())return;rows.push({p:p,v:v,k:k,on:k===p.vetos.length-1&&active(p)})})});
  rows.sort(function(a,b){return b.v.desde<a.v.desde?-1:1});
  return header("Historial de vetos","list")+'<div class="body" style="gap:10px">'+rows.map(function(r){return '<button class="hrow" data-open="'+r.p.id+'"><span class="hface" style="'+face(r.p)+'">'+faceTxt(r.p)+'</span><span class="info"><span class="row between" style="gap:8px"><span style="font-size:14px;font-weight:600">'+esc(nm(r.p))+' <span style="font-weight:500;color:var(--muted)">· '+(r.k+1)+'° veto</span></span><span class="tag '+(r.on?"r":"g")+'">'+(r.on?"Vetado":"Desvetado")+'</span></span>'+(r.v.motivo?'<span class="why">'+esc(r.v.motivo)+'</span>':'')+(r.v.lugar?'<span class="why">Lugar: '+esc(r.v.lugar)+'</span>':'')+'<span class="why">Vetado en: '+esc(locText(r.v,true))+'</span>'+partText(r.v).map(function(t){return '<span class="why" style="color:var(--greentext)">'+esc(t)+'</span>'}).join("")+'<span style="font-size:12px"><b>Veto:</b> '+fmt(r.v.desde)+' · <b>Desveto:</b> '+(r.v.limpio?"desvetado total":r.v.hasta?fmt(r.v.hasta):"sin definir")+'</span></span></button>'}).join("")+'</div>';
}

function render(){
  var app=document.getElementById("app"), V=S.view;
  app.innerHTML = V==="start"?vStart():V==="login"?vLogin():V==="list"?vList():V==="detail"?vDetail():V==="form"?vForm():V==="edit"?vEdit():V==="accounts"?vAccounts():V==="accform"?vAccForm():V==="pwd"?vPwd():V==="locales"?vLocales():vHist();
  var zp=V==="detail"&&S.zoom?find(S.id):null;
  if(V==="detail"&&!find(S.id)){S.view="list";return render()}
  var lsel=document.querySelector('.loc[aria-pressed="true"]');if(lsel){var lc=lsel.parentNode;lc.scrollLeft=lsel.offsetLeft-lc.offsetLeft-lc.clientWidth/2+lsel.offsetWidth/2}
  document.getElementById("sheet").innerHTML = (S.busy&&S.view!=="start"?'<div class="busy" role="status"><div><span class="spin"></span>'+esc(S.busy)+'</div></div>':"")+(S.menu?vMenu():"")+(S.crop&&S.crop.img?vCrop():(S.share&&V==="detail")?vShare():zp&&zp.photos.length?'<div class="overlay" style="align-items:center;background:rgba(0,0,0,.92)"><img alt="Foto de '+esc(nm(zp))+'" src="'+zp.photos[Math.min(S.photo,zp.photos.length-1)]+'" style="max-width:100%;max-height:85%;object-fit:contain"><button class="iconbtn" data-closeshare="1" aria-label="Cerrar foto" style="position:fixed;top:calc(14px + env(safe-area-inset-top,0px));right:calc(14px + env(safe-area-inset-right,0px));background:rgba(255,255,255,.18)">'+IC.close+'</button></div>':"");
  if(S.crop&&S.crop.img)wireCrop();
  syncGuard();
  if(V==="login"){var lu=document.getElementById("lu");lu&&lu.focus()}
}

function newForm(extra){var f={mode:"nueva",pid:null,fromDetail:false,photos:[],name:"",pq:"",motivo:"",lugar:"",desde:TODAY,dur:"0",otra:"",locales:["todos"]};for(var k in extra)f[k]=extra[k];return f}
function syncForm(){var f=S.form;if(!f)return;["fname:name","fmot:motivo","flug:lugar","fdes:desde","fhas:otra"].forEach(function(x){var p=x.split(":"),el=document.getElementById(p[0]);if(el)f[p[1]]=el.value})}

function readPhotos(files,cb){
  var out=[],list=Array.prototype.slice.call(files||[]),left=list.length;if(!left)return cb(out);
  list.forEach(function(file,idx){var r=new FileReader();r.onload=function(){var img=new Image();img.onload=function(){var m=1600,s=Math.min(1,m/Math.max(img.width,img.height));var c=document.createElement("canvas");c.width=Math.round(img.width*s);c.height=Math.round(img.height*s);c.getContext("2d").drawImage(img,0,0,c.width,c.height);out[idx]=c.toDataURL("image/jpeg",0.9);if(--left===0)cb(out.filter(Boolean))};img.onerror=function(){if(--left===0)cb(out.filter(Boolean))};img.src=r.result};r.readAsDataURL(file)});
}
var CS=640;
function startCrop(list,target){if(!list.length)return;S.crop={queue:list,target:target,total:list.length};nextCrop()}
function nextCrop(){var C=S.crop;if(!C||!C.queue.length){S.crop=null;render();return}
  var img=new Image();img.onload=function(){C.img=img;C.zoom=1;C.x=0;C.y=0;C.rot=0;render()};img.src=C.queue[0]}
function vCrop(){var C=S.crop,n=C.total-C.queue.length+1;
  return '<div class="overlay" style="align-items:center;background:rgba(3,10,20,.94)"><div class="sheet cropbox" role="dialog" aria-label="Recortar foto">'+
   '<div class="row between"><b style="font-size:16px">Recortar foto'+(C.total>1?' '+n+' de '+C.total:'')+'</b><button type="button" class="iconbtn" data-cropcancel="1" aria-label="Cancelar" style="background:var(--chip);color:var(--fg)">'+IC.close+'</button></div>'+
   '<canvas id="cc" width="'+CS+'" height="'+CS+'" aria-label="Arrastre para mover la foto"></canvas>'+
   '<div class="row" style="gap:10px"><label for="cz" style="font-size:13px;font-weight:600">Zoom</label><input id="cz" type="range" min="1" max="4" step="0.01" value="'+C.zoom+'" style="flex:1"><button type="button" class="iconbtn" data-croprot="1" aria-label="Girar foto" style="background:var(--chip);color:var(--fg)">'+IC.rot+'</button></div>'+
   '<button type="button" class="btn navy" data-cropok="1">Usar esta foto</button>'+
   (C.total>1?'<button type="button" class="btn" data-cropskip="1" style="background:var(--chip);color:var(--fg);height:46px;font-size:15px">Saltar esta foto</button>':'')+
  '</div></div>'}
function drawCrop(){var C=S.crop,cv=document.getElementById("cc");if(!C||!cv||!C.img)return;var g=cv.getContext("2d"),w=C.img.width,h=C.img.height,r=C.rot%2;
  var base=Math.max(CS/(r?h:w),CS/(r?w:h)),sc=base*C.zoom;
  var mx=Math.max(0,((r?h:w)*sc-CS)/2),my=Math.max(0,((r?w:h)*sc-CS)/2);C.x=Math.max(-mx,Math.min(mx,C.x));C.y=Math.max(-my,Math.min(my,C.y));
  g.save();g.fillStyle="#000";g.fillRect(0,0,CS,CS);g.translate(CS/2+C.x,CS/2+C.y);g.rotate(C.rot*Math.PI/2);g.scale(sc,sc);g.drawImage(C.img,-w/2,-h/2);g.restore()}
function wireCrop(){var cv=document.getElementById("cc");if(!cv)return;drawCrop();var drag=null;
  cv.addEventListener("pointerdown",function(e){drag={x:e.clientX,y:e.clientY};cv.setPointerCapture(e.pointerId)});
  cv.addEventListener("pointermove",function(e){if(!drag)return;var k=CS/cv.clientWidth;S.crop.x+=(e.clientX-drag.x)*k;S.crop.y+=(e.clientY-drag.y)*k;drag={x:e.clientX,y:e.clientY};drawCrop()});
  cv.addEventListener("pointerup",function(){drag=null});cv.addEventListener("pointercancel",function(){drag=null});
  cv.addEventListener("wheel",function(e){e.preventDefault();S.crop.zoom=Math.max(1,Math.min(4,S.crop.zoom*(e.deltaY<0?1.08:0.93)));document.getElementById("cz").value=S.crop.zoom;drawCrop()},{passive:false});
  document.getElementById("cz").addEventListener("input",function(e){S.crop.zoom=+e.target.value;drawCrop()})}
function finishCrop(use){var C=S.crop;if(use){var src=document.getElementById("cc").toDataURL("image/jpeg",0.88);
  if(C.target==="form")S.form.photos.push(src);else if(C.target==="edit"){S.edit.photos.push(src);S.edit.ids.push(null)}else{addDetailPhoto(src)}}
  C.queue.shift();nextCrop()}

document.addEventListener("click",function(e){
  var t=e.target.closest("button,[data-go]");if(!t)return;
  var d=t.dataset;
  if(d.cropok){finishCrop(true);return}
  if(d.cropskip){finishCrop(false);return}
  if(d.cropcancel){S.crop=null;render();return}
  if(d.croprot){S.crop.rot=(S.crop.rot+1)%4;S.crop.x=0;S.crop.y=0;drawCrop();return}
  if(d.pick!==undefined){syncForm();S.form.pid=d.pick||null;if(d.pick)S.form.locales=locs(last(find(d.pick))).slice();S.err="";render();window.scrollTo(0,0);if(d.pick)ensurePhotos(find(d.pick));return}
  if(d.delfph){syncForm();S.form.photos.splice(+d.delfph,1);render();return}
  if(d.menu){S.menu=true;render();return}
  if(d.closemenu){S.menu=false;render();return}
  if(d.logout){S.menu=false;Backend.logout();return}
  if(d.pwd){S.menu=false;go("pwd");return}
  if(d.golocales){S.menu=false;S.locEdit=LOCALES.map(function(o){return {k:o.k,t:o.t}});S.locDel=null;go("locales");return}
  if(d.locup!==undefined||d.locdown!==undefined){syncLoc();var i=+(d.locup!==undefined?d.locup:d.locdown),j=d.locup!==undefined?i-1:i+1,L=S.locEdit;if(j>=0&&j<L.length){var t=L[i];L[i]=L[j];L[j]=t}render();return}
  if(d.locadd){syncLoc();S.locEdit.push({k:"",t:""});render();var ins=document.querySelectorAll(".locin");if(ins.length)ins[ins.length-1].focus();return}
  if(d.locdel!==undefined){syncLoc();var di=+d.locdel;if(S.locDel!==di){S.locDel=di;render();return}S.locEdit.splice(di,1);S.locDel=null;render();return}
  if(d.locsave){syncLoc();saveLocales();return}
  if(d.genpass){syncAcc();S.acc.pass=pin6();render();return}
  if(d.resetpass){syncAcc();if(!S.confirmReset){S.confirmReset=true;render();return}S.confirmReset=false;var ra=S.acc,np=pin6();
    save("Generando clave nueva…",Backend.resetPassword(ra.orig,np),function(nuid){ra.orig=nuid;S.newPass={user:ra.user,pass:np};openAccounts(true)});return}
  if(d.sharepic){sharePicture();return}
  if(d.share){S.share=true;S.shareImg="";render();prepareShare();return}
  if(d.closeshare){S.share=false;S.zoom=false;render();return}
  if(d.copy){var txt=document.getElementById("stext"),cb=document.getElementById("copybtn");
    var ok=function(){cb.textContent="Mensaje copiado"},fb=function(){txt.focus();txt.select();cb.textContent="Mensaje seleccionado: cópielo"};
    try{navigator.clipboard.writeText(txt.value).then(ok,fb)}catch(_){fb()}return}
  if(d.accnew){S.newPass=null;S.acc={orig:null,name:"",user:"",pass:"",role:"consulta",off:false};S.confirmDel=false;go("accform");return}
  if(d.accopen){if((S.accounts.filter(function(x){return x.uid===d.accopen})[0]||{}).user==="soporte")return;S.newPass=null;S.confirmReset=false;var c=S.accounts.filter(function(x){return x.uid===d.accopen})[0];S.acc={orig:c.uid,name:c.name,user:c.user,pass:"",role:c.role,off:!!c.off};S.confirmDel=false;go("accform");return}
  if(d.closedev){syncAcc();var cu=S.acc.orig,cid=d.closedev,dv=devsOf(cu).filter(function(x){return x.id===cid})[0];
    save("Cerrando sesión…",Backend.closeDevice(cu,cid),function(){openAccounts(true);notify("Sesión cerrada en "+(dv?dv.tipo:"el dispositivo"))});return}
  if(d.closealldev){syncAcc();var ca=S.acc.orig;save("Cerrando sesiones…",Backend.closeAllDevices(ca),function(){openAccounts(true);notify("Se cerraron todas las sesiones de esa cuenta")});return}
  if(d.aoff){syncAcc();S.acc.off=!S.acc.off;render();return}
  if(d.arole){syncAcc();S.acc.role=d.arole;S.err="";render();return}
  if(d.delacc){syncAcc();if(!S.confirmDel){S.confirmDel=true;render();return}
    var gone=S.acc;S.confirmDel=false;
    save("Borrando cuenta…",Backend.deleteAccount(gone.orig),function(){S.acc=null;openAccounts();notify("Cuenta borrada: "+gone.name)});return}
  if(d.go==="accounts"){e.preventDefault();openAccounts();return}
  if(d.go){e.preventDefault();go(d.go);return}
  if(d.role){S.role=d.role;S.tab="vetados";S.q="";go("list");return}
  if(d.tab){S.tab=d.tab;S.selMode=false;S.sel={};render();return}
  if(d.loc){S.loc=d.loc;try{localStorage.setItem("squadra.loc",d.loc)}catch(_){}render();return}
  if(d.ddfor){if(d.ddfor==="flug"){syncForm();S.form.lugar=d.ddval}else{syncEdit();S.edit.vetos[S.edit.vk].lugar=d.ddval}render();return}
  if(d.floc){syncForm();S.form.locales=toggleLoc(locs(S.form),d.floc);render();return}
  if(d.eloc){syncEdit();var ev=S.edit.vetos[S.edit.vk];ev.locales=toggleLoc(locs(ev),d.eloc);render();return}
  if(d.selmode){S.selMode=d.selmode==="1";S.sel={};S.confirmQuick=null;render();return}
  if(d.qpick){S.sel=S.sel||{};if(S.sel[d.qpick])delete S.sel[d.qpick];else S.sel[d.qpick]=1;S.confirmQuick=null;render();return}
  if(d.quick){if(!isSop())return;
    if(S.confirmQuick!==d.quick){S.confirmQuick=d.quick;render();clearTimeout(S.cqT);S.cqT=setTimeout(function(){S.confirmQuick=null;render()},4000);return}
    S.confirmQuick=null;clearTimeout(S.cqT);quickDesvetar(d.quick==="one"?[S.id]:Object.keys(S.sel||{}));return}
  if(d.open){go("detail",{id:d.open,photo:0});ensurePhotos(find(d.open));loadLog(d.open);return}
  if(d.photo){S.photo=+d.photo;render();return}
  if(d["new"]){S.form=newForm({});go("form");return}
  if(d.zoom){S.zoom=true;render();return}
  if(d.delperson){syncEdit();if(!S.confirmDel){S.confirmDel=true;render();return}
    var gp=find(S.edit.pid);S.confirmDel=false;
    save("Borrando…",Backend.deletePerson(gp.id),function(){S.edit=null;go("list");notify("Registro borrado: "+nm(gp))});return}
  if(d.edit){var pe=find(S.id);S.confirmDel=false;
    withPhotos(pe,function(){S.edit={pid:pe.id,name:pe.name||"",photos:pe.photos.slice(),ids:pe.photoIds.slice(),vk:pe.vetos.length-1,vetos:pe.vetos.map(function(x){return {desde:x.desde,hasta:x.hasta,motivo:x.motivo,lugar:x.lugar,locales:locs(x).slice(),parciales:(x.parciales||[]).slice()}})};go("edit")});return}
  if(d.vk){syncEdit();S.edit.vk=+d.vk;S.err="";render();return}
  if(d.delph){syncEdit();S.edit.photos.splice(+d.delph,1);S.edit.ids.splice(+d.delph,1);render();return}
  if(d.revetar){var pr=find(S.id);S.form=newForm({mode:"antes",pid:S.id,fromDetail:true,locales:locs(last(pr)).slice()});go("form");ensurePhotos(pr);return}
  if(d.mode){syncForm();S.form.mode=d.mode;S.form.pid=null;S.err="";render();return}
  if(d.dur){syncForm();S.form.dur=d.dur;render();return}
  if(d.dloc){var pp0=find(S.id);var cur0=curLocKeys(last(pp0));var ds=S.dsel&&S.dselFor===pp0.id?S.dsel:["todos"];
    if(d.dloc==="todos")ds=["todos"];else{ds=ds.filter(function(x){return x!=="todos"});var ix=ds.indexOf(d.dloc);if(ix>=0)ds.splice(ix,1);else ds.push(d.dloc);if(!ds.length||cur0.every(function(k){return ds.indexOf(k)>=0}))ds=["todos"]}
    var keepDv=document.getElementById("dv")?document.getElementById("dv").value:"";S.dsel=ds;S.dselFor=pp0.id;S.err="";render();if(keepDv)document.getElementById("dv").value=keepDv;return}
  if(d.desvetar){var dv=document.getElementById("dv").value,p=find(S.id),v=last(p);
    if(!dv){S.err="Escoja la fecha de desveto.";render();return}
    if(dv<v.desde){S.err="La fecha de desveto no puede ser antes de la fecha de veto ("+fmt(v.desde)+").";render();return}
    var dsel=S.dsel&&S.dselFor===p.id?S.dsel:["todos"],cur=curLocKeys(v);
    if(dsel.indexOf("todos")<0){
      var rest=cur.filter(function(k){return dsel.indexOf(k)<0});
      if(rest.length){
        if(dv>TODAY){S.err="Para desvetar solo en algunos locales use la fecha de hoy o una anterior.";render();return}
        var pv=p.vetos.map(function(x){return Object.assign({},x)}),lv=pv[pv.length-1];
        lv.locales=rest;lv.parciales=(lv.parciales||[]).concat([{fecha:dv,locales:dsel.slice()}]);S.err="";S.dsel=null;
        var where=locText({locales:dsel},true);
        save("Guardando…",Backend.setVetos(p.id,pv,whoLog("parcial","Desvetado en "+where+" (fecha "+fmt(dv)+")")),function(){loadLog(p.id);notify(nm(p)+": desvetado en "+where)});return}
    }
    var nv=p.vetos.map(function(x){return Object.assign({},x)});nv[nv.length-1].hasta=dv;S.err="";S.dsel=null;
    save("Guardando…",Backend.setVetos(p.id,nv,whoLog("desveto","Desvetado en todos los locales (fecha "+fmt(dv)+")")),function(){loadLog(p.id);notify(dv<=TODAY?"Desvetado: "+nm(p):nm(p)+" se desveta el "+fmt(dv))});return}
});
document.addEventListener("input",function(e){
  if(e.target.id==="pq"){S.form.pq=e.target.value;syncForm();var pp2=e.target.selectionStart;render();var pq=document.getElementById("pq");pq.focus();try{pq.setSelectionRange(pp2,pp2)}catch(_){}}
  if(e.target.id==="q"){S.q=e.target.value;var pos=e.target.selectionStart;render();var q=document.getElementById("q");q.focus();try{q.setSelectionRange(pos,pos)}catch(_){}}
});
document.addEventListener("change",function(e){
  var id=e.target.id;
  if(id==="fdes"||id==="fhas"){syncForm();render()}
  if(id==="fph"){syncForm();readPhotos(e.target.files,function(a){startCrop(a,"form")})}
  if(id==="eph"){syncEdit();readPhotos(e.target.files,function(a){startCrop(a,"edit")})}
  if(id==="addph"){readPhotos(e.target.files,function(a){startCrop(a,"detail")})}
});
document.addEventListener("submit",function(e){
  e.preventDefault();
  if(e.target.id==="loginf"){var u=cleanUser(document.getElementById("lu").value),pw=document.getElementById("pw").value;
    if(!u||!pw){S.err="Escriba su usuario y su contraseña.";render();return}
    save("Entrando…",Backend.login(u,pw),function(){});return}
  if(e.target.id==="setupf"){var sn=document.getElementById("sname").value.trim(),su=cleanUser(document.getElementById("lu").value),sp=document.getElementById("pw").value,sp2=document.getElementById("pw2").value;
    if(!sn){S.err="Escriba el nombre.";render();return}
    if(!validUser(su)){S.err="El usuario solo puede tener letras, números, punto, guion o guion bajo, sin espacios.";render();return}
    if(sp.length<6){S.err="La contraseña debe tener al menos 6 caracteres.";render();return}
    if(sp!==sp2){S.err="Las dos contraseñas no coinciden.";render();return}
    save("Creando cuenta de Soporte…",Backend.setup({name:sn,user:su,pass:sp}),function(){S.setup=false});return}
  if(e.target.id==="pwdf"){var o=document.getElementById("pold").value,n1=document.getElementById("pnew").value,n2=document.getElementById("pnew2").value;
    if(n1.length<6){S.err="La nueva contraseña debe tener al menos 6 caracteres.";render();return}
    if(n1!==n2){S.err="Las dos contraseñas nuevas no coinciden.";render();return}
    save("Cambiando contraseña…",Backend.changePassword(o,n1),function(){go("list");notify("Contraseña cambiada. Se cerró la sesión en sus otros dispositivos.")});return}
  if(e.target.id==="aform"){
    syncAcc();var A=S.acc;A.user=cleanUser(A.user);A.name=A.name.trim();
    if(!A.name){S.err="Escriba el nombre.";render();return}
    if(!A.orig){
      if(!validUser(A.user)){S.err="El usuario solo puede tener letras, números, punto, guion o guion bajo, sin espacios.";render();return}
      if(S.accounts.some(function(x){return x.user===A.user})){S.err="Ese usuario ya existe. Escoja otro.";render();return}
      if(A.pass.length<6){S.err="La contraseña debe tener al menos 6 caracteres.";render();return}}
    var others=S.accounts.filter(function(x){return x.role==="supremo"&&!x.off&&x.uid!==A.orig}).length;
    if((A.role!=="supremo"||A.off)&&others===0){S.err="Tiene que quedar al menos una cuenta de Soporte activa.";render();return}
    var job=A.orig?Backend.updateAccount(A.orig,{name:A.name,role:A.role,off:!!A.off}):Backend.createAccount({name:A.name,user:A.user,pass:A.pass,role:A.role});
    var was=A.orig,nm2=A.name;
    save(was?"Guardando…":"Creando cuenta…",job,function(){S.acc=null;openAccounts();notify(was?"Cuenta actualizada: "+nm2:"Cuenta creada: "+nm2)});return}
  if(e.target.id==="eform"){
    syncEdit();var E=S.edit,pp=find(E.pid);
    if(!E.photos.length){S.err="Tiene que quedar al menos una foto.";render();return}
    for(var j=0;j<E.vetos.length;j++){var y=E.vetos[j];
      if(y.desde&&y.desde>TODAY){E.vk=j;S.err="La fecha de veto no puede ser una fecha futura.";render();return}
      if(j>0&&E.vetos[j-1].hasta&&y.desde&&y.desde<E.vetos[j-1].hasta){E.vk=j;S.err="El "+(j+1)+"° veto empieza antes de que terminara el "+j+"° ("+fmt(E.vetos[j-1].hasta)+").";render();return}}
    for(var k=0;k<E.vetos.length;k++){var x=E.vetos[k];
      if(!x.desde){E.vk=k;S.err="El "+(k+1)+"° veto necesita fecha de veto.";render();return}
      if(x.hasta&&x.hasta<=x.desde&&!(pp.vetos[k]&&pp.vetos[k].limpio&&pp.vetos[k].hasta===x.hasta)){E.vk=k;S.err="En el "+(k+1)+"° veto, la fecha de desveto tiene que ser después de la fecha de veto.";render();return}
      if(k<E.vetos.length-1&&!x.hasta){E.vk=k;S.err="El "+(k+1)+"° veto ya pasó: póngale fecha de desveto.";render();return}}
    var keep=E.ids.filter(Boolean),removed=pp.photoIds.filter(function(id){return keep.indexOf(id)<0});
    var added=E.photos.filter(function(s,k){return !E.ids[k]});
    var order=E.ids.map(function(id,k){return id||null});
    var data={name:E.name.trim(),vetos:E.vetos.map(function(x,k){var o0=pp.vetos[k];return {limpio:!!(o0&&o0.limpio&&o0.hasta===x.hasta),desde:x.desde,hasta:x.hasta||null,motivo:(x.motivo||"").trim(),lugar:(x.lugar||"").trim(),locales:locs(x).slice(),parciales:(x.parciales||[]).slice()}}),
      remove:removed,keepOrder:order,photos:E.photos,photosChanged:removed.length>0||added.length>0||E.ids.join()!==pp.photoIds.join()};
    var oldH=last(pp).hasta||null,newH=data.vetos[data.vetos.length-1].hasta||null;
    var lg=[];
    if(oldH!==newH)lg.push(whoLog("edicion",newH?"Cambió la fecha de desveto a "+fmt(newH)+" (desde Editar)":"Quitó la fecha de desveto (desde Editar)"));
    if(added.length)lg.push(whoLog("foto","Subió "+nFotos(added.length)));
    if(removed.length)lg.push(whoLog("foto","Quitó "+nFotos(removed.length)));
    if(lg.length)data.log=lg;
    save("Guardando cambios…",Backend.updatePerson(pp.id,data),function(){loadLog(pp.id);S.edit=null;go("detail",{id:pp.id,photo:0});ensurePhotos(find(pp.id));notify("Cambios guardados: "+nm(pp))});return}
  if(e.target.id==="vform"){
    syncForm();var f=S.form,p=f.pid?find(f.pid):null;
    if(f.mode==="antes"&&!p){S.err="Toque la cara de la persona que ya fue vetada.";render();return}
    if(!f.photos.length&&!(p&&(p.photos.length||p.thumb))){S.err="Agregue al menos una foto de la persona.";render();return}
    if(!f.desde)f.desde=TODAY;
    if(f.desde>TODAY){S.err="La fecha de veto no puede ser una fecha futura.";render();return}
    if(p&&last(p).hasta&&f.desde<last(p).hasta){S.err="La fecha de veto tiene que ser después del último desveto ("+fmt(last(p).hasta)+").";render();return}
    var hasta=untilOf(f);
    if(f.dur==="otra"&&!hasta){S.err="Escoja la fecha de desveto o marque Sin definir.";render();return}
    if(hasta&&hasta<=f.desde){S.err="La fecha de desveto tiene que ser después de la fecha de veto.";render();return}
    var veto={desde:f.desde,hasta:hasta,motivo:f.motivo.trim(),lugar:f.lugar.trim(),locales:locs(f).slice()};
    var job=p?Backend.addVeto(p.id,p.vetos.concat([veto]),f.photos,whoLog("veto",(p.vetos.length+1)+"° veto"+(f.photos.length?" · subió "+nFotos(f.photos.length):""))):Backend.createPerson({name:f.name.trim(),vetos:[veto],photos:f.photos,log:whoLog("alta","Creó la ficha y subió "+nFotos(f.photos.length))});
    var label=p?(p.vetos.length+1)+"° veto: "+nm(p):"Nuevo veto"+(f.name.trim()?": "+f.name.trim():"");
    save("Guardando veto…",job,function(id){S.form=null;S.tab="vetados";S.q="";S.mine[id]=Date.now();go("detail",{id:id,photo:0});ensurePhotos(find(id));loadLog(id);notify(label)});
  }
});
function applyLayout(){document.getElementById("phone").classList.toggle("pc",window.innerWidth>=900)}
window.addEventListener("resize",applyLayout);applyLayout();
document.addEventListener("click",function(e){if(e.target.classList&&e.target.classList.contains("overlay")){S.share=false;S.zoom=false;S.menu=false;render()}});
document.addEventListener("keydown",function(e){if(e.key==="Escape"&&(S.share||S.zoom||S.menu)){S.share=false;S.zoom=false;S.menu=false;render()}});

/* ===================== Conexión con la base de datos ===================== */
S.mine={};S.booting=true;S.setup=false;
function cleanUser(u){return String(u||"").trim().toLowerCase()}
function validUser(u){return /^[a-z0-9._-]{3,30}$/.test(u)}
function colorFor(id){var h=0;for(var i=0;i<id.length;i++)h=(h*31+id.charCodeAt(i))>>>0;return COLORS[h%COLORS.length]}

/* Ejecuta un guardado mostrando "Guardando…" y muestra el error en pantalla si falla */
function save(label,promise,done){
  S.busy=label;S.err="";render();
  Promise.resolve(promise).then(function(r){S.busy="";render();if(done)done(r)},function(err){S.busy="";S.err=Backend.message(err);render()});
}

/* Fotos completas: se cargan aparte y se guardan en memoria */
function applyCache(p){var c=S.photoCache[p.id];if(c&&c.fv===p.fv){p.photos=c.photos;p.photoIds=c.ids}else{p.photos=[];p.photoIds=[]}}
function ensurePhotos(p,cb){
  if(!p)return;applyCache(p);
  if(p.photos.length||!p.nFotos){if(cb)cb();return}
  if(p._loading){if(cb)p._loading.push(cb);return}
  p._loading=cb?[cb]:[];var fv=p.fv,id=p.id;
  Backend.getPhotos(id).then(function(list){
    S.photoCache[id]={fv:fv,photos:list.map(function(x){return x.data}),ids:list.map(function(x){return x.id})};
    var q=find(id);if(q){applyCache(q)}var w=p._loading;p._loading=null;render();w.forEach(function(f){f()});
  },function(err){p._loading=null;S.err=Backend.message(err);render()});
}
function withPhotos(p,cb){S.busy="Cargando fotos…";render();ensurePhotos(p,function(){S.busy="";cb()});if(p.photos.length||!p.nFotos){S.busy="";}}
function addDetailPhoto(src){var p=find(S.id);if(!p)return;
  withPhotos(p,function(){save("Guardando foto…",Backend.updatePerson(p.id,{name:p.name,vetos:p.vetos,remove:[],keepOrder:p.photoIds.concat([null]),photos:p.photos.concat([src]),photosChanged:true,log:whoLog("foto","Subió 1 foto")}),function(){ensurePhotos(find(p.id));loadLog(p.id)})})}

/* Cuentas */
function openAccounts(stay){Backend.getClaves().then(function(m){S.claves=m;render()});S.accLoading=true;if(!stay)go("accounts");else render();
  Promise.all([Backend.listAccounts(),Backend.listDevices().catch(function(){return null})]).then(function(r){S.accLoading=false;if(!S.me||(S.view!=="accounts"&&S.view!=="accform"))return;S.accounts=r[0].sort(function(a,b){return a.name.localeCompare(b.name)});S.devices=r[1];render()},function(err){S.accLoading=false;S.err=Backend.message(err);render()})}
function devsOf(uid){return (S.devices||[]).filter(function(d){return d.uid===uid}).sort(function(a,b){return b.ultimoUso-a.ultimoUso})}
function ago(ms){if(!ms)return "—";var m=Math.round((Date.now()-ms)/60000);if(m<2)return "ahora";if(m<60)return "hace "+m+" min";var h=Math.round(m/60);if(h<24)return "hace "+h+(h===1?" hora":" horas");var d=new Date(ms);return fmt(iso(d))}
function vDevices(uid){
  if(!S.me)return "";
  if(S.devices===null)return '<div class="card"><span class="lbl">Dispositivos con sesión iniciada</span><span class="tsub">No se pudo cargar la lista. Revise que las reglas nuevas estén publicadas en Firebase.</span></div>';
  var ds=devsOf(uid);
  return '<div class="card" style="gap:10px"><span class="lbl">Dispositivos con sesión iniciada ('+ds.length+')</span>'+
   (ds.length?ds.map(function(d){var mine=d.uid===S.me.uid&&d.id===Backend.deviceId();
     return '<div class="vrow" style="align-items:center"><span class="num" style="width:40px;height:40px;border-radius:12px">'+(/omputador/.test(d.tipo)?IC.pc:IC.phone)+'</span>'+
      '<span style="flex:1;min-width:0;display:flex;flex-direction:column;gap:2px"><span class="t">'+esc(d.tipo)+(mine?' <span style="font-weight:500;color:var(--muted)">(este)</span>':'')+'</span>'+(d.detalle?'<span class="s">'+esc(d.detalle)+'</span>':'')+
      (d.enLinea&&Date.now()-d.ultimoUso<7*60000?'<span class="s" style="color:var(--greentext);font-weight:700">● En línea ahora</span>':'<span class="s">○ Desconectado · último uso '+ago(d.ultimoUso)+'</span>')+'<span class="s">Entró: '+(d.inicio?fmt(iso(new Date(d.inicio))):"—")+'</span></span>'+
      '<button type="button" data-closedev="'+esc(d.id)+'" style="border:1.5px solid var(--red);background:transparent;color:var(--redtext);border-radius:12px;height:40px;padding:0 12px;font-weight:700;font-size:13px">Cerrar</button></div>'}).join(""):'<span class="tsub">Esta cuenta no tiene ninguna sesión abierta.</span>')+
   (ds.length>1?'<button type="button" class="btn" data-closealldev="1" style="height:44px;font-size:14px;background:var(--chip);color:var(--redtext)">Cerrar sesión en todos</button>':'')+
   '</div>'}

/* Menú "Mi cuenta" */
function vMenu(){return '<div class="overlay"><div class="sheet" role="dialog" aria-label="Mi cuenta">'+
  '<div class="row between"><span style="display:flex;flex-direction:column;gap:2px"><b style="font-size:16px">'+esc(S.me?S.me.name:"")+'</b><span class="tsub">Usuario: '+esc(S.me?S.me.user:"")+'</span></span><button class="iconbtn" data-closemenu="1" aria-label="Cerrar" style="background:var(--chip);color:var(--fg)">'+IC.close+'</button></div>'+
  (S.me&&S.me.role==="supremo"?'<button class="menuitem" data-golocales="1">'+IC.pin+'Locales</button>':'')+
  '<button class="menuitem" data-logout="1" style="color:var(--redtext)">'+IC.exit+'Salir</button></div></div>'}
function vPwd(){return header("Cambiar contraseña","list","Cancelar")+'<form class="body" id="pwdf" novalidate>'+
  '<label class="field" for="pold">Contraseña actual<input id="pold" type="password" autocomplete="current-password"></label>'+
  '<label class="field" for="pnew">Nueva contraseña<input id="pnew" type="password" autocomplete="new-password" placeholder="Mínimo 6 caracteres"></label>'+
  '<label class="field" for="pnew2">Repita la nueva contraseña<input id="pnew2" type="password" autocomplete="new-password"></label>'+
  (S.err?'<span class="err">'+S.err+'</span>':'')+'<button class="btn navy" type="submit">Cambiar contraseña</button></form>'}

/* Imagen de la ficha para compartir */
function loadImg(src){return new Promise(function(ok,no){var i=new Image();i.onload=function(){ok(i)};i.onerror=no;i.src=src})}
function wrap(g,text,x,y,maxW,lh,maxLines){var words=String(text).split(/\s+/),line="",n=0;
  for(var i=0;i<words.length;i++){var t=line?line+" "+words[i]:words[i];if(g.measureText(t).width>maxW&&line){g.fillText(line,x,y);y+=lh;line=words[i];if(++n>=maxLines-1){line+=" …";break}}else line=t}
  g.fillText(line,x,y);return y+lh}
function fichaImage(p){
  var v=last(p),n=p.vetos.length,W=900,named=!!(p.name&&p.name.trim());
  var H=120+900+70+(named?72:0)+110+130+40;
  var c=document.createElement("canvas");c.width=W;c.height=H;var g=c.getContext("2d");
  return Promise.all([loadImg(p.photos[0]||p.thumb),loadImg(ICON).catch(function(){return null})]).then(function(r){
    var img=r[0],ic=r[1];
    g.fillStyle="#03264C";g.fillRect(0,0,W,H);
    if(ic)g.drawImage(ic,40,26,68,68);
    g.fillStyle="#B9C7DA";g.font="600 26px system-ui, Arial, sans-serif";g.fillText("SQUADRA · FICHA DE VETO",126,72);
    var s=Math.max(W/img.width,900/img.height);g.save();g.beginPath();g.rect(0,120,W,900);g.clip();
    g.drawImage(img,(W-img.width*s)/2,120+(900-img.height*s)/2,img.width*s,img.height*s);g.restore();
    var y=1080;g.font="700 30px system-ui, Arial, sans-serif";
    g.fillStyle="#B42318";g.fillRect(40,y-40,170,56);g.fillStyle="#fff";g.fillText("VETADO",62,y-2);
    if(n>1){g.fillStyle="#fff";g.fillRect(226,y-40,170,56);g.fillStyle="#03264C";g.fillText(n+"° veto",250,y-2)}
    y+=70;
    if(named){g.fillStyle="#fff";g.font="700 54px system-ui, Arial, sans-serif";g.fillText(p.name.trim().slice(0,28),40,y+20);y+=72}
    g.font="500 30px system-ui, Arial, sans-serif";g.fillStyle="#B9C7DA";g.fillText("Vetado desde",40,y+10);if(v.hasta)g.fillText("Se desveta",470,y+10);
    g.fillStyle="#fff";g.font="700 38px system-ui, Arial, sans-serif";g.fillText(fmt(v.desde),40,y+58);if(v.hasta)g.fillText(fmt(v.hasta),470,y+58);y+=110;
    g.font="500 30px system-ui, Arial, sans-serif";g.fillStyle="#B9C7DA";g.fillText("Vetado en",40,y+10);
    g.fillStyle="#fff";g.font="700 34px system-ui, Arial, sans-serif";wrap(g,locText(v),40,y+56,W-80,42,2);
    return c.toDataURL("image/png");
  });
}
function sharePicture(){
  if(!S.shareImg)return;S.busy="Abriendo compartir…";render();
  Backend.shareImage(S.shareImg,"").then(function(){S.busy="";render()},function(err){
    S.busy="";render();if(err&&err.name==="AbortError")return;
    notify(Backend.isNative()?"No se pudo compartir. Intente de nuevo.":"Este navegador no comparte imágenes: use Descargar imagen.")});
}
function prepareShare(){var p=find(S.id);if(!p)return;S.shareImg="";
  ensurePhotos(p,function(){fichaImage(p).then(function(url){S.shareImg=url;render()},function(){S.share=false;render();notify("No se pudo preparar la imagen.")})})}

/* Sesión y datos en vivo */
var stopPeople=null,firstSnap=true,stopLocales=null;
function onPeople(list,changes,fromCache){
  var prev={};S.people.forEach(function(p){prev[p.id]=p});
  S.people=list.map(function(p){p.color=colorFor(p.id);applyCache(p);return p});
  S.ready=true;S.offline=!!fromCache&&!navigator.onLine;
  if(!firstSnap){changes.forEach(function(ch){
    var p=find(ch.id);if(!p||ch.type==="removed")return;var old=prev[p.id];
    var isNew=(!old||p.vetos.length>old.vetos.length)&&(!p.at||p.at>=S.openedAt-60000);
    if(isNew&&active(p)&&!ch.local&&!S.busy&&!(S.mine[p.id]&&Date.now()-S.mine[p.id]<15000)){
      var txt=(p.vetos.length>1?p.vetos.length+"° veto: ":"Nuevo veto: ")+nm(p)+" · "+locText(last(p),true);notify(txt);Backend.localNotify("Squadra Vetados",txt)}
  })}
  /* La primera carga desde internet no avisa: solo lo que llegue después de abrir la app */
  if(firstSnap&&!fromCache)firstSnap=false;render();
}
Backend.onSession(function(me,reason){
  S.booting=false;
  if(stopPeople){stopPeople();stopPeople=null}
  if(stopLocales&&!me){stopLocales();stopLocales=null}
  if(!me){
    S.me=null;S.role=null;S.people=[];S.ready=false;S.photoCache={};S.accounts=[];Backend.protectScreen(false);
    var show=function(need){S.setup=need;go("start");S.err=reason||"";render()};Backend.needsSetup().then(show,function(){show(false)});
    return;
  }
  var first=!S.me;S.me=me;S.role=me.role==="consulta"?"consulta":"admin";
  Backend.protectScreen(false);
  if(first){S.tab="vetados";S.q="";firstSnap=true;S.openedAt=Date.now();S.ready=false;go("list");Backend.askNotifications()}else render();
  stopPeople=Backend.watchPeople(onPeople,function(err){S.err=Backend.message(err);render()});
  if(!stopLocales)stopLocales=Backend.watchLocales(function(list){setLocales(list);render()});
});
window.addEventListener("online",function(){S.offline=false;render()});
window.addEventListener("offline",function(){S.offline=true;render()});
/* Botón "atrás" del celular (y del navegador): vuelve a la pantalla anterior en vez de cerrar la app */
var guard=false,consuming=false;
function overlayOpen(){return !!(S.crop||S.share||S.zoom||S.menu)}
function syncGuard(){
  var needs=(S.view!=="list"&&S.view!=="start")||overlayOpen();
  if(needs&&!guard){try{history.pushState({squadra:1},"");guard=true}catch(_){}}
  else if(!needs&&guard){guard=false;consuming=true;try{history.back()}catch(_){consuming=false}}
}
function appBack(){
  if(S.busy){syncGuard();return}
  if(S.crop){S.crop=null;render();return}
  if(S.zoom||S.share||S.menu){S.zoom=false;S.share=false;S.menu=false;render();return}
  var V=S.view;
  if(V==="list"&&S.selMode){S.selMode=false;S.sel={};render();return}
  if(V==="edit"){S.edit=null;go("detail");return}
  if(V==="form"){var fd=S.form&&S.form.fromDetail;S.form=null;go(fd?"detail":"list");return}
  if(V==="accform"){S.acc=null;go("accounts");return}
  if(V==="detail"||V==="historial"||V==="accounts"||V==="pwd"||V==="locales"){go("list");return}
  render();
}
window.addEventListener("popstate",function(){
  if(consuming){consuming=false;return}
  guard=false;appBack();
});
render();
window.__squadraReady=true;
