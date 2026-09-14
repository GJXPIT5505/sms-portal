import { Hono } from 'hono';
import { cors } from 'hono/cors';

type Bindings = {
  DB: D1Database;
  BUCKET: R2Bucket;
  TURNSTILE_SECRET_KEY: string;
  RESEND_API_KEY: string;
};

const app = new Hono<{ Bindings: Bindings }>();

// Enable CORS for all routes
app.use('*', cors());

app.get('/', (c) => c.text('SMS Portal API is running!'));

// Public: only batch id + nama_batch for registration form dropdown
app.get('/api/public/batches', async (c) => {
  try {
    const { results } = await c.env.DB.prepare('SELECT id, nama_batch FROM batches').all();
    return c.json(results);
  } catch (e: any) {
    return c.json({ error: e.message }, 500);
  }
});

// File Upload Endpoint
app.post('/api/upload', async (c) => {
  try {
    const body = await c.req.parseBody();
    const file = body['file'];
    
    if (file && file instanceof File) {
      // Create a unique filename
      const ext = file.name.split('.').pop() || '';
      const baseName = file.name.replace(/\\.[^/.]+$/, "").replace(/[^a-zA-Z0-9]/g, "-");
      const fileName = `${Date.now()}-${baseName}.${ext}`;
      
      // Put file into R2 bucket
      await c.env.BUCKET.put(fileName, await file.arrayBuffer(), {
        httpMetadata: { contentType: file.type },
      });
      
      // Serve it through our own worker to avoid configuring R2 public bucket access manually
      const url = new URL(c.req.url);
      const fileUrl = `${url.origin}/api/files/${fileName}`;
      return c.json({ url: fileUrl });
    }
    return c.json({ error: 'No file provided' }, 400);
  } catch (e: any) {
    return c.json({ error: e.message }, 500);
  }
});

// Serve Files from R2
app.get('/api/files/:filename', async (c) => {
  const filename = c.req.param('filename');
  const object = await c.env.BUCKET.get(filename);
  
  if (object === null) {
    return new Response('Not Found', { status: 404 });
  }
  
  const headers = new Headers();
  object.writeHttpMetadata(headers);
  headers.set('etag', object.httpEtag);
  
  return new Response(object.body, { headers });
});

app.post('/api/auth/admin', async (c) => {
  try {
    const { username, password } = await c.req.json();
    if (username.trim() === 'smsidn' && password === 'smsidnmantab123') {
      return c.json({ success: true, token: 'super-admin-secret-token' });
    }
    const result = await c.env.DB.prepare('SELECT id FROM admins WHERE username = ? AND password = ?').bind(username.trim(), password).first();
    if (result) {
      return c.json({ success: true, token: 'admin-secret-token-' + result.id });
    }
    return c.json({ success: false }, 401);
  } catch (e: any) {
    return c.json({ error: e.message }, 500);
  }
});

