import { createApp } from './app';
import { loadConfig } from './config';
import { createProvider } from './providers';

const config = loadConfig();
const app = createApp(config, createProvider(config));

app.listen(config.PORT, () => {
  console.log(
    `API: http://localhost:${config.PORT} (модель: ${config.LLM_PROVIDER}` +
      `${config.LLM_MODEL ? ` ${config.LLM_MODEL}` : ''}, таймаут ${config.LLM_TIMEOUT_MS / 1000} с)`,
  );
});
