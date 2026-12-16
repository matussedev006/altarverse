# AltarVerse

## Propósito
O AltarVerse é uma plataforma cristã para publicação, descoberta e leitura de livros, testemunhos,
poesias, estudos bíblicos, devocionais e reflexões escritas ou em áudio.

## Stack aprovada para este frontend
- React
- TypeScript
- Vite
- React Router DOM
- Lucide React

O backend, PostgreSQL/Neon, Prisma, Firebase Authentication e integrações externas não fazem
parte desta implementação frontend inicial e não devem ser acrescentados sem autorização.

## Organização
- `apps/web/src/components/common`: componentes reutilizáveis de interface.
- `apps/web/src/components/layout`: navbar, footer e elementos estruturais.
- `apps/web/src/features`: módulos de biblioteca, reflexões, comunidade e descoberta.
- `apps/web/src/layouts`: layouts partilhados.
- `apps/web/src/pages`: páginas completas.
- `apps/web/src/services`: futuras integrações com API.
- `apps/web/src/types`: tipos TypeScript partilhados.
- `apps/web/src/assets`: recursos estáticos.

## Convenções
- Utilizar componentes pequenos com responsabilidade clara.
- Utilizar TypeScript sem `any` desnecessário.
- Preferir CSS modularizado por secção ou folhas globais organizadas, sem estilos inline.
- Utilizar React Router para navegação entre páginas.
- Garantir estados de foco, semântica HTML, textos alternativos e responsividade.
- Identificar claramente dados fictícios e não apresentá-los como pessoas ou obras reais.
- Não eliminar ou modificar configurações funcionais do Vite sem justificação.
- A identidade visual oficial deve permanecer fiel ao logótipo fornecido em `apps/web/src/assets/brand/`.
- A homepage deve transmitir proximidade humana, comunidade, leitura e espiritualidade sem
  transformar a interface numa livraria genérica, rede social ou dashboard.
- Pessoas e histórias devem ter presença significativa; testemunhos e reflexões devem ser
  valorizados em relação ao volume de elementos decorativos.
- O design deve utilizar uma única família sans-serif, preferencialmente Calibri com fallbacks
  Segoe UI e Arial. Os títulos h2 e h3 devem usar itálico.
- O tema claro e o tema escuro devem ser implementados exclusivamente através dos tokens CSS.
- O tema deve respeitar a preferência guardada e o `prefers-color-scheme`.

## Documentação e arquitectura
Consultar a documentação existente em `docs/` antes de implementar decisões relevantes.
Quando a pasta não estiver disponível, não presumir requisitos adicionais nem criar decisões
arquitecturais fictícias. Respeitar integralmente as decisões aprovadas no contexto do projecto.
Não inventar requisitos, serviços, contactos reais, dados reais ou processos que ainda não tenham
sido aprovados.
