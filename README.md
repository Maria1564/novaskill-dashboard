# NovaSkill

Статический отчёт за июнь — август 2026 года. Вымышленные данные и формулы находятся в `data.ts`.

## Локальный запуск

Понадобятся Node.js 22.12+ и npm. Из корня проекта выполните

```sh
npm install
npm run dev
```

Откройте адрес из терминала.

## Сборка

```sh
npm run build
npm run preview
```

Первая команда проверяет типы и собирает сайт в `dist/`. Вторая запускает локальный просмотр сборки.

## GitHub Pages

В настройках Pages выберите GitHub Actions. При отправке изменений в ветку `main` workflow `.github/workflows/pages.yml` выполняет `npm ci`, проверяет типы, собирает проект и публикует содержимое `dist/`. Запуск также доступен вручную во вкладке Actions.

Путь `/novaskill-dashboard/` в `vite.config.ts` соответствует имени репозитория. Адрес сайта — https://maria1564.github.io/novaskill-dashboard/.
