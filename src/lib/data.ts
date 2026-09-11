// Conteúdo centralizado, derivado de docs/cap_1.md a docs/cap_4.md

export const contactInfo = {
  whatsappDisplay: "+55 (11) 99170-8356",
  whatsappLink: "https://wa.me/5511991708356",
  email: "davi.henrick@outlook.com",
};

export const problemCards = [
  {
    icon: "ServerCrash",
    title: "Gargalo Operacional na IQVIA",
    tag: "807M linhas/mês · 38GB",
    description:
      "O arquivo descompactado da IQVIA atinge ~38GB. Processar esse volume em um computador comum trava a máquina por mais de 2 horas, entre download e descompactação, impedindo qualquer outra tarefa.",
    points: [
      "12GB de arquivos compactados em 6 partes, com download simultâneo limitado a 2 arquivos pelo portal IQVIA",
      "Rede corporativa sobrecarregada e sujeita a quedas de conexão constantes",
      "Dado bruto e massivo dificulta respostas rápidas para perguntas simples de negócio",
    ],
  },
  {
    icon: "FileWarning",
    title: "Fragilidade no Controle de Royalties",
    tag: "Sell-in via Excel",
    description:
      "A principal fonte de receita de royalties depende do reporte manual da indústria via e-mail, controlado em planilhas Excel sem auditabilidade de Notas Fiscais em tempo real.",
    points: [
      "Risco constante de deixar dinheiro na mesa quando uma NF não é reportada",
      "Cancelamentos e devoluções (parciais ou totais) não são tratados automaticamente",
      "Retrabalho manual complexo e suscetível a erros humanos",
    ],
  },
  {
    icon: "ShieldOff",
    title: "Ausência de Governança",
    tag: "Dependência de 1 pessoa",
    description:
      "O fluxo depende da máquina física de um único colaborador e de scripts sem validação formal de regras de negócio, sem centralização em nuvem ou documentação corporativa.",
    points: [
      "Síndrome do \"dono do código\": histórico difícil de reconstruir quando o profissional se ausenta",
      "Se o computador quebra ou o arquivo corrompe, a diretoria fica sem acesso aos relatórios mensais",
      "Zero continuidade de negócio garantida",
    ],
  },
  {
    icon: "LayoutDashboard",
    title: "Ineficiência nos Painéis Power BI",
    tag: "4+ painéis, pouca adesão",
    description:
      "Existem 4 ou mais painéis no Power BI, mas apenas 2 ou 3 são de fato consultados — gerando poluição visual e dúvida sobre qual dado é o \"correto\".",
    points: [
      "Uso de visuais complexos em código HTML, pesados e de difícil interpretação",
      "Gráficos geram mais dúvidas do que clareza para diretoria e analistas",
      "Navegação lenta em vez de respostas rápidas e visuais claros",
    ],
  },
];

export const iqviaFlowSteps = [
  {
    title: "Origem: Portal IQVIA",
    description: "Base de mercado com ~807M linhas/mês, 38GB descompactado, distribuída em 6 partes.",
    icon: "Database",
  },
  {
    title: "Data Share / Robô na Azure",
    description:
      "Chegada automatizada dos dados da IQVIA na nuvem, por uma de duas rotas possíveis — veja a comparação das Opções A e B abaixo.",
    icon: "CloudCog",
  },
  {
    title: "Data Warehouse (Cofre Digital)",
    description:
      "Banco de dados próprio na nuvem que empilha o histórico mês a mês, eliminando a janela móvel de 24 meses da IQVIA.",
    icon: "Warehouse",
  },
  {
    title: "Power BI Consolidado",
    description:
      "Conexão apenas com visões resumidas e prontas. Relatórios abrem instantaneamente em qualquer computador ou celular.",
    icon: "ChartPie",
  },
];

