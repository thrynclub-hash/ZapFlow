// ZapArte — Presets Multi-Vertical & Dicionário de Vocabulário
// Permite que o mesmo CRM se adapte a clínicas, varejo, serviços/B2B,
// alimentação ou operações personalizadas sem duplicar telas.
//
// Fase 1 (2026-12-21): os módulos de ERP (pdv, estoque, financeiro)
// saíram do produto — os presets cuidam só de CRM, IA e vocabulário.

export const VERTICAL_PRESETS = {
  clinica: {
    id: 'clinica',
    label: 'Clínica, Saúde & Estética',
    subtitle: 'Odontologia, medicina, estética, psicologia e bem-estar',
    icon: 'Stethoscope',
    modules: {
      crm: true,
      ia_agent: true,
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
      to: '/pipeline',
      shortcut: 'F2',
    },
  },
  varejo: {
    id: 'varejo',
    label: 'Varejo, Loja & E-commerce',
    subtitle: 'Roupas, calçados, eletrônicos, mercados e lojas físicas/online',
    icon: 'Store',
    modules: {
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
      label: 'Nova Campanha',
      to: '/campaigns/new',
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
      ia_agent: true,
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
      to: '/pipeline',
      shortcut: 'F2',
    },
  },
  restaurante: {
    id: 'restaurante',
    label: 'Alimentação & Delivery',
    subtitle: 'Restaurantes, cafeterias, docerias, padarias e delivery',
    icon: 'UtensilsCrossed',
    modules: {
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
      label: 'Nova Campanha',
      to: '/campaigns/new',
      shortcut: 'F2',
    },
  },
  geral: {
    id: 'geral',
    label: 'Negócio Personalizado',
    subtitle: 'Escolha livremente os módulos que você precisa',
    icon: 'Layers',
    modules: {
      crm: true,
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
    key: 'ia_agent',
    label: 'Agente de IA no WhatsApp',
    description: 'Atendimento automático 24/7 qualificando leads e tirando dúvidas',
  },
]

export function getVerticalPreset(vertical) {
  return VERTICAL_PRESETS[vertical] || VERTICAL_PRESETS.geral
}

export function getTerminology(client) {
  const preset = getVerticalPreset(client?.vertical)
  let localOverride = null
  try {
    const raw = localStorage.getItem(`ZapArte_terminology_${client?.id || 'default'}`)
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
  const preset = getVerticalPreset(client?.vertical)
  return preset.quickAction
}
