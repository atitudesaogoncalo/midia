// Servidor de notificações do app da Mídia Atitude SG (Cloudflare Workers, plano gratuito).
// O que faz: guarda em qual celular cada pessoa quer receber avisos e, quando o app pede, envia a notificação (Web Push).
// Não guarda senha nem chave de ninguém: a chave de envio (VAPID) é criada aqui dentro na primeira vez e fica no KV.
// Quem pode usar: só quem está logado no app e com cadastro ativo (confere o login no Google e o cadastro no banco).
//
// Publicar: painel da Cloudflare > Workers > midia-avisos > Editar código > colar este arquivo > Implantar.
// Precisa de um KV ligado com o nome KV.

const PROJETO = 'midia-atitude-sg';
const ORIGENS = ['https://atitudesaogoncalo.github.io'];
const CONTATO = 'https://atitudesaogoncalo.github.io/midia/';
// Só enviamos para os serviços de notificação dos navegadores (nunca para um endereço qualquer).
const SERVICOS = [/^fcm\.googleapis\.com$/, /\.push\.apple\.com$/, /^updates\.push\.services\.mozilla\.com$/, /\.notify\.windows\.com$/];
const MAX_PARA = 8, MAX_APARELHOS = 4, MAX_POR_HORA = 150;

const te = new TextEncoder();
const b64u = b => btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const deb64u = s => { s = String(s).replace(/-/g, '+').replace(/_/g, '/'); return Uint8Array.from(atob(s + '='.repeat((4 - s.length % 4) % 4)), c => c.charCodeAt(0)); };
const junta = (...p) => { const o = new Uint8Array(p.reduce((n, x) => n + x.length, 0)); let i = 0; for (const x of p) { o.set(x, i); i += x.length; } return o; };

// ---- chave de envio (VAPID): criada uma vez e guardada no KV
let vapidMem = null;
async function vapid(env) {
  if (vapidMem) return vapidMem;
  let v = await env.KV.get('vapid', 'json');
  if (!v) {
    const par = await crypto.subtle.generateKey({ name: 'ECDSA', namedCurve: 'P-256' }, true, ['sign', 'verify']);
    v = { jwk: await crypto.subtle.exportKey('jwk', par.privateKey), pub: b64u(await crypto.subtle.exportKey('raw', par.publicKey)) };
    await env.KV.put('vapid', JSON.stringify(v));
  }
  v.chave = await crypto.subtle.importKey('jwk', v.jwk, { name: 'ECDSA', namedCurve: 'P-256' }, false, ['sign']);
  return (vapidMem = v);
}
const jwts = {};
async function vapidJwt(env, origem) {
  const agora = Math.floor(Date.now() / 1000);
  if (jwts[origem] && jwts[origem].ate > agora + 600) return jwts[origem].t;
  const v = await vapid(env), ate = agora + 12 * 3600;
  const base = b64u(te.encode(JSON.stringify({ typ: 'JWT', alg: 'ES256' }))) + '.' + b64u(te.encode(JSON.stringify({ aud: origem, exp: ate, sub: CONTATO })));
  const t = base + '.' + b64u(await crypto.subtle.sign({ name: 'ECDSA', hash: 'SHA-256' }, v.chave, te.encode(base)));
  jwts[origem] = { t, ate };
  return t;
}

// ---- cifra da mensagem (RFC 8291, aes128gcm): só o celular de destino consegue ler
const hkdf = async (salt, ikm, info, bytes) => new Uint8Array(await crypto.subtle.deriveBits({ name: 'HKDF', hash: 'SHA-256', salt, info }, await crypto.subtle.importKey('raw', ikm, 'HKDF', false, ['deriveBits']), bytes * 8));
async function cifrar(sub, texto) {
  const ua = deb64u(sub.keys.p256dh), auth = deb64u(sub.keys.auth);
  const par = await crypto.subtle.generateKey({ name: 'ECDH', namedCurve: 'P-256' }, true, ['deriveBits']);
  const as = new Uint8Array(await crypto.subtle.exportKey('raw', par.publicKey));
  const uaChave = await crypto.subtle.importKey('raw', ua, { name: 'ECDH', namedCurve: 'P-256' }, false, []);
  const segredo = new Uint8Array(await crypto.subtle.deriveBits({ name: 'ECDH', public: uaChave }, par.privateKey, 256));
  const ikm = await hkdf(auth, segredo, junta(te.encode('WebPush: info\0'), ua, as), 32);
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const cek = await hkdf(salt, ikm, te.encode('Content-Encoding: aes128gcm\0'), 16);
  const nonce = await hkdf(salt, ikm, te.encode('Content-Encoding: nonce\0'), 12);
  const chave = await crypto.subtle.importKey('raw', cek, 'AES-GCM', false, ['encrypt']);
  const cifra = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv: nonce }, chave, junta(te.encode(texto), new Uint8Array([2]))));
  return junta(salt, new Uint8Array([0, 0, 16, 0]), new Uint8Array([as.length]), as, cifra);
}