export const iqviaIntegrationOptions = [
  {
    id: "A",
    badge: "Opção A",
    tag: "Preferencial, em confirmação",
    icon: "CloudCog",
    tone: "cyan" as const,
    title: "Entrega Automática via Azure Data Share",
    summary:
      "A IQVIA entrega os dados automaticamente todo mês, direto num repositório na nuvem (Azure Data Share) já no formato Parquet — elimina a necessidade de download e processamento manual do arquivo bruto.",
    steps: [
      "Especificação do provedor de nuvem (Azure), repositório (Azure Data Share) e formato de arquivo (Parquet) junto à IQVIA",
      "Todo mês, a IQVIA deposita o arquivo pronto diretamente no ambiente Azure da Intercron",
      "Nenhum login manual no portal, nenhum download — o dado já chega pronto pra ser processado",
    ],
    footnote: "Depende de confirmação final junto à IQVIA.",
  },
  {
    id: "B",
    badge: "Opção B",
    tag: "Solução garantida",
    icon: "Bot",
    tone: "amber" as const,
    title: "Pipeline Próprio de Extração",
    summary:
      "Caso a IQVIA não disponibilize acesso direto ou haja custos extras no contrato, construímos um robô próprio que assume esse papel — sem depender de terceiros.",
    steps: [
      "Robô em nuvem acorda sozinho uma vez ao mês",
      "Faz login no portal e baixa os arquivos em alta velocidade usando os servidores da Microsoft, sem usar a internet da empresa",
      "Junta as 6 partes, converte para um formato ultra-leve e desliga sozinho",
    ],
    footnote: "Funciona de forma independente, sem depender de terceiros.",
  },
];

export const xmlFlowSteps = [
  {
    title: "E-mail do Fornecedor",
    description: "Indústria envia a Nota Fiscal (XML) por e-mail para uma caixa corporativa dedicada.",
    icon: "Mail",
  },
  {
    title: "Leitura em Tempo Real na Nuvem",
    description:
      "A nuvem lê o arquivo automaticamente e classifica: Venda, Cancelamento ou Devolução (parcial/total).",
    icon: "ScanSearch",
  },
  {
    title: "Tabela Fato de Vendas Válidas",
    description: "Base de cálculo de royalties é atualizada automaticamente, líquida de cancelamentos e devoluções.",
    icon: "Table",
  },
  {
    title: "Painel de Auditoria",
    description: "Divergências de royalties expostas no Power BI, com auditabilidade total sobre cada NF.",
    icon: "ShieldCheck",
  },
];

export const governancePillars = [
  {
    icon: "History",
    title: "Fim do Risco de Perda de Dados",
    description:
      "A IQVIA entrega apenas uma janela móvel de 24 meses. O Data Warehouse próprio guarda e empilha o histórico mês a mês — comparações de 3, 5 ou 10 anos passam a ser possíveis.",
  },
  {
    icon: "Building2",
    title: "Independência de Pessoas",
    description:
      "Código, robôs e bancos de dados pertencem ao ambiente corporativo. Se um computador quebrar ou um funcionário for desligado, a automação continua rodando normalmente.",
  },
  {
    icon: "Gauge",
    title: "Painéis Claros e Velozes",
    description:
      "Fim das telas poluídas e dos visuais em HTML. O Power BI conecta-se apenas às visões resumidas, focando nos indicadores que a diretoria precisa para decidir rápido.",
  },
];

export type PlanId = "fase1" | "fase2" | "combo";

