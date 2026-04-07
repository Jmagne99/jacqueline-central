# jacqueline-central

Tablero de pedidos (Central de Empanadas): Next.js, Supabase, paneles de cocina y encargado, webhook n8n.

## Desarrollo

```bash
npm install
npm run dev
```

Configurá las variables de entorno (copiá de `.env.example` si existe, o creá `.env`) con `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `JWT_SECRET`, `N8N_WEBHOOK_SECRET`, etc.

## Más

Ver `supabase/schema.sql` para la tabla `eventos`.
