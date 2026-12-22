// Guias do ZapArte — artigos no padrão do estudo do ZapGPT: resposta
// primeiro, o que a ferramenta NÃO faz (honestidade), passo a passo com
// os nomes reais das telas, bloco de prompt copia-e-cola, FAQ datado e
// CTA com utm_content=guia-[slug]-fim. Nada de promessa inventada.

export const GUIAS = [
  {
    slug: 'agente-de-ia-no-whatsapp',
    category: 'Atendimento com IA',
    title: 'Agente de IA para WhatsApp: o que ele faz (e o que não faz)',
    excerpt: 'Um agente de IA no WhatsApp responde texto, áudio e imagem, qualifica o cliente e chama você quando a conversa precisa de gente. Veja como funciona na prática e o passo a passo pra ligar no seu número.',
    updated: '21/12/2026',
    readMinutes: 6,
    answer: 'Um agente de IA para WhatsApp é uma atendente virtual que responde no seu número 24 horas: entende mensagem de texto, áudio e foto, tira dúvidas com o que você ensinou, qualifica quem chama e avisa você quando a conversa precisa de uma pessoa. No ZapArte, ele se treina em minutos no Estúdio do Agente e você testa tudo no simulador antes de ir pro ar.',
    notDo: [
      'Não inventa preço, prazo ou estoque: pergunta que ela não sabe, ela chama você.',
      'Não substitui sua equipe: quando você assume a conversa, a IA pausa nela por 24h.',
      'Não faz disparo em massa sozinha: campanha é você quem aprova e agenda.',
    ],
    sections: [
      {
        h: 'O que a IA faz no dia a dia',
        paragraphs: [
          'Quem chama no WhatsApp recebe resposta em segundos, com o tom que você definiu — formal, próximo e simpático ou direto ao ponto. Ela entende áudio (transcreve e responde), foto do produto ou do problema, localização e figurinha.',
          'Antes de chamar você, ela coleta o essencial: nome, cidade/bairro e o que a pessoa procura — configurável por nicho. Com o módulo de vendas ligado, ela também pode mandar sua chave Pix pronta pra fechar.',
        ],
      },
      {
        h: 'Passo a passo no ZapArte',
        steps: [
          'Entre no painel e abra Agente de IA (menu WhatsApp).',
          'Em “Quem ele é”, defina nome, papel da atendente e mensagem de boas-vindas.',
          'Em “Como ele conversa”, ligue as habilidades: enviar fotos, mandar Pix e avisar promoções.',
          'Em “Quando você entra”, ajuste o horário comercial (Configurações) e o aviso pra sua equipe.',
          'Em “Vendas”, cadastre sua chave Pix — ela envia só quando a conversa chega lá.',
          'Em “Regras e FAQs”, escreva preço, entrega, trocas e as perguntas mais feitas.',
          'Clique em Testar e finja ser cliente no simulador. Errou? Ajuste e teste de novo, antes de ir pro ar.',
        ],
      },
    ],
    prompt: 'Você é {nome}, atendente de {negocio} no WhatsApp. Fale como gente digitando: frases curtas, naturais, sem lista numerada. Responda só com o que está nas regras abaixo; o que não souber, chame a equipe em vez de inventar.\n\nREGRAS:\n- Preço e condições: [descreva]\n- Entrega/prazo: [descreva]\n- Trocas: [descreva]\n\nAntes de chamar a equipe, pergunte: nome, cidade/bairro e o que procura.',
    faqs: [
      { q: 'A IA entende áudio?', a: 'Sim. Ela transcreve a mensagem de voz e responde ao conteúdo, como se tivesse ouvido.' },
      { q: 'E se ela responder errado?', a: 'Você testa tudo no simulador antes de ativar e ajusta as regras. No dia a dia, o painel “Precisa de você” mostra o que ficou sem tratamento.' },
      { q: 'Preciso deixar o computador ligado?', a: 'Não. O ZapArte roda na nuvem, 24 horas, acompanhado pelo celular ou computador.' },
    ],
    sources: [{ label: 'Estúdio do Agente de IA — ZapArte (painel)', note: 'telas e campos conferidos em 21/12/2026' }],
  },
  {
    slug: 'follow-up-whatsapp',
    category: 'Automação e custos',
    title: 'Follow-up automático no WhatsApp: retome quem sumiu sem virar spam',
    excerpt: 'Quem não respondeu recebe um lembrete automático dias depois — e para sozinho quando responde. Quem sumiu há mais tempo aparece em “Leads parados” e só recebe mensagem com a sua aprovação.',
    updated: '21/12/2026',
    readMinutes: 5,
    answer: 'Follow-up automático é a segunda mensagem que sai sozinha para quem recebeu sua campanha e não respondeu nada. No ZapArte são dois modos: o lembrete agendado da campanha (automático, para quando a pessoa responde) e os Leads parados (quem falou com você há 3+ dias — só sai com a sua aprovação, um a um).',
    notDo: [
      'Não insiste com quem já respondeu: qualquer resposta ou toque em botão para o follow-up daquela pessoa.',
      'Não dispara pra lista inteira de uma vez: respeita o limite diário do número.',
      'Não manda pros “parados” sem você aprovar cada envio.',
    ],
    sections: [
      {
        h: 'Os dois modos, um por situação',
        paragraphs: [
          'Lembrete da campanha: você configura na hora de criar o disparo — quantos dias depois e qual texto. Sai só para quem não interagiu, com limite próprio por dia (padrão conservador de 50/dia).',
          'Leads parados: ficam no topo da tela de Campanhas. São contatos cuja última conversa foi há 3+ dias sem resposta sua desde então. Você lê a última mensagem, decide e aprova o envio de um lembrete curto.',
        ],
      },
      {
        h: 'Passo a passo no ZapArte',
        steps: [
          'Campanhas → Novo Disparo → monte a mensagem principal.',
          'Na seção de follow-up, ligue a opção e escreva o lembrete (“passando rapidinho pra saber se ainda tem interesse…”).',
          'Defina dias depois do envio e o limite diário do lembrete; salve.',
          'Para quem sumiu sem campanha: Campanhas → painel “Leads parados” → Enviar lembrete, um a um.',
        ],
      },
    ],
    prompt: 'Oi, {{nome}}! Passando rapidinho pra saber se ainda tem interesse. Se fizer sentido pra você, te conto os detalhes por aqui mesmo — sem compromisso.',
    faqs: [
      { q: 'E se a pessoa já respondeu?', a: 'O follow-up cancela sozinho para aquele contato. Responder ou tocar num botão de resposta rápida conta como interação.' },
      { q: 'Posso testar antes de valer pra lista toda?', a: 'Sim: crie o follow-up já pausado (desmarque “ativar assim que criar”) e ligue pelo Histórico quando quiser.' },
    ],
    sources: [{ label: 'Novo Disparo e Histórico — ZapArte (painel)', note: 'fluxo conferido em 21/12/2026' }],
  },
  {
    slug: 'campanhas-whatsapp-sem-queimar-numero',
    category: 'Automação e custos',
    title: 'Campanhas no WhatsApp sem queimar seu número: limite, janela e variação',
    excerpt: 'Disparo seguro não é mandar pra todo mundo de uma vez. No ZapArte: teto de 100/dia por número, janela de envio espalhada no horário comercial, público por tag e texto com variação pra não parecer robô.',
    updated: '21/12/2026',
    readMinutes: 6,
    answer: 'Campanha segura no WhatsApp combina quatro travas: limite diário por número (o ZapArte trava em 100/dia somando tudo), janela de envio (as mensagens saem espalhadas no horário que você escolher, não de rajada), público segmentado por tag e texto com variação {{nome}} + {opção1|opção2} para cada pessoa receber uma frase diferente.',
    notDo: [
      'Não finge ser mensagem humana um-a-um: quem recebe sabe que é campanha — e pode sair (responder “PARAR” descadastra).',
      'Não ignora opt-out: quem pede pra sair, sai na hora, em qualquer mensagem.',
      'Não promete zero risco de bloqueio: reduz o risco com as travas acima; número novo pede aquecimento.',
    ],
    sections: [
      {
        h: 'Por que cada trava existe',
        paragraphs: [
          'Limite diário: volume de rajada é o maior gatilho de restrição do número. O teto é compartilhado entre campanhas e automações do mesmo número — ninguém fura pelo ZapArte.',
          'Janela de envio: em vez de tudo às 9h em ponto, o envio se espalha proporcional ao horário (ex: 9h–18h, só dias úteis). Parece operação real, porque é.',
          'Variação de texto: {Oi|Olá|E aí}, {{nome}}! … sorteia uma opção por pessoa. Mesma mensagem, nunca a mesma frase.',
        ],
      },
      {
        h: 'Passo a passo no ZapArte',
        steps: [
          'Campanhas → Novo Disparo → escolha o número (loja).',
          'Marque as tags do público (ou nenhuma = toda a base daquele número).',
          'Anexe a imagem e escreva a mensagem com {{nome}} e variações {a|b|c} — a prévia ao lado mostra como fica.',
          'Em “Quando enviar”, escolha data/hora ou ritmo por dia (10–100/dia) e veja a estimativa de dias.',
          'Ajuste a janela (começa/termina, só dias úteis) e, se quiser, a data de parada.',
          'Revise o resumo (quem recebe, ritmo, janela) e Agende — ou salve como rascunho pra aprovar depois.',
        ],
      },
    ],
    prompt: '{Oi|Olá|E aí}, {{nome}}! {Temos uma novidade|Chegou reposição} pra você: [descreva a oferta em 1 frase]. Quer que eu te mande os detalhes?',
    faqs: [
      { q: 'Posso mandar pra base inteira de uma vez?', a: 'O envio roda sozinho respeitando o teto diário — “de uma vez” vira “ao longo de X dias”, e a tela mostra a estimativa antes de você confirmar.' },
      { q: 'Número novo pode disparar?', a: 'Pode, mas com ritmo baixo no começo (10–20/dia) e subindo conforme o número aquece. É o comportamento que o WhatsApp espera de um número real.' },
    ],
    sources: [{ label: 'Novo Disparo — ZapArte (painel)', note: 'limites e campos conferidos em 21/12/2026' }],
  },
  {
    slug: 'funil-de-vendas-whatsapp',
    category: 'CRM para WhatsApp',
    title: 'Funil de vendas no WhatsApp: do primeiro “oi” ao fechamento',
    excerpt: 'Relacionamento e vendas no mesmo quadro: modelos prontos de Vendas, Agendamento e Suporte em 1 clique, etapas personalizáveis e negócio parado visível antes de esfriar.',
    updated: '21/12/2026',
    readMinutes: 5,
    answer: 'Um funil de vendas no WhatsApp organiza cada conversa em uma etapa — do primeiro contato ao fechamento — para nenhum cliente depender da memória de quem atende. No ZapArte, o Pipeline junta relacionamento (Novo/Ativo/Dormindo/VIP) e vendas (negócios com valor) num quadro só, com modelos prontos em 1 clique.',
    notDo: [
      'Não move card sozinho por mágica: a IA qualifica e avisa; você (ou sua regra) arrasta pra próxima etapa.',
      'Não é ERP: itens do negócio são descrição + quantidade + preço livres, sem catálogo.',
      'Não apaga negócio ao trocar de modelo: o que estava em etapa antiga vai pra “Sem etapa definida”.',
    ],
    sections: [
      {
        h: 'Modelos prontos',
        paragraphs: [
          'Vendas: Lead Frio → Lead Morno → Lead Quente → Comprou. Agendamento: Interessado → Escolhendo horário → Agendado → Presença confirmada → Compareceu. Suporte: Novo ticket → Em análise → Em atendimento → Aguardando cliente → Resolvido.',
          'Não serviu? Monte o seu: adicione e remova etapas no botão + Etapa — o funil fica salvo para o seu cliente no navegador.',
        ],
      },
      {
        h: 'Passo a passo no ZapArte',
        steps: [
          'Abra Pipeline e alterne para a visão Vendas.',
          'Em “Modelo de funil”, escolha Vendas, Agendamento ou Suporte (1 clique).',
          'Clique em Novo negócio, ligue ao contato e lance os itens (descrição, qtd, preço).',
          'Arraste o card entre as colunas conforme a conversa anda; o total aberto fica no topo.',
          'Na visão Relacionamento, acompanhe quem está Novo, Ativo, Dormindo ou VIP.',
        ],
      },
    ],
    prompt: null,
    faqs: [
      { q: 'Consigo saber quem está parado no funil?', a: 'Sim: o card fica na etapa até você mover. Cruzando com o Dashboard (“Precisa de você”), o que esfriou aparece antes de virar prejuízo.' },
      { q: 'Posso usar os dois modelos ao mesmo tempo?', a: 'Um funil por vez na visão Vendas. A visão Relacionamento (ciclo de vida do contato) funciona em paralelo, sempre.' },
    ],
    sources: [{ label: 'Pipeline — ZapArte (painel)', note: 'modelos e visões conferidos em 21/12/2026' }],
  },
  {
    slug: 'ia-para-responder-whatsapp',
    category: 'Atendimento com IA',
    title: 'Como colocar uma IA para responder no seu WhatsApp (passo a passo)',
    excerpt: 'Do cadastro à primeira resposta automática em minutos: crie a atendente no assistente de criação, teste no simulador e ligue no número — sem programar nada.',
    updated: '22/12/2026',
    readMinutes: 5,
    answer: 'Para colocar uma IA respondendo no seu WhatsApp: (1) crie a atendente (__nome, papel e tom__), (2) ensine preço, entrega e as perguntas mais feitas, (3) teste no simulador fingindo ser cliente, (4) ative no número conectado. No ZapArte, o assistente de criação faz as perguntas por você e monta tudo no Estúdio do Agente.',
    notDo: [
      'Não responde antes de você testar: o simulador mostra cada resposta antes de ir pro ar.',
      'Não inventa o que não foi ensinado: dúvida fora do treinamento vira chamado pra você.',
    ],
    sections: [
      {
        h: 'Passo a passo no ZapArte',
        steps: [
          'No painel, abra Agente de IA → “Criar com assistente” (criação guiada por chat) ou treine direto no Estúdio.',
          'Responda: qual seu negócio, como ele se chama e como a atendente vai se chamar.',
          'Escolha o objetivo da conversa (vender, agendar, orçar, tirar dúvidas) e o que perguntar antes de chamar você.',
          'Defina o comportamento pra preço e o jeito de falar (formal, próximo ou direto).',
          'Cole um texto com o básico do negócio (ou cadastre as FAQs no Estúdio) e salve.',
          'Teste no simulador do Estúdio: mande a pergunta difícil primeiro. Ajuste, depois ative.',
        ],
      },
    ],
    prompt: 'Você é {nome}, atendente de {negocio} no WhatsApp. Responda com o que está nas regras; o que não souber, chame a equipe. Antes de chamar, pergunte: nome, cidade/bairro e o que procura.',
    faqs: [
      { q: 'Preciso entender de IA pra usar?', a: 'Não. O assistente de criação pergunta em português simples e monta o treinamento. Depois você ajusta no Estúdio quando quiser.' },
      { q: 'Ela responde áudio também?', a: 'Sim — texto, áudio e imagem, 24 horas.' },
    ],
    sources: [{ label: 'Estúdio do Agente e assistente de criação — ZapArte', note: 'conferido em 22/12/2026' }],
  },
  {
    slug: 'ia-para-atendimento-whatsapp',
    category: 'Atendimento com IA',
    title: 'Atendimento automático no WhatsApp: o que a IA resolve sozinha (e quando chama você)',
    excerpt: 'Preço, horário e dúvida comum ela resolve. Pedido de pessoa, negociação fina e fora do horário comercial viram alerta pra você — com pausa da IA na conversa.',
    updated: '22/12/2026',
    readMinutes: 5,
    answer: 'Atendimento automático resolve sozinho o repetitivo: preço e condições cadastrados, horário, entrega, dúvidas das suas FAQs, coleta de nome/cidade/procura e envio de foto ou Pix quando configurado. Ele chama você quando pedem uma pessoa, quando a pergunta sai do treinamento ou fora do horário comercial — e a IA pausa naquela conversa por 24h quando você assume.',
    notDo: [
      'Não fecha negociação delicada sozinha: desconto fora da regra e caso sensível viram chamado.',
      'Não atende fora do horário se você configurou janela: manda mensagem de ausência e avisa a equipe.',
    ],
    sections: [
      {
        h: 'O fluxo, pra você enxergar',
        paragraphs: [
          'Chegou mensagem → a IA entende (texto, áudio ou foto) → responde com o treinamento → se travar ou pedirem pessoa, avisa você no WhatsApp interno e aparece em “Precisa de você” no Dashboard.',
          'Você responde na mão pelo Conversas e usa “Pausar IA 24h” no topo do chat: a IA fica em silêncio naquela conversa e volta sozinha depois (ou quando você reativar).',
        ],
      },
      {
        h: 'Passo a passo no ZapArte',
        steps: [
          'Estúdio do Agente → “Quando você entra”: defina horário comercial em Configurações e o número de aviso da equipe.',
          'Cadastre FAQs e regras (preço, entrega, trocas) — é isso que ela pode afirmar.',
          'No Conversas, use “Pausar IA 24h” sempre que assumir um atendimento.',
          'No Dashboard, acompanhe “Precisa de você” (sem resposta) e o card de treino.',
        ],
      },
    ],
    prompt: null,
    faqs: [
      { q: 'Como sei que a IA chamou por mim?', a: 'Ela avisa no WhatsApp interno configurado e a conversa aparece no painel “Precisa de você”.' },
      { q: 'Posso desligar a IA só numa conversa?', a: 'Pode: “Pausar IA 24h” no topo do chat. As demais continuam automáticas.' },
    ],
    sources: [{ label: 'Conversas, Dashboard e Configurações — ZapArte', note: 'conferido em 22/12/2026' }],
  },
  {
    slug: 'criar-agente-de-ia-whatsapp',
    category: 'Atendimento com IA',
    title: 'Criar e testar seu agente de IA: as 6 seções do Estúdio (e o simulador)',
    excerpt: 'Quem ele é, Como ele conversa, Quando você entra, Vendas, Regras e IA e chave — cada seção ligada a uma parte real do Estúdio, com o simulador testando tudo antes de ir pro ar.',
    updated: '22/12/2026',
    readMinutes: 6,
    answer: 'Criar um agente de IA no ZapArte leva minutos: você preenche 6 seções (identidade, habilidades de conversa, horário e intervenção, Pix de vendas, regras/FAQs e motor de IA), testa no simulador ao lado fingindo ser cliente e só então ativa no número. Nada vai pro ar sem passar pelo Teste.',
    notDo: [
      'Não publica sozinho: sem ativar e sem número conectado, ela só existe no simulador.',
      'Não troca de modelo sozinha: o motor é o do plano; troca de modelo/chave é pelo suporte.',
    ],
    sections: [
      {
        h: 'As 6 seções, sem enrolação',
        steps: [
          'Quem ele é: nome, papel, boas-vindas e cor do avatar.',
          'Como ele conversa: enviar fotos, mandar Pix e avisar promoções (liga/desliga cada habilidade).',
          'Quando você entra: resumo do horário comercial e do aviso — editado em Configurações.',
          'Vendas: tipo e chave Pix que ela envia ao fechar.',
          'Regras e FAQs: entrega, trocas, medidas e as perguntas mais feitas, treinadas virarem resposta.',
          'IA e chave: motor do plano em uso e liga/desliga geral do agente.',
        ],
      },
      {
        h: 'Teste como cliente, não como chefe',
        paragraphs: [
          'No simulador (botão Testar no Estúdio), mande a pergunta mais difícil do seu dia a dia: preço fora da tabela, reclamação, pedido de pessoa. Se ela inventar qualquer coisa, volte em Regras e feche a regra (“o que não souber, chama a equipe”).',
        ],
      },
    ],
    prompt: 'Se você não souber a resposta com certeza, diga que vai confirmar com a equipe e chame um atendente. Nunca invente preço, prazo, estoque ou condição que não esteja nas regras acima.',
    faqs: [
      { q: 'Preciso preencher tudo pra ativar?', a: 'O essencial é nome + regras básicas. O resto você completa com o tempo — o Treino da IA no Dashboard mostra o que ainda falta.' },
    ],
    sources: [{ label: 'Estúdio do Agente — ZapArte', note: 'seções conferidas em 22/12/2026' }],
  },
  {
    slug: 'treinar-ia-whatsapp',
    category: 'Atendimento com IA',
    title: 'Treinar a IA do WhatsApp: documentos, FAQs e o que ela ainda não sabe',
    excerpt: 'A nota de treino sobe conforme as conversas chegam e as pendências são resolvidas: cadastre documentos, transforme pergunta repetida em FAQ e revise o que ficou “sem resposta”.',
    updated: '22/12/2026',
    readMinutes: 5,
    answer: 'Treinar a IA é ensinar o que ela pode afirmar: regras do negócio (preço, entrega, troca), FAQs das perguntas mais feitas e documentos de referência. No ZapArte, o card “Treino da IA” no Dashboard mostra o progresso sobre as primeiras 10 conversas e o que está “Para ela aprender” — as mensagens que ficaram sem tratamento.',
    notDo: [
      'Não aprende sozinha com conversa errada: pendência marcada como resolvida por você é que vira treino.',
      'Não guarda segredo comercial seu fora do treinamento: só entra o que você cadastrar ativamente.',
    ],
    sections: [
      {
        h: 'O ciclo de treino que funciona',
        steps: [
          'Cadastre o básico: regras da loja + 5–10 FAQs mais repetidas.',
          'Deixe rodar: dúvidas fora do treino aparecem em “Precisa de você” / “Para ela aprender”.',
          'Respondeu na mão e deu certo? Vire aquela resposta em FAQ (2 linhas bastam).',
          'Releia o card Treino da IA toda semana: progresso de conversas e documentos cadastrados.',
        ],
      },
    ],
    prompt: 'Pergunta frequente: [{pergunta}]\nResposta padrão: [{resposta curta e completa, com próximo passo}]',
    faqs: [
      { q: 'Quantas conversas até “acertar toda hora”?', a: 'Não existe número mágico: acerta conforme suas regras cobrem as perguntas reais. O card de treino mostra a evolução das primeiras 10 conversas.' },
    ],
    sources: [{ label: 'Dashboard (Treino da IA) e Estúdio — ZapArte', note: 'conferido em 22/12/2026' }],
  },
  {
    slug: 'ia-agenda-whatsapp',
    category: 'Automação e custos',
    title: 'IA que agenda pelo WhatsApp: marcar, confirmar e lembrar',
    excerpt: 'A atendente consulta horário, marca pelo seu comando, confirma com você presente e lembra o cliente antes. Sem você digitando horário um a um no meio da conversa.',
    updated: '22/12/2026',
    readMinutes: 5,
    answer: 'A IA agenda pela conversa quando o negócio usa agenda: ela pergunta o que a pessoa quer, oferece horários, registra o compromisso e confirma. No ZapArte isso roda com a agenda interna do agente (regras no treinamento) — integração com Google Agenda ainda não faz parte do produto.',
    notDo: [
      'Não vê sua agenda do Google (ainda): quem precisa dela sincronizada deve manter a agenda interna como fonte.',
      'Não marca dois clientes no mesmo horário se a regra de vagas estiver configurada.',
    ],
    sections: [
      {
        h: 'Passo a passo no ZapArte',
        steps: [
          'No Estúdio, em Regras, descreva serviços, duração e regras de vaga por horário.',
          'Em “Vendas”, o Pix fica pronto pra sinalizar quando fizer sentido.',
          'Teste no simulador: “quero marcar uma avaliação” e confira a confirmação.',
          'No Conversas, assuma com “Pausar IA” quando o caso exigir contato humano.',
        ],
      },
    ],
    prompt: 'Você agenda horários. Pergunte serviço e dia/horário preferido, confira a vaga pela regra [descreva], confirme data, horário e endereço antes de encerrar. Se não houver vaga, ofereça o próximo horário livre.',
    faqs: [
      { q: 'Ela lembra o cliente antes?', a: 'O lembrete sai como follow-up/mensagem configurada por você na campanha ou pelo fluxo de resposta automática do seu negócio.' },
    ],
    sources: [{ label: 'Estúdio do Agente (ferramenta de agenda) — ZapArte', note: 'conferido em 22/12/2026' }],
  },
  {
    slug: 'secretaria-virtual-whatsapp',
    category: 'Automação e custos',
    title: 'Secretária virtual no WhatsApp para clínicas, salões e serviços',
    excerpt: 'Quem atende, marca, remarca e lembra — sem recepcionista grudada no celular. O fluxo completo pra negócio que vive de horário.',
    updated: '22/12/2026',
    readMinutes: 5,
    answer: 'Uma secretária virtual no WhatsApp é a IA cuidando da agenda: responde quem chama, marca e remarca, confirma e lembra — sempre dentro das regras que você escreveu (serviços, duração, vagas e o que ela nunca pode prometer). No ZapArte, você configura isso no Estúdio do Agente e testa no simulador antes de ativar.',
    notDo: [
      'Não faz avaliação técnica nem orçamento que depende de exame: nesses casos, chama você.',
      'Não substitui prontuário/ERP: é atendimento e agenda, não sistema clínico completo.',
    ],
    sections: [
      {
        h: 'Roteiro que funciona (cole no treinamento)',
        steps: [
          'Saudação com nome do negócio + pergunta: “é primeira vez ou retorno?”',
          'Coleta: nome, serviço/procedimento, dia e período preferidos.',
          'Confirmação com dia, horário e endereço; opção de remarcar na mesma conversa.',
          'Se travar (caso clínico, reclamação), pausa e chama a equipe com resumo.',
        ],
      },
    ],
    prompt: 'Você é a secretária de {negocio}. Fluxo: 1) pergunte se é primeira vez ou retorno; 2) serviço + dia/período; 3) confirme com data, hora e endereço; 4) ofereça remarcar se precisar. Caso clínico ou reclamação: não opine, chame a equipe.',
    faqs: [
      { q: 'Serve pra salão e estética também?', a: 'Sim: serviço, profissional quando houver regra, duração e vaga por horário funcionam igual.' },
    ],
    sources: [{ label: 'Estúdio do Agente — ZapArte', note: 'conferido em 22/12/2026' }],
  },
  {
    slug: 'crm-para-whatsapp',
    category: 'CRM para WhatsApp',
    title: 'CRM para WhatsApp: contatos, funil e o que está precisando de você',
    excerpt: 'Contatos com tags, pipeline de relacionamento e vendas, aniversários e um dashboard que mostra o que está pendente — CRM enxuto pro negócio local, sem virar segundo emprego.',
    updated: '22/12/2026',
    readMinutes: 5,
    answer: 'Um CRM para WhatsApp organiza contatos, conversas e vendas onde a conversa já acontece. No ZapArte: base com tags e ciclo de vida (Novo/Ativo/Dormindo/VIP), Pipeline com modelos de funil, aniversários automáticos, leads parados com aprovação e dashboard com o que precisa de você.',
    notDo: [
      'Não é ERP: sem estoque/financeiro por design — foco é relacionamento e venda pelo WhatsApp.',
      'Não move etapa sozinho por adivinhação: a IA qualifica e avisa; a etapa anda com você ou pela regra.',
    ],
    sections: [
      {
        h: 'Passo a passo no ZapArte',
        steps: [
          'Importe/cadastre contatos e aplique tags (origem, interesse, tratado).',
          'No Pipeline, alterne Relacionamento/Vendas e escolha o modelo de funil.',
          'Arraste contatos e negócios entre etapas; o total aberto fica visível.',
          'Toda manhã, abra o Dashboard: “Precisa de você” primeiro, KPIs depois.',
        ],
      },
    ],
    prompt: null,
    faqs: [
      { q: 'Substitui meu CRM atual?', a: 'Para quem vende pelo WhatsApp e não usa CRM, costuma bastar. Quem já tem CRM de verdade pode manter os dois: aqui fica a operação do dia a dia.' },
    ],
    sources: [{ label: 'Dashboard, Pipeline e Contatos — ZapArte', note: 'conferido em 22/12/2026' }],
  },
  {
    slug: 'whatsapp-automatizado',
    category: 'Automação e custos',
    title: 'WhatsApp automatizado sem virar robô chato: saudação, ausência e lembrete',
    excerpt: 'As 3 automações que todo negócio deveria ter: quem chama recebe resposta na hora, fora do horário recebe aviso honesto e quem sumiu recebe um lembrete educado.',
    updated: '22/12/2026',
    readMinutes: 5,
    answer: 'Automatizar o WhatsApp do jeito certo são 3 coisas: resposta imediata pra quem chega (IA ou mensagem de saudação), aviso fora do horário com o retorno combinado e lembrete educado pra quem não respondeu. No ZapArte, as três existem — IA treinada, horário comercial com mensagem de ausência e follow-up/leads parados.',
    notDo: [
      'Não finge ser você digitando: a IA se apresenta como atendente virtual do negócio.',
      'Não manda lembrete pra quem já interagiu: qualquer resposta cancela a sequência daquela pessoa.',
    ],
    sections: [
      {
        h: 'Copiar e colar (mensagem de ausência)',
        paragraphs: ['Configure em Configurações → horário comercial; a mensagem de ausência é esta:'],
      },
    ],
    prompt: 'Oi! Recebemos sua mensagem. Nosso atendimento automático está fora do horário agora ({horario}), mas já aviso a equipe e te respondemos assim que voltarmos. Se for urgente, responda “pessoa” que te chamamos.',
    faqs: [
      { q: 'E o WhatsApp Business já não faz isso?', a: 'Faz o básico (saudação e ausência). O ZapArte soma IA que conversa, campanhas segmentadas, funil e lembrete de quem sumiu — sem você trocar de número.' },
    ],
    sources: [{ label: 'Configurações (horário comercial) — ZapArte', note: 'conferido em 22/12/2026' }],
  },
  {
    slug: 'ia-para-vendas-whatsapp',
    category: 'Atendimento com IA',
    title: 'IA para vendas no WhatsApp: responde preço, manda o Pix e chama pra fechar',
    excerpt: 'A atendente responde preço e pagamento com o que você escreveu, move o lead no funil, retoma quem sumiu e chama você na hora de fechar — sem disparo em massa.',
    updated: '22/12/2026',
    readMinutes: 5,
    answer: 'A IA vende pelo WhatsApp respondendo preço e pagamento a partir do seu treinamento, enviando sua chave Pix quando a conversa chega lá, classificando o lead no funil (frio/morno/quente/comprou) e chamando você para fechar. Sem inventar condição: o que não está na regra, ela chama a equipe.',
    notDo: [
      'Não dá desconto fora da política cadastrada.',
      'Não faz disparo em massa disfarçado de atendimento.',
    ],
    sections: [
      {
        h: 'Passo a passo no ZapArte',
        steps: [
          'Estúdio → Regras: preço, condições, parcelamento e o que nunca pode prometer.',
          'Estúdio → Vendas: cadastre a chave Pix (tipo, chave e titular).',
          'Pipeline → modelo Vendas: arraste conforme a conversa anda.',
          'Follow-up da campanha + Leads parados pra retomar quem sumiu.',
        ],
      },
    ],
    prompt: 'Você vende com honestidade: responda preço/pagamento só com as regras cadastradas, envie o Pix quando o cliente confirmar a compra e, no fechamento, chame a equipe com resumo (nome, interesse, valor).',
    faqs: [
      { q: 'Ela manda o Pix sozinha?', a: 'Manda a chave copia e cola cadastrada quando a conversa chega no fechamento — você confere no simulador antes.' },
    ],
    sources: [{ label: 'Estúdio do Agente (Vendas) e Pipeline — ZapArte', note: 'conferido em 22/12/2026' }],
  },
  {
    slug: 'sdr-com-ia-whatsapp',
    category: 'Atendimento com IA',
    title: 'SDR com IA no WhatsApp: pré-venda que pergunta certo e entrega quente',
    excerpt: 'A IA responde na hora, faz as perguntas do seu roteiro (o que procura, prazo, investimento, quem decide), anota no lead e chama o vendedor com resumo pronto.',
    updated: '22/12/2026',
    readMinutes: 5,
    answer: 'Um SDR de IA no WhatsApp faz a pré-venda receptiva: responde quem chama, aplica seu roteiro de qualificação, registra as respostas e entrega o lead pronto (com resumo) para o vendedor. No ZapArte isso se monta no treinamento do agente + Pipeline — sem robô de prospecção fria.',
    notDo: [
      'Não prospecta nem dispara em massa: atende quem chamou.',
      'Não faz rodízio de vendedores: o aviso vai pro número interno configurado.',
    ],
    sections: [
      {
        h: 'Roteiro enxuto (4 perguntas)',
        steps: [
          'O que procura? (produto/serviço e para quando)',
          'Qual região/cidade?',
          'Faixa de investimento ou valor que tem em mente?',
          'Quem decide com você?',
        ],
      },
    ],
    prompt: 'Você é o SDR de {negocio}. Pergunte nesta ordem: o que procura e para quando; cidade/bairro; faixa de investimento; quem decide. Uma pergunta por mensagem. Complete as 4 e chame a equipe com resumo: nome, procura, prazo, faixa e decisor.',
    faqs: [
      { q: 'Serve pra imobiliária e serviços?', a: 'Serve: troque as perguntas pelo roteiro do seu nicho no treinamento (ver guias de nicho).' },
    ],
    sources: [{ label: 'Estúdio do Agente — ZapArte', note: 'conferido em 22/12/2026' }],
  },
  {
    slug: 'ia-para-clinica-odontologica-whatsapp',
    category: 'Por nicho',
    title: 'IA para clínica odontológica no WhatsApp: agendamento, retorno e lembrete',
    excerpt: 'Caso real em produção: clínica que agenda avaliação, confirma turno (manhã/tarde), lembra paciente e retoma quem sumiu — com a dentista assumindo quando precisa.',
    updated: '22/12/2026',
    readMinutes: 5,
    answer: 'Para clínica odontológica, a IA atende o primeiro contato, entende a demanda (avaliação, limpeza, urgência), agenda com confirmação de turno e lembra o paciente. Caso especial, reclamação ou dúvida clínica: pausa e chama a equipe. É o desenho que roda hoje em produção numa clínica real no ZapArte.',
    notDo: [
      'Não dá diagnóstico nem orçamento clínico: isso é com o dentista.',
      'Não substitui prontuário: é atendimento e agenda pelo WhatsApp.',
    ],
    sections: [
      {
        h: 'Fluxo que funciona',
        steps: [
          'Saudação + “é primeira vez ou retorno?”',
          'Demanda em linguagem simples (dor, limpeza, avaliação, aparelho…).',
          'Turno preferido (manhã/tarde) e confirmação com data/horário/endereço.',
          'Lembrete antes da consulta e retomada de quem não respondeu (follow-up).',
        ],
      },
    ],
    prompt: 'Você é a secretária de {clinica}. Pergunte: primeira vez ou retorno? O que deseja tratar? Manhã ou tarde? Confirme dia, horário e endereço. Dor aguda, inchaço ou sangramento: avise a equipe na hora, sem receitar nada.',
    faqs: [
      { q: 'E paciente que some?', a: 'Ele aparece em Leads parados (Campanhas) e só recebe lembrete com a sua aprovação.' },
    ],
    sources: [{ label: 'Cliente em produção — clínica odontológica no ZapArte', note: 'fluxo conferido em 22/12/2026' }],
  },
  {
    slug: 'ia-para-imobiliaria-whatsapp',
    category: 'Por nicho',
    title: 'IA para imobiliária e corretor no WhatsApp: qualifica antes de mostrar imóvel',
    excerpt: 'A IA responde o lead do anúncio na hora, pergunta compra ou aluguel, bairro, faixa de preço e quartos, envia fotos cadastradas e agenda a visita — chamando o corretor na proposta.',
    updated: '22/12/2026',
    readMinutes: 5,
    answer: 'Para imobiliária, a IA qualifica o lead em 4 perguntas (comprar ou alugar, bairro, faixa de preço, quartos), envia fotos dos imóveis cadastrados que combinam, agenda a visita e chama o corretor quando há proposta. Quem chama fora do horário recebe resposta na hora e retorno combinado.',
    notDo: [
      'Não integra com portal de imóveis: o catálogo é o que você cadastra.',
      'Não negocia proposta sozinha: preço e condição passam pelo corretor.',
    ],
    sections: [
      {
        h: 'Passo a passo no ZapArte',
        steps: [
          'Estúdio → Regras: bairros atendidos, faixas, documentos que você pede.',
          'Cadastre fotos/condições no treinamento para a IA só afirmar o cadastrado.',
          'Roteiro:400 compra/aluguel → bairro → faixa → quartos → visita.',
          'No fechamento, ela avisa o corretor com o resumo completo.',
        ],
      },
    ],
    prompt: 'Você atende leads de {imobiliaria}. Pergunte nesta ordem: comprar ou alugar? Bairro? Faixa de preço? Quantos quartos? Só mostre imóveis cadastrados que combinam. Com visita marcada ou proposta, chame o corretor com o resumo.',
    faqs: [
      { q: 'Ela responde anúncio de madrugada?', a: 'Sim — e agenda a visita pro horário que o cliente escolher, dentro das suas regras.' },
    ],
    sources: [{ label: 'Estúdio do Agente — ZapArte', note: 'conferido em 22/12/2026' }],
  },
  {
    slug: 'ia-para-academia-whatsapp',
    category: 'Por nicho',
    title: 'IA para academia e studio no WhatsApp: aula experimental sem fricção',
    excerpt: 'Responde preço e grade com o seu texto, marca a aula experimental pelas vagas do horário e avisa quando o aluno falta para você retomar.',
    updated: '22/12/2026',
    readMinutes: 4,
    answer: 'Para academia, box ou studio, a IA responde preço e grade com o texto cadastrado, marca a aula experimental respeitando as vagas de cada horário e, quando o aluno falta sem remarcar, deixa o caso visível para sua retomada aprovar.',
    notDo: [
      'Não monta treino nem faz matrícula: isso continua com a equipe na recepção.',
      'Não promete resultado físico: fala de planos, horários e aula experimental.',
    ],
    sections: [
      {
        h: 'Passo a passo no ZapArte',
        steps: [
          'Regras: planos/preços, grade, vagas por horário e regras de remarcação.',
          'Roteiro: modalidade → dia/horário da experimental → nome → confirmação.',
          'Faltou e não remarcou? Aparece para retomada (Leads parados) com sua aprovação.',
        ],
      },
    ],
    prompt: 'Você atende {academia}. Responda preço e grade só com o cadastrado. Para experimental: modalidade, dia/horário com vaga, nome e telefone. Confirme e avise o que levar. Faltou sem remarcar: sinalize a equipe para retomar.',
    faqs: [
      { q: 'Controla vaga por horário?', a: 'Controla pela regra que você escrever no treinamento (ex: 10 vagas por aula). Fora da regra, ela chama a equipe.' },
    ],
    sources: [{ label: 'Estúdio do Agente — ZapArte', note: 'conferido em 22/12/2026' }],
  },
  {
    slug: 'ia-para-advogados-whatsapp',
    category: 'Por nicho',
    title: 'IA para advogados no WhatsApp: triagem inicial sem parecer jurídico',
    excerpt: 'A IA pergunta o que aconteceu, quando, se já há processo e quais documentos a pessoa tem, separa o que o escritório não pega e marca a consulta — sem opinar sobre o caso.',
    updated: '22/12/2026',
    readMinutes: 4,
    answer: 'Para escritório de advocacia, a IA faz a triagem inicial: entende o fato, quando aconteceu, se já existe processo e quais documentos a pessoa tem. Organiza, agenda a consulta e passa o urgente para o advogado pausando a conversa. Não dá parecer, não fala em chance de ganhar nem prazo processual.',
    notDo: [
      'Não dá parecer jurídico nem estimativa de resultado.',
      'Não promete prazo de processo: isso é definição do advogado.',
    ],
    sections: [
      {
        h: 'Roteiro de triagem',
        steps: [
          '“Me conta o que aconteceu, com calma.”',
          '“Quando isso aconteceu?”',
          '“Já existe processo ou contrato sobre isso?”',
          '“Você tem documentos (contrato, notificações, prints)?”',
          'Resumo para o advogado + agendamento da consulta.',
        ],
      },
    ],
    prompt: 'Você faz a triagem inicial de {escritorio}. Pergunte: o que aconteceu, quando, se já há processo/contrato e quais documentos tem. Nunca opine sobre chance, prazo ou valor de causa. Caso urgente: pause e chame o advogado com o resumo.',
    faqs: [
      { q: 'E sigilo?', a: 'A conversa fica na conta do escritório no ZapArte, com acesso pelo login de quem você autorizar. Nada sai sem a sua regra.' },
    ],
    sources: [{ label: 'Estúdio do Agente — ZapArte', note: 'conferido em 22/12/2026' }],
  },
  {
    slug: 'api-oficial-whatsapp',
    category: 'Automação e custos',
    title: 'API oficial do WhatsApp (Meta Cloud API): o que muda e o status no ZapArte',
    excerpt: 'Janela de 24h, templates aprovados, número fora do app do WhatsApp e cobrança da Meta em dólar: entenda antes de migrar — e saiba exatamente em que pé está a ligação no ZapArte.',
    updated: '22/12/2026',
    readMinutes: 6,
    answer: 'A API oficial da Meta troca o WhatsApp do celular por um número na nuvem da Meta: dentro de 24h após o cliente falar, você responde texto livre; fora da janela, só template aprovado funciona. O número sai do app (não dá pra usar os dois), não há grupos e a Meta cobra por mensagem em dólar, com franquia gratuita mensal. No ZapArte, o envio e o webhook da Meta já estão construídos e testados no código — a ativação depende do app Meta Business do cliente (tokens e templates).',
    notDo: [
      'Não é “só trocar o cabo”: template precisa aprovação da Meta antes da primeira campanha fora da janela.',
      'Não mantém o WhatsApp no celular do número: o número migra pra nuvem da Meta.',
    ],
    sections: [
      {
        h: 'Quando vale migrar',
        paragraphs: [
          'Vale quando volume e previsibilidade importam mais que a conveniência do celular: qualidade do número monitorada, recibos oficiais e zero risco do “aparelho conectado” cair. Para quem está começando com Z-API, a troca é um projeto de uma tarde com o app Meta pronto — não um susto.',
        ],
      },
      {
        h: 'O que você precisa ter pronto',
        steps: [
          'Conta Meta Business verificada e app com permissão de WhatsApp.',
          'Número Cloud API (phone_number_id) e token permanente.',
          'App Secret para assinar os webhooks (o ZapArte já valida a assinatura).',
          'Templates aprovados para campanhas fora da janela de 24h.',
        ],
      },
    ],
    prompt: null,
    faqs: [
      { q: 'Hoje o ZapArte já roda na API oficial?', a: 'O motor está pronto e deployado; a ativação por cliente depende das credenciais do app Meta dele. Z-API segue funcionando até a troca ser feita.' },
      { q: 'A Meta cobra quanto?', a: 'A cobrança é da Meta, por conversa/mensagem conforme a categoria, em dólar, direto na conta WhatsApp Business. Confira os valores vigentes no painel da Meta antes de migrar.' },
    ],
    sources: [{ label: 'Documentação Cloud API (Meta) e funções meta-send/meta-webhook — ZapArte', note: 'conferido em 22/12/2026' }],
  },
  {
    slug: 'ia-para-whatsapp-gratis',
    category: 'Automação e custos',
    title: 'IA para WhatsApp grátis: o que dá pra usar sem pagar (e o limite de cada opção)',
    excerpt: 'Respostas automáticas do WhatsApp Business, Meta AI no app pessoal e chatbot com plano grátis existem — mas nenhum deles agenda, qualifica e faz follow-up pelo seu negócio. Veja o mapa honesto.',
    updated: '22/12/2026',
    readMinutes: 5,
    answer: 'Grátis de verdade hoje: (1) respostas automáticas do WhatsApp Business (saudação/ausência, no próprio app), (2) a Meta AI dentro do seu WhatsApp pessoal (não atende clientes no seu número comercial), e (3) planos gratuitos limitados de plataformas. Para IA que agenda, qualifica e retoma quem sumiu no seu número, o custo real começa nas assinaturas mensais — no ZapArte, R$ 147/mês com tudo incluído.',
    notDo: [
      'Não existe “IA de atendimento profissional” séria e gratuita sem limite: ou é limitada, ou é pessoal, ou cobra depois.',
      'A Meta AI do app não responde pelos seus clientes no seu número de empresa.',
    ],
    sections: [
      {
        h: 'Como decidir',
        steps: [
          'Só você no número e volume baixo? Comece pelas automações do WhatsApp Business (grátis).',
          'Perde mensagem fora do horário ou esquece retorno? Teste uma plataforma com IA inclusa por 7 dias antes de decidir.',
          'Critério final: a IA precisa afirmar preço/horário sem inventar e chamar você quando travar.',
        ],
      },
    ],
    prompt: null,
    faqs: [
      { q: 'O ZapArte tem teste grátis?', a: 'A ativação é feita com você (contato direto) e o plano é mensal sem fidelidade: você testa no seu número real e cancela quando quiser.' },
    ],
    sources: [{ label: 'WhatsApp Business (recursos nativos) e planos ZapArte', note: 'conferido em 22/12/2026' }],
  },
  {
    slug: 'como-escolher-ia-para-whatsapp',
    category: 'Comparativos',
    title: 'Como escolher a melhor IA para WhatsApp em 2026: 6 critérios (sem ranking comprado)',
    excerpt: 'Conexão (oficial ou não), IA inclusa ou chave sua, áudio/imagem, agenda, follow-up e preço em reais publicado: o checklist pra decidir sem promessa milagrosa.',
    updated: '22/12/2026',
    readMinutes: 6,
    answer: 'A melhor IA para o seu WhatsApp depende de 6 critérios: como conecta (API oficial da Meta, QR na nuvem ou extensão), se a IA vem inclusa ou você paga a chave por fora, se entende áudio e imagem, se agenda e lembra, se faz follow-up de quem sumiu e quanto custa por mês em reais — com preço publicado. Quem não mostra preço nem diz como conecta, já respondeu metade da pergunta.',
    notDo: [
      'Não existe “a melhor” pra todo mundo: clínica que agenda e loja que vende pedem coisas diferentes.',
      'Ranking sem critério publicado é propaganda disfarçada de conteúdo.',
    ],
    sections: [
      {
        h: 'O checklist (use em qualquer fornecedor)',
        steps: [
          'Conexão: oficial da Meta, QRCode na nuvem ou extensão no navegador? O número fica no celular ou na nuvem?',
          'IA: inclusa no plano ou chave sua (GPT/Gemini/Claude) paga à parte por mensagem?',
          'Entende áudio e foto do cliente — ou só texto?',
          'Agenda, confirma e lembra? Ou só responde pergunta?',
          'Retoma quem sumiu sem virar spam (para quando responde)?',
          'Preço em reais, público, sem fidelidade — e o que NÃO está incluso, escrito.',
        ],
      },
      {
        h: 'Onde o ZapArte se encaixa',
        paragraphs: [
          'Preço único de R$ 147/mês (Pix recorrente), IA inclusa para texto/áudio/imagem, agenda pelo treinamento, follow-up em dois modos, campanhas segmentadas com limite diário e dashboard de treino. A conexão WhatsApp hoje é via provedor conectado ao número; a migração para a API oficial da Meta já está construída e depende do app Meta de cada cliente. Honesto assim, sem você descobrir letra miúda depois.',
        ],
      },
    ],
    prompt: null,
    faqs: [
      { q: 'Vale pagar a IA mais barata?', a: 'Se ela não agenda nem lembra, o barato vira recepção manual. Compare custo total (assinatura + chave de IA por fora), não só a mensalidade.' },
    ],
    sources: [{ label: 'Critérios públicos de mercado e página de planos do ZapArte', note: 'conferido em 22/12/2026' }],
  },
]

export const GUIA_CATEGORIES = [...new Set(GUIAS.map((g) => g.category))]