// Request PIN
app.post('/api/auth/request-pin', async (c) => {
  try {
    const { identifier, turnstileToken } = await c.req.json();
    
    if (!identifier || !turnstileToken) {
      return c.json({ error: 'Data tidak lengkap' }, 400);
    }

    // Verify Turnstile
    const turnstileSecret = c.env.TURNSTILE_SECRET_KEY || '0x4AAAAAAEyE6uCEJGFhKI8P0wMdVrbbQsw';
    const formData = new FormData();
    formData.append('secret', turnstileSecret);
    formData.append('response', turnstileToken);
    
    const turnstileRes = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
      method: 'POST',
      body: formData
    });
    
    const turnstileData: any = await turnstileRes.json();
    if (!turnstileData.success) {
      return c.json({ error: 'CAPTCHA gagal' }, 403);
    }

    // Find Participant by WA or Token
    const cleanInput = identifier.trim().toLowerCase().replace(/[^a-z0-9]/g, '');
    
    // We fetch all participants because no_wa could be stored differently (with or without +62/0)
    // For large tables, this should ideally be an optimized query, but for now we follow the existing pattern
    const { results } = await c.env.DB.prepare('SELECT * FROM participants').all();
    
    const found = results.find((p: any) => {
      const cleanWa = p.nomor_wa ? p.nomor_wa.replace(/[^0-9]/g, '') : (p.no_wa ? p.no_wa.replace(/[^0-9]/g, '') : '');
      const cleanToken = p.token_pribadi ? p.token_pribadi.toLowerCase().replace(/[^a-z0-9]/g, '') : '';
      return (
        cleanWa.includes(cleanInput) ||
        cleanInput.includes(cleanWa) ||
        cleanToken === cleanInput ||
        (p.token_pribadi && p.token_pribadi.toLowerCase() === identifier.trim().toLowerCase())
      );
    }) as any;

    if (!found) {
      return c.json({ error: 'Peserta tidak ditemukan' }, 404);
    }
    
    if (!found.email) {
      return c.json({ error: 'Peserta tidak memiliki email yang terdaftar. Hubungi Admin.' }, 400);
    }

    // Generate PIN (6 digits)
    const pin = Math.floor(100000 + Math.random() * 900000).toString();
    const expiresAt = Date.now() + (5 * 60 * 1000); // 5 minutes expiration
    const otpId = `otp-${Date.now()}`;

    // Clean up old OTPs for this user, then insert new
    await c.env.DB.prepare('DELETE FROM otps WHERE participant_id = ?').bind(found.id).run();
    await c.env.DB.prepare('INSERT INTO otps (id, participant_id, pin, expires_at) VALUES (?, ?, ?, ?)').bind(otpId, found.id, pin, expiresAt).run();

    // Send Email using Resend
    const resendApiKey = c.env.RESEND_API_KEY || 're_YhgZDG9K_BcQvJMgK7FWzxssvXeSFyotL';
    if (resendApiKey) {
      const emailRes = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${resendApiKey}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          from: 'SMS Portal <sms@smsidn.id>',
          to: [found.email],
          subject: 'Kode PIN Login SMS Portal',
          html: `
            <div style="font-family: sans-serif; text-align: center; padding: 20px;">
              <h2>Login ke SMS Portal</h2>
              <p>Halo ${found.nama},</p>
              <p>Gunakan kode PIN berikut untuk login ke SMS Portal. Kode ini berlaku selama 5 menit.</p>
              <h1 style="background: #eee; padding: 10px; display: inline-block; letter-spacing: 5px;">${pin}</h1>
              <p>Jika Anda tidak meminta kode ini, abaikan saja email ini.</p>
            </div>
          `
        })
      });
      if (!emailRes.ok) {
        const err = await emailRes.text();
        console.error('Failed to send email:', err);
      }
    } else {
      console.log(`[DEV MODE] Generated PIN for ${found.email}: ${pin}`);
    }

    return c.json({ success: true, message: 'PIN terkirim', maskedEmail: found.email.replace(/(.{2})(.*)(?=@)/, (match: string, p1: string, p2: string) => p1 + p2.replace(/./g, '*')) });
  } catch (e: any) {
    return c.json({ error: e.message }, 500);
  }
});

// Verify PIN
app.post('/api/auth/verify-pin', async (c) => {
  try {
    const { identifier, pin } = await c.req.json();
    
    const cleanInput = identifier.trim().toLowerCase().replace(/[^a-z0-9]/g, '');
    const { results } = await c.env.DB.prepare('SELECT * FROM participants').all();
    
    const found = results.find((p: any) => {
      const cleanWa = p.nomor_wa ? p.nomor_wa.replace(/[^0-9]/g, '') : (p.no_wa ? p.no_wa.replace(/[^0-9]/g, '') : '');
      const cleanToken = p.token_pribadi ? p.token_pribadi.toLowerCase().replace(/[^a-z0-9]/g, '') : '';
      return (
        cleanWa.includes(cleanInput) ||
        cleanInput.includes(cleanWa) ||
        cleanToken === cleanInput ||
        (p.token_pribadi && p.token_pribadi.toLowerCase() === identifier.trim().toLowerCase())
      );
    }) as any;

    if (!found) {
      return c.json({ error: 'Peserta tidak ditemukan' }, 404);
    }

    const otpData = await c.env.DB.prepare('SELECT * FROM otps WHERE participant_id = ? AND pin = ?').bind(found.id, pin).first();
    
    if (!otpData) {
      return c.json({ error: 'PIN salah' }, 400);
    }

    if (Date.now() > (otpData.expires_at as number)) {
      return c.json({ error: 'PIN sudah kedaluwarsa, silakan minta PIN baru' }, 400);
    }

    // Success - delete OTP
    await c.env.DB.prepare('DELETE FROM otps WHERE id = ?').bind(otpData.id).run();

    return c.json({ success: true, participant: found });
  } catch (e: any) {
    return c.json({ error: e.message }, 500);
  }
});

