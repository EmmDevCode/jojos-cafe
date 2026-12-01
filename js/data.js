// =====================================================================
//  JOJOS CAFÉ · Americano — TODOS los números del proyecto viven aquí.
//  Cambia cualquier valor y la página recalcula sola (totales, gráficas,
//  razones financieras, punto de equilibrio, etc.). Montos en MXN.
// =====================================================================

export const marca = {
  cafeteria: 'JOJOS CAFÉ',
  producto: 'Americano JOJOS',
  slogan: 'Simple. Intenso. Tuyo.',
};

// ---------- Lista de precios ----------
// mezcla = % de las ventas que representa cada tamaño (debe sumar 1)
// costo  = costo unitario de producción de ese tamaño
export const tamanos = [
  { id: 'chico',   nombre: 'Chico',   oz: 12, ml: 355, precio: 35, costo: 17.2, mezcla: 0.30, escala: 0.84, shots: 2 },
  { id: 'mediano', nombre: 'Mediano', oz: 16, ml: 473, precio: 42, costo: 20.0, mezcla: 0.50, escala: 1.0,  shots: 2, popular: true },
  { id: 'grande',  nombre: 'Grande',  oz: 20, ml: 591, precio: 49, costo: 23.4, mezcla: 0.20, escala: 1.15, shots: 3 },
];

export const extras = [
  { nombre: 'Shot extra de espresso', precio: 10 },
  { nombre: 'Leche de avena o almendra', precio: 12 },
  { nombre: 'Jarabe: vainilla, caramelo o avellana', precio: 8 },
  { nombre: 'Versión fría (cold americano)', precio: 5 },
  { nombre: 'Combo: americano mediano + pan dulce', precio: 59 },
];

// Desglose del costo de un americano MEDIANO (16 oz)
export const costoUnitario = [
  { concepto: 'Café de especialidad (20 g)', monto: 8.4 },
  { concepto: 'Vaso compostable, tapa y manga', monto: 5.0 },
  { concepto: 'Mano de obra directa', monto: 4.2 },
  { concepto: 'Agua filtrada y energía', monto: 1.4 },
  { concepto: 'Azúcar, servilleta y agitador', monto: 1.0 },
];

// ---------- Menú completo de la cafetería ----------
// precios: [chico, mediano, grande] para bebidas, o precio: n para un solo tamaño.
// tags opcionales: 'firma', 'nuevo', 'favorito', 'vegano'
// menuPdf: pon aquí la ruta de tu PDF (ej. 'assets/menu.pdf') y aparece el botón de descarga.
export const menuPdf = '';
export const menu = [
  {
    categoria: 'Café caliente', icono: '☕',
    items: [
      { nombre: 'Americano JOJOS', desc: 'Doble espresso de Chiapas + agua a 92 °C.', precios: [35, 42, 49], tags: ['firma'] },
      { nombre: 'Espresso doble', desc: '18 g de grano, 28 segundos de extracción.', precio: 32 },
      { nombre: 'Cappuccino', desc: 'Espresso, leche vaporizada y mucha espuma.', precios: [45, 52, 59], tags: ['favorito'] },
      { nombre: 'Latte', desc: 'Espresso con leche cremosa y poca espuma.', precios: [45, 52, 59] },
      { nombre: 'Flat white', desc: 'Doble ristretto con microespuma sedosa. 8 oz.', precio: 50 },
      { nombre: 'Mocha', desc: 'Espresso, chocolate semiamargo y leche.', precios: [52, 59, 66] },
      { nombre: 'Café de olla', desc: 'Con piloncillo y canela, receta de la casa.', precios: [38, 45, 52] },
    ],
  },
  {
    categoria: 'Café frío', icono: '🧊',
    items: [
      { nombre: 'Cold americano', desc: 'Nuestro americano sobre hielo.', precios: [40, 47, 54], tags: ['firma'] },
      { nombre: 'Cold brew', desc: 'Extracción en frío por 18 horas. Suave y dulce.', precios: [48, 55, 62], tags: ['nuevo'] },
      { nombre: 'Iced latte', desc: 'Espresso, leche fría y hielo.', precios: [50, 57, 64] },
      { nombre: 'Frappé de caramelo', desc: 'Café, leche, hielo y caramelo salado.', precios: [58, 65, 72], tags: ['favorito'] },
      { nombre: 'Affogato', desc: 'Helado de vainilla bañado en espresso.', precio: 55 },
    ],
  },
  {
    categoria: 'Otras bebidas', icono: '🍵',
    items: [
      { nombre: 'Chai latte', desc: 'Especias, té negro y leche.', precios: [48, 55, 62] },
      { nombre: 'Matcha latte', desc: 'Matcha japonés con leche de avena.', precios: [52, 59, 66], tags: ['vegano'] },
      { nombre: 'Chocolate caliente', desc: 'Chocolate de mesa oaxaqueño.', precios: [42, 49, 56] },
      { nombre: 'Tisana frutal', desc: 'Frutos rojos, hibisco y manzana. Sin cafeína.', precios: [35, 40, 45], tags: ['vegano'] },
    ],
  },
  {
    categoria: 'Panadería y snacks', icono: '🥐',
    items: [
      { nombre: 'Concha artesanal', desc: 'Vainilla o chocolate, horneada cada mañana.', precio: 22, tags: ['favorito'] },
      { nombre: 'Croissant de mantequilla', desc: 'Hojaldre francés, crujiente por fuera.', precio: 35 },
      { nombre: 'Pan de elote', desc: 'Húmedo y dulce, receta casera.', precio: 38 },
      { nombre: 'Galleta de avena', desc: 'Con chispas de chocolate amargo.', precio: 25, tags: ['vegano'] },
      { nombre: 'Bagel con queso crema', desc: 'Natural o de ajonjolí.', precio: 48 },
      { nombre: 'Sándwich de pavo', desc: 'Pan de masa madre, pavo, panela y pesto.', precio: 75 },
    ],
  },
];

