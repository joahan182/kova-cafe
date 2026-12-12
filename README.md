# KOVA Café — sitio web y pedidos en línea

Sitio de KOVA Café (Mexicali, B.C.): sitio público en español con experiencia 3D, menú interactivo, carrito, pago con Mercado Pago, confirmación por correo y panel de administración.

> **Estado:** el código está completo y probado localmente (build, lint, tipos, 18 pruebas unitarias, recorrido en navegador de escritorio y móvil). **No está en producción todavía.** Faltan las cuentas reales (Supabase, Mercado Pago, Resend, Vercel, dominio). Sin ellas, el sitio funciona en modo vista previa: muestra el menú real, pero el pago en línea queda desactivado y se invita a pedir por teléfono o Instagram. Nunca se simulan pedidos ni pagos.

---

## Contenido

| Ruta | Qué es |
|---|---|
| `/` | Inicio: hero 3D (vaso KOVA, granos de café flotando, vapor), favoritos, cold foam, tamaños, Instagram, experiencia, próximamente, ubicación |
| `/menu` | Menú completo con configurador 3D por bebida (tamaño, cold foam, extra shot, instrucciones) |
| `/checkout` | Datos del cliente, recoger / domicilio, código de descuento, pago con Mercado Pago |
| `/pedido/[id]?t=…` | Confirmación con número de pedido y estado en vivo (solo con el token secreto del pedido) |
| `/nosotros`, `/galeria`, `/visitanos` | Marca, galería con filtros y visor, mapa y contacto |
| `/admin` | Panel: pedidos en vivo con alerta sonora, detalle, cambio de estado, menú y precios, fotos, opciones, descuentos, galería, reportes, ajustes |

**Datos reales usados** (del perfil @_kovacafe y de lo que nos indicaste):
- Menú de lattes con precios en 12 oz / 16 oz (post del 9 de octubre), cold foam (Vanilla, Caramelo, Biscoff, Banana) incluido en todas las bebidas y extra shot de $10.
- Logo, fotos del feed, frase "Hecho para endulzar tus días, un latte a la vez".
- Dirección: Calle Lago de Garda 1215, Jardines del Lago, Mexicali, B.C. · Tel. 442 409 9947 · Instagram.
- Recoger en tienda disponible. La entrega a domicilio se cotiza por teléfono o Instagram, porque varía según la ubicación y el tamaño del pedido.

**No se inventó nada.** Las bebidas sin foto se muestran con una ilustración de vaso KOVA, no con fotos de stock. Las descripciones de producto, el horario y la historia de "Nosotros" quedan vacíos hasta que los captures en el panel.

---

## Tecnología

Next.js 16.5 (App Router, Turbopack) · React 19.3 · TypeScript 5 · Tailwind CSS 4.3 · Three.js 0.187 + React Three Fiber 9 + drei 10 · GSAP 3.15 (ScrollTrigger) · Framer Motion 15 · Lenis 1.3 · Zustand 5 · Zod 4 · Supabase (Postgres, Auth, Storage; `@supabase/ssr` 0.12, `supabase-js` 2.120) · Mercado Pago SDK oficial 3.7 · Resend 6 · Vitest 5. Versiones exactas en `package.json` / `package-lock.json`.

Requisitos: Node.js 20.9+ (probado con 22).

```
src/
  app/(site)/        páginas públicas
  app/admin/         panel (protegido por proxy.ts + requireAdmin + RLS)
  app/api/           checkout, descuento, estado de pedido, webhook de Mercado Pago
  components/three/  escena 3D (geometría procedural, sin modelos externos)
  lib/               datos, precios, órdenes, Mercado Pago, correo, validación
supabase/            migración (esquema + RLS + storage) y seed con el menú real
tests/               pruebas unitarias
```

---

## 1. Instalación local

```bash
npm install
cp .env.example .env.local    # rellena los valores (ver abajo)
npm run dev                   # http://localhost:3000
```

Otros comandos: `npm run build`, `npm start`, `npm test`, `npm run lint`, `npm run typecheck`.

Sin variables de entorno el sitio corre en modo vista previa, con el menú de `src/data/menu.ts`.

