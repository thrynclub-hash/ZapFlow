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
]

export const GUIA_CATEGORIES = [...new Set(GUIAS.map((g) => g.category))]
