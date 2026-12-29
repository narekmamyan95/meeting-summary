# Итоги встречи

Вставляете расшифровку встречи и получаете краткое резюме и список задач.

## Запуск
Нужен Node.js 22.

```bash
npm install
cp backend/.env.example backend/.env
npm run dev
```
Откройте http://localhost:5173. По умолчанию включён режим `mock`: ключ не нужен,
сервер возвращает готовый пример из 18 задач разной длины.

Для демонстрации в режиме `mock`:
- `[error]` в тексте покажет ошибку;
- `[no-tasks]` покажет «задачи не обсуждали»;
- `[few]` покажет короткий пример из трёх задач.

## Настоящая модель
В `backend/.env` задайте `LLM_PROVIDER` (`gemini`, `anthropic` или `deepseek`) и ключ,
затем перезапустите сервер. Файл `.env` в git не попадает.

## Команды
| Команда | Что делает |
|---|---|
| `npm run dev` | клиент и сервер |
| `npm test` | тесты |
| `npm run typecheck` | проверка типов |
| `npm run lint` | ESLint |
| `npm run build` | проверка типов и сборка клиента в `client/dist` |
| `npm start` | только API |

`npm start` не раздаёт клиент: при деплое `client/dist` размещается отдельно,
а запросы `/api` направляются на сервер.

## Архитектура
```text
форма → useSummary → POST /api/summary → controller → service → LlmProvider → модель
экран ← reducer    ← проверенный JSON  ←──────────── проверка по схеме ←────
```
- **shared/**: одна Zod-схема задаёт типы и проверки для клиента и сервера.
- **controller** проверяет запрос, **service** вызывает модель и проверяет ответ,
  **provider** знает только о конкретной модели.
- **Состояние клиента**: `idle | loading | success | error` в `useReducer`.
  Для одного экрана Redux не нужен.
- **Задачи**: массив с `id`; группировка по ответственным через `Map` за O(n).
- **Перетаскивание карточек**: `@dnd-kit` (мышь, долгое нажатие пальцем, клавиатура). Порядок карточек сохраняется в порядке задач, поэтому копия и PDF совпадают с экраном.
- **Защита**: лимит длины и числа запросов, таймаут, CORS; текст встреч не пишется в логи.

### Папки клиента
```text
client/src/
  main.tsx                  точка входа
  app/App.tsx               выбор экрана
  api/summaryApi.ts         запрос к серверу
  hooks/useOverflow.ts      общие хуки, не привязанные к фиче
  styles/global.css         цвета, размеры, шрифт
  components/ui/            переиспользуемые компоненты без бизнес-логики
    Button/
      Button.tsx
      Button.module.css
      index.ts              публичный вход компонента
    Avatar/ Card/ ErrorBanner/ Header/ Icons/ Spinner/ TextArea/ Toast/ VisuallyHidden/
  features/meeting/         всё про итоги встречи
    index.ts                публичный вход фичи: InputScreen, ResultScreen, useSummary
    components/             у каждого компонента своя папка: код, стили, константы
      TaskCard/
        TaskCard.tsx
        TaskCard.module.css
        constants.ts
        index.ts
      ExportActions/ Hero/ InputScreen/ MeetingForm/ ResultScreen/
      TaskEditForm/ TaskList/ TaskRow/
    hooks/                  useSummary, useExport
    model/                  чистая логика и её тесты рядом: *.test.ts
    export/                 текст для копирования и PDF
```

Правила:
- **Один компонент — одна папка.** Рядом лежит всё, что меняется вместе: код, стили, константы.
  Снаружи компонент берут через `index.ts`, поэтому внутренние файлы можно переименовывать.
- **`components/ui`** ничего не знает о встречах и задачах, его можно перенести в другой проект.
- **Фича закрыта.** Снаружи её импортируют только через `@/features/meeting`;
  обход запрещён правилом ESLint `no-restricted-imports`.
- **Импорты:** между слоями — через алиас `@/` (корень `src`), внутри фичи — относительные.
- **Все SVG — в одном файле** `components/ui/Icons/Icons.tsx`, компоненты только импортируют иконки.
- **Комментарии** — только там, где без них непонятно, *почему* код такой, и только на английском.
- **Тесты лежат рядом с кодом**: `groupTasks.ts` и `groupTasks.test.ts`.
  Тест API сервера — в `backend/test`, потому что он проверяет приложение целиком.

TypeScript взят версии 6, потому что инструменты проверки кода ещё не поддерживают 7.