---

## 2. Supabase (base de datos, usuarios y fotos)

1. Crea un proyecto en https://supabase.com, en la región más cercana (por ejemplo, West US).
2. En **SQL Editor**, ejecuta en orden:
   1. `supabase/migrations/0001_init.sql`: tablas, seguridad por filas (RLS), función de pagos y bucket `media`.
   2. `supabase/seed.sql`: menú real, opciones, galería y datos del negocio.
   (Con la CLI de Supabase: `supabase db push` y luego ejecuta el seed.)
3. En **Project Settings → API**, copia `URL`, `anon key` y `service_role key` a las variables de entorno.
4. En **Authentication → Providers → Email**, desactiva "Allow new users to sign up". Así, solo las cuentas que tú crees pueden entrar.

### Crear la cuenta de administrador

1. **Authentication → Users → Add user**: correo y contraseña segura del dueño. Marca "Auto confirm".
2. En el SQL Editor:
   ```sql
   insert into public.admin_users (user_id, role)
   select id, 'owner' from auth.users where email = 'CORREO_DEL_DUEÑO';
   ```
3. Para empleados, crea su usuario igual y usa `'staff'`. El personal puede operar pedidos, menú, galería y descuentos. Solo el dueño (`owner`) cambia los ajustes del negocio.

Entra en `/admin/login`.

---

## 3. Mercado Pago (pagos)

Flujo: el servidor recalcula todos los precios desde la base de datos y crea el pedido como `pending_payment`. Luego genera una preferencia de Checkout Pro en MXN y redirige al cliente a Mercado Pago. **El pedido solo se marca como pagado cuando el servidor lo confirma con la API de Mercado Pago:**
- desde el **webhook**, después de verificar la firma `x-signature` con el validador oficial del SDK, o
- desde la página de confirmación, que vuelve a consultar el pago en la API (nunca confía en los parámetros de la URL).

La función SQL `apply_payment` es idempotente, verifica que el monto pagado sea exactamente el total del pedido e incrementa el uso del código de descuento una sola vez. Los datos de tarjeta nunca pasan por el servidor de KOVA.

### Configuración (primero en modo prueba)

1. https://www.mercadopago.com.mx/developers/panel → **Crear aplicación** (Checkout Pro / Pagos en línea).
2. En **Credenciales de prueba**, copia el *Access Token* a `MERCADOPAGO_ACCESS_TOKEN`.
3. En **Webhooks → Configurar notificaciones**:
   - URL de producción: `https://TU-DOMINIO/api/webhooks/mercadopago`
   - Evento: **Pagos**
   - Copia la **clave secreta** a `MERCADOPAGO_WEBHOOK_SECRET`.
4. Crea **cuentas de prueba** (vendedor y comprador) en el panel y paga con las tarjetas de prueba de Mercado Pago:
   - pago aprobado → el pedido pasa a "Recibido", suena en el panel y llega el correo;
   - pago rechazado → la página muestra "El pago no se completó";
   - pago pendiente (OXXO / efectivo) → queda en espera hasta que Mercado Pago avise.
5. Cuando todo funcione, cambia a las **credenciales de producción** y vuelve a guardar la clave secreta del webhook de producción.

> El webhook necesita una URL pública (Vercel). Para probar en local, usa un túnel (por ejemplo `ngrok http 3000`) y pon esa URL en `NEXT_PUBLIC_SITE_URL` y en el panel de Mercado Pago.

**Reembolsos:** si cancelas o rechazas un pedido pagado, haz el reembolso desde tu cuenta de Mercado Pago. El webhook marcará el pedido como reembolsado y cancelado.

**Stripe:** no se integró. Mercado Pago cubre tarjetas, OXXO y saldo en México, y una segunda pasarela duplicaría comisiones y conciliación. Se puede agregar después si lo necesitas.

---

## 4. Resend (correos de confirmación)

1. https://resend.com → agrega y verifica tu dominio (registros DNS).
2. Crea una API key → `RESEND_API_KEY`.
3. `EMAIL_FROM="KOVA Café <pedidos@tudominio.mx>"`.
4. En **Panel → Ajustes**, escribe el "Correo para avisos de pedidos" para recibir una copia de cada pedido pagado.

