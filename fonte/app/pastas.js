// Pastas de vídeo no Drive da mídia, uma por evento. Quem cria é um script na conta Google da mídia (fonte/servidor/pastas.gs),
// chamado daqui com o login de quem pede. Só líder ou coordenação consegue. O link volta e fica guardado no evento.
import {E} from './dados.js';
import {acoes} from './nuvem.js';
// Endereço do script publicado (Apps Script > Implantar > App da Web). Vazio = recurso desligado.
export const URL_PASTAS=DEMO?'demo':typeof PASTAS_TESTE=='string'?PASTAS_TESTE:'https://script.google.com/macros/s/AKfycbxzVUKpBs6d_2Iu_6yaZiWHgrgimKPM6AMXNLSPm373_-MFlkERO35zRvIt9VYJw_yA/exec';
export const ligado=()=>!!URL_PASTAS&&!!E.eu&&['lider','admin'].includes(E.eu.papel);
// Cria (ou acha) as pastas dos eventos passados e grava o link em cada um. Devolve quantos links gravou.
export async function criar(eventos){const l=eventos.filter(e=>e&&e.id&&e.data&&e.nome).map(e=>({id:e.id,data:e.data,nome:e.nome}));if(!l.length||!ligado())return 0;
 if(DEMO){for(const e of l)await acoes.pastaEvento(e.id,'https://drive.google.com/drive/folders/exemplo');return l.length}
 const token=await acoes.token();let n=0;
 for(let i=0;i<l.length;i+=20){
  // texto simples no corpo: assim o navegador não faz a pergunta prévia (CORS) que o Apps Script não responde
  const r=await fetch(URL_PASTAS,{method:'POST',redirect:'follow',headers:{'content-type':'text/plain;charset=utf-8'},body:JSON.stringify({token,eventos:l.slice(i,i+20)})});
  const d=await r.json();if(!d.ok)throw Object.assign(new Error('pastas'),{motivo:d.erro});
  for(const[id,url]of Object.entries(d.pastas||{}))if(/^https:\/\/drive\.google\.com\//.test(url)){await acoes.pastaEvento(id,url);n++}}
 return n}
export const erro=x=>x&&x.motivo=='permissao'?'Só a liderança cria a pasta.':x&&x.motivo=='login'?'O Drive não reconheceu o seu login. Feche e abra o app.':'Não deu para criar a pasta agora. Confira a internet.';