// ---------- Presentación presupuestal (inversión inicial) ----------
// depreciable: si el concepto es activo fijo (se deprecia)
export const inversion = [
  { concepto: 'Equipo de café', detalle: 'Máquina espresso de 2 grupos ($85,000), molino ($18,000) y equipo menor ($12,000)', monto: 115000, depreciable: true },
  { concepto: 'Local y mobiliario', detalle: 'Acondicionamiento del local ($40,000) y mobiliario ($35,000)', monto: 75000, depreciable: true },
  { concepto: 'Capital de trabajo', detalle: 'Inventario inicial de café e insumos + 1 mes de gastos de arranque', monto: 30000 },
  { concepto: 'Marketing de lanzamiento', detalle: 'Identidad de marca, contenido para redes e inauguración', monto: 15000 },
  { concepto: 'Tecnología', detalle: 'Punto de venta, terminal bancaria y software', monto: 8000, depreciable: true },
];
export const anosDepreciacion = 5;

// ---------- Presupuesto de ventas (vasos vendidos por mes, año 1) ----------
export const meses = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'];
export const vasosPorMes = [2600, 2750, 2900, 3050, 3150, 3300, 3400, 3550, 3700, 3800, 3950, 4100];
export const diasPorMes = 30;

// ---------- Gastos fijos mensuales ----------
export const gastosFijos = [
  { concepto: 'Sueldos (2 baristas + IMSS)', monto: 28000 },
  { concepto: 'Renta del local', monto: 12000 },
  { concepto: 'Marketing mensual', monto: 4000 },
  { concepto: 'Luz, agua, gas e internet', monto: 3500 },
  { concepto: 'Mantenimiento y otros', monto: 2000 },
];
export const tasaISR = 0.30;

// ---------- Financiamiento ----------
export const financiamiento = {
  fuentes: [
    { fuente: 'Aportación de socios', pct: 0.40, detalle: 'Capital propio de los fundadores' },
    { fuente: 'Crédito PyME bancario', pct: 0.45, detalle: 'Tasa 18% anual fija · 24 meses', esCredito: true },
    { fuente: 'Programa de apoyo a emprendedores', pct: 0.15, detalle: 'Apoyo de incubadora / fondo para emprendedores (no reembolsable)' },
  ],
  tasaAnual: 0.18,
  plazoMeses: 24,
};

// ---------- Marketing: presupuesto mensual ----------
export const marketingMensual = [
  { canal: 'Anuncios en Instagram y TikTok', monto: 1600 },
  { canal: 'Programa de lealtad y promociones', monto: 1000 },
  { canal: 'Alianzas universitarias y eventos', monto: 800 },
  { canal: 'Material impreso y en tienda', monto: 600 },
];

// Embudo AIDA (metas mensuales)
export const embudo = [
  { etapa: 'Atención', meta: 25000, desc: 'Personas alcanzadas en redes' },
  { etapa: 'Interés', meta: 2500, desc: 'Interacciones: likes, guardados, comentarios' },
  { etapa: 'Deseo', meta: 750, desc: 'Cupones de bienvenida descargados' },
  { etapa: 'Acción', meta: 300, desc: 'Clientes nuevos que se vuelven frecuentes' },
];

