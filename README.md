# Aura Weather

![Aura Weather — dashboard atmosférico com relógio local, previsão hora a hora, 7 dias, métricas e radar](docs/screenshot.png)

Dashboard atmosférico glassmorphic: relógio local com fuso da cidade, condição atual, previsão hora a hora, outlook de 7 dias, métricas (umidade, vento, precipitação, qualidade do ar e UV) e radar estilizado com camadas de chuva, vento e temperatura. Busca de cidade, cidades salvas e alternância °C/°F ficam no `localStorage`.

Host: https://aura-weather.sites.gestaobem.com  
Repo: [puppe1990/aura-weather](https://github.com/puppe1990/aura-weather)

Export do AI Studio, sem backend e sem chave: os dados vêm das APIs públicas da [Open-Meteo](https://open-meteo.com/) (geocoding + forecast). As cidades preset têm dados determinísticos e servem de fallback quando a rede falha.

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

## Idiomas

`i18next` + `react-i18next` com EN e pt-BR em `src/i18n/resources.ts`. O idioma inicial vem de `aura_weather_lang` (localStorage) ou do navegador (pt → pt-BR); o switcher **EN/PT** fica no header e persiste a escolha. Datas, horas, condições, status de AQI/UV, summaries e alertas são traduzidos; em pt-BR o relógio usa 24h.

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
