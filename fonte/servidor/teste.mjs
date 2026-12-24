import fs from 'node:fs';import crypto from 'node:crypto';import * as ece from 'http_ece';
// carrega o worker expondo a função de cifra só para o teste
// Uso: npm i http_ece && node fonte/servidor/teste.mjs
import os from 'node:os';import path from 'node:path';
const aqui=path.dirname(new URL(import.meta.url).pathname),tmp=path.join(os.tmpdir(),'_worker_teste.mjs');
fs.writeFileSync(tmp,fs.readFileSync(path.join(aqui,'worker.js'),'utf8')+'\nexport {cifrar};');
const W=await import(tmp+'?'+Date.now());
const b64u=b=>Buffer.from(b).toString('base64url');
let ok=0,fal=0;const chk=(n,c,x)=>{c?ok++:(fal++,console.log('ERRO',n,x===undefined?'':JSON.stringify(x).slice(0,300)));if(c)console.log('OK  ',n)};
// ---- 1. cifra: o "celular" (chave ECDH + segredo) consegue abrir com uma biblioteca independente
const ua=crypto.createECDH('prime256v1');ua.generateKeys();const auth=crypto.randomBytes(16);
const sub={endpoint:'https://fcm.googleapis.com/fcm/send/abc',keys:{p256dh:b64u(ua.getPublicKey()),auth:b64u(auth)}};
const msg=JSON.stringify({title:'Você foi escalado domingo, 03/01',body:'Noite, chegada 17h. Ação e coração.',rota:'ev/x1'});
const cif=await W.cifrar(sub,msg);
const abre=ece.decrypt(Buffer.from(cif),{version:'aes128gcm',privateKey:ua,authSecret:auth});
chk('mensagem cifrada abre no celular e o texto confere (com acento)',abre.toString('utf8')==msg,abre.toString('utf8'));
chk('cabeçalho no formato aes128gcm',cif.length>86&&cif[20]==65&&cif[16]==0&&cif[18]==16);
// ---- 2. servidor inteiro, com KV, Google, banco e serviço de push de mentira
const kv=new Map();const env={KV:{get:async(k,t)=>{const v=kv.get(k);return v===undefined?null:t=='json'?JSON.parse(v):v},put:async(k,v)=>{kv.set(k,v)},delete:async k=>{kv.delete(k)}}};
const {publicKey,privateKey}=crypto.generateKeyPairSync('rsa',{modulusLength:2048});const jwk={...publicKey.export({format:'jwk'}),kid:'k1',alg:'RS256',use:'sig'};
const token=(uid,extra={})=>{const h=b64u(JSON.stringify({alg:'RS256',kid:'k1',typ:'JWT'})),p=b64u(JSON.stringify({aud:'midia-atitude-sg',iss:'https://securetoken.google.com/midia-atitude-sg',sub:uid,exp:Math.floor(Date.now()/1000)+3600,...extra}));return h+'.'+p+'.'+b64u(crypto.sign('sha256',Buffer.from(h+'.'+p),privateKey))};
const status={A:'ativo',B:'ativo',P:'pendente'};const enviados=[];let respostaPush=201;
globalThis.fetch=async(u,o={})=>{u=String(u);
 if(u.includes('securetoken@system'))return new Response(JSON.stringify({keys:[jwk]}));
 if(u.includes('firestore.googleapis.com')){const uid=u.split('/pessoas/')[1];const t=(o.headers.authorization||'').slice(7);const quem=JSON.parse(Buffer.from(t.split('.')[1],'base64url')).sub;if(quem!=uid||!status[uid])return new Response('{}',{status:403});return new Response(JSON.stringify({fields:{status:{stringValue:status[uid]}}}))}
 enviados.push({u,h:o.headers,corpo:Buffer.from(o.body)});return new Response('',{status:respostaPush})};
