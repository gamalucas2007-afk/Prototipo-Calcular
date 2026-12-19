# CalcuLAR

Protótipo web demonstrativo desenvolvido em HTML, CSS e JavaScript puro para simulação de estimativas de serviços de reforma e conexão direta entre clientes e profissionais da Bahia. Projeto criado no âmbito da disciplina de **Processos de Software** (2º semestre de Engenharia de Software).

**Demonstração online:** `https://calcular-theta.vercel.app/`

## Funcionalidades

- **Perfis e Autenticação Local:** Cadastro e login separados para clientes e profissionais, com persistência de estado no navegador via `localStorage`.
- **Catálogo e Regiões da Bahia:** Catálogo pesquisável com **66 serviços** em **16 categorias** e **8 modalidades** de cobrança (metro quadrado, metro linear, unidade, ponto, hora, diária, valor fixo e sob orçamento), atendendo Salvador (Pituaçu, Cabula, Brotas, Pituba e Itapuã) e Feira de Santana (Centro, Tomba, SIM, Mangabeira e Brasília).
- **Planejamento e Estimativa:** Seleção de serviços e quantidades com cálculo automático baseado em unidades de referência e valores fictícios (sem materiais). Itens fora da unidade de referência ou sob orçamento ficam marcados como _a combinar_.
- **Busca e Seleção de Profissionais:** Filtros por serviço e localização (cidade/bairro da obra), ordenação por preço na unidade de referência e atribuição de até dois prestadores por projeto.
- **Painel Profissional e Portfólio:** Edição de dados, serviços, região de atendimento, campo opcional _Sobre mim_ (até 500 caracteres) e portfólio visual de **1 a 4 obras** (com par Antes/Depois por obra e redimensionamento automático).
- **Solicitações e Notificações Locais:** Contador de pedidos não visualizados na aba _Solicitações_ do profissional, atualizado localmente ao alternar entre contas no mesmo navegador.
- **Contato Direto:** Geração de mensagem resumo por profissional com os serviços selecionados e atalho para conversa via WhatsApp, sem checkout ou intermediação de pagamento na plataforma.
- **Confirmação Bilateral e Avaliação:** O envio de nota, comentário e foto opcional da obra só é liberado após confirmação mútua (cliente e profissional) do mesmo acordo. Cada acordo admite uma única avaliação.

## Organização do Projeto

- `index.html`: Ponto de entrada da aplicação e ordem de carregamento dos módulos.
- `js/data/locations.js`: Catálogo de localidades, cobertura e compatibilidade com cadastros anteriores.
- `js/data/services.js`: Catálogo de serviços, unidades de referência e valores ilustrativos.
- `js/core.js`: Dados de demonstração, gerenciamento do estado local (`calcular_full_demo_v1`), utilitários e navegação.
- `js/views.js`: Estrutura das telas e componentes de interface.
- `js/app.js`: Renderização, despacho de eventos, validações, cadastros e regras de negócio.
- `js/interface.js`: Ícones e microinterações.
- `css/styles.css` e `css/interface.css`: Estilização e layout responsivo.
- `assets/`: Imagens demonstrativas de antes e depois das reformas.

## Como Executar Localmente

1. Clone ou baixe o repositório.
2. Abra a pasta do projeto no VS Code e execute `index.html` usando a extensão **Live Server** (não requer instalação de dependências externas).
3. Para manter os mesmos dados salvos entre testes, utilize sempre o mesmo endereço e porta do servidor local.

## Como Testar a Avaliação Bilateral

1. Cadastre uma conta de **profissional** no mesmo navegador, definindo serviços, bairros atendidos e enviando pelo menos um par de imagens (Antes/Depois, até 500 KB cada).
2. Em outra aba (ou alternando a conta), crie uma conta de **cliente**, selecione um serviço e um bairro atendidos por esse profissional e envie a solicitação na tela de revisão.
3. Em **Meus projetos** (conta cliente), confirme o acordo. A avaliação permanecerá bloqueada.
4. Na conta **profissional**, acesse **Solicitações** e confirme o mesmo pedido.
5. Retorne à conta **cliente**, clique em **Avaliar serviço** e publique a nota, o comentário e a foto opcional.

## Limitações e Observações

- Protótipo acadêmico executado integralmente no navegador, sem backend, banco de dados ou autenticação segura — não utilize senhas ou documentos reais.
- Os valores de referência, serviços e perfis iniciais são fictícios e não representam preços reais de mercado.
- A comunicação entre contas (como notificações e confirmação bilateral) ocorre localmente via `localStorage`, sem sincronização entre dispositivos ou navegadores distintos.

---

_Desenvolvido por Lucas Araujo Gama — Engenharia de Software._
