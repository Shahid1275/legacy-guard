// vite.config.js
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { dirname, resolve } from 'path';
import { fileURLToPath } from 'url';
import { readFileSync } from 'fs';
import { createRequire } from 'module';
import { exec } from 'child_process';

const require = createRequire(import.meta.url);

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// ─── Load local .env files for dev server ────────────────────────────────────
function loadLocalEnv() {
  for (const file of ['.env', '.env.local']) {
    try {
      const content = readFileSync(resolve(__dirname, file), 'utf8');
      for (const line of content.split('\n')) {
        const m = line.trim().match(/^([A-Z_][A-Z0-9_]*)=(.+)$/);
        if (m && !process.env[m[1]]) {
          process.env[m[1]] = m[2].replace(/^["']|["']$/g, '');
        }
      }
    } catch { /* ignore missing files */ }
  }
}

// ─── Local API proxy plugin (dev only) ───────────────────────────────────────
function localApiPlugin() {
  return {
    name: 'local-api',
    configureServer(server) {
      loadLocalEnv();
      server.middlewares.use('/api/create-lead', (req, res) => {
        if (req.method !== 'POST') {
          res.writeHead(405, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ error: 'Method not allowed' }));
          return;
        }

        let body = '';
        req.on('data', (chunk) => (body += chunk));
        req.on('end', async () => {
          try {
            const { firstName, lastName, email, phone, preferredTime, timezone } =
              JSON.parse(body);
            console.log('\n[Zoho] Submitting lead:', {
              firstName, lastName, email, phone, preferredTime, timezone,
            });

            const tokenParams = new URLSearchParams({
              refresh_token: process.env.ZOHO_REFRESH_TOKEN,
              client_id:     process.env.ZOHO_CLIENT_ID,
              client_secret: process.env.ZOHO_CLIENT_SECRET,
              grant_type:    'refresh_token',
            });

            const tokenRes = await fetch(
              `https://accounts.zoho.eu/oauth/v2/token?${tokenParams}`,
              { method: 'POST' }
            );
            const tokenData = await tokenRes.json();
            const access_token = tokenData.access_token;

            if (!access_token) {
              console.error('[Zoho] Token refresh failed:', tokenData);
              throw new Error('Failed to get Zoho access token');
            }
            console.log('[Zoho] Token refreshed OK');

            const designation = [
              preferredTime && `Call time: ${preferredTime}`,
              timezone      && `Timezone: ${timezone}`,
            ]
              .filter(Boolean)
              .join(' | ');

            const zohoRes = await fetch('https://www.zohoapis.eu/crm/v8/Leads', {
              method: 'POST',
              headers: {
                Authorization:  `Zoho-oauthtoken ${access_token}`,
                'Content-Type': 'application/json',
              },
              body: JSON.stringify({
                data: [
                  {
                    First_Name:  firstName || '',
                    Last_Name:   lastName,
                    Email:       email,
                    Phone:       phone,
                    Lead_Source: 'Website',
                    ...(designation && { Designation: designation }),
                  },
                ],
              }),
            });

            const zohoData = await zohoRes.json();
            console.log('[Zoho] Response status:', zohoRes.status);
            console.log('[Zoho] Response body:', JSON.stringify(zohoData, null, 2));

            const isDuplicate = zohoData?.data?.[0]?.code === 'DUPLICATE_DATA';
            const ok = zohoRes.ok || isDuplicate;

            res.writeHead(ok ? 200 : 502, { 'Content-Type': 'application/json' });
            res.end(
              JSON.stringify(
                ok
                  ? { success: true, data: zohoData }
                  : { error: 'Zoho error', data: zohoData }
              )
            );
          } catch (e) {
            console.error('[Zoho] Exception:', e.message);
            res.writeHead(500, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify({ error: e.message }));
          }
        });
      });
    },
  };
}

// ─── Open-after-build plugin ──────────────────────────────────────────────────
// Starts `vite preview` and opens the browser once `vite build` finishes.
// Only active when VITE_OPEN_AFTER_BUILD=true  OR  you run:
//   vite build && vite preview --open
function openAfterBuildPlugin({ port = 4173, open = true } = {}) {
  return {
    name: 'open-after-build',
    // closeBundle fires after the output files are written
    closeBundle() {
      // Skip in dev / SSR modes
      if (process.env.NODE_ENV !== 'production') return;

      console.log('\n✅ Build complete — starting preview server…\n');

      const openFlag = open ? '--open' : '';
      const cmd = `npx vite preview --port ${port} ${openFlag}`.trim();

      // Spawn detached so the preview keeps running after the build process exits
      const child = exec(cmd, { cwd: __dirname });

      child.stdout?.on('data', (d) => process.stdout.write(d));
      child.stderr?.on('data', (d) => process.stderr.write(d));

      child.on('error', (err) =>
        console.error('[open-after-build] Failed to start preview:', err.message)
      );
    },
  };
}

// ─── Vite config ─────────────────────────────────────────────────────────────
export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    localApiPlugin(),
    openAfterBuildPlugin({ port: 4173, open: true }),
  ],

  resolve: {
    alias: {
      '@': resolve(__dirname, './src'),
    },
  },

  server: {
    port: 5173,
  },

  build: {
    rollupOptions: {
      output: {
        advancedChunks: {
          groups: [
            {
              name: 'vendor',
              test: /[\\/]node_modules[\\/](react|react-dom|react-router)[\\/]/,
            },
            {
              name: 'query',
              test: /[\\/]node_modules[\\/](@tanstack\/react-query|axios)[\\/]/,
            },
          ],
        },
      },
    },
  },
});