# JoJo's Café · Americano

Landing 3D del producto (Three.js) con: características, beneficios, por qué elegirlo, lista de precios, presentación presupuestal, presupuesto de ventas, financiamiento, marketing, análisis de liquidez y de rentabilidad.

Es un sitio estático: no se compila ni lleva dependencias que instalar. Three.js, el generador de QR y las fuentes están dentro de `vendor/`, así que la página no depende de ningún CDN (funciona aunque la red bloquee jsdelivr o Google Fonts).

## Cambiar los números
Todos los precios, costos, ventas, inversión, crédito y balance están en `js/data.js`.
Edita los valores y la página recalcula sola (totales, gráficas, razones financieras y punto de equilibrio).

## Menú
Los productos del menú están en `js/data.js` (`menu`). Para ofrecer tu PDF, cópialo a `assets/menu.pdf` y pon `menuPdf = 'assets/menu.pdf'`: aparece el botón de descarga.

## QR
El botón "Ábrelo en tu cel" (abajo a la izquierda) y el cierre muestran un QR con la URL donde esté publicada la página.

## Verlo en tu compu
Necesita un servidor local (abrir el archivo con doble clic no carga el logo en la taza):

```bash
python -m http.server 5173
# luego abre http://localhost:5173
```

## Publicarlo
**GitHub Pages (recomendado):**
1. En github.com crea un repositorio **público** (por ejemplo `jojos-cafe`) sin README.
2. En esta carpeta:
   ```bash
   git remote add origin https://github.com/TU-USUARIO/jojos-cafe.git
   git push -u origin main
   ```
3. En el repo: **Settings → Pages → Build and deployment → Source: Deploy from a branch → Branch: `main` / `(root)` → Save**.
4. En 1–2 minutos queda en `https://TU-USUARIO.github.io/jojos-cafe/`. Para actualizar: `git add -A && git commit -m "cambios" && git push`.

**Vercel:** `npx vercel --prod` dentro de esta carpeta (o sube la carpeta a GitHub e impórtala en vercel.com). Framework: "Other" y sin comando de build.

**VPS (nginx):** copia la carpeta a `/var/www/jojos` y usa `root /var/www/jojos; index index.html;`.

## Presentar
Usa las flechas ← → del teclado para avanzar sección por sección.