const pede=(rota,{metodo='POST',uid,corpo,tok,origem='https://atitudesaogoncalo.github.io'}={})=>W.default.fetch(new Request('https://w.dev'+rota,{method:metodo,headers:{origin:origem,...(uid||tok?{authorization:'Bearer '+(tok||token(uid))}:{}),'content-type':'application/json'},body:metodo=='POST'?JSON.stringify(corpo||{}):undefined}),env);
let r=await pede('/chave',{metodo:'GET'});const chave=(await r.json()).chave;
chk('entrega a chave pública (65 bytes) e guarda o par',Buffer.from(chave,'base64url').length==65&&kv.has('vapid')&&r.headers.get('access-control-allow-origin')=='https://atitudesaogoncalo.github.io');
r=await pede('/chave',{metodo:'GET'});chk('a chave não muda na segunda vez',(await r.json()).chave==chave);
r=await pede('/assinar',{corpo:{sub}});chk('sem login: recusa (401)',r.status==401);
r=await pede('/assinar',{tok:token('A',{aud:'outro-projeto'}),corpo:{sub}});chk('login de outro projeto: recusa',r.status==401);
r=await pede('/assinar',{tok:token('A',{exp:1}),corpo:{sub}});chk('login vencido: recusa',r.status==401);
r=await pede('/assinar',{tok:token('A').slice(0,-6)+'AAAAAA',corpo:{sub}});chk('login com assinatura adulterada: recusa',r.status==401);
r=await pede('/assinar',{uid:'P',corpo:{sub}});chk('cadastro pendente: recusa (403)',r.status==403);
r=await pede('/assinar',{uid:'A',corpo:{sub:{...sub,endpoint:'https://site-qualquer.com/x'}}});chk('endereço que não é serviço de notificação: recusa',r.status==400);
r=await pede('/assinar',{uid:'A',corpo:{sub}});chk('ativo registra o celular',r.status==200&&JSON.parse(kv.get('s:A')).length==1);
r=await pede('/assinar',{uid:'A',corpo:{sub}});chk('registrar de novo não duplica',JSON.parse(kv.get('s:A')).length==1);
const ua2=crypto.createECDH('prime256v1');ua2.generateKeys();const auth2=crypto.randomBytes(16);const sub2={endpoint:'https://web.push.apple.com/QW/xyz',keys:{p256dh:b64u(ua2.getPublicKey()),auth:b64u(auth2)}};
await pede('/assinar',{uid:'B',corpo:{sub:sub2}});
r=await pede('/enviar',{uid:'P',corpo:{para:['A'],titulo:'x'}});chk('pendente não envia',r.status==403);
r=await pede('/enviar',{uid:'A',corpo:{para:[],titulo:'x'}});chk('sem destinatário: recusa',r.status==400);
r=await pede('/enviar',{uid:'A',corpo:{para:['B','A','Z'],titulo:'Saiu o briefing de domingo',texto:'Levar toalha  extra\n\n',rota:'ev/abc/brief<script>'}});const j=await r.json();
chk('envia para quem tem celular e conta quem não tem',r.status==200&&j.enviados==2&&j.semAparelho==1&&enviados.length==2,j);
const pa=enviados.find(e=>e.u.includes('apple'));const aberto=JSON.parse(ece.decrypt(pa.corpo,{version:'aes128gcm',privateKey:ua2,authSecret:auth2}).toString());
chk('o celular de destino abre a mensagem certa, no formato que o iPhone mostra sozinho, com a rota limpa',aberto.web_push===8030&&aberto.notification.title=='Saiu o briefing de domingo'&&aberto.notification.body=='Levar toalha extra'&&aberto.notification.navigate=='https://atitudesaogoncalo.github.io/midia/#ev/abc/briefscript'&&aberto.notification.data.rota=='ev/abc/briefscript',aberto);
const m=/vapid t=([^,]+), k=(.+)/.exec(pa.h.authorization);const [jh,jp,js]=m[1].split('.');const P=JSON.parse(Buffer.from(jp,'base64url'));
const pubKey=crypto.createPublicKey({key:{kty:'EC',crv:'P-256',x:b64u(Buffer.from(chave,'base64url').subarray(1,33)),y:b64u(Buffer.from(chave,'base64url').subarray(33))},format:'jwk'});
chk('identificação do servidor (VAPID) é válida para a Apple',m[2]==chave&&P.aud=='https://web.push.apple.com'&&P.exp-Date.now()/1000<=86400&&P.sub.startsWith('https://')&&crypto.verify('sha256',Buffer.from(jh+'.'+jp),{key:pubKey,dsaEncoding:'ieee-p1363'},Buffer.from(js,'base64url'))&&pa.h['content-encoding']=='aes128gcm'&&pa.h.ttl=='86400',P);
respostaPush=410;enviados.length=0;r=await pede('/enviar',{uid:'A',corpo:{para:['B'],titulo:'x'}});
chk('celular que não existe mais sai da lista',(await r.json()).enviados==0&&!kv.has('s:B'));
respostaPush=201;r=await pede('/sair',{uid:'A',corpo:{endpoint:sub.endpoint}});chk('sair tira o celular',r.status==200&&!kv.has('s:A'));
await pede('/assinar',{uid:'A',corpo:{sub}});kv.set('r:A:'+Math.floor(Date.now()/3600e3),'150');r=await pede('/enviar',{uid:'A',corpo:{para:['A'],titulo:'x'}});chk('freio de envios por hora',r.status==429);
// teste com espera: responde na hora e envia depois (o app fecha e a notificação chega)
kv.delete('r:A:'+Math.floor(Date.now()/3600e3));enviados.length=0;let depois=null,presos=0;const ctx={waitUntil:p=>{depois=p;presos++}};
r=await W.default.fetch(new Request('https://w.dev/enviar',{method:'POST',headers:{origin:'https://atitudesaogoncalo.github.io',authorization:'Bearer '+token('A'),'content-type':'application/json'},body:JSON.stringify({para:['A'],titulo:'Funcionou!',espera:0.2})}),env,ctx);
let je=await r.json();chk('teste com espera: responde na hora, sem ter enviado ainda',r.status==200&&je.agendado==0.2&&enviados.length==0&&!!depois,je);
await depois;chk('e envia depois da espera',enviados.length==1);
enviados.length=0;presos=0;r=await W.default.fetch(new Request('https://w.dev/enviar',{method:'POST',headers:{origin:'https://atitudesaogoncalo.github.io',authorization:'Bearer '+token('A'),'content-type':'application/json'},body:JSON.stringify({para:['B'],titulo:'x',espera:5})}),env,ctx);
chk('espera só vale para teste em si mesmo (para outra pessoa envia na hora)',presos==1&&(await r.json()).agendado===undefined);
// pessoa fecha o app no meio do pedido: o trabalho inteiro tem que estar entregue ao waitUntil
{let preso=null;const c2={waitUntil:p=>{preso=preso||p}};enviados.length=0;kv.delete('r:A:'+Math.floor(Date.now()/3600e3));
 const pr=W.default.fetch(new Request('https://w.dev/enviar',{method:'POST',headers:{origin:'https://atitudesaogoncalo.github.io',authorization:'Bearer '+token('A'),'content-type':'application/json'},body:JSON.stringify({para:['A'],titulo:'x'})}),env,c2);
 chk('o pedido inteiro fica preso ao waitUntil desde o começo (não é cancelado se o app fechar)',!!preso&&typeof preso.then=='function');await preso;await pr;chk('e o envio acontece',enviados.length==1)}
r=await pede('/enviar',{metodo:'GET'});chk('endereço errado: 404',r.status==404);
r=await W.default.fetch(new Request('https://w.dev/enviar',{method:'OPTIONS',headers:{origin:'https://atitudesaogoncalo.github.io'}}),env);chk('navegador pode chamar (CORS)',r.status==204&&r.headers.get('access-control-allow-headers').includes('authorization'));
r=await pede('/chave',{metodo:'GET',origem:'https://outro.site'});chk('outro site não é liberado',r.headers.get('access-control-allow-origin')=='https://atitudesaogoncalo.github.io');
console.log(`${ok+fal} verificações.`,fal?'HÁ ERROS':'TUDO OK');