Si Resend no está configurado, los pedidos funcionan igual, pero no se envía correo.

---

## 5. Publicar en Vercel

1. Sube este proyecto a un repositorio de GitHub.
2. https://vercel.com → **Add New Project** → importa el repositorio (Vercel detecta Next.js).
3. Agrega **todas** las variables de `.env.example` en *Environment Variables* (Production y Preview). `NEXT_PUBLIC_SITE_URL` debe ser la URL final.
4. Deploy. Después, configura la URL del webhook en Mercado Pago (paso 3.3).

### Dominio

1. Vercel → Project → **Settings → Domains** → agrega `tudominio.mx` y `www.tudominio.mx`.
2. En tu registrador, crea los registros que indica Vercel (normalmente `A 76.76.21.21` para el dominio raíz y `CNAME cname.vercel-dns.com` para `www`).
3. Actualiza `NEXT_PUBLIC_SITE_URL`, la URL del webhook de Mercado Pago y vuelve a desplegar.
4. Registra el sitio en Google Search Console y envía `https://tudominio.mx/sitemap.xml`. Vincula también el sitio en tu perfil de Google Business.

---

## 6. Uso diario (panel)

- **Pedidos:** se actualiza cada 15 segundos y suena una alerta al llegar un pedido pagado. Los botones avanzan el pedido: Aceptar → Preparar → Marcar listo → Entregado. El cliente ve el estado en su página de confirmación.
- **Menú:** cambia precios, fotos, descripciones y disponibilidad (Disponible / Agotado), agrega productos y categorías, y edita sabores de cold foam y el precio del extra shot.
- **Galería:** sube fotos (JPG, PNG, WEBP o AVIF de hasta 8 MB). Aparecen en Inicio y en Galería sin tocar código.
- **Descuentos:** códigos por porcentaje o monto fijo, con mínimo, límite de usos y fechas (horario de Mexicali).
- **Reportes:** ventas de hoy y del mes, ticket promedio, gráficas diarias y mensuales, y productos más vendidos.
- **Ajustes (dueño):** abrir o cerrar pedidos en línea, recoger / domicilio, costo de envío, dirección, teléfono, WhatsApp, horario, historia de "Nosotros" y correo de avisos.

Zona horaria: America/Tijuana. Moneda: MXN.

---

## 7. Seguridad

- Las llaves secretas solo existen en el servidor; ninguna variable sin el prefijo `NEXT_PUBLIC_` llega al navegador.
- Row Level Security en todas las tablas. Los pedidos no son legibles de forma anónima; el cliente ve el suyo solo con un token aleatorio de 192 bits.
- El panel está protegido en tres capas: `proxy.ts` (sesión), `requireAdmin()` (verifica usuario y rol en el servidor) y RLS (`is_admin()`).
- Un trigger impide que el personal modifique los campos de pago; solo el webhook puede hacerlo.
- Todas las entradas se validan con Zod en el servidor. Los precios del navegador se ignoran.
- Webhook con firma verificada, idempotencia y verificación de monto.
- Encabezados de seguridad (`nosniff`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy`).

---

## 8. Pruebas realizadas y pendientes

Realizadas en este entorno:
- `npm run build`, `npm run lint` y `tsc` sin errores.
- `npm test`: 18 pruebas (precios con el menú real, intentos de manipulación, descuentos, zona horaria con horario de verano, validación del checkout, firma del webhook).
- Navegador (escritorio 1440 px e iPhone 14): inicio, animaciones al desplazarse, menú, configurador 3D, carrito, checkout y navegación móvil, sin errores de JavaScript.

Pendientes (requieren tus cuentas):
- [ ] Pago aprobado, rechazado y pendiente con credenciales de prueba de Mercado Pago.
- [ ] Recepción del webhook en la URL pública.
- [ ] Correo de confirmación con Resend.
- [ ] Inicio de sesión en el panel, subida de fotos y cambio de estados con Supabase real.
- [ ] Revisión en iPhone y Android físicos.
- [ ] Cambio a credenciales de producción, y un pago real pequeño con reembolso.