export const pricingPlans: {
  id: PlanId;
  name: string;
  subtitle: string;
  price: number;
  priceLabel: string;
  duration: string;
  highlight?: boolean;
  badge?: string;
  savings?: string;
  deliverables: string[];
}[] = [
  {
    id: "fase1",
    name: "Fase 1",
    subtitle: "IQVIA & Sell-out",
    price: 6900,
    priceLabel: "R$ 6.900,00",
    duration: "3 a 4 semanas",
    deliverables: [
      "Chegada automatizada dos dados da IQVIA na Azure (Data Share preferencial ou robô próprio como solução garantida)",
      "Banco de dados em nuvem para preservação do histórico contínuo (fim da limitação de 24 meses)",
      "Reestruturação completa dos Dashboards no Power BI: consolidação das 3 bases, fim dos visuais HTML",
      "Passagem de bastão e treinamento da equipe interna",
    ],
  },
  {
    id: "fase2",
    name: "Fase 2",
    subtitle: "Upgrade Fiscal & Royalties (XMLs)",
    price: 7500,
    priceLabel: "R$ 7.500,00",
    duration: "2 a 3 semanas",
    badge: "Opcional recomendado",
    deliverables: [
      "Captura automática de e-mails de Notas Fiscais via Azure",
      "Robô de leitura de XMLs: valores, NFs válidas, cancelamentos e devoluções",
      "Construção da Tabela Fato de Vendas Válidas Líquidas",
      "Painel de Auditoria e Divergências de Royalties no Power BI",
    ],
  },
  {
    id: "combo",
    name: "Combo",
    subtitle: "Fase 1 + Fase 2 Integradas",
    price: 11900,
    priceLabel: "R$ 11.900,00",
    duration: "5 a 7 semanas",
    highlight: true,
    badge: "Melhor custo-benefício",
    savings: "Economia de R$ 2.500,00 vs. contratação avulsa",
    deliverables: [
      "Unifica a arquitetura de dados desde o primeiro dia",
      "Todos os entregáveis da Fase 1 e da Fase 2",
      "Condição de pagamento: 3 parcelas de R$ 3.966,67 — início do projeto, homologação do ambiente e entrega final",
    ],
  },
];

export const sustentacaoPlan = {
  price: 2800,
  priceLabel: "R$ 2.800,00",
  cycle: "/mês",
  includes: [
    "Monitoramento 24/7 dos robôs na Azure",
    "Correção imediata em caso de indisponibilidade da IQVIA/fornecedores",
    "Banco de 8 horas mensais para novas demandas, relatórios extras ou ajustes de visuais",
  ],
};

export const demandPlan = {
  priceLabel: "Sem custo fixo mensal",
  hourly: "R$ 200,00/h",
  includes: [
    "Entrega da documentação técnica completa para a equipe interna",
    "Novos desenvolvimentos ou manutenções pontuais mediante aprovação prévia de orçamento",
    "Cobrança por hora técnica (R$ 200,00/h)",
  ],
};

export const cloudCost = {
  min: 350,
  max: 500,
  cap: 600,
};

export const roadmapPhases = [
  { label: "Fase 1", detail: "IQVIA & Sell-out", duration: "3 a 4 semanas" },
  { label: "Fase 2", detail: "XMLs & Royalties", duration: "2 a 3 semanas" },
  { label: "Governança", detail: "Suporte contínuo", duration: "Acompanhamento" },
];

export const accessRequirements = [
  {
    icon: "AtSign",
    title: "E-mail Corporativo Dedicado",
    description:
      "Criação de uma conta de e-mail dedicada para a consultoria (ex: davi.consultoria@suaempresa.com.br), com permissões para alocação de recursos e gerenciamento no ambiente corporativo.",
  },
  {
    icon: "ShieldCheck",
    title: "Acesso ao Tenant Azure",
    description:
      "Liberação de acesso Administrador/Colaborador no portal da Azure da empresa, necessário para criação do banco de dados, robôs e pipelines de integração.",
  },
  {
    icon: "Inbox",
    title: "Caixa de E-mail para XMLs",
    description:
      "Criação ou liberação de caixa de e-mail corporativa dedicada (ex: xml.notas@suaempresa.com.br) para recebimento das Notas Fiscais das indústrias — necessária apenas para a Fase 2.",
    phase: "Fase 2",
  },
];

export const licensingRequirements = [
  {
    icon: "CreditCard",
    title: "Subscrição Ativa na Microsoft Azure",
    description:
      "Assinatura ativa na nuvem Azure vinculada a um meio de pagamento corporativo (cartão ou faturamento direto pela Microsoft/Parceiro).",
  },
  {
    icon: "ChartColumn",
    title: "Licenças de Power BI",
    description:
      "Manutenção das licenças Power BI (Pro ou Premium) necessárias para publicação e compartilhamento interno dos relatórios entre diretoria e analistas.",
  },
];

export const heroStats = [
  { value: "807M+", label: "linhas processadas / mês (IQVIA)" },
  { value: "38GB", label: "arquivo bruto descompactado" },
  { value: "100%", label: "auditabilidade de royalties na Fase 2" },
  { value: "24/7", label: "operação automatizada na nuvem" },
];
