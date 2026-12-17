# RedMaya · Анкета команды

Форма заявки для команды RedMaya (RU/ҚАЗ), сохранение в `data/submissions.json`, кабинет по Ctrl+U / Cmd+U.

## Локально

```bash
npm install
cp .env.example .env   # задай ADMIN_PASSWORD
npm run dev
```

Открой http://127.0.0.1:5173/

## Vercel

В Environment Variables задай:

- `ADMIN_PASSWORD` — пароль кабинета
- `GITHUB_TOKEN` — токен с правом писать contents в этот репозиторий
- `GITHUB_REPO` — `AAI271/Redmaya-anketa-team`
- `GITHUB_BRANCH` — `main` (по желанию)
- `GITHUB_PATH` — `data/submissions.json` (по желанию)

Репозиторий лучше держать **private**: в JSON будут телефоны.
