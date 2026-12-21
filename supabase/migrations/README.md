# Migrações — ZapArte

Ordem numérica (0001 → 0037) para instalação nova em banco limpo.

## Aviso importante

- **Produção já tem tudo aplicado** (fora do versionamento, via SQL Editor ao
  longo dos meses). Esta pasta é a consolidação feita na fase 2 (2026-12-21)
  a partir de `supabase_*.sql` soltos na raiz + `migrations_pendentes/`.
- A ordem é de melhor esforço, baseada em dependência (schema → auth →
  segurança → features). **Antes de rodar tudo em banco novo, revisar.**
- Migrações idempotentes (`if not exists`, `drop policy if exists`) — rodar
  duas vezes não quebra.

## Arquivos-chave

| Arquivo | O que faz |
|---|---|
| `0001_schema.sql` | Tabelas base + RLS |
| `0004_security_fixes.sql` | Correções de segurança iniciais |
| `0036_multi_vertical_and_rbac.sql` | Multi-vertical + RBAC (2026-12-04) |
| `0037_fase2_seguranca.sql` | **Fase 2 (rodar em produção):** profiles sem elevação de privilégio + `zapi_token` fora do SELECT do browser |

## O que saiu na fase 1 (ERP removido do produto)

Os SQLs de ERP foram apagados do repo (histórico do git guarda):
`erp_core`, `pdv_caixa`, `financial_entries`, `stock_erp_fields`,
`products_catalog_columns`, `product_variants_*`, `marketplace_sync`,
`marketplace_channels_rls_fix`, `frenet_shipping`, `print_agent`,
`print_jobs_*`, `native_erp_grok`, seed da Lisa.
**As tabelas no banco de produção NÃO foram dropadas** — dado de cliente
preservado; só não há mais UI/código que use.

## Seeds (não são migração)

`../seeds/` — dados de exemplo/demo (Hassum, reseller de teste). Rodar
manualmente quando precisar, nunca em pipeline de migração.