// ---------- Balance al cierre del año 1 (para liquidez) ----------
export const balance = {
  caja: 128000,
  cuentasPorCobrar: 4500, // ventas con tarjeta pendientes de depósito
  inventario: 14500,
  proveedores: 18000,
  impuestosPorPagar: 12500,
  // + la porción del crédito que vence en los próximos 12 meses (se calcula sola)
};

// =====================================================================
//  CÁLCULOS (no hace falta tocar nada de aquí para abajo)
// =====================================================================
const sum = (arr, f = (x) => x) => arr.reduce((a, b) => a + f(b), 0);

export function calcular() {
  const precioProm = sum(tamanos, (t) => t.precio * t.mezcla);
  const costoProm = sum(tamanos, (t) => t.costo * t.mezcla);
  const margenUnit = precioProm - costoProm;

  const inversionTotal = sum(inversion, (i) => i.monto);
  const depreciable = sum(inversion.filter((i) => i.depreciable), (i) => i.monto);
  const depAnual = depreciable / anosDepreciacion;

  const fijoMensual = sum(gastosFijos, (g) => g.monto);

  // Crédito (amortización francesa: pago fijo)
  const credito = financiamiento.fuentes.find((f) => f.esCredito);
  const montoCredito = inversionTotal * (credito ? credito.pct : 0);
  const r = financiamiento.tasaAnual / 12;
  const n = financiamiento.plazoMeses;
  const pago = montoCredito ? (montoCredito * r) / (1 - Math.pow(1 + r, -n)) : 0;
  const amort = [];
  let saldo = montoCredito;
  for (let m = 1; m <= n; m++) {
    const interes = saldo * r;
    const capital = pago - interes;
    saldo = Math.max(0, saldo - capital);
    amort.push({ mes: m, interes, capital, saldo });
  }
  const interesAno1 = sum(amort.slice(0, 12), (a) => a.interes);
  const capitalAno2 = sum(amort.slice(12, 24), (a) => a.capital);
  const interesTotal = sum(amort, (a) => a.interes);

  // Ventas
  const ventas = vasosPorMes.map((v, i) => ({
    mes: meses[i],
    vasos: v,
    porDia: v / diasPorMes,
    ingresos: v * precioProm,
    costo: v * costoProm,
  }));
  const vasosAno = sum(vasosPorMes);
  const ingresosAno = vasosAno * precioProm;
  const costoVentas = vasosAno * costoProm;

  // Estado de resultados
  const utilidadBruta = ingresosAno - costoVentas;
  const gastosOperacion = fijoMensual * 12;
  const utilidadOperacion = utilidadBruta - gastosOperacion - depAnual;
  const uai = utilidadOperacion - interesAno1;
  const isr = Math.max(0, uai * tasaISR);
  const utilidadNeta = uai - isr;

  // Rentabilidad
  const margenBruto = utilidadBruta / ingresosAno;
  const margenOperativo = utilidadOperacion / ingresosAno;
  const margenNeto = utilidadNeta / ingresosAno;
  const roi = utilidadNeta / inversionTotal;
  const flujoAnual = utilidadNeta + depAnual;
  const recuperacionAnos = inversionTotal / flujoAnual;
  const fijoTotalMensual = fijoMensual + depAnual / 12 + interesAno1 / 12;
  const equilibrioVasosMes = fijoTotalMensual / margenUnit;
  const equilibrioVasosDia = equilibrioVasosMes / diasPorMes;
  const equilibrioPesosMes = equilibrioVasosMes * precioProm;

  // Liquidez
  const activoCirculante = balance.caja + balance.cuentasPorCobrar + balance.inventario;
  const pasivoCirculante = balance.proveedores + balance.impuestosPorPagar + capitalAno2;
  const razonCirculante = activoCirculante / pasivoCirculante;
  const pruebaAcida = (activoCirculante - balance.inventario) / pasivoCirculante;
  const capitalTrabajo = activoCirculante - pasivoCirculante;
  const razonEfectivo = balance.caja / pasivoCirculante;

  return {
    precioProm, costoProm, margenUnit,
    inversionTotal, depAnual, fijoMensual,
    montoCredito, pago, amort, interesAno1, capitalAno2, interesTotal,
    ventas, vasosAno, ingresosAno, costoVentas,
    utilidadBruta, gastosOperacion, utilidadOperacion, uai, isr, utilidadNeta,
    margenBruto, margenOperativo, margenNeto, roi, flujoAnual, recuperacionAnos,
    fijoTotalMensual, equilibrioVasosMes, equilibrioVasosDia, equilibrioPesosMes,
    activoCirculante, pasivoCirculante, razonCirculante, pruebaAcida, capitalTrabajo, razonEfectivo,
  };
}
