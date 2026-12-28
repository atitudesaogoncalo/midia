// Dados pessoais da ficha: data de nascimento (o app mostra a idade), célula e Instagram.
// Usado no cadastro e em Perfil > Editar. Só a própria pessoa e a liderança leem (regra do banco: fichas/{uid}).
import {$,esc,iso} from '../util.js';
import {idade,SEM_CELULA} from '../dados.js';

export function campos(f){f=f||{};const sem=f.celula==SEM_CELULA;
 return`<label class="campo">Data de nascimento<input id="fxn" type="date" required min="1920-01-01" max="${iso(new Date())}" value="${esc(f.nasc||'')}"></label>
<label class="campo">Sua célula<input id="fxc" maxlength="60" placeholder="Ex.: Zoe Mutondo" value="${sem?'':esc(f.celula||'')}" ${sem?'disabled':''}></label>
<label class="tarefa"><input type="checkbox" id="fxs" ${sem?'checked':''}><span>Ainda não participo de uma célula</span></label>
<label class="campo">Instagram (opcional)<input id="fxi" maxlength="80" placeholder="@seuinstagram" autocapitalize="none" autocorrect="off" spellcheck="false" value="${f.insta?'@'+esc(f.insta):''}"></label>
<p class="nota" style="margin-top:8px">Só você e a liderança veem esses dados.</p>`}
export function ligarCampos(){$('fxs').onchange=()=>{$('fxc').disabled=$('fxs').checked;if($('fxs').checked)$('fxc').value=''}}
// Lê e confere os campos. Devolve {ficha} ou {erro}.
export function ler(){const nasc=$('fxn').value,i=idade(nasc);
 if(i===null||i<8||i>99)return{erro:'Confira a data de nascimento.'};
 const celula=$('fxs').checked?SEM_CELULA:$('fxc').value.replace(/\s+/g,' ').trim().slice(0,60);
 if(!celula)return{erro:'Escreva o nome da sua célula ou marque que ainda não participa.'};
 const insta=$('fxi').value.trim().toLowerCase().replace(/^(https?:\/\/)?(www\.)?instagram\.com\//,'').replace(/^@/,'').replace(/[/?#].*$/,'');
 if(insta&&!/^[a-z0-9._]{1,30}$/.test(insta))return{erro:'Confira o Instagram: só o nome de usuário, sem espaço.'};
 return{ficha:{nasc,celula,insta}}}
