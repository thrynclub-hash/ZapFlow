import { useEffect, useRef, useState } from 'react'
import { Upload, Plus, Search, Trash2, Download, Users, MessageCircle, Tag, Pencil, CheckSquare, Square, X as XIcon, ChevronLeft, ChevronRight, ArrowUpDown } from 'lucide-react'
import { supabase } from '../lib/supabase'
import { useAuth } from '../contexts/AuthContext'
import * as XLSX from 'xlsx'
import Modal from '../components/Modal'

// Número de WhatsApp para pedir mais capacidade (order bump) — enquanto
// não existe checkout automático, o cliente clica e já cai numa conversa
// pronta pedindo o add-on; Leonardo cobra manualmente e libera em Clientes.
const SUPPORT_WHATSAPP = '5519997051919'
// Sentinela pro filtro "sem tag" — nunca colide com tag real (usuário digita
// tag livre, mas não digita isso), então dá pra distinguir de "" = sem filtro.
const NO_TAG = '__sem_tag__'
function addonLink(kind, companyName) {
  const label = kind === 'contacts' ? '+1000 contatos' : '+1 número de WhatsApp'
  const text = `Oi! Sou d${companyName ? 'a empresa ' + companyName : 'o ZapArte'} e quero contratar o add-on "${label}" no meu plano.`
  return `https://wa.me/${SUPPORT_WHATSAPP}?text=${encodeURIComponent(text)}`
}

