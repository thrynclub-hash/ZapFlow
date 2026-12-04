Crie uma vitrine de e-commerce completa para "Lisa La Belle", loja de
varejo de vestuário (catálogo misto: masculino, feminino, acessórios).
Site estático/frontend por enquanto — sem backend, sem integração com
nada externo. Os dados reais de produto já estão prontos no arquivo
`produtos.json` anexo a este prompt (12 produtos, cores e tamanhos reais,
estoque exato) — use-os em vez de inventar mock.

## Stack
React + Vite + Tailwind CSS. Deploy Vercel. Leia os produtos de
`produtos.json` (estrutura abaixo), fácil de trocar/atualizar depois.

## Identidade visual
Marca feminina mas não infantilizada — elegante, não "delicada" piegas.
Paleta restrita (3-5 cores):
- Base: branco quente (#FAF8F6) e grafite quase-preto (#1A1816) pro texto
- Cor de marca: rosé/terracota desaturado (#C97B63) — não rosa-choque,
  não pastel infantil, tom adulto e quente
- Destaque/CTA: versão mais escura/saturada da mesma cor (#A85A42)
- Neutro intermediário: cinza-areia (#E8E2DC) pra cards e divisores
Tipografia: uma serifada de destaque só em títulos grandes ("Fraunces" ou
"Playfair Display", peso 600+), corpo em sans-serif neutra ("Inter" ou
"Public Sans"). Escala tipográfica 1.25, corpo nunca menor que 16px.
Espaçamento em múltiplos de 4px. Grid 12 colunas, mobile-first de
verdade (testar em 375px, não só encolher o browser).

## Estrutura de páginas
1. **Home**
   - Hero: 1 produto/coleção em destaque, foto grande, headline direta
     (benefício, não característica) + 1 CTA só ("Ver coleção")
   - Grade de categorias (Masculino/Feminino, cards com foto + nome)
   - Vitrine "Mais vendidos" ou "Novidades" (6-8 produtos, hover: zoom
     leve na foto + aparece botão "Ver peça")
   - Prova social (bloco pronto pra depoimento real — texto placeholder
     claramente marcado como "trocar depois", nunca fingir que é real)
   - Rodapé com contato (Instagram/WhatsApp)

2. **Catálogo** (`/produtos` ou `/categoria/:slug`)
   - Grid responsivo (2 col mobile, 3-4 desktop)
   - Filtro por categoria e faixa de preço (lateral no desktop, drawer
     no mobile)
   - Card: foto, nome, preço (com promocional riscado se houver),
     selo "Esgotado" quando estoque zerado

3. **Página de Produto** (`/produto/:sku`)
   - Galeria: foto principal grande + miniaturas clicáveis
   - Seletor de cor como swatches (lista real de cores do produto)
   - Seletor de tamanho como botões (P/M/G/GG), desabilitado/riscado se
     aquela combinação estiver sem estoque (campo `estoque` por variação)
   - Preço grande + selo "Últimas unidades" quando estoque baixo (<10)
   - Botão "Adicionar à sacola"
   - Descrição do produto (tecido + nome)

4. **Sacola/Carrinho**
   - Drawer lateral (não página separada), com itens, variação
     escolhida, subtotal
   - Botão final "Finalizar" — por ora só precisa existir visualmente e
     funcionar como fluxo de carrinho local (estado em memória/localStorage),
     sem checkout real ainda

## Animações e microinterações (com propósito, nunca decorativo)
- Fade+slide sutil (200-300ms) ao entrar elementos na viewport, uma vez
  só por elemento
- Hover em card de produto: zoom 1.03-1.05 na foto + sombra leve, sem
  mover o layout ao redor
- Troca de variação: crossfade na foto principal
- Adicionar ao carrinho: bounce leve no ícone da sacola + contador com
  transição de número
- Skeleton loading enquanto carrega produtos do JSON

## O que NÃO fazer
- Nunca inventar prova social fingindo real
- Paleta não pode passar de 5 cores
- Mobile não é desktop encolhido — projetar layout mobile próprio
- Não inventar produto, cor ou estoque fora do que está em `produtos.json`

## Entregável esperado
Projeto Vite completo, rodando localmente e pronto pra deploy na
Vercel, com README explicando onde está `produtos.json` e como
atualizar o catálogo depois.

---

## produtos.json (dados reais — inventário do fornecedor, 2026-11-24)

```json
[
  { "sku": "SM01", "nome": "Short Masculino com Bolso", "categoria": "Masculino", "tecido": "Tactel", "preco": 39.90,
    "cores": ["Azul Bebe","Azul Marinho","Azul Royal","Azul Turquesa","Branco","Chumbo","Laranja","Preto","Rosa","Verde Bandeira","Verde Florescente"],
    "tamanhos": ["P","M","G","GG"] },
  { "sku": "CM01", "nome": "Camiseta Masculina Manga Curta", "categoria": "Masculino", "tecido": "Helanca", "preco": 39.90,
    "cores": ["Azul Marinho","Branca","Chumbo","Laranja","Preto","Verde Jade"], "tamanhos": ["P","M","G","GG"] },
  { "sku": "VE01", "nome": "Vestido Longo Casual com Fendas Laterais", "categoria": "Feminino", "tecido": "Ribana", "preco": 84.90,
    "cores": ["Azul Marinho","Branco","Marrom","Nude","Preto"], "tamanhos": ["P","M","G","GG"] },
  { "sku": "CJ02", "nome": "Conjunto Cropped com Alça e Saia Longa com Fendas Laterais", "categoria": "Feminino", "tecido": "Ribana", "preco": 111.90,
    "cores": ["Azul Marinho","Branco","Marrom","Nude","Preto"], "tamanhos": ["P","M","G","GG"] },
  { "sku": "CJ03", "nome": "Conjunto Top Cropped Tomara que Caia e Calça Cintura Alta Social", "categoria": "Feminino", "tecido": "Linho/Alfaiataria", "preco": 210.90,
    "cores": ["Cru","Marrom","Preto","Verde Militar"], "tamanhos": ["P","M","G","GG"] },
  { "sku": "CR04", "nome": "Cropped com Alça de Elástico Roliço sem Bojo", "categoria": "Feminino", "tecido": "Ribana", "preco": 45.90,
    "cores": ["Azul Marinho","Branco","Nude","Preto"], "tamanhos": ["P","M","G","GG"] },
  { "sku": "CJ05", "nome": "Conjunto Meia Estação Blusa Manga Comprida e Calça", "categoria": "Feminino", "tecido": "Viscolycra/Suplex", "preco": 135.90,
    "cores": ["Azul Marinho","Marrom","Nude","Preto"], "tamanhos": ["P","M","G","GG"] },
  { "sku": "CF06", "nome": "T-Shirt Feminina Básica", "categoria": "Feminino", "tecido": "Viscolycra/Suplex", "preco": 39.90,
    "cores": ["Azul Marinho","Branca","Marrom","Nude","Preto"], "tamanhos": ["P","M","G","GG"] },
  { "sku": "CJ07", "nome": "Conjunto Verão Camisa Manga Curta com Botões Frontais e Short sem Bolso", "categoria": "Feminino", "tecido": "Linho/Alfaiataria", "preco": 171.90,
    "cores": ["Bege","Marrom","Preto","Verde Militar"], "tamanhos": ["P","M","G","GG"] },
  { "sku": "CM08", "nome": "Camiseta Masculina Manga Comprida", "categoria": "Masculino", "tecido": "Viscolycra/Suplex", "preco": 54.90,
    "cores": ["Azul Marinho","Branca","Preta"], "tamanhos": ["P","M","G","GG"] },
  { "sku": "CR09", "nome": "Cropped Tomara que Caia", "categoria": "Feminino", "tecido": "Ribana/Suplex", "preco": 39.90,
    "cores": ["Branco","Preto"], "tamanhos": ["P","M","G","GG"] },
  { "sku": "CR10", "nome": "Cropped Top Com Alça Fina de Elástico Roliço", "categoria": "Feminino", "tecido": "Suplex", "preco": 39.90,
    "cores": ["Azul Marinho","Branco","Marrom","Preto"], "tamanhos": ["P","M","G","GG"] }
]
```

Nota: esta lista traz nome, cores e tamanhos reais, mas sem foto nem
estoque por variação embutidos (isso vive no ZapFlow, que é o sistema
interno da loja — este site é só a vitrine pública, feita à parte).
Use placeholders de foto consistentes por produto até ter as fotos
reais, e estoque fixo "disponível" por padrão.
