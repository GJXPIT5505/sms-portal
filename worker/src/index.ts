import { Hono } from 'hono';
import { cors } from 'hono/cors';

type Bindings = {
  DB: D1Database;
  BUCKET: R2Bucket;
};

const app = new Hono<{ Bindings: Bindings }>();

// Enable CORS for all routes
app.use('*', cors());

app.get('/', (c) => c.text('SMS Portal API is running!'));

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

// Utility to create generic CRUD endpoints for a given table
function setupCrudEndpoints(app: Hono<{ Bindings: Bindings }>, tableName: string) {
  // GET all
  app.get(`/api/${tableName}`, async (c) => {
    try {
      const { results } = await c.env.DB.prepare(`SELECT * FROM ${tableName}`).all();
      return c.json(results);
    } catch (e: any) {
      return c.json({ error: e.message }, 500);
    }
  });

  // GET by ID
  app.get(`/api/${tableName}/:id`, async (c) => {
    const id = c.req.param('id');
    try {
      const result = await c.env.DB.prepare(`SELECT * FROM ${tableName} WHERE id = ?`).bind(id).first();
      if (!result) return c.json({ error: 'Not found' }, 404);
      return c.json(result);
    } catch (e: any) {
      return c.json({ error: e.message }, 500);
    }
  });

  // CREATE
  app.post(`/api/${tableName}`, async (c) => {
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
  'admins'
];

tables.forEach(tableName => {
  setupCrudEndpoints(app, tableName);
});

export default app;