export default function Contacts() {
  const { profile } = useAuth()
  const [contacts, setContacts] = useState([])
  const [numbers, setNumbers] = useState([])
  const [search, setSearch] = useState('')
  const [filterNumber, setFilterNumber] = useState('')
  const [filterTag, setFilterTag] = useState('')
  const [filterLifecycle, setFilterLifecycle] = useState('')
  const [importTag, setImportTag] = useState('Novo')
  const [loading, setLoading] = useState(true)
  const [importing, setImporting] = useState(false)
  const [showAdd, setShowAdd] = useState(false)
  const [saving, setSaving] = useState(false)
  const [errorMsg, setErrorMsg] = useState('')
  const [form, setForm] = useState({ name: '', phone: '', birth_date: '', number_id: '', tags: '' })
  const [importTarget, setImportTarget] = useState('')
  const [importSummary, setImportSummary] = useState(null)
  const [planLimit, setPlanLimit] = useState(null) // { plan, numbers_limit, contacts_limit }

  // Edição em massa — pedido do Leonardo: selecionar vários contatos (ex:
  // todos os "Novo") e trocar a tag deles pra "Antigo" de uma vez, em vez
  // de um por um.
  const [selectedIds, setSelectedIds] = useState(new Set())
  const [bulkFromTag, setBulkFromTag] = useState('')
  const [bulkToTag, setBulkToTag] = useState('')
  const [bulkBusy, setBulkBusy] = useState(false)
  const fileRef = useRef()

  // Paginação da tabela — evita renderizar milhares de <tr> de uma vez
  // (ex: clientes com 3-6 mil contatos importados).
  const PAGE_SIZE = 15
  const [currentPage, setCurrentPage] = useState(1)

  // Ordenação de coluna (nome, telefone, nascimento) — clique no cabeçalho.
  const [sort, setSort] = useState({ key: null, dir: 1 })
  function toggleSort(key) {
    setSort(cur => cur.key === key ? { key, dir: cur.dir * -1 } : { key, dir: 1 })
  }

  const clientId = profile?.client_id

  useEffect(() => { if (clientId) { fetchContacts(); fetchNumbers(); fetchPlanLimit() } }, [clientId])
  // Muda o filtro -> limpa seleção, pra nunca aplicar ação em massa num
  // contato que não está mais visível/não foi o que a pessoa pretendia.
  useEffect(() => { setSelectedIds(new Set()); setCurrentPage(1) }, [search, filterNumber, filterTag])

  async function fetchPlanLimit() {
    const { data: client } = await supabase.from('clients').select('plan').eq('id', clientId).single()
    if (!client?.plan) return
    const { data: limit } = await supabase.from('plan_limits').select('*').eq('plan', client.plan).single()
    if (!limit) return
    // Limite efetivo = limite do plano + add-ons avulsos de +1000 contatos
    // (order bump — cliente não precisa trocar de plano inteiro só pra
    // caber mais um pouco).
    const { data: addons } = await supabase.from('client_addons').select('quantity').eq('client_id', clientId).eq('addon_type', 'contacts_1000').eq('status', 'active')
    const extra = (addons || []).reduce((s, a) => s + a.quantity, 0) * 1000
    setPlanLimit({ ...limit, contacts_limit: limit.contacts_limit != null ? limit.contacts_limit + extra : null, base_contacts_limit: limit.contacts_limit })
  }

  async function fetchNumbers() {
    const { data } = await supabase.from('client_numbers').select('id, label, phone, active').eq('client_id', clientId).eq('active', true)
    setNumbers(data || [])
    if (data?.length === 1) setImportTarget(data[0].id)
  }

  // Bug real reportado pelo Leonardo: "diz 1000 mas eu sei que tem mais, e
  // quando adicionei não mudou". Causa: o Supabase/PostgREST devolve no
  // MÁXIMO 1000 linhas por select, mesmo sem LIMIT explícito no código —
  // é um teto padrão do projeto. Sem paginar, qualquer cliente com mais de
  // 1000 contatos ficava com a lista (e a contagem, e a exportação, e o
  // bloqueio de limite do plano) travada no primeiro milhar pra sempre,
  // e novo contato adicionado nunca aparecia no total mostrado. Corrigido
  // buscando em páginas de 1000 até a página vir incompleta (= acabou).
  async function fetchContacts() {
    const PAGE_SIZE = 1000
    let all = []
    let from = 0
    while (true) {
      const { data, error } = await supabase.from('contacts').select('*, number:client_numbers(label)')
        .eq('client_id', clientId).order('created_at', { ascending: false }).range(from, from + PAGE_SIZE - 1)
      if (error) { console.error('Erro buscando contatos:', error); break }
      all = all.concat(data || [])
      if (!data || data.length < PAGE_SIZE) break
      from += PAGE_SIZE
    }
    setContacts(all)
    setLoading(false)
  }

  const filtered = contacts.filter(c => {
    const matchSearch = !search || c.name?.toLowerCase().includes(search.toLowerCase()) || c.phone?.includes(search)
    const matchNumber = !filterNumber || c.number_id === filterNumber
    const matchTag = !filterTag || (filterTag === NO_TAG
      ? !Array.isArray(c.tags) || c.tags.length === 0
      : Array.isArray(c.tags) && c.tags.includes(filterTag))
    const matchLifecycle = !filterLifecycle || (c.lifecycle_stage || 'Novo') === filterLifecycle
    return matchSearch && matchNumber && matchTag && matchLifecycle
  })

  const sorted = sort.key ? [...filtered].sort((a, b) => {
    const va = (sort.key === 'name' ? a.name : sort.key === 'phone' ? a.phone : a.birth_date) || ''
    const vb = (sort.key === 'name' ? b.name : sort.key === 'phone' ? b.phone : b.birth_date) || ''
    return va.localeCompare(vb) * sort.dir
  }) : filtered

  // Só a página atual vira linhas na tabela — busca/filtro continuam
  // rodando sobre a lista inteira (`filtered`), só a renderização é limitada.
  const totalPages = Math.max(1, Math.ceil(sorted.length / PAGE_SIZE))
  const safePage = Math.min(currentPage, totalPages)
  const pageStart = (safePage - 1) * PAGE_SIZE
  const paginated = sorted.slice(pageStart, pageStart + PAGE_SIZE)

  // Lista de tags únicas já em uso, pro filtro — "Antigo"/"Novo" sempre
  // aparecem primeiro (são as tags do fluxo combinado com o Leonardo),
  // o resto (tags livres que o cliente cria) vem depois em ordem alfabética.
  const allTags = Array.from(new Set(contacts.flatMap(c => Array.isArray(c.tags) ? c.tags : [])))
  const tagOptions = [...['Antigo', 'Novo'].filter(t => allTags.includes(t)), ...allTags.filter(t => t !== 'Antigo' && t !== 'Novo').sort()]

  async function handleAdd(e) {
    e.preventDefault()
    if (planLimit?.contacts_limit != null && contacts.length >= planLimit.contacts_limit) {
      setErrorMsg(`Seu plano (${planLimit.plan}) permite até ${planLimit.contacts_limit.toLocaleString()} contatos. Fale com o administrador pra aumentar.`)
      return
    }
    setSaving(true)
    setErrorMsg('')
    const { error } = await supabase.from('contacts').insert({
      name: form.name,
      phone: form.phone.replace(/\D/g, ''),
      birth_date: form.birth_date || null,
      number_id: form.number_id || null,
      tags: form.tags ? form.tags.split(',').map(t => t.trim()) : [],
      client_id: clientId,
    })
    if (error) {
      setErrorMsg(error.message)
    } else {
      setShowAdd(false)
      setForm({ name: '', phone: '', birth_date: '', number_id: '', tags: '' })
      fetchContacts()
    }
    setSaving(false)
  }

  // Bug real reportado pelo Leonardo: contato com tag "sem-whatsapp" era
  // excluído, sumia da tela, e "voltava" depois de atualizar a página.
  // Causa: o delete não checava erro nem quantas linhas foram REALMENTE
  // apagadas — se a policy de RLS filtrasse a linha (0 linhas afetadas) ou
  // o Supabase devolvesse erro, o código seguia em frente e removia da
  // lista local do mesmo jeito, dando a falsa impressão de sucesso até o
  // próximo fetchContacts() trazer o contato de volta do banco. Agora só
  // remove da tela o que o banco confirmou (count) ter apagado de verdade.
  async function handleDelete(id) {
    if (!confirm('Remover este contato?')) return
    const { error, count } = await supabase.from('contacts').delete({ count: 'exact' }).eq('id', id)
    if (error) { alert('Erro ao remover contato: ' + error.message); return }
    if (!count) { alert('Não foi possível remover este contato (0 linhas afetadas — pode ser permissão). Nada foi apagado.'); return }
    setContacts(c => c.filter(x => x.id !== id))
  }

  // Toggle rápido Ativo/Inativo — pra quando o Leonardo/cliente perceber
  // que um contato específico faz tempo que não aparece/não responde.
  async function toggleStatus(contact) {
    const next = contact.status === 'Ativo' ? 'Inativo' : 'Ativo'
    setContacts(cs => cs.map(x => x.id === contact.id ? { ...x, status: next } : x))
    await supabase.from('contacts').update({ status: next }).eq('id', contact.id)
  }

  // Fase 2, Phase 5 (CRM-03): VIP é SEMPRE manual — nunca o cron de
  // decaimento nem o webhook de interação atribuem/removem VIP sozinhos.
  // Desmarcar volta pra "Ativo" (o contato já interagiu antes de virar VIP).
  async function toggleVip(contact) {
    const current = contact.lifecycle_stage || 'Novo'
    const next = current === 'VIP' ? 'Ativo' : 'VIP'
    // Bug real reportado ao vivo (2026-11-10): clique acidental mudava o
    // estágio na hora, sem chance de desfazer — pedia confirmação só
    // depois de já ter acontecido. Agora confirma antes.
    const msg = next === 'VIP'
      ? `Marcar "${contact.name || contact.phone}" como VIP?`
      : `Remover "${contact.name || contact.phone}" de VIP (volta pra Ativo)?`
    if (!window.confirm(msg)) return
    setContacts(cs => cs.map(x => x.id === contact.id ? { ...x, lifecycle_stage: next } : x))
    await supabase.from('contacts').update({ lifecycle_stage: next }).eq('id', contact.id)
    await supabase.from('contact_lifecycle_log').insert({
      contact_id: contact.id, client_id: clientId, from_stage: current, to_stage: next, reason: 'marcado manualmente',
    })
  }

  // Edição rápida de tags direto na lista (ex: trocar "Novo" por "Antigo"
  // depois de um tempo, ou adicionar uma tag livre).
  async function editTags(contact) {
    const current = Array.isArray(contact.tags) ? contact.tags.join(', ') : ''
    const input = prompt('Tags deste contato (separadas por vírgula):', current)
    if (input === null) return
    const tags = input.split(',').map(t => t.trim()).filter(Boolean)
    setContacts(cs => cs.map(x => x.id === contact.id ? { ...x, tags } : x))
    await supabase.from('contacts').update({ tags }).eq('id', contact.id)
  }

  // --- Edição em massa ---------------------------------------------------

  function toggleSelect(id) {
    setSelectedIds(prev => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id); else next.add(id)
      return next
    })
  }

  // "Selecionar todos" seleciona os contatos VISÍVEIS na lista atual
  // (respeitando busca/filtro de loja/filtro de tag) — não literalmente
  // todo mundo no banco, senão fica confuso qual conjunto está selecionado.
  function toggleSelectAllVisible() {
    // "Visíveis" = contatos da página atual (paginação de 15 em 15).
    // Não mexe em seleções feitas em outras páginas.
    const visibleIds = paginated.map(c => c.id)
    const allSelected = visibleIds.length > 0 && visibleIds.every(id => selectedIds.has(id))
    setSelectedIds(prev => {
      const next = new Set(prev)
      visibleIds.forEach(id => allSelected ? next.delete(id) : next.add(id))
      return next
    })
  }

  // Requisições em lote de N ids por vez — evita URL gigante (Postgrest
  // .in() manda os ids na query string) quando alguém seleciona milhares
  // de contatos de uma vez (ver bug do teto de 1000 corrigido antes: cliente
  // grande pode ter vários milhares de contatos de verdade).
  const BULK_CHUNK = 200
  function chunk(arr, size) {
    const out = []
    for (let i = 0; i < arr.length; i += size) out.push(arr.slice(i, i + size))
    return out
  }

  async function bulkSetStatus(status) {
    const ids = Array.from(selectedIds)
    if (ids.length === 0) return
    setBulkBusy(true)
    for (const idsChunk of chunk(ids, BULK_CHUNK)) {
      await supabase.from('contacts').update({ status }).in('id', idsChunk)
    }
    setContacts(cs => cs.map(c => selectedIds.has(c.id) ? { ...c, status } : c))
    setBulkBusy(false)
  }

  // Cobre os 3 casos que o Leonardo pediu, com um controle só:
  // - só "Adicionar" preenchido -> soma essa tag em todo mundo selecionado
  // - só "Remover" preenchido -> tira essa tag de todo mundo selecionado
  // - os dois preenchidos -> troca (ex: tira "Novo", põe "Antigo")
  async function bulkApplyTag() {
    const removeTag = bulkFromTag.trim()
    const addTag = bulkToTag.trim()
    if (!removeTag && !addTag) return alert('Escolha uma tag pra adicionar e/ou uma pra remover.')
    const targets = contacts.filter(c => selectedIds.has(c.id))
    if (targets.length === 0) return
    const rows = targets.map(c => {
      let tags = Array.isArray(c.tags) ? [...c.tags] : []
      if (removeTag) tags = tags.filter(t => t !== removeTag)
      if (addTag && !tags.includes(addTag)) tags.push(addTag)
      return { id: c.id, tags }
    })

    // UPDATE de verdade, não upsert: upsert vira INSERT ... ON CONFLICT por
    // baixo, e o Postgres valida a linha INTEIRA como se fosse inserir —
    // tanto o WITH CHECK do RLS (resolvido antes com client_id) quanto as
    // colunas NOT NULL (name, phone...) que este payload nunca teve porque
    // só queremos mexer em "tags". UPDATE só toca a coluna que passamos,
    // sem esse efeito colateral. Agrupa por resultado final pra fazer
    // poucas chamadas em vez de uma por contato.
    const groups = new Map() // JSON.stringify(tags) -> { tags, ids }
    for (const r of rows) {
      const key = JSON.stringify(r.tags)
      if (!groups.has(key)) groups.set(key, { tags: r.tags, ids: [] })
      groups.get(key).ids.push(r.id)
    }
    setBulkBusy(true)
    for (const { tags, ids } of groups.values()) {
      for (const idsChunk of chunk(ids, BULK_CHUNK)) {
        const { error } = await supabase.from('contacts').update({ tags }).in('id', idsChunk)
        if (error) { alert('Erro ao atualizar tags em massa: ' + error.message); setBulkBusy(false); return }
      }
    }
    const byId = new Map(rows.map(r => [r.id, r.tags]))
    setContacts(cs => cs.map(c => byId.has(c.id) ? { ...c, tags: byId.get(c.id) } : c))
    setBulkBusy(false)
    setBulkFromTag(''); setBulkToTag('')
    alert(`Tags atualizadas em ${rows.length} contato(s).`)
  }

  async function bulkDelete() {
    const ids = Array.from(selectedIds)
    if (ids.length === 0) return
    if (!confirm(`Remover ${ids.length} contato(s) selecionado(s)? Isso não pode ser desfeito.`)) return
    setBulkBusy(true)
    // Mesmo bug do handleDelete (ver comentário lá): sem checar error/count,
    // uma exclusão que falhou (RLS, rede) sumia da tela e voltava no refresh.
    // Aqui só tira da lista local os ids que cada chunk confirmou ter apagado.
    const actuallyDeleted = new Set()
    let anyError = ''
    for (const idsChunk of chunk(ids, BULK_CHUNK)) {
      const { error, count } = await supabase.from('contacts').delete({ count: 'exact' }).in('id', idsChunk)
      if (error) { anyError = error.message; continue }
      if (count === idsChunk.length) {
        idsChunk.forEach(id => actuallyDeleted.add(id))
      } else {
        // Chunk apagou parcialmente (algumas linhas bloqueadas por RLS) —
        // não dá pra saber quais pelo count sozinho, então não assume
        // nenhuma como apagada nesse chunk pra não esconder falha parcial.
        anyError = anyError || `${idsChunk.length - count} de ${idsChunk.length} contato(s) não puderam ser removidos (permissão).`
      }
    }
    setContacts(cs => cs.filter(c => !actuallyDeleted.has(c.id)))
    setSelectedIds(prev => { const next = new Set(prev); actuallyDeleted.forEach(id => next.delete(id)); return next })
    setBulkBusy(false)
    if (anyError) alert('Alguns contatos não foram removidos: ' + anyError)
  }

  // Normaliza cabeçalho de coluna: minúsculas, sem acento, sem espaço/pontuação —
  // assim "Número", "numero ", "NÚMERO", "N° Whatsapp" etc. todos batem no mesmo alias.
  function normalizeHeader(h) {
    return String(h || '')
      .toLowerCase()
      .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]/g, '')
  }

  const NAME_ALIASES = ['nome', 'name', 'contato', 'cliente', 'nomecompleto', 'paciente']
  const PHONE_ALIASES = ['numero', 'telefone', 'phone', 'celular', 'whatsapp', 'fone', 'contato1', 'numerowhatsapp', 'tel']
  const BIRTH_ALIASES = ['nascimento', 'birthdate', 'aniversario', 'datadenascimento', 'dtnascimento']

  function findByAlias(rowNormalized, aliases) {
    for (const alias of aliases) {
      if (alias in rowNormalized) return rowNormalized[alias]
    }
    return ''
  }

  // Bug real reportado (planilha "Email.XLSX" exportada de outro sistema
  // do cliente, formato de RELATÓRIO IMPRESSO): cabeçalho de verdade não
  // fica na linha 1 (antes tem nome da empresa, data de impressão, linhas
  // em branco), e o cabeçalho se REPETE a cada ~78 linhas porque é um
  // relatório paginado — o parser antigo assumia sempre linha 1 = cabeçalho,
  // então tudo virava lixo e dava "0 importados". Duas funções novas:
  // acham o cabeçalho de verdade em qualquer lugar das primeiras 50 linhas,
  // e sabem reconhecer (e pular) cabeçalhos repetidos no meio do arquivo.
  function isHeaderLikeRow(rowArr) {
    const normCells = (rowArr || []).map(normalizeHeader)
    const hasName = normCells.some(c => NAME_ALIASES.includes(c))
    const hasPhone = normCells.some(c => PHONE_ALIASES.some(alias => c.startsWith(alias)))
    return hasName && hasPhone
  }

  function findHeaderRowIndex(rowsArr) {
    const scanLimit = Math.min(rowsArr.length, 50)
    for (let i = 0; i < scanLimit; i++) {
      if (isHeaderLikeRow(rowsArr[i])) return i
    }
    return -1
  }

  // Aceita ISO (YYYY-MM-DD), BR (DD/MM/AAAA ou DD-MM-AAAA) e datas seriais do Excel.
  function parseBirthDate(raw) {
    if (!raw) return null
    if (typeof raw === 'number') {
      // Data serial do Excel (dias desde 1899-12-30)
      const d = new Date(Math.round((raw - 25569) * 86400 * 1000))
      if (isNaN(d.getTime())) return null
      return d.toISOString().slice(0, 10)
    }
    const s = String(raw).trim()
    if (/^\d{4}-\d{2}-\d{2}$/.test(s)) return s
    const br = s.match(/^(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{2,4})$/)
    if (br) {
      let [, dd, mm, yyyy] = br
      if (yyyy.length === 2) yyyy = '20' + yyyy
      return `${yyyy}-${mm.padStart(2, '0')}-${dd.padStart(2, '0')}`
    }
    return null
  }

  async function handleImportCSV(e) {
    const file = e.target.files[0]
    if (!file) return
    if (numbers.length > 1 && !importTarget) {
      alert('Selecione para qual loja/número esses contatos são antes de importar.')
      e.target.value = ''
      return
    }
    setImporting(true)
    setImportSummary(null)
    const reader = new FileReader()
    const targetNumberId = importTarget || numbers[0]?.id || null
    const nowIso = new Date().toISOString()

    reader.onload = async (ev) => {
      try {
        const wb = XLSX.read(ev.target.result, { type: 'binary' })
        const ws = wb.Sheets[wb.SheetNames[0]]
        // header:1 = devolve array de arrays (linha crua), não um dict com
        // a linha 1 assumida como cabeçalho — precisamos disso pra achar o
        // cabeçalho de verdade nós mesmos (ver findHeaderRowIndex acima).
        const rawRows = XLSX.utils.sheet_to_json(ws, { header: 1, raw: true })

        const headerIdx = findHeaderRowIndex(rawRows)
        let toInsert = []
        let totalCandidateRows = 0 // pra calcular "ignorados" no resumo sem contar ruído do relatório (cabeçalho repetido, linhas em branco)

        if (headerIdx === -1) {
          // Não achou nada parecido com cabeçalho nas primeiras 50 linhas —
          // mantém o comportamento antigo como fallback (planilha exótica
          // demais pra essa heurística, melhor tentar do jeito de sempre
          // do que travar o import inteiro).
          const rows = XLSX.utils.sheet_to_json(ws, { raw: true })
          totalCandidateRows = rows.length
          toInsert = rows.map(r => {
            const rowNormalized = {}
            for (const key of Object.keys(r)) rowNormalized[normalizeHeader(key)] = r[key]
            return {
              client_id: clientId,
              number_id: targetNumberId,
              name: String(findByAlias(rowNormalized, NAME_ALIASES) || '').trim(),
              phone: String(findByAlias(rowNormalized, PHONE_ALIASES) || '').replace(/\D/g, ''),
              birth_date: parseBirthDate(findByAlias(rowNormalized, BIRTH_ALIASES)),
              status: 'Ativo',
              imported_at: nowIso,
            }
          })
        } else {
          const headerRow = (rawRows[headerIdx] || []).map(normalizeHeader)
          let nameCol = -1, birthCol = -1
          const phoneCols = []
          headerRow.forEach((h, idx) => {
            if (nameCol === -1 && NAME_ALIASES.includes(h)) nameCol = idx
            if (PHONE_ALIASES.some(alias => h.startsWith(alias))) phoneCols.push(idx)
            if (birthCol === -1 && BIRTH_ALIASES.some(alias => h.includes(alias))) birthCol = idx
          })

          for (let i = headerIdx + 1; i < rawRows.length; i++) {
            const row = rawRows[i] || []
            // Relatório paginado repete o cabeçalho a cada página — pula
            // qualquer linha que pareça cabeçalho, não só a primeira.
            if (isHeaderLikeRow(row)) continue
            const name = String((nameCol >= 0 ? row[nameCol] : '') || '').trim()
            // Pode ter mais de uma coluna de telefone (ex: "Telefone 1/2/3")
            // — usa a primeira preenchida entre elas pra este contato.
            let phone = ''
            for (const pc of phoneCols) {
              const v = String(row[pc] || '').replace(/\D/g, '')
              if (v) { phone = v; break }
            }
            if (!name && !phone) continue // linha em branco de espaçamento do relatório
            totalCandidateRows++
            toInsert.push({
              client_id: clientId,
              number_id: targetNumberId,
              name,
              phone,
              birth_date: birthCol >= 0 ? parseBirthDate(row[birthCol]) : null,
              status: 'Ativo',
              imported_at: nowIso,
            })
          }
        }

        toInsert = toInsert.filter(c => c.phone.length >= 8 && c.name)

        // Dedup dentro do próprio arquivo (mesma planilha com o mesmo telefone 2x) —
        // fica só a última ocorrência, senão o upsert em lote pode brigar consigo mesmo.
        const byPhone = new Map()
        for (const c of toInsert) byPhone.set(c.phone, c)
        const deduped = Array.from(byPhone.values())

        // Limite do plano: contato que JÁ EXISTE (vai ser atualizado) nunca
        // é bloqueado — só CONTATO NOVO conta pro limite. Se o plano permite
        // menos novos do que vieram na planilha, importa até o limite e avisa.
        const existingPhones = new Set(contacts.map(c => c.phone))
        // Bug real (Fase 2, LNK-04): contato que já deu opt-out (tag
        // "Descadastrado", ver zapi-webhook.ts optOutContact) tinha o status
        // reativado pra "Ativo" sempre que o telefone dele reaparecia numa
        // planilha importada depois — mesmo reenvio de lista antiga, mesmo
        // import de outra origem (ex: LinkedIn) com o mesmo número. Esses
        // contatos agora são pulados inteiramente no upsert, nunca tocados.
        const optOutPhones = new Set(
          contacts.filter(c => Array.isArray(c.tags) && c.tags.includes('Descadastrado')).map(c => c.phone)
        )
        const toUpdate = deduped.filter(c => existingPhones.has(c.phone) && !optOutPhones.has(c.phone))
        const toCreate = deduped.filter(c => !existingPhones.has(c.phone))
        const blockedByOptOut = deduped.filter(c => optOutPhones.has(c.phone)).length
        let blockedByPlan = 0
        let allowedNew = toCreate
        if (planLimit?.contacts_limit != null) {
          const remaining = Math.max(0, planLimit.contacts_limit - contacts.length)
          if (toCreate.length > remaining) {
            blockedByPlan = toCreate.length - remaining
            allowedNew = toCreate.slice(0, remaining)
          }
        }
        // A tag do lote (ex: "Novo") só vai pros contatos REALMENTE novos.
        // Importante: o upsert em lote do PostgREST exige que TODAS as linhas
        // tenham exatamente as mesmas colunas — por isso toda linha leva um
        // campo "tags" explícito; contato que já existia (toUpdate) recebe de
        // volta a MESMA tag que já tinha (nunca fica sem, nunca é sobrescrito
        // pela tag do lote), e só quem é novo de fato ganha a tag do import.
        const existingTagsByPhone = new Map(contacts.map(c => [c.phone, Array.isArray(c.tags) ? c.tags : []]))
        const toUpdateTagged = toUpdate.map(c => ({ ...c, tags: existingTagsByPhone.get(c.phone) || [] }))
        const allowedNewTagged = allowedNew.map(c => ({ ...c, tags: importTag ? [importTag] : [] }))
        const toUpsert = [...toUpdateTagged, ...allowedNewTagged]

        // upsert com onConflict client_id+phone: contato existente é ATUALIZADO
        // (nome/loja/nascimento/imported_at), não duplicado — a linha nunca é
        // recriada, então created_at original se preserva.
        for (let i = 0; i < toUpsert.length; i += 100) {
          const { error } = await supabase.from('contacts').upsert(toUpsert.slice(i, i + 100), { onConflict: 'client_id,phone' })
          if (error) throw error
        }

        await fetchContacts()
        const skipped = totalCandidateRows - toInsert.length
        const duplicatesInFile = toInsert.length - deduped.length
        setImportSummary({ imported: toUpsert.length, skipped, duplicatesInFile, blockedByPlan, blockedByOptOut, planLimit: planLimit?.contacts_limit, total: totalCandidateRows })
      } catch (err) {
        alert('Erro ao importar: ' + err.message)
      }
      setImporting(false)
    }
    reader.readAsBinaryString(file)
    e.target.value = ''
  }

  function exportExcel() {
    const data = filtered.map(c => ({
      Nome: c.name, Telefone: c.phone,
      Loja: c.number?.label || '',
      Nascimento: c.birth_date || '',
      Tags: Array.isArray(c.tags) ? c.tags.join(', ') : '',
      Cadastrado: new Date(c.created_at).toLocaleDateString('pt-BR'),
    }))
    const ws = XLSX.utils.json_to_sheet(data)
    const wb = XLSX.utils.book_new()
    XLSX.utils.book_append_sheet(wb, ws, 'Contatos')
    XLSX.writeFile(wb, `contatos_${new Date().toISOString().split('T')[0]}.xlsx`)
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display font-bold text-3xl text-white">Contatos</h1>
          <p className="text-muted text-sm font-body mt-1">
            {contacts.length.toLocaleString()} contatos cadastrados
            {planLimit && (planLimit.contacts_limit != null
              ? <span className={contacts.length >= planLimit.contacts_limit ? 'text-red-400' : 'text-muted'}> · plano {planLimit.plan}: até {planLimit.contacts_limit.toLocaleString()}</span>
              : <span className="text-muted"> · plano {planLimit.plan}: ilimitado</span>)}
          </p>
          {planLimit?.contacts_limit != null && contacts.length >= planLimit.contacts_limit * 0.9 && (
            <a href={addonLink('contacts', profile?.client?.name)} target="_blank" rel="noreferrer"
              className="inline-flex items-center gap-1.5 text-xs font-body text-green-400 hover:underline mt-1">
              <MessageCircle size={12} /> Quase no limite — pedir +1000 contatos (add-on, sem trocar de plano)
            </a>
          )}
        </div>
        <div className="flex gap-3 items-center">
          {numbers.length > 1 && (
            <select value={importTarget} onChange={e => setImportTarget(e.target.value)}
              title="Loja/número de destino para a próxima importação"
              className="bg-card border border-border rounded-lg px-3 py-2.5 text-sm text-white font-body focus:outline-none focus:border-accent">
              <option value="">Importar para qual loja?</option>
              {numbers.map(n => <option key={n.id} value={n.id}>{n.label}</option>)}
            </select>
          )}
          <input value={importTag} onChange={e => setImportTag(e.target.value)}
            title='Tag aplicada só nos contatos NOVOS deste import (contato que já existia mantém a tag que já tinha)'
            placeholder="Tag do import (ex: Novo)"
            className="w-40 bg-card border border-border rounded-lg px-3 py-2.5 text-sm text-white font-body placeholder-muted/50 focus:outline-none focus:border-accent" />
          <button onClick={exportExcel} className="flex items-center gap-2 border border-border text-muted hover:text-white px-4 py-2 rounded-lg text-sm font-body transition-colors">
            <Download size={14} /> Exportar
          </button>
          <input ref={fileRef} type="file" accept=".csv,.xlsx,.xls" onChange={handleImportCSV} className="hidden" />
          <button onClick={() => fileRef.current.click()} disabled={importing}
            className="flex items-center gap-2 border border-accent/50 text-accent hover:bg-accent hover:text-bg px-4 py-2 rounded-lg text-sm font-body transition-colors disabled:opacity-50">
            <Upload size={14} /> {importing ? 'Importando...' : 'Importar CSV/Excel'}
          </button>
          <button onClick={() => { setShowAdd(true); setErrorMsg('') }}
            className="flex items-center gap-2 bg-accent hover:bg-accent-dim text-bg px-4 py-2 rounded-lg text-sm font-display font-bold transition-colors">
            <Plus size={14} /> Adicionar
          </button>
        </div>
      </div>

      {importSummary && (
        <div className={`border rounded-xl p-4 flex items-start justify-between gap-4 ${importSummary.blockedByPlan > 0 ? 'bg-amber-500/10 border-amber-500/30' : 'bg-accent/10 border-accent/30'}`}>
          <p className="text-sm font-body text-white">
            ✅ <strong>{importSummary.imported}</strong> contatos importados/atualizados (duplicados por telefone foram atualizados, não duplicados)
            {importSummary.skipped > 0 && <> · <span className="text-amber-300">{importSummary.skipped} ignorados</span> (sem nome ou telefone válido)</>}
            {importSummary.duplicatesInFile > 0 && <> · {importSummary.duplicatesInFile} repetidos dentro da própria planilha</>}
            {importSummary.blockedByPlan > 0 && <> · <span className="text-amber-300 font-medium">{importSummary.blockedByPlan} não importados — limite do plano ({importSummary.planLimit?.toLocaleString()} contatos) atingido.</span></>}
            {importSummary.blockedByOptOut > 0 && <> · <span className="text-amber-300">{importSummary.blockedByOptOut} ignorados</span> (já descadastrados, não reativados)</>}
          </p>
          <div className="flex items-center gap-3 shrink-0">
            {importSummary.blockedByPlan > 0 && (
              <a href={addonLink('contacts', profile?.client?.name)} target="_blank" rel="noreferrer"
                className="inline-flex items-center gap-1.5 text-xs font-body text-green-400 hover:underline whitespace-nowrap">
                <MessageCircle size={12} /> Quero +1000 contatos
              </a>
            )}
            <button onClick={() => setImportSummary(null)} className="text-muted hover:text-white text-xs shrink-0">fechar</button>
          </div>
        </div>
      )}

      <div className="flex gap-3">
        <div className="relative flex-1 max-w-xs">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Buscar por nome ou telefone..."
            className="w-full bg-card border border-border rounded-lg pl-9 pr-4 py-2.5 text-sm text-white font-body placeholder-muted/50 focus:outline-none focus:border-accent transition-colors" />
        </div>
        {numbers.length > 1 && (
          <select value={filterNumber} onChange={e => setFilterNumber(e.target.value)}
            className="bg-card border border-border rounded-lg px-3 py-2.5 text-sm text-white font-body focus:outline-none focus:border-accent">
            <option value="">Todas as lojas</option>
            {numbers.map(n => <option key={n.id} value={n.id}>{n.label}</option>)}
          </select>
        )}
        {tagOptions.length > 0 && (
          <select value={filterTag} onChange={e => setFilterTag(e.target.value)}
            className="bg-card border border-border rounded-lg px-3 py-2.5 text-sm text-white font-body focus:outline-none focus:border-accent">
            <option value="">Todas as tags</option>
            <option value={NO_TAG}>Sem tag</option>
            {tagOptions.map(t => <option key={t} value={t}>{t}</option>)}
          </select>
        )}
        <select value={filterLifecycle} onChange={e => setFilterLifecycle(e.target.value)}
          className="bg-card border border-border rounded-lg px-3 py-2.5 text-sm text-white font-body focus:outline-none focus:border-accent">
          <option value="">Todos os estágios</option>
          <option value="Novo">Novo</option>
          <option value="Ativo">Ativo</option>
          <option value="Dormindo">Dormindo</option>
          <option value="VIP">VIP</option>
        </select>
      </div>

      <div className="bg-card border border-border rounded-xl p-4">
        <p className="text-xs text-muted font-body">
          <strong className="text-white">Como importar:</strong> qualquer planilha com uma coluna de nome (ex: "Nome", "Cliente", "Paciente") e uma de telefone (ex: "Telefone", "WhatsApp", "Celular") funciona — não precisa ser sempre o mesmo formato. Nascimento é opcional (DD/MM/AAAA ou AAAA-MM-DD). Contatos com o mesmo telefone de um já existente são <strong className="text-white">atualizados</strong>, nunca duplicados — e mantêm as tags que já tinham. A "Tag do import" (campo ao lado do botão) só é aplicada em quem é <strong className="text-white">realmente novo</strong> nesta planilha.
        </p>
      </div>

      {/* Edição em massa — aparece só quando tem seleção */}
      {selectedIds.size > 0 && (
        <div className="bg-accent/10 border border-accent/30 rounded-xl p-4 space-y-3">
          <div className="flex items-center justify-between">
            <p className="text-sm text-white font-body font-medium">{selectedIds.size} contato{selectedIds.size !== 1 ? 's' : ''} selecionado{selectedIds.size !== 1 ? 's' : ''}</p>
            <button onClick={() => setSelectedIds(new Set())} className="flex items-center gap-1 text-xs text-muted hover:text-white font-body"><XIcon size={12} /> Limpar seleção</button>
          </div>

          <div className="flex flex-wrap items-end gap-3">
            <div>
              <label className="block text-xs text-muted font-body mb-1">Remover tag (opcional)</label>
              <input list="tag-options-list" value={bulkFromTag} onChange={e => setBulkFromTag(e.target.value)} placeholder="ex: Novo"
                className="w-40 bg-surface border border-border rounded-lg px-3 py-2 text-sm text-white font-body placeholder-muted/50 focus:outline-none focus:border-accent" />
            </div>
            <div>
              <label className="block text-xs text-muted font-body mb-1">Adicionar tag (opcional)</label>
              <input list="tag-options-list" value={bulkToTag} onChange={e => setBulkToTag(e.target.value)} placeholder="ex: Antigo"
                className="w-40 bg-surface border border-border rounded-lg px-3 py-2 text-sm text-white font-body placeholder-muted/50 focus:outline-none focus:border-accent" />
            </div>
            <datalist id="tag-options-list">
              {tagOptions.map(t => <option key={t} value={t} />)}
            </datalist>
            <button onClick={bulkApplyTag} disabled={bulkBusy || (!bulkFromTag.trim() && !bulkToTag.trim())}
              className="bg-accent hover:bg-accent-dim disabled:opacity-40 text-bg px-4 py-2 rounded-lg text-sm font-display font-bold transition-colors">
              {bulkBusy ? 'Aplicando...' : 'Aplicar nas tags'}
            </button>

            <div className="w-px h-8 bg-border mx-1" />

            <button onClick={() => bulkSetStatus('Ativo')} disabled={bulkBusy}
              className="border border-green-400/30 text-green-400 hover:bg-green-400/10 disabled:opacity-40 px-3 py-2 rounded-lg text-sm font-body transition-colors">
              Marcar Ativo
            </button>
            <button onClick={() => bulkSetStatus('Inativo')} disabled={bulkBusy}
              className="border border-border text-muted hover:text-white disabled:opacity-40 px-3 py-2 rounded-lg text-sm font-body transition-colors">
              Marcar Inativo
            </button>

            <div className="w-px h-8 bg-border mx-1" />

            <button onClick={bulkDelete} disabled={bulkBusy}
              className="flex items-center gap-1.5 border border-red-400/30 text-red-400 hover:bg-red-400/10 disabled:opacity-40 px-3 py-2 rounded-lg text-sm font-body transition-colors">
              <Trash2 size={13} /> Remover selecionados
            </button>
          </div>
          <p className="text-xs text-muted font-body">Dica: "Remover tag" tira, "Adicionar tag" põe — preenchendo os dois de uma vez você troca (ex: remover "Novo" + adicionar "Antigo" = trocar de novo pra antigo em todos os selecionados).</p>
        </div>
      )}

      {loading ? (
        <div className="flex justify-center py-20"><div className="w-6 h-6 border-2 border-accent border-t-transparent rounded-full animate-spin" /></div>
      ) : filtered.length === 0 ? (
        <div className="bg-card border border-border rounded-xl p-16 text-center">
          <Users size={40} className="text-muted mx-auto mb-4" />
          <p className="text-white font-body font-medium mb-1">Nenhum contato encontrado</p>
          <p className="text-muted text-sm font-body">Importe uma planilha ou adicione manualmente</p>
        </div>
      ) : (
        <div className="bg-card border border-border rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-border">
                <th className="sticky left-0 z-10 bg-card px-5 py-3 w-8">
                  <button type="button" onClick={toggleSelectAllVisible} title="Selecionar todos da página" className="text-muted hover:text-accent transition-colors">
                    {paginated.length > 0 && paginated.every(c => selectedIds.has(c.id)) ? <CheckSquare size={16} className="text-accent" /> : <Square size={16} />}
                  </button>
                </th>
                <th className="sticky left-8 z-10 bg-card text-left px-5 py-3 text-xs text-muted font-body">
                  <button type="button" onClick={() => toggleSort('name')} className="flex items-center gap-1 hover:text-ink transition-colors">
                    Nome {sort.key === 'name' && <ArrowUpDown size={11} className="text-accent" />}
                  </button>
                </th>
                <th className="text-left px-5 py-3 text-xs text-muted font-body">
                  <button type="button" onClick={() => toggleSort('phone')} className="flex items-center gap-1 hover:text-ink transition-colors">
                    Telefone {sort.key === 'phone' && <ArrowUpDown size={11} className="text-accent" />}
                  </button>
                </th>
                <th className="text-left px-5 py-3 text-xs text-muted font-body">Loja</th>
                <th className="text-left px-5 py-3 text-xs text-muted font-body">Tags</th>
                <th className="text-left px-5 py-3 text-xs text-muted font-body">Status</th>
                <th className="text-left px-5 py-3 text-xs text-muted font-body">Estágio</th>
                <th className="text-left px-5 py-3 text-xs text-muted font-body">
                  <button type="button" onClick={() => toggleSort('birth_date')} className="flex items-center gap-1 hover:text-ink transition-colors">
                    Nascimento {sort.key === 'birth_date' && <ArrowUpDown size={11} className="text-accent" />}
                  </button>
                </th>
                <th className="text-left px-5 py-3 text-xs text-muted font-body">Importado em</th>
                <th className="px-5 py-3" />
              </tr>
            </thead>
            <tbody>
              {paginated.map(c => (
                <tr key={c.id} className={`border-b border-border/50 last:border-0 hover:bg-surface/30 transition-colors ${selectedIds.has(c.id) ? 'bg-accent/5' : ''}`}>
                  <td className={`sticky left-0 z-10 px-5 py-3.5 ${selectedIds.has(c.id) ? 'bg-accent/5' : 'bg-card'}`}>
                    <button type="button" onClick={() => toggleSelect(c.id)} className="text-muted hover:text-accent transition-colors">
                      {selectedIds.has(c.id) ? <CheckSquare size={16} className="text-accent" /> : <Square size={16} />}
                    </button>
                  </td>
                  <td className={`sticky left-8 z-10 px-5 py-3.5 text-sm text-white font-body font-medium ${selectedIds.has(c.id) ? 'bg-accent/5' : 'bg-card'}`}>{c.name}</td>
                  <td className="px-5 py-3.5 text-sm text-muted font-body">{c.phone}</td>
                  <td className="px-5 py-3.5 text-sm text-muted font-body">{c.number?.label || '—'}</td>
                  <td className="px-5 py-3.5">
                    <div className="flex flex-wrap gap-1 items-center">
                      {(Array.isArray(c.tags) ? c.tags : []).map(t => (
                        <span key={t} className={`px-2 py-0.5 rounded text-xs font-body ${t === 'Novo' ? 'bg-blue-400/10 text-blue-300' : t === 'Antigo' ? 'bg-muted/10 text-muted' : 'bg-accent/10 text-accent'}`}>{t}</span>
                      ))}
                      <button onClick={() => editTags(c)} title="Editar tags" className="text-muted hover:text-accent transition-colors p-0.5"><Pencil size={11} /></button>
                    </div>
                  </td>
                  <td className="px-5 py-3.5">
                    <button onClick={() => toggleStatus(c)} title="Clique para alternar Ativo/Inativo"
                      className={`px-2 py-1 rounded text-xs font-body transition-colors ${c.status === 'Inativo' ? 'bg-muted/10 text-muted hover:bg-muted/20' : 'bg-green-400/10 text-green-400 hover:bg-green-400/20'}`}>
                      {c.status === 'Inativo' ? 'Inativo' : 'Ativo'}
                    </button>
                  </td>
                  <td className="px-5 py-3.5">
                    <button onClick={() => toggleVip(c)} title="Clique para marcar/desmarcar VIP"
                      className={`px-2 py-1 rounded text-xs font-body transition-colors ${(c.lifecycle_stage || 'Novo') === 'VIP' ? 'bg-amber-400/10 text-amber-400 hover:bg-amber-400/20' : (c.lifecycle_stage === 'Dormindo' ? 'bg-muted/10 text-muted hover:bg-muted/20' : 'bg-blue-400/10 text-blue-300 hover:bg-blue-400/20')}`}>
                      {c.lifecycle_stage || 'Novo'}
                    </button>
                  </td>
                  <td className="px-5 py-3.5 text-sm text-muted font-body">
                    {c.birth_date ? new Date(c.birth_date + 'T00:00:00').toLocaleDateString('pt-BR', { day: '2-digit', month: 'long' }) : '—'}
                  </td>
                  <td className="px-5 py-3.5 text-sm text-muted font-body">{c.imported_at ? new Date(c.imported_at).toLocaleDateString('pt-BR') : new Date(c.created_at).toLocaleDateString('pt-BR')}</td>
                  <td className="px-5 py-3.5 text-right">
                    <button onClick={() => handleDelete(c.id)} className="text-muted hover:text-red-400 transition-colors p-1"><Trash2 size={14} /></button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          </div>
          {totalPages > 1 && (
            <div className="flex items-center justify-between px-5 py-3 border-t border-border">
              <p className="text-xs text-muted font-body">
                {pageStart + 1}–{Math.min(pageStart + PAGE_SIZE, filtered.length)} de {filtered.length.toLocaleString()} contato{filtered.length === 1 ? '' : 's'}
              </p>
              <div className="flex items-center gap-3">
                <button type="button" onClick={() => setCurrentPage(Math.max(1, safePage - 1))} disabled={safePage <= 1}
                  className="flex items-center gap-1 text-xs font-body text-muted hover:text-white disabled:opacity-30 disabled:hover:text-muted transition-colors">
                  <ChevronLeft size={14} /> Anterior
                </button>
                <span className="text-xs text-muted font-body">Página {safePage} de {totalPages}</span>
                <button type="button" onClick={() => setCurrentPage(Math.min(totalPages, safePage + 1))} disabled={safePage >= totalPages}
                  className="flex items-center gap-1 text-xs font-body text-muted hover:text-white disabled:opacity-30 disabled:hover:text-muted transition-colors">
                  Próxima <ChevronRight size={14} />
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {showAdd && (
        <Modal>
          <div className="bg-card border border-border rounded-2xl p-6 w-full max-w-md animate-fadein">
            <h3 className="font-display font-bold text-xl text-white mb-6">Adicionar contato</h3>
            <form onSubmit={handleAdd} className="space-y-4">
              <Field label="Nome completo *" value={form.name} onChange={v => setForm(f => ({ ...f, name: v }))} required />
              <Field label="Telefone (com DDD) *" value={form.phone} onChange={v => setForm(f => ({ ...f, phone: v }))} placeholder="19999999999" required />
              <Field label="Data de nascimento" type="date" value={form.birth_date} onChange={v => setForm(f => ({ ...f, birth_date: v }))} />
              {numbers.length > 0 && (
                <div>
                  <label className="block text-xs text-muted font-body mb-1.5">Loja</label>
                  <select value={form.number_id} onChange={e => setForm(f => ({ ...f, number_id: e.target.value }))}
                    className="w-full bg-surface border border-border rounded-lg px-4 py-2.5 text-sm text-white font-body focus:outline-none focus:border-accent">
                    <option value="">Sem loja específica</option>
                    {numbers.map(n => <option key={n.id} value={n.id}>{n.label}</option>)}
                  </select>
                </div>
              )}
              <Field label="Tags (separadas por vírgula)" value={form.tags} onChange={v => setForm(f => ({ ...f, tags: v }))} placeholder="Novo" />
              <p className="text-xs text-muted font-body -mt-2">Convenção combinada: use "Novo" pra contato recém-cadastrado — os que já estavam na base foram marcados como "Antigo".</p>
              {errorMsg && (
                <div className="bg-red-500/10 border border-red-500/20 rounded-lg px-4 py-3 space-y-2">
                  <p className="text-red-400 text-xs font-body">{errorMsg}</p>
                  <a href={addonLink('contacts', profile?.client?.name)} target="_blank" rel="noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs font-body text-green-400 hover:underline">
                    <MessageCircle size={12} /> Quero +1000 contatos agora
                  </a>
                </div>
              )}
              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setShowAdd(false)} className="flex-1 border border-border text-muted py-2.5 rounded-lg text-sm font-body hover:text-white transition-colors">Cancelar</button>
                <button type="submit" disabled={saving} className="flex-1 bg-accent hover:bg-accent-dim disabled:opacity-50 text-bg py-2.5 rounded-lg text-sm font-display font-bold transition-colors">
                  {saving ? 'Salvando...' : 'Salvar'}
                </button>
              </div>
            </form>
          </div>
        </Modal>
      )}
    </div>
  )
}

function Field({ label, value, onChange, type = 'text', placeholder, required }) {
  return (
    <div>
      <label className="block text-xs text-muted font-body mb-1.5">{label}</label>
      <input type={type} value={value} onChange={e => onChange(e.target.value)} placeholder={placeholder} required={required}
        className="w-full bg-surface border border-border rounded-lg px-4 py-2.5 text-sm text-white font-body placeholder-muted/50 focus:outline-none focus:border-accent transition-colors" />
    </div>
  )
}
