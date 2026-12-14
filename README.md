# Aura Weather

![Aura Weather — dashboard atmosférico com relógio local, previsão hora a hora, 7 dias, métricas e radar](docs/screenshot.png)

Dashboard atmosférico glassmorphic: relógio local com segundos e fuso da cidade, condição atual, previsão hora a hora, outlook de 7 dias, métricas (umidade, vento, precipitação, qualidade do ar e UV) e radar estilizado com camadas de chuva, vento e temperatura. Busca de cidade ou bairro de SP (105 bairros/distritos no dataset local, além do geocoding), botão de **minha localização** (Geolocation + reverse geocoding), cidades salvas, última cidade/bairro e alternância °C/°F ficam no `localStorage`.

Host: https://aura-weather.sites.gestaobem.com  
Repo: [puppe1990/aura-weather](https://github.com/puppe1990/aura-weather)

Export do AI Studio, sem backend e sem chave: os dados vêm das APIs públicas da [Open-Meteo](https://open-meteo.com/) (geocoding, forecast e air quality). Todas as cidades — inclusive as preset — buscam o clima ao vivo na abertura, a cada 5 min, ao voltar ao app, focar a janela e reconectar (sem cache); os presets guardam dados determinísticos só como fallback offline.

## Stack

Vite 8 + React 19 + Tailwind CSS 4, `motion` para as animações e `lucide-react` nos ícones. TypeScript (`tsc --noEmit`).

## Comandos

```bash
npm ci
npm run dev          # porta 3000
npm run lint         # ESLint (--max-warnings 0)
npm run typecheck    # tsc --noEmit
npm run format       # Prettier --write
npm test             # node:test via tsx
npm run ci           # format:check + lint + typecheck + test
npm run build        # gera dist/
```

Pre-commit (Husky + lint-staged): ESLint e Prettier nos arquivos staged e `npm test`. O CI (`.github/workflows/ci.yml`) repete o `npm run ci` no Node 22 e roda o build em seguida.

## PWA

Manifest em `public/manifest.webmanifest` (`fullscreen` com fallback `standalone` via `display_override`, tema `#0E1526`) e ícone em `public/favicon.svg`, rasterizado nos PNGs por:

```bash
bash scripts/render-icons.sh   # icon-192.png, icon-512.png, apple-touch-icon.png (rsvg-convert)
```

O service worker (`public/sw.js`) tem a lista de precache injetada no build pelo plugin `pwa-precache-manifest` em `vite.config.ts`: a primeira visita já deixa o app offline. Navegação é network-first (deploy novo aparece na hora) e assets com hash são stale-while-revalidate. O registro acontece só em produção (`src/main.tsx`).

Em modo instalado (standalone) o app usa a **Screen Wake Lock API** para a tela não apagar: o lock é re-adquirido ao voltar ao app e liberado ao sair. Se o navegador negar (economia de bateria) o app segue normal.

## Idiomas

`i18next` + `react-i18next` com EN e pt-BR em `src/i18n/resources.ts`. O idioma inicial vem de `aura_weather_lang` (localStorage) ou do navegador (pt → pt-BR); o switcher **EN/PT** fica no header e persiste a escolha. Datas, horas, condições, status de AQI/UV, summaries e alertas são traduzidos; em pt-BR o relógio usa 24h.

## Personalização

O botão de ajustes no header abre toggles para cada cartão: relógio, condição atual, hora a hora, métricas, 7 dias e radar. A escolha fica em `aura_weather_hidden_sections` (localStorage), o grid se reorganiza quando uma coluna inteira some e **Mostrar tudo** restaura o painel. **Reorganizar cartões** ativa o modo de edição: arraste pelo handle para reordenar (mouse, toque ou teclado) e use **1×/2×/3×** para o cartão ocupar mais colunas; o layout fica em `aura_weather_layout` e **Restaurar layout** volta ao padrão. No mesmo painel há o **Tamanho da fonte** (Normal / Grande / Maior = 1 / 1.15 / 1.3), aplicado como `zoom` no shell e persistido em `aura_weather_font_scale`. Com a fonte ampliada o layout usa espaçamentos densos e esconde a ilustração decorativa para caber em telas curtas (projetor 720p).

## Estrutura

```
src/
  components/   ClockDial, HourlyForecast, SevenDayOutlook, WeatherMetrics, LiveRadarMap, Header, TiltCard
  services/     weatherApi.ts     # Open-Meteo geocoding + forecast, fallback dos presets
  utils/        weatherLogic.ts   # normalização, conversões, fuso, AQI/UV, paginação
  data/         cities.ts         # cidades preset
```

O radar é SVG decorativo animado (não é tile de mapa real); as camadas trocam a paleta e o vento desenha vetores.

## Deploy

App estático no Cleat (`aura-weather`, id 366, slug `aura-weather`, server `gestaobem-cx43`), servindo o `dist/`:

```
npm run build
cleat__drop path=produtos/aura-weather/dist app=aura-weather
```

`https://aura-weather.sites.gestaobem.com` — noindex.
