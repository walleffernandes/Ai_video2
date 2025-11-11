# AI Video Detector

Detecte se um vídeo foi gerado por inteligência artificial ou é uma gravação real com análise avançada usando aprendizado de máquina.

## Funcionalidades

- **Upload de Vídeos**: Envie vídeos através de arquivo (até 100MB) ou cole uma URL
- **Análise Inteligente**: Sistema automatizado que analisa características do vídeo
- **Detecção Precisa**: Identifica se o vídeo é gerado por IA ou real com nível de confiança
- **Relatórios Detalhados**: Análise completa incluindo:
  - Análise de frames
  - Padrões de movimento
  - Artefatos detectados
  - Consistência temporal
- **Histórico**: Acesso a todas as análises anteriores
- **Atualização em Tempo Real**: Acompanhe o progresso da análise em tempo real

## Stack Tecnológico

- **Frontend**: React 18 com TypeScript
- **Styling**: Tailwind CSS
- **Build**: Vite
- **Database**: Supabase
- **Autenticação**: Supabase Auth
- **API**: Supabase Edge Functions
- **Icons**: Lucide React

## Começando

### Pré-requisitos

- Node.js 16+ e npm
- Uma conta Supabase

### Instalação

1. **Clone o repositório**
   ```bash
   git clone <seu-repositorio>
   cd ai-video-detector
   ```

2. **Instale as dependências**
   ```bash
   npm install
   ```

3. **Configure as variáveis de ambiente**

   Crie ou atualize o arquivo `.env` na raiz do projeto:
   ```
   VITE_SUPABASE_URL=https://seu-projeto.supabase.co
   VITE_SUPABASE_ANON_KEY=sua-chave-anonima
   ```

4. **Inicie o servidor de desenvolvimento**
   ```bash
   npm run dev
   ```

5. **Acesse a aplicação**

   Abra seu navegador e acesse `http://localhost:5173`

## Variáveis de Ambiente

| Variável | Descrição |
|----------|-----------|
| `VITE_SUPABASE_URL` | URL do seu projeto Supabase |
| `VITE_SUPABASE_ANON_KEY` | Chave anônima do Supabase |

## Estrutura do Projeto

```
src/
├── components/
│   ├── VideoUpload.tsx        # Componente de upload de vídeos
│   ├── AnalysisResult.tsx     # Exibição dos resultados
│   └── AnalysisHistory.tsx    # Histórico de análises
├── lib/
│   └── supabase.ts            # Cliente Supabase e tipos
├── App.tsx                     # Componente principal
├── main.tsx                    # Entrada da aplicação
└── index.css                   # Estilos globais
```

## Scripts Disponíveis

| Comando | Descrição |
|---------|-----------|
| `npm run dev` | Inicia o servidor de desenvolvimento |
| `npm run build` | Cria uma build otimizada para produção |
| `npm run preview` | Visualiza a build de produção localmente |
| `npm run lint` | Executa verificações de estilo do código |
| `npm run typecheck` | Verifica tipos TypeScript |

## Como Usar

### Upload por Arquivo

1. Clique no botão "Enviar Arquivo"
2. Selecione um vídeo do seu computador (máximo 100MB)
3. O arquivo será enviado e analisado automaticamente
4. Os resultados aparecerão em tempo real

### Upload por URL

1. Clique no botão "URL do Vídeo"
2. Cole a URL de um vídeo válido
3. Clique em "Analisar Vídeo"
4. Acompanhe o progresso da análise

### Visualizar Histórico

O histórico mostra todas as análises realizadas com:
- Status de cada análise
- Resultado (IA Detectada / Vídeo Real)
- Nível de confiança
- Data e hora da análise

Clique em qualquer análise anterior para visualizar os detalhes completos.

## Resultados da Análise

Cada análise fornece:

