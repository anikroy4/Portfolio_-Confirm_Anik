/* global process */
import { getMongoDb } from './_lib/mongodb.js';

const CONTACTS_COLLECTION = 'contacts';
const DEFAULT_WEB3FORMS_KEY = 'e4106535-020e-4d43-8efc-40bf4f2e77e9';

async function parseRequestBody(request) {
  if (request.body && typeof request.body === 'object') {
    return request.body;
  }

  if (typeof request.body === 'string' && request.body.trim()) {
    try {
      return JSON.parse(request.body);
    } catch {
      return Object.fromEntries(new URLSearchParams(request.body));
    }
  }

  const chunks = [];
  for await (const chunk of request) {
    chunks.push(typeof chunk === 'string' ? Buffer.from(chunk) : chunk);
  }
  const raw = Buffer.concat(chunks).toString('utf8').trim();
  if (!raw) return {};

  try {
    return JSON.parse(raw);
  } catch {
    return Object.fromEntries(new URLSearchParams(raw));
  }
}

function validatePayload(body) {
  const name = String(body?.name || '').trim();
  const email = String(body?.email || '').trim();
  const message = String(body?.message || '').trim();
  const source = String(body?.source || 'portfolio').trim().slice(0, 40);

  if (name.length < 2 || name.length > 120) {
    return { error: 'Please enter a valid name (2-120 characters).' };
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 160) {
    return { error: 'Please enter a valid email address.' };
  }
  if (message.length < 3 || message.length > 5000) {
    return { error: 'Please enter a message (3-5000 characters).' };
  }

  return { name, email, message, source };
}

async function forwardToWeb3Forms({ name, email, message }) {
  const accessKey =
    process.env.WEB3FORMS_ACCESS_KEY ||
    process.env.VITE_WEB3FORMS_ACCESS_KEY ||
    DEFAULT_WEB3FORMS_KEY;

  if (!accessKey) {
    return { sent: false, reason: 'No Web3Forms access key configured' };
  }

  try {
    const response = await fetch('https://api.web3forms.com/submit', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json'
      },
      body: JSON.stringify({
        access_key: accessKey,
        name,
        email,
        message,
        subject: `New Portfolio Message from ${name}`
      })
    });

    const data = await response.json().catch(() => ({}));
    return {
      sent: Boolean(response.ok && data?.success),
      reason: data?.message || (!response.ok ? `HTTP ${response.status}` : null)
    };
  } catch (error) {
    return { sent: false, reason: error?.message || 'Web3Forms request failed' };
  }
}

export default async function handler(request, response) {
  if (request.method !== 'POST') {
    response.setHeader('Allow', 'POST');
    return response.status(405).json({ error: 'Method not allowed.' });
  }

  const body = await parseRequestBody(request);
  const validated = validatePayload(body);

  if (validated.error) {
    return response.status(400).json({ success: false, message: validated.error });
  }

  let savedToDb = false;
  let insertedId = null;

  const db = await getMongoDb();
  if (db) {
    try {
      const result = await db.collection(CONTACTS_COLLECTION).insertOne({
        name: validated.name,
        email: validated.email,
        message: validated.message,
        source: validated.source,
        userAgent: String(request.headers?.['user-agent'] || '').slice(0, 300),
        createdAt: new Date()
      });
      savedToDb = Boolean(result?.acknowledged);
      insertedId = result?.insertedId ? String(result.insertedId) : null;
    } catch (error) {
      console.warn('[contact] Failed to insert contact into MongoDB:', error?.message || error);
    }
  }

  const emailResult = await forwardToWeb3Forms(validated);

  if (!savedToDb && !emailResult.sent) {
    return response.status(502).json({
      success: false,
      message: emailResult.reason || 'Could not deliver message right now. Please try again.'
    });
  }

  return response.status(200).json({
    success: true,
    savedToDb,
    emailSent: emailResult.sent,
    id: insertedId,
    message: 'Form Submitted Successfully'
  });
}