const servicoOk = u => { try { const x = new URL(u); return x.protocol == 'https:' && SERVICOS.some(r => r.test(x.hostname)); } catch { return false; } };
// Envia para um aparelho. Devolve 'ok', 'fora' (aparelho não existe mais: apagar) ou 'erro'.
async function empurra(env, sub, corpo) {
  if (!servicoOk(sub.endpoint)) return 'fora';
  const v = await vapid(env), origem = new URL(sub.endpoint).origin;
  const r = await fetch(sub.endpoint, { method: 'POST', body: await cifrar(sub, corpo), headers: {
    'content-encoding': 'aes128gcm', 'content-type': 'application/octet-stream', ttl: '86400', urgency: 'high',
    authorization: `vapid t=${await vapidJwt(env, origem)}, k=${v.pub}` } }).catch(() => null);
  // fica no registro da Cloudflare (Workers > avisos > Observability): para onde foi e o que o serviço de notificação respondeu
  console.log('push', new URL(sub.endpoint).hostname, r ? r.status : 'sem resposta');
  if (!r) return 'erro';
  if (r.status == 404 || r.status == 410) return 'fora';
  return r.ok ? 'ok' : 'erro';
}

// ---- quem está pedindo: confere o login (token do Firebase) com as chaves públicas do Google
let chavesGoogle = null, chavesAte = 0;
async function quem(req) {
  const t = (req.headers.get('authorization') || '').replace(/^Bearer\s+/i, ''), [h, p, s] = t.split('.');
  if (!s) return null;
  try {
    const H = JSON.parse(new TextDecoder().decode(deb64u(h))), P = JSON.parse(new TextDecoder().decode(deb64u(p)));
    if (H.alg != 'RS256') return null;
    if (!chavesGoogle || Date.now() > chavesAte || !chavesGoogle.some(k => k.kid == H.kid)) {
      chavesGoogle = (await (await fetch('https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com')).json()).keys;
      chavesAte = Date.now() + 3600e3;
    }
    const k = chavesGoogle.find(k => k.kid == H.kid);
    if (!k) return null;
    const chave = await crypto.subtle.importKey('jwk', { kty: k.kty, n: k.n, e: k.e, alg: 'RS256', ext: true }, { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }, false, ['verify']);
    const agora = Date.now() / 1000;
    if (!(await crypto.subtle.verify('RSASSA-PKCS1-v1_5', chave, deb64u(s), te.encode(h + '.' + p)))) return null;
    if (P.aud != PROJETO || P.iss != 'https://securetoken.google.com/' + PROJETO || !(P.exp > agora) || !P.sub || P.sub.length > 128) return null;
    return { uid: P.sub, token: t };
  } catch { return null; }
}
// Cadastro ativo? Lê o próprio cadastro da pessoa no banco, com o login dela (as regras do banco deixam).
async function ativo(q, env) {
  if (await env.KV.get('a:' + q.uid)) return true;
  const r = await fetch(`https://firestore.googleapis.com/v1/projects/${PROJETO}/databases/(default)/documents/pessoas/${q.uid}`, { headers: { authorization: 'Bearer ' + q.token } }).catch(() => null);
  const ok = !!r && r.ok && ((await r.json()).fields || {}).status?.stringValue == 'ativo';
  if (ok) await env.KV.put('a:' + q.uid, '1', { expirationTtl: 600 }).catch(() => {});
  return ok;
}

const limpa = (x, n) => String(x == null ? '' : x).replace(/\s+/g, ' ').trim().slice(0, n);
const subOk = s => s && typeof s.endpoint == 'string' && s.endpoint.length < 1000 && servicoOk(s.endpoint) && s.keys && typeof s.keys.p256dh == 'string' && typeof s.keys.auth == 'string' && s.keys.p256dh.length < 200 && s.keys.auth.length < 100;
const aparelhos = async (env, uid) => (await env.KV.get('s:' + uid, 'json')) || [];

