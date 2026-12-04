// ZapFlow — Presets Multi-Vertical & Dicionário de Vocabulário
// Permite que o mesmo CRM + ERP se adapte a clínicas, varejo, serviços/B2B,
// alimentação ou operações personalizadas sem duplicar telas.

export const VERTICAL_PRESETS = {
  clinica: {
    id: 'clinica',
    label: 'Clínica, Saúde & Estética',
    subtitle: 'Odontologia, medicina, estética, psicologia e bem-estar',
    icon: 'Stethoscope',
    modules: {
      crm: true,
      financeiro: true,
      ia_agent: true,
      pdv: false,
      estoque: false,
    },
    terminology: {
      customer: 'Paciente',
      customers: 'Pacientes',
      deal: 'Orçamento',
      deals: 'Orçamentos & Tratamentos',
      item: 'Procedimento',
      items: 'Procedimentos',
      unit: 'Clínica',
    },
    quickAction: {
      label: 'Novo Orçamento',
      to: '/negocios',
      shortcut: 'F2',
    },
  },
  varejo: {
    id: 'varejo',
    label: 'Varejo, Loja & E-commerce',
    subtitle: 'Roupas, calçados, eletrônicos, mercados e lojas físicas/online',
    icon: 'Store',
    modules: {
      pdv: true,
      estoque: true,
      financeiro: true,
      crm: true,
      ia_agent: true,
    },
    terminology: {
      customer: 'Cliente',
      customers: 'Clientes',
      deal: 'Pedido',
      deals: 'Pedidos & Vendas',
      item: 'Produto',
      items: 'Produtos',
      unit: 'Loja',
    },
    quickAction: {
      label: 'Terminal PDV',
      to: '/pdv',
      shortcut: 'F2',
    },
  },
  servicos: {
    id: 'servicos',
    label: 'Serviços, B2B & Agências',
    subtitle: 'Consultorias, oficinas, advocacia, imobiliárias e prestadores',
    icon: 'Briefcase',
    modules: {
      crm: true,
      financeiro: true,
      ia_agent: true,
      pdv: false,
      estoque: false,
    },
    terminology: {
      customer: 'Cliente',
      customers: 'Clientes',
      deal: 'Negócio',
      deals: 'Negócios & Propostas',
      item: 'Serviço',
      items: 'Serviços',
      unit: 'Empresa',
    },
    quickAction: {
      label: 'Novo Negócio',
      to: '/negocios',
      shortcut: 'F2',
    },
  },
  restaurante: {
    id: 'restaurante',
    label: 'Alimentação & Delivery',
    subtitle: 'Restaurantes, cafeterias, docerias, padarias e delivery',
    icon: 'UtensilsCrossed',
    modules: {
      pdv: true,
      estoque: true,
      financeiro: true,
      crm: false,
      ia_agent: true,
    },
    terminology: {
      customer: 'Cliente',
      customers: 'Clientes',
      deal: 'Pedido',
      deals: 'Pedidos',
      item: 'Item',
      items: 'Cardápio',
      unit: 'Estabelecimento',
    },
    quickAction: {
      label: 'Abrir PDV',
      to: '/pdv',
      shortcut: 'F2',
    },
  },
  geral: {
    id: 'geral',
    label: 'Negócio Personalizado',
    subtitle: 'Escolha livremente os módulos de CRM e ERP que você precisa',
    icon: 'Layers',
    modules: {
      crm: true,
      financeiro: true,
      estoque: true,
      pdv: true,
      ia_agent: true,
    },
    terminology: {
      customer: 'Cliente',
      customers: 'Clientes',
      deal: 'Negócio',
      deals: 'Negócios & Pedidos',
      item: 'Item',
      items: 'Itens',
      unit: 'Empresa',
    },
    quickAction: {
      label: 'Nova Campanha',
      to: '/campaigns/new',
      shortcut: 'F2',
    },
  },
}

export const MODULE_CATALOG = [
  {
    key: 'crm',
    label: 'CRM & Funil de Vendas',
    description: 'Pipeline visual, negócios, orçamentos e acompanhamento de leads',
  },
  {
    key: 'financeiro',
    label: 'Financeiro (Contas a Pagar/Receber)',
    description: 'Fluxo de caixa, despesas, receitas e previsibilidade',
  },
  {
    key: 'ia_agent',
    label: 'Agente de IA no WhatsApp',
    description: 'Atendimento automático 24/7 qualificando leads e tirando dúvidas',
  },
  {
    key: 'pdv',
    label: 'PDV & Caixa',
    description: 'Frente de caixa rápido para vendas presenciais, recibos e fechamento',
  },
  {
    key: 'estoque',
    label: 'Catálogo, Estoque & Fornecedores',
    description: 'Controle de itens, variações, fornecedores e marketplaces',
  },
]

export function getVerticalPreset(vertical) {
  return VERTICAL_PRESETS[vertical] || VERTICAL_PRESETS.geral
}

export function getTerminology(client) {
  const preset = getVerticalPreset(client?.vertical)
  let localOverride = null
  try {
    const raw = localStorage.getItem(`zapflow_terminology_${client?.id || 'default'}`)
    if (raw) localOverride = JSON.parse(raw)
  } catch {
    // ignore storage errors
  }
  const dbTerm = client?.terminology && typeof client.terminology === 'object' ? client.terminology : {}
  const merged = {
    ...preset.terminology,
    ...dbTerm,
    ...(localOverride || {}),
  }
  if (client?.item_noun && !dbTerm.item && !localOverride?.item) {
    merged.item = client.item_noun
  }
  return merged
}

export function getQuickAction(client) {
  const modules = client?.modules || {}
  const preset = getVerticalPreset(client?.vertical)
  if (preset.quickAction.to === '/pdv' && !modules.pdv) {
    return { label: 'Nova Campanha', to: '/campaigns/new', shortcut: 'F2' }
  }
  if (preset.quickAction.to === '/negocios' && !modules.crm) {
    return { label: 'Nova Campanha', to: '/campaigns/new', shortcut: 'F2' }
  }
  return preset.quickAction
}