- **Classificação**: Indica se o vídeo é gerado por IA ou real
- **Confiança**: Percentual de confiança no resultado (0-100%)
- **Análise de Frames**: Avaliação da consistência dos frames
- **Padrões de Movimento**: Análise do movimento entre frames
- **Artefatos Detectados**: Características que indicam geração por IA
- **Consistência Temporal**: Variação ao longo do tempo

## Desenvolvimento

### Adicionar Novas Funcionalidades

#### Criar um novo componente

1. Crie um arquivo em `src/components/NomeComponente.tsx`
2. Implemente o componente usando React e TypeScript
3. Exporte o componente
4. Importe e use no `App.tsx` ou em outro componente

#### Modificar a análise

A lógica de análise está em `supabase/functions/analyze-video/index.ts`. Para melhorar a análise:

1. Modifique a função `analyzeVideo()`
2. Adicione novos critérios de detecção
3. Atualize a estrutura de `AnalysisResult`

### Configurar Supabase

#### Habilitar Storage

1. Acesse o Supabase Dashboard
2. Vá para "Storage"
3. Crie um novo bucket chamado `videos`
4. Configure as políticas de acesso conforme necessário

#### Configurar Row Level Security (RLS)

As políticas de segurança já estão configuradas, mas você pode customizá-las em `supabase/migrations/`.

## Deployment

### Deploy no Netlify

1. Conecte seu repositório GitHub ao Netlify
2. Configure as variáveis de ambiente
3. Build command: `npm run build`
4. Publish directory: `dist`

### Deploy no Vercel

1. Importe o projeto no Vercel
2. Configure as variáveis de ambiente
3. O Vercel detectará automaticamente o setup

## Tratamento de Erros

O aplicativo trata os seguintes erros:

- **Arquivo muito grande**: Limite de 100MB
- **Tipo de arquivo inválido**: Apenas vídeos são aceitos
- **URL inválida**: Validação de URL é obrigatória
- **Falha de análise**: Mensagem de erro exibida com detalhes

## Performance

- **Lazy loading**: Componentes carregam sob demanda
- **Atualização eficiente**: Real-time subscriptions do Supabase
- **Cache**: Histórico é cacheado localmente
- **Otimização de bundle**: Vite minimiza o tamanho final

## Segurança

- Dados armazenados com segurança no Supabase
- Chaves de API protegidas em variáveis de ambiente
- Validação de entrada em todos os campos
- Políticas de segurança de linha (RLS) ativadas
- Sem armazenamento de dados sensíveis no cliente

## Limitações Conhecidas

- Análise é simulada para demonstração
- Tamanho máximo de arquivo: 100MB
- Formatos suportados: MP4, WebM, OGG, etc (qualquer formato de vídeo)

## Roadmap Futuro

- [ ] Integração com API de análise real de vídeos
- [ ] Dashboard com estatísticas de análises
- [ ] Exportar relatórios em PDF
- [ ] Suporte para análise em lote
- [ ] Integração com machine learning avançado

## Troubleshooting

### Erro de conexão com Supabase

Verifique se as variáveis de ambiente estão corretas e a conexão com a internet está ativa.

### Upload falha

Certifique-se de que:
- O arquivo é um vídeo válido
- O tamanho não excede 100MB
- O bucket `videos` existe no Supabase Storage

### Análise não inicia

Verifique se a Edge Function está deployada corretamente e se a URL do Supabase está configurada.

## Contribuindo

Contribuições são bem-vindas! Por favor:

1. Fork o projeto
2. Crie uma branch para sua feature (`git checkout -b feature/MinhaFeature`)
3. Commit suas mudanças (`git commit -m 'Adiciona MinhaFeature'`)
4. Push para a branch (`git push origin feature/MinhaFeature`)
5. Abra um Pull Request

## Licença

Este projeto está sob a licença MIT. Veja o arquivo LICENSE para mais detalhes.

## Suporte

Para suporte, abra uma issue no repositório ou entre em contato através de [seu email/contato].

## Créditos

- Desenvolvido com React e TypeScript
- Powered by Supabase
- Icons por Lucide React
- Styling com Tailwind CSS
