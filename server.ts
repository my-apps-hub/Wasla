import 'dotenv/config';
import express from 'express';
import type { Request, Response } from 'express';
import http from 'http';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, Type } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const isProduction = process.env.NODE_ENV === 'production';

async function startServer() {
  const app = express();
  const httpServer = http.createServer(app);
  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ status: 'ok', service: 'wasla-api' });
  });

  app.post('/api/extract-order', async (req: Request, res: Response) => {
    const rawMessage =
      typeof req.body?.message === 'string' ? req.body.message.trim() : '';
    const catalogTitles = Array.isArray(req.body?.catalogTitles)
      ? req.body.catalogTitles
          .filter((item: unknown): item is string => typeof item === 'string')
          .slice(0, 30)
      : [];

    if (!rawMessage) {
      res.status(400).json({ error: 'Please paste a customer message to analyze.' });
      return;
    }

    if (rawMessage.length > 4000) {
      res.status(400).json({
        error: 'Message is too long (maximum 4,000 characters).',
      });
      return;
    }

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
      res.status(503).json({
        error:
          'Gemini API key is not configured. Please add GEMINI_API_KEY in Settings > Secrets.',
      });
      return;
    }

    try {
      const ai = new GoogleGenAI({
        apiKey,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          },
        },
      });

      const catalogContext =
        catalogTitles.length > 0
          ? `Store catalog products: ${catalogTitles.join(', ')}.`
          : '';

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: `Extract structured order details from this customer message (which may be in Arabic, English, or mixed Arabizi/Saudi dialect). ${catalogContext}\n\nCustomer message:\n"""\n${rawMessage}\n"""`,
        config: {
          systemInstruction:
            'You are an accurate order extraction assistant for Wasla, a Saudi e-commerce order workspace. Extract ONLY facts explicitly stated in the customer message. Never invent or guess a missing name, phone number, address, or city—return an empty string "" for any missing text field, and 1 only if quantity is omitted while a product is mentioned (or 0 if no product is mentioned). Match productName to the closest store catalog item if clearly referenced, otherwise return the exact item phrase from the message. List any missing fields that the seller must verify in missingFields.',
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              customerName: {
                type: Type.STRING,
                description: 'Customer full or first name explicitly mentioned, or empty string.',
              },
              phoneNumber: {
                type: Type.STRING,
                description: 'Phone number formatted as written in the message, or empty string.',
              },
              productName: {
                type: Type.STRING,
                description: 'Product name mentioned or matched from catalog, or empty string.',
              },
              quantity: {
                type: Type.INTEGER,
                description: 'Requested item quantity (integer >= 0).',
              },
              variant: {
                type: Type.STRING,
                description: 'Size, color, or variant if mentioned, or empty string.',
              },
              deliveryAddress: {
                type: Type.STRING,
                description: 'Street, district, or delivery address mentioned, or empty string.',
              },
              city: {
                type: Type.STRING,
                description: 'Delivery city if mentioned, or empty string.',
              },
              missingFields: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: 'List of important order fields missing from the message.',
              },
            },
            required: [
              'customerName',
              'phoneNumber',
              'productName',
              'quantity',
              'variant',
              'deliveryAddress',
              'city',
              'missingFields',
            ],
          },
        },
      });

      const jsonStr = (response.text ?? '{}').trim();
      const parsed = JSON.parse(jsonStr);
      res.json({ extracted: parsed });
    } catch (err) {
      console.error('Gemini extract-order error:', err);
      const message =
        err instanceof Error
          ? err.message
          : 'Failed to analyze message with Gemini.';
      res.status(502).json({ error: message });
    }
  });

  if (!isProduction) {
    const { createServer } = await import('vite');
    const vite = await createServer({
      server: {
        middlewareMode: true,
        ws: { server: httpServer },
        allowedHosts: true,
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  httpServer.listen(PORT, '0.0.0.0', () => {
    console.log(`Wasla server running at http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Fatal server startup error:', err);
  process.exit(1);
});
