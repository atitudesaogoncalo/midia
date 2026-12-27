// Utilidades pequenas, sem estado.
export const $=i=>document.getElementById(i);
export const esc=x=>String(x??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
// Na demonstração (demo.html) nada vai para o aparelho: ela mora no mesmo endereço do app e não pode mexer nos ajustes de quem usa o app de verdade.
const mem=new Map();export const zerarDemo=()=>mem.clear();
export const store=DEMO?{get:(k,d)=>mem.get(k)??d,set:(k,v)=>{mem.set(k,JSON.parse(JSON.stringify(v)))},del:k=>{mem.delete(k)}}:{
 get(k,d){try{const v=JSON.parse(localStorage.getItem('midia.'+k));return v??d}catch{return d}},
 set(k,v){try{localStorage.setItem('midia.'+k,JSON.stringify(v))}catch{}},
 del(k){try{localStorage.removeItem('midia.'+k)}catch{}}};
export const hhmm=x=>{const m=/^(\d{1,2})(?:h|:)(\d{2})?$/.exec(String(x||'').trim());return m?m[1].padStart(2,'0')+':'+(m[2]||'00'):'00:00'};
export const hr=x=>{const[h,m]=String(x||'00:00').split(':');return +h+'h'+(m&&m!='00'?m:'')};
export const dataDe=s=>{const[y,m,d]=String(s).split('-').map(Number);return new Date(y,(m||1)-1,d||1)};
export const iso=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
// O dia do app vira às 3h da manhã: num culto que passa da meia-noite (Virada, vigília), quem está servindo continua vendo a tela de hoje.
export const hoje=()=>{const d=new Date(Date.now()-3*36e5);d.setHours(0,0,0,0);return d};
export const faltam=dt=>Math.round((dt-hoje())/864e5);
export const fmt=(d,o)=>d.toLocaleDateString('pt-BR',o);
export const curto=d=>fmt(d,{day:'2-digit',month:'2-digit'});
export const longo=d=>fmt(d,{day:'numeric',month:'long'});
export const semana=d=>{const x=fmt(d,{weekday:'long'}).replace('-feira','');return x[0].toUpperCase()+x.slice(1)};
export const sem3=d=>semana(d).toLowerCase().slice(0,3);
export const mes3=d=>fmt(d,{month:'short'}).replace('.','').toLowerCase();
export const mesAno=d=>{const m=fmt(d,{month:'long',year:'numeric'}).replace(' de ',' ');return m[0].toUpperCase()+m.slice(1)};
export const relativo=n=>n==0?'Hoje':n==1?'Amanhã':n>1&&n<7?`Em ${n} dias`:n>=7&&n<14?'Semana que vem':n>=14?`Em ${Math.round(n/7)} semanas`:n==-1?'Ontem':`Há ${-n} dias`;
export const ha=t=>{if(!t)return'';const d=new Date(t),s=(Date.now()-d)/1e3;
 if(s<60)return'agora';if(s<3600)return`há ${Math.floor(s/60)} min`;if(s<86400&&d.getDate()==new Date().getDate())return d.toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit'});
 if(s<172800)return'ontem';return curto(d)};
export const hora=t=>t?new Date(t).toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit'}):'';
export const zap=t=>'https://wa.me/?text='+encodeURIComponent(t);
export const base=location.href.split(/[?#]/)[0].replace(/[^/]*$/,'');
export const ios=/iPhone|iPad/.test(navigator.userAgent);
export const instalado=()=>matchMedia('(display-mode: standalone)').matches||!!navigator.standalone;
export const link=u=>/^https:\/\/[^\s<>"']+$/.test(String(u||'').trim())?String(u).trim():'';
// Iniciais só com letras e números (emoji no nome não quebra): "Ana Lima" -> AL
export const iniciais=n=>{const p=String(n||'').trim().split(/\s+/).map(x=>(x.match(/[\p{L}\p{N}]/u)||[''])[0]).filter(Boolean);return(p.slice(0,2).join('')||'?').toUpperCase()};
export const primeiro=n=>String(n||'').trim().split(/\s+/)[0]||'';
export const plural=(n,a,b)=>n==1?a:b;
export const lista=l=>l.length<2?l.join(''):l.slice(0,-1).join(', ')+' e '+l[l.length-1];
export const id6=()=>Math.random().toString(36).slice(2,8);
export const saudacao=()=>{const h=new Date().getHours();return h<5?'Boa noite':h<12?'Bom dia':h<18?'Boa tarde':'Boa noite'};
export const ir=h=>{if(location.hash.slice(1)==h)dispatchEvent(new HashChangeEvent('hashchange'));else location.hash=h};
