import { createApp } from './app';
import { loadConfig } from './config';
import { createProvider } from './providers';

const config = loadConfig();
const app = createApp(config, createProvider(config));

// Vercel puts the visitor's address in X-Forwarded-For, so the rate limit counts visitors, not the proxy
app.set('trust proxy', 1);

export default app;
