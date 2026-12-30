# План реализации: Итоги встречи

Дизайн: https://claude.ai/artifact/FCZARLpCwcMRzGcbMBWM1g

## Стек

- **client/**: Vite, React, TypeScript, CSS Modules
- **backend/**: Node.js, Express, TypeScript
- **shared/**: Zod-схемы и типы для обеих сторон

## Структура

```text
meeting-summary/
  client/src/
    components/ui/     общие компоненты, у каждого своя папка
    features/meeting/  components (папка на компонент), hooks, model, export
    api/               запросы к серверу
    styles/            цвета и размеры
  backend/src/
    routes/ controllers/ services/
    providers/         mock, openai (OpenAI-совместимые API), anthropic, deepseek
    middleware/        лимиты и ошибки
  shared/src/          схемы и типы
  docs/                этот план и тикеты
```

## Структуры данных и алгоритмы

- **Задачи:** массив объектов с `id`. Порядок сохраняется, правка находит задачу по `id`.
- **Группировка по ответственным:** `Map<string | null, Task[]>`, один проход, O(n). Порядок людей сохраняется.
- **Состояние экрана:** `idle | loading | success | error`. Невозможные сочетания нельзя записать.
- **Отмена запроса:** `AbortController`.

## Тикеты

| №                                    | Задача                    | Зависит от | Статус |
| ------------------------------------ | ------------------------- | ---------- | ------ |
| [T01](tickets/T01-project-setup.md)  | Каркас проекта            | —          | готово |
| [T02](tickets/T02-shared-schemas.md) | Общие схемы и типы        | T01        | готово |
| [T03](tickets/T03-backend-api.md)    | API в режиме mock         | T02        | готово |
| [T04](tickets/T04-llm-providers.md)  | Провайдеры модели         | T03        | готово |
| [T05](tickets/T05-backend-safety.md) | Защита сервера            | T03        | готово |
| [T06](tickets/T06-client-ui.md)      | Клиент и общие компоненты | T01        | готово |
| [T07](tickets/T07-input-screen.md)   | Экран ввода и состояния   | T03, T06   | готово |
| [T08](tickets/T08-result-screen.md)  | Результат и правка задач  | T07        | готово |
| [T09](tickets/T09-export.md)         | Копирование и PDF         | T08        | готово |
| [T10](tickets/T10-responsive.md)     | Телефон и планшет         | T08, T09   | готово |
| [T11](tickets/T11-tests-docs.md)     | Тесты и README            | T01–T10    | готово |
