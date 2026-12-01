// =====================================================================
//  JoJo's Café · Americano — TODOS los números del proyecto viven aquí.
//  Cambia cualquier valor y la página recalcula sola (totales, gráficas,
//  razones financieras, punto de equilibrio, etc.). Montos en MXN.
// =====================================================================

export const marca = {
  cafeteria: "JoJo's Café",
  producto: "Americano JoJo's",
  slogan: 'Simple. Intenso. Tuyo.',
};

// ---------- Producto y precio (un solo tamaño, igual que el menú) ----------
export const producto = { nombre: 'Café americano', oz: 12, ml: 355, shots: 2, precio: 35 };

export const extras = [
  { nombre: 'Shot extra de espresso', precio: 10 },
  { nombre: 'Leche de avena o almendra', precio: 12 },
  { nombre: 'Jarabe: vainilla, caramelo o avellana', precio: 8 },
  { nombre: 'Versión fría (cold americano)', precio: 5 },
  { nombre: 'Combo: americano + galleta casera', precio: 59 },
];

// Desglose del costo de un americano (12 oz). La suma es el costo variable por vaso.
export const costoUnitario = [
  { concepto: 'Café de especialidad (18 g)', monto: 7.56 },
  { concepto: 'Vaso compostable, tapa y manga', monto: 4.5 },
  { concepto: 'Mano de obra directa', monto: 3.6 },
  { concepto: 'Agua filtrada y energía', monto: 1.04 },
  { concepto: 'Azúcar, servilleta y agitador', monto: 0.5 },
];

// ---------- Menú de la cafetería (tomado de JoJos_Cafe_Menu.pdf) ----------
// tags opcionales: 'firma', 'nuevo', 'favorito', 'vegano'
export const menuPdf = 'assets/menu-jojos-cafe.pdf';
export const menu = [
  {
    categoria: 'Café caliente', kicker: 'Recién preparado',
    items: [
      { nombre: 'Café americano', precio: 35, tags: ['firma'] },
      { nombre: 'Café latte', precio: 55 },
      { nombre: 'Cappuccino', precio: 55 },
      { nombre: 'Mocaccino', precio: 60 },
      { nombre: 'Chocolate caliente', precio: 50 },
    ],
  },
  {
    categoria: 'Bebidas frías', kicker: 'Para refrescarte',
    items: [
      { nombre: 'Frappé de café', precio: 70 },
      { nombre: 'Frappé de chocolate', precio: 65 },
      { nombre: 'Limonada', precio: 40 },
      { nombre: 'Té helado', precio: 40 },
    ],
  },
  {
    categoria: 'Desayunos y salados', kicker: 'Para acompañar',
    items: [
      { nombre: 'Club sándwich', precio: 99 },
      { nombre: 'Sándwich de jamón y queso', precio: 75 },
      { nombre: 'Croissant relleno', precio: 89 },
      { nombre: 'Panini especial', precio: 89 },
    ],
  },
  {
    categoria: 'Postres', kicker: 'El toque dulce',
    items: [
      { nombre: 'Rebanada de pastel', precio: 85 },
      { nombre: 'Cheesecake', precio: 95 },
      { nombre: 'Brownie', precio: 45 },
      { nombre: 'Galleta casera', precio: 30 },
    ],
  },
];

// ---------- Presentación presupuestal (inversión inicial) ----------
// depreciable: si el concepto es activo fijo (se deprecia)
export const inversion = [
  { concepto: 'Equipo de café', detalle: 'Máquina espresso semiprofesional de 1 grupo ($42,000), molino ($13,000) y equipo menor ($12,000)', monto: 67000, depreciable: true },
  { concepto: 'Local y mobiliario', detalle: 'Acondicionamiento del local ($25,000) y mobiliario ($25,000)', monto: 50000, depreciable: true },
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
  { concepto: 'Sueldos (2 baristas + IMSS)', monto: 24000 },
  { concepto: 'Renta del local', monto: 10000 },
  { concepto: 'Marketing mensual', monto: 4000 },
  { concepto: 'Luz, agua, gas e internet', monto: 3500 },
  { concepto: 'Mantenimiento y otros', monto: 2000 },
];
export const tasaISR = 0.30;

// ---------- Financiamiento ----------
// capitalSocial: lo que dice el acta constitutiva. El crédito cubre lo que falta
// para completar la inversión (se calcula solo).
export const capitalSocial = 50000;
// Accionistas y porcentaje accionario (acta constitutiva, cláusula XI)
export const administradorUnico = 'Mario Rafael Báez Roura';
export const accionistas = [
  { nombre: 'Mario Rafael Báez Roura', pct: 0.1428 },
  { nombre: 'Gustavo Alberto Patiño Puc', pct: 0.1428 },
  { nombre: 'José Gael Caballero Escamilla', pct: 0.1428 },
  { nombre: 'José Ángel Chan Chan', pct: 0.1428 },
  { nombre: 'José Cristóbal Chac Chay', pct: 0.1428 },
  { nombre: 'Ignacio Jesús Castro Vera', pct: 0.1428 },
  { nombre: 'Emmanuel Alejandro Díaz Ojeda', pct: 0.1432 },
];
export const financiamiento = {
  fuentes: [
    { fuente: 'Capital social (socios)', monto: capitalSocial, detalle: 'Aportación de los 7 accionistas según el acta constitutiva' },
    { fuente: 'Crédito PyME bancario', esCredito: true, detalle: 'Tasa 18% anual fija · 24 meses' },
    { fuente: 'Programa de apoyo a emprendedores', monto: 25000, detalle: 'Apoyo de incubadora / fondo para emprendedores (no reembolsable)' },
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
  caja: 105000,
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
  const precioProm = producto.precio;
  const costoProm = sum(costoUnitario, (c) => c.monto);
  const margenUnit = precioProm - costoProm;

  const inversionTotal = sum(inversion, (i) => i.monto);
  const depreciable = sum(inversion.filter((i) => i.depreciable), (i) => i.monto);
  const depAnual = depreciable / anosDepreciacion;

  const fijoMensual = sum(gastosFijos, (g) => g.monto);

  // Crédito (amortización francesa: pago fijo)
  const otras = sum(financiamiento.fuentes.filter((f) => !f.esCredito), (f) => f.monto);
  const montoCredito = Math.max(0, inversionTotal - otras);
  const fuentes = financiamiento.fuentes.map((f) => {
    const monto = f.esCredito ? montoCredito : f.monto;
    return { ...f, monto, pct: monto / inversionTotal };
  });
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
    inversionTotal, depAnual, fijoMensual, fuentes, capitalSocial, apalancamiento: montoCredito / capitalSocial,
    montoCredito, pago, amort, interesAno1, capitalAno2, interesTotal,
    ventas, vasosAno, ingresosAno, costoVentas,
    utilidadBruta, gastosOperacion, utilidadOperacion, uai, isr, utilidadNeta,
    margenBruto, margenOperativo, margenNeto, roi, flujoAnual, recuperacionAnos,
    fijoTotalMensual, equilibrioVasosMes, equilibrioVasosDia, equilibrioPesosMes,
    activoCirculante, pasivoCirculante, razonCirculante, pruebaAcida, capitalTrabajo, razonEfectivo,
  };
}
