
## 📚 Documentação Oficial (Arquitetura e TDDs)

**Nota Importante:** A documentação técnica detalhada, as regras de IA (Harness), os Technical Design Documents (TDDs) e o log de estado contínuo deste projeto **não ficam armazenados neste repositório**. 

Para obter o contexto arquitetural completo e consultar o *Single Source of Truth* do ecossistema, acesse o repositório centralizado de documentação:
👉 **[unum-people-docs](https://github.com/unum-people-creative-solutions/unum-people-docs.git)**

# Unum People Creative Solutions

A Unum People foca em conectar e aproximar pessoas. Acreditamos que as verdadeiras oportunidades surgem através de conexões genuínas.

## 🚀 O que este site é
Casa institucional da marca (`unumpeople.com.br`) e porta de entrada para o configurador de páginas (LP Builder, em `unumpeople.app`). O site **não escreve preço**: planos e valores vivem só na vitrine do LP Builder.

### Rotas
| Rota | Conteúdo |
|---|---|
| `/` | Home "A ponte": hero com a ponte que acende e o contato que chega, O vão (uma dor e um plano por linha, cada um com o link para a página do produto no configurador: Página → `{LP}/#planos`, Presença → `{LP}/blog`, Captação → `{LP}/crm`, pelos helpers de `src/lib/links.ts`), Como funciona, a ponte invisível e o fechamento. Componentes em `src/components/home/` (Server Components, estilos em `home.module.css`, animação só em CSS e desligada com movimento reduzido) |
| `/sobre` | Manifesto e valores da marca |
| `/contato` | Página institucional |
| `/privacidade` | Política de privacidade vigente, publicada no painel admin (lida de `GET /public/terms/vigente/politica_privacidade`, cache de 5 min; o texto não fica no código) |
| `/termos/[termId]/[version]` | Termo de contratação (montado pelo checkout do LP Builder) |
| `/servicos` | Redirecionamento permanente (308) para `{LP}/#planos`; não é mais página |

### Variáveis de ambiente
| Variável | Padrão | Uso |
|---|---|---|
| `NEXT_PUBLIC_LP_BUILDER_URL` | `https://unumpeople.app` | Endereço do LP Builder (sem barra final). Lida só em `src/lib/links.ts`; é embutida no build, então muda com novo build. |
| `E2E_DEV_PORT` | `3500` | Porta do `next dev` que o `npm run test:e2e` sobe. Inteiro de 1024 a 65535, fora de 3000 e 3150; valor inválido falha ao carregar a configuração. Se a porta estiver ocupada, a execução falha (não reaproveita servidor). |

A identificação da empresa exibida no rodapé fica em `src/lib/empresa.ts` (cópia da constante do LP Builder). Na navegação **Produto** do rodapé, **Página para saúde** leva a `{LP}/saude` por `lpSaude()`, logo depois de **Montar minha página**.

## 🛠️ Stack Técnica
- **Framework**: [Next.js](https://nextjs.org/)
- **Estilização**: [Tailwind CSS](https://tailwindcss.com/); a home usa CSS Module (`src/components/home/home.module.css`), com a máscara da ponte em `public/images/ponte-alpha.webp`
- **Linguagem**: [TypeScript](https://www.typescriptlang.org/)

## 📖 Documentação
Consulte a pasta `unum-people-docs/spec/` para detalhes sobre a implementação, roadmap e regras de engenharia.
- [Visão do Projeto](unum-people-docs/spec/project/PROJECT.md)
- [Roadmap](unum-people-docs/spec/project/ROADMAP.md)
- [Guia do Agente](AGENTS.md)

## 🏁 Como começar
```bash
npm install
npm run dev
```

---
*Unum People Creative Solutions - Todos os direitos reservados.*
