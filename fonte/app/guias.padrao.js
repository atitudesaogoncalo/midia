// Guias que já vêm no app. A coordenação pode editar qualquer um (a edição vai para o banco e passa a valer no lugar).
// Formato do corpo, uma coisa por linha:  "# Título"  "1. passo"  "+ faça"  "- evite"  "! dica"  "> Nome do link | https://..."  e texto normal.
export const CATS=[['comeco','Começando no time','foguete'],['foto','Fotografia','camera'],['stories','Stories','video'],['lider','Para líderes','escudo']];
export const PADRAO=[
{id:'bemvindo',cat:'comeco',ordem:1,titulo:'Como o time funciona',resumo:'Times, domingos e as suas duas primeiras escalas',corpo:`A mídia tem times fixos. Cada time serve em 2 domingos por mês, sempre os mesmos.
Todo mundo faz um pouco: foto e stories. O líder do seu time distribui no dia.
# Suas duas primeiras escalas
1. Você serve ao lado de alguém mais experiente.
2. Observe, pergunte e faça junto.
3. Na terceira, você já entra na divisão normal do time.
! Dúvida? Fale com a liderança pela aba Recados.`},
{id:'combinados',cat:'comeco',ordem:2,titulo:'Os combinados do time',resumo:'O que vale para todo mundo, todo domingo',corpo:`+ Chegar 1 hora antes para orar com a intercessão.
+ Conversa rápida com o líder antes e depois do culto.
+ Colete fechado e roupa adequada.
- Servir de bermuda.
- Faltar sem avisar.`},
{id:'naovou',cat:'comeco',ordem:3,titulo:'Não posso ir. E agora?',resumo:'Como avisar pelo app',corpo:`1. Abra o culto no app e toque em "Não posso" (ou "Não vou mais", se já tinha confirmado).
2. Se alguém já topou cobrir você, marque a pessoa.
3. Se não, mande o aviso assim mesmo: o líder do seu time recebe na hora.
! Quanto antes você avisar, mais fácil achar alguém para o seu lugar.`},
{id:'entrega',cat:'comeco',ordem:4,titulo:'O que entregar depois do culto',resumo:'Prazos das fotos e dos vídeos',corpo:`# Fotos
1. 15 fotos destaque até 20 minutos depois do culto.
2. As outras 45 até o dia seguinte.
3. No culto, abra Envio: o app copia o nome do álbum e abre o Lightroom.
# Vídeos
1. Em Envio, o app copia o nome da sua pasta e abre o Drive. Crie a pasta e suba os vídeos.
2. Marque "Já enviei".`},
{id:'foto-momentos',cat:'foto',ordem:1,titulo:'Os três momentos do culto',resumo:'O que não pode faltar nas fotos',corpo:`Um culto bem coberto tem começo, meio e fim.
1. Antes: o templo e as pessoas chegando.
2. Durante: o altar e a adoração.
3. Depois: os abraços e as conversas do pós-culto.
+ Gente de frente e sorrindo.
+ Fotos que mostram a igreja e as pessoas juntas.
- Ficar muito tempo na frente de quem está cultuando.`},
{id:'foto-edicao',cat:'foto',ordem:2,titulo:'Antes de subir as fotos',resumo:'Três ajustes e um cuidado',corpo:`1. Endireitar.
2. Ajustar a luz.
3. Corrigir a cor.
- Filtro pesado.
! As 3 primeiras fotos do carrossel são da igreja e das pessoas, não de uma pessoa só.`},
{id:'stories-roteiro',cat:'stories',ordem:1,titulo:'A história do culto',resumo:'Do começo ao fim, para quem não veio',corpo:`Quem não veio precisa sentir como foi, do começo ao fim.
1. A chegada.
2. O louvor.
3. Um trecho da palavra.
4. O convite para o próximo culto.
+ Gravar na vertical, com o som ambiente.
+ Mandar os vídeos para quem edita ao longo do culto, não só no final.
- Pedir para alguém repetir uma reação.
! É só um guia. Fique livre, cuidando da história que você conta.`},
{id:'stories-publicar',cat:'stories',ordem:2,titulo:'Antes de publicar',resumo:'Revisão rápida que evita retrabalho',corpo:`1. Releia o texto.
2. Na dúvida, pergunte à liderança.
! Com a igreja escura, reação quase não aparece. Prefira os momentos com luz.`},
{id:'lider-brief',cat:'lider',ordem:1,titulo:'O briefing da semana',resumo:'Sai até quinta',corpo:`O líder monta o briefing e a coordenação revisa. Ele sai até quinta.
1. Abra o culto na Escala e toque no lápis.
2. Escreva o que importa se só der para uma coisa e, embaixo, um ponto por linha.
3. Ao salvar, quem está na escala recebe um aviso.`},
{id:'lider-cobertura',cat:'lider',ordem:2,titulo:'Como pedir cobertura',resumo:'Um nome por vez',corpo:`+ Chamar no privado, uma pessoa por vez.
- Perguntar "alguém consegue?" no grupo.
! No grupo, cada um espera o outro responder. No privado, a pessoa se sente chamada.`},
{id:'lider-corrigir',cat:'lider',ordem:3,titulo:'Como corrigir alguém',resumo:'No privado e logo depois do fato',corpo:`1. Comece pelo fato.
2. Pergunte o lado da pessoa.
3. Diga o que você espera.
4. Feche com "conto com você".
+ No privado e logo depois do fato, com mansidão.
- Bronca na frente dos outros.
- Comparar uma pessoa com a outra.`}];