// Tudo roda "preso" ao waitUntil: se a pessoa fechar o app logo depois de tocar (a conexão cai no meio),
// a Cloudflare cancelaria o trabalho pela metade e o aviso nunca sairia. Assim ele termina mesmo sem ninguém esperando a resposta.
export default {
  fetch(req, env, ctx) {
    const p = trata(req, env, ctx);
    if (ctx && ctx.waitUntil) ctx.waitUntil(p.then(() => {}, () => {}));
    return p;
  },
};
const trata = async (req, env, ctx) => {
  {
    const origem = req.headers.get('origin') || '', cors = { 'access-control-allow-origin': ORIGENS.includes(origem) ? origem : ORIGENS[0], 'access-control-allow-headers': 'authorization, content-type', 'access-control-allow-methods': 'GET, POST, OPTIONS', 'access-control-max-age': '86400', vary: 'origin' };
    const json = (o, status = 200) => new Response(JSON.stringify(o), { status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', ...cors } });
    const rota = new URL(req.url).pathname;
    if (req.method == 'OPTIONS') return new Response(null, { status: 204, headers: cors });
    try {
      if (req.method == 'GET' && rota == '/') return json({ ok: true, servico: 'avisos da midia' });
      // chave pública: o app precisa dela para registrar o celular
      if (req.method == 'GET' && rota == '/chave') return json({ chave: (await vapid(env)).pub });
      if (req.method != 'POST') return json({ erro: 'nao encontrado' }, 404);
      const q = await quem(req);
      if (!q) return json({ erro: 'login' }, 401);
      const d = await req.json().catch(() => null);
      if (!d || typeof d != 'object') return json({ erro: 'pedido' }, 400);

      // sair: tira este celular da lista (qualquer pessoa logada pode tirar o próprio)
      if (rota == '/sair') {
        const l = await aparelhos(env, q.uid), n = l.filter(s => s.endpoint != d.endpoint);
        if (n.length != l.length) await (n.length ? env.KV.put('s:' + q.uid, JSON.stringify(n)) : env.KV.delete('s:' + q.uid));
        return json({ ok: true });
      }
      if (!(await ativo(q, env))) return json({ erro: 'cadastro' }, 403);

      // assinar: guarda este celular na lista da pessoa
      if (rota == '/assinar') {
        if (!subOk(d.sub)) return json({ erro: 'aparelho' }, 400);
        const s = { endpoint: d.sub.endpoint, keys: { p256dh: d.sub.keys.p256dh, auth: d.sub.keys.auth } };
        const l = await aparelhos(env, q.uid);
        if (!l.some(x => x.endpoint == s.endpoint && x.keys.auth == s.keys.auth)) await env.KV.put('s:' + q.uid, JSON.stringify([s, ...l.filter(x => x.endpoint != s.endpoint)].slice(0, MAX_APARELHOS)));
        return json({ ok: true });
      }

      // enviar: manda a notificação para os celulares das pessoas indicadas
      if (rota == '/enviar') {
        const para = [...new Set((Array.isArray(d.para) ? d.para : []).map(String))].filter(u => u && u.length <= 128).slice(0, MAX_PARA);
        // Formato "declarativo" (padrão novo do Web Push): o próprio celular mostra o aviso, mesmo com o app fechado e sem acordar o app (iPhone com iOS 18.4 ou mais novo).
        // Nos outros, o app recebe este mesmo texto e mostra a notificação (sw.js).
        const titulo = limpa(d.titulo, 120), caminho = limpa(d.rota, 100).replace(/[^\w\-/.]/g, '');
        const corpo = JSON.stringify({ web_push: 8030, notification: { title: titulo, body: limpa(d.texto, 300), navigate: CONTATO + '#' + (caminho || 'recados'), data: { rota: caminho } } });
        if (!para.length || !titulo) return json({ erro: 'pedido' }, 400);
        // freio: cada pessoa pode disparar até MAX_POR_HORA envios por hora
        const hora = 'r:' + q.uid + ':' + Math.floor(Date.now() / 3600e3), usados = +(await env.KV.get(hora)) || 0;
        if (usados >= MAX_POR_HORA) return json({ erro: 'limite' }, 429);
        await env.KV.put(hora, String(usados + para.length), { expirationTtl: 7200 }).catch(() => {});
        let enviados = 0, semAparelho = 0;
        const manda = () => Promise.all(para.map(async uid => {
          const l = await aparelhos(env, uid);
          if (!l.length) { semAparelho++; return; }
          const res = await Promise.all(l.map(s => empurra(env, s, corpo)));
          if (res.includes('ok')) enviados++;
          if (res.includes('fora')) { const fica = l.filter((_, i) => res[i] != 'fora'); await (fica.length ? env.KV.put('s:' + uid, JSON.stringify(fica)) : env.KV.delete('s:' + uid)).catch(() => {}); }
        }));
        // teste com espera: só para a própria pessoa. O servidor responde na hora e envia alguns segundos depois,
        // para dar tempo de fechar o app e ver a notificação chegar com ele fechado.
        const espera = para.length == 1 && para[0] == q.uid ? Math.min(20, Math.max(0, +d.espera || 0)) : 0;
        if (espera && ctx && ctx.waitUntil) {
          const n = (await aparelhos(env, q.uid)).length;
          if (n) ctx.waitUntil(new Promise(r => setTimeout(r, espera * 1000)).then(manda).then(() => console.log('teste com espera enviado', enviados)).catch(() => {}));
          return json({ ok: true, agendado: n ? espera : 0, enviados: 0, semAparelho: n ? 0 : 1 });
        }
        await manda();
        return json({ ok: true, enviados, semAparelho });
      }
      return json({ erro: 'nao encontrado' }, 404);
    } catch (e) {
      return json({ erro: 'interno' }, 500);
    }
  }
};
