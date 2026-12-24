# Clima Agora 🌦️

[![CI](https://github.com/Godoy94/web-clima-app/actions/workflows/ci.yml/badge.svg)](https://github.com/Godoy94/web-clima-app/actions/workflows/ci.yml)

App de previsão do tempo feito **duas vezes**, uma em **Angular** e outra em **React**, com as mesmas funcionalidades e o mesmo visual. A ideia é mostrar, lado a lado, como resolvo o mesmo problema nos dois frameworks.

**Aplicação publicada:** https://clima-app-silk.vercel.app

![Clima Agora mostrando a previsão do tempo em São Paulo](docs/screenshot.png)

## O que o app faz

- Busca uma cidade pelo nome (em português).
- Quando existem várias cidades com o mesmo nome, mostra a lista para o usuário escolher (ex.: Campinas/SP ou Campinas em Portugal).
- Mostra o tempo atual: temperatura, sensação térmica, condição (com ícone e rótulo em português), umidade e vento.
- Mostra a previsão dos próximos 5 dias com mínima e máxima em °C.
- Trata os estados de carregamento, cidade não encontrada, falha na API e tela inicial vazia.
- Layout responsivo e acessível (labels, `aria-live`, `role="alert"` e `role="status"`).

## API utilizada

[Open-Meteo](https://open-meteo.com/), gratuita e sem necessidade de chave:

- Geocodificação: `https://geocoding-api.open-meteo.com/v1/search?name={cidade}&language=pt`
- Previsão: `https://api.open-meteo.com/v1/forecast?latitude=..&longitude=..&current=..&daily=..`

Os códigos de tempo da OMS (WMO) retornados pela API são convertidos em rótulos em português e emojis.

## Tecnologias

| Pasta | Stack |
| --- | --- |
| [`angular/`](angular) | Angular 22.3 (standalone components, signals, zoneless), HttpClient, RxJS, Tailwind CSS 4, testes com Vitest e `HttpTestingController` |
| [`react/`](react) | React 19.3, Vite, TypeScript, Tailwind CSS 4, `fetch` tipado, testes com Vitest e React Testing Library, lint com oxlint |

## Como rodar

Pré-requisito: [Node.js](https://nodejs.org/) 22.22+ (o CI roda no Node 22).

### Angular

```bash
cd angular
npm install
npm start          # abre em http://localhost:4200
npm run lint       # roda o lint com oxlint
npm run test:ci    # roda os testes uma vez
npm run build      # gera a versão de produção
```

### React

```bash
cd react
npm install
npm run dev        # abre em http://localhost:5173
npm test           # roda os testes uma vez
npm run lint
npm run build
```

## Estrutura do projeto

```
web-clima-app/
├── angular/
│   └── src/app/
│       ├── app.ts / app.html        # tela principal (signals + control flow)
│       ├── app.spec.ts              # testes do componente com o serviço mockado
│       └── weather/
│           ├── weather.service.ts   # chamadas HTTP ao Open-Meteo
│           ├── weather.models.ts    # tipos da API e do app
│           └── weather-codes.ts     # códigos WMO -> português + emoji
├── react/
│   └── src/
│       ├── App.tsx                  # tela principal e controle de estados
│       ├── api/weather.ts           # chamadas fetch tipadas
│       ├── components/              # SearchForm, CityList, CurrentWeatherCard...
│       └── lib/weatherCodes.ts      # códigos WMO -> português + emoji
└── .github/workflows/ci.yml         # testes e build dos dois apps
```

## Testes

Os testes não dependem da internet: a API é sempre mockada.

- **Angular**: o serviço é testado com `HttpTestingController` (parâmetros enviados, conversão da resposta, lista vazia e erro HTTP) e o componente com um serviço falso (estado vazio, cidade única, escolha entre várias, não encontrada e erro).
- **React**: o módulo da API é testado com `fetch` mockado e a tela é testada com React Testing Library e `user-event`, cobrindo os mesmos cenários.

## O que pratiquei

- **Consumo de API REST**: duas chamadas encadeadas (geocodificação e previsão), montagem de parâmetros e conversão da resposta para tipos próprios do app.
- **Tratamento de erros**: falha de rede ou HTTP, cidade não encontrada e feedback claro para o usuário.
- **Testes com mocks**: `HttpTestingController` no Angular e `vi.mock`/`vi.stubGlobal` no React.
- **Componentização**: no React a tela é dividida em componentes pequenos; no Angular usei signals e o novo control flow (`@if`, `@for`, `@switch`).

## Licença

[MIT](LICENSE) © Gustavo Godoy Domingues
