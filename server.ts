import 'dotenv/config';
import express, {type Request, type Response} from 'express';
import path from 'path';
import {fileURLToPath} from 'url';
import {createServer as createViteServer} from 'vite';
import {handleAnalyticsEvent} from './src/server/analyticsHandler';
import {handleContactSubmission} from './src/server/contactHandler';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const port = Number(process.env.PORT ?? 3000);
  const isProd = process.env.NODE_ENV === 'production';

  app.disable('x-powered-by');
  app.set('trust proxy', 1);
  app.use(express.json({limit: '32kb'}));

  app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    res.setHeader(
      'Permissions-Policy',
      'camera=(), microphone=(), geolocation=()',
    );
    next();
  });

  const contactRoute = async (req: Request, res: Response) => {
    const forwardedFor = req.headers['x-forwarded-for'];
    const clientIp =
      (typeof forwardedFor === 'string'
        ? forwardedFor.split(',')[0]?.trim()
        : undefined) ??
      req.ip ??
      'unknown';

    const result = await handleContactSubmission({
      rawBody: req.body,
      clientIp,
      env: process.env,
      fetchImpl: fetch,
    });

    res.setHeader('Cache-Control', 'no-store');
    res.status(result.statusCode).json(result.body);
  };

  const analyticsRoute = (req: Request, res: Response) => {
    const result = handleAnalyticsEvent(req.body);
    res.setHeader('Cache-Control', 'no-store');
    res.status(result.statusCode).json(result.body);
  };

  app.post('/api/contact', contactRoute);
  app.post('/.netlify/functions/contact', contactRoute);
  app.post('/api/analytics', analyticsRoute);
  app.post('/.netlify/functions/analytics', analyticsRoute);

  app.post('/__forms.html', (_req: Request, res: Response) => {
    res.setHeader('Cache-Control', 'no-store');
    res.setHeader('x-juice-netlify-forms-unavailable', 'true');
    res.status(503).json({
      ok: false,
      status: 'not_configured',
      error:
        'Netlify Forms activates automatically once this site is deployed to Netlify. In this preview environment, please click Send via Email below to send your brief directly to juicecreation60@gmail.com.',
    });
  });

  if (!isProd) {
    const vite = await createViteServer({
      server: {middlewareMode: true},
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(port, '0.0.0.0', () => {
    console.log(`Server listening on http://localhost:${port}`);
  });
}

startServer().catch((error) => {
  console.error('Failed to start server:', error);
  process.exit(1);
});