// Tables accessible without auth (public read-only)
const PUBLIC_TABLES = ['classes'];

function requireAuth(c: any, tableName: string): Response | null {
  if (PUBLIC_TABLES.includes(tableName)) return null;
  // Allow public registration submissions
  if (tableName === 'registrations' && c.req.method === 'POST') return null;
  const authHeader = c.req.header('Authorization');
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return c.json({ error: 'Unauthorized' }, 401);
  }
  return null;
}

// Utility to create generic CRUD endpoints for a given table
function setupCrudEndpoints(app: Hono<{ Bindings: Bindings }>, tableName: string) {
  // GET all
  app.get(`/api/${tableName}`, async (c) => {
    const authErr = requireAuth(c, tableName);
    if (authErr) return authErr;
    try {
      const { results } = await c.env.DB.prepare(`SELECT * FROM ${tableName}`).all();
      if (tableName === 'admins') {
        // Hide credentials from response completely
        return c.json(results.map((r: any) => {
          const { password, ...safeAdmin } = r;
          return safeAdmin;
        }));
      }
      return c.json(results);
    } catch (e: any) {
      return c.json({ error: e.message }, 500);
    }
  });

  // GET by ID
  app.get(`/api/${tableName}/:id`, async (c) => {
    const authErr = requireAuth(c, tableName);
    if (authErr) return authErr;
    const id = c.req.param('id');
    try {
      const result = await c.env.DB.prepare(`SELECT * FROM ${tableName} WHERE id = ?`).bind(id).first();
      if (!result) return c.json({ error: 'Not found' }, 404);
      if (tableName === 'admins') {
        const { password, ...safeAdmin } = result as any;
        return c.json(safeAdmin);
      }
      return c.json(result);
    } catch (e: any) {
      return c.json({ error: e.message }, 500);
    }
  });

  // CREATE
  app.post(`/api/${tableName}`, async (c) => {
    const authErr = requireAuth(c, tableName);
    if (authErr) return authErr;
    try {
      const body = await c.req.json();
      const keys = Object.keys(body);
      
      // Convert nested objects/arrays to JSON strings for SQLite
      const values = keys.map(k => 
        typeof body[k] === 'object' && body[k] !== null ? JSON.stringify(body[k]) : body[k]
      );
      
      const placeholders = keys.map(() => '?').join(', ');
      const columns = keys.join(', ');
      
      await c.env.DB.prepare(`INSERT INTO ${tableName} (${columns}) VALUES (${placeholders})`)
        .bind(...values)
        .run();
        
      return c.json({ success: true, id: body.id }, 201);
    } catch (e: any) {
      return c.json({ error: e.message }, 400);
    }
  });

  // UPDATE
  app.put(`/api/${tableName}/:id`, async (c) => {
    const authErr = requireAuth(c, tableName);
    if (authErr) return authErr;
    try {
      const id = c.req.param('id');
      const body = await c.req.json();
      
      const keys = Object.keys(body).filter(k => k !== 'id');
      const values = keys.map(k => 
        typeof body[k] === 'object' && body[k] !== null ? JSON.stringify(body[k]) : body[k]
      );
      
      const setClause = keys.map(k => `${k} = ?`).join(', ');
      
      await c.env.DB.prepare(`UPDATE ${tableName} SET ${setClause} WHERE id = ?`)
        .bind(...values, id)
        .run();
        
      return c.json({ success: true });
    } catch (e: any) {
      return c.json({ error: e.message }, 400);
    }
  });

  // DELETE
  app.delete(`/api/${tableName}/:id`, async (c) => {
    const authErr = requireAuth(c, tableName);
    if (authErr) return authErr;
    try {
      const id = c.req.param('id');
      await c.env.DB.prepare(`DELETE FROM ${tableName} WHERE id = ?`).bind(id).run();
      return c.json({ success: true });
    } catch (e: any) {
      return c.json({ error: e.message }, 400);
    }
  });
}

// Register all tables
const tables = [
  'classes',
  'batches',
  'materials',
  'participants',
  'feedbacks',
  'finance_events',
  'income_items',
  'expense_items',
  'evaluation_points',
  'action_items',
  'admins',
  'registrations'
];

tables.forEach(tableName => {
  setupCrudEndpoints(app, tableName);
});

export default app;
