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
  { concepto: 'Mano de obra variable (personal por hora en horas pico)', monto: 3.6 },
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
// depreciable: true = todo el monto es activo fijo; un número = solo esa parte se deprecia
export const inversion = [
  { concepto: 'Equipo de barra y cocina', detalle: 'Barra: máquina espresso semiprofesional de 1 grupo ($42,000), molino ($13,000), jarras, báscula y licuadora ($6,000). Cocina básica para armar sándwiches (los postres se compran a una repostería): refrigerador comercial de 1 puerta ($8,000), prensa para paninis ($2,500), horno tostador y microondas ($2,500) y utensilios ($1,000)', monto: 75000, depreciable: true },
  { concepto: 'Local (rentado) y mobiliario', detalle: 'Depósito en garantía de 1 mes de renta ($10,000, se recupera al entregar el local), acondicionamiento ($15,000) y mobiliario: barra, 4 mesas y sillas ($20,000)', monto: 45000, depreciable: 35000 },
  { concepto: 'Capital de trabajo', detalle: 'Inventario inicial de café e insumos + 1 mes de gastos de arranque', monto: 30000 },
  { concepto: 'Marketing de lanzamiento', detalle: 'Identidad de marca, contenido para redes e inauguración', monto: 15000 },
  { concepto: 'Tecnología', detalle: 'Tableta con app de punto de venta, terminal para cobrar con tarjeta e impresora de tickets', monto: 5000, depreciable: true },
];
export const anosDepreciacion = 5;

// ---------- Presupuesto de ventas (vasos vendidos por mes, año 1) ----------
export const meses = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'];
export const vasosPorMes = [2600, 2750, 2900, 3050, 3150, 3300, 3400, 3550, 3700, 3800, 3950, 4100];
export const diasPorMes = 30;

// ---------- Gastos fijos mensuales ----------
export const gastosFijos = [
  // Salario mínimo 2026: $315.04 diarios (Conasami) ≈ $9,582 al mes. Con IMSS, Infonavit, aguinaldo,
  // vacaciones y prima vacacional, el costo para la empresa ronda $13,500 por trabajador.
  { concepto: 'Sueldos (2 baristas: salario mínimo 2026 + IMSS y prestaciones)', monto: 27000 },
  { concepto: 'Renta del local (rentado, no propio)', monto: 10000 },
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
// Crédito: BBVA México, Préstamo Personal Inmediato (datos oficiales en bbva.mx, consultados el 1/dic/2026):
//   tasa fija 25.75% a 39.95% anual sin IVA (según perfil) · CAT promedio 36.1% sin IVA
//   (calculado al 10/jul/2026, vigente al 10/ene/2027) · plazo 6 a 72 meses · $3,000 a $1,500,000
//   comisión por contratación 2.75% + IVA · pagos fijos.
// ¿Por qué personal y no PyME? El Crédito Simple PyME de BBVA pide 4 años de antigüedad (2 si ya eres
// cliente) y el Crédito PyME de Banorte pide 2 a 4 años y presta desde $200,000: una empresa nueva no califica.
// Por eso lo contrata el administrador único como persona física y lo presta a la sociedad.
export const financiamiento = {
  banco: 'BBVA México',
  producto: 'Préstamo Personal Inmediato',
  fuentes: [
    { fuente: 'Capital social (accionistas)', monto: capitalSocial, detalle: 'Aportación de los 7 accionistas según el acta constitutiva' },
    { fuente: 'Préstamo bancario BBVA', esCredito: true, detalle: 'Préstamo Personal Inmediato · tasa fija 32% + IVA · 36 meses' },
  ],
  tasaAnual: 0.32, // supuesto dentro del rango oficial 25.75%–39.95% sin IVA
  ivaIntereses: 0.16, // los intereses de un préstamo personal causan IVA
  comisionContratacion: 0.0275, // + IVA, una sola vez
  plazoMeses: 36, // dentro del rango oficial de 6 a 72 meses; a 24 meses el pago dejaba la caja muy justa
  rangoTasa: '25.75% a 39.95% anual fija sin IVA',
  cat: '36.1% CAT promedio sin IVA (calculado al 10/jul/2026, vigente al 10/ene/2027)',
  fuenteUrl: 'https://www.bbva.mx/personas/productos/creditos/prestamos-personales/prestamo-personal-inmediato.html',
};

// ---------- Marketing: presupuesto mensual ----------
export const marketingMensual = [
  { canal: 'Anuncios en Instagram y TikTok', monto: 1600 },
  { canal: 'Programa de lealtad y promociones', monto: 1000 },
  { canal: 'Alianzas universitarias y eventos', monto: 800 },
  { canal: 'Material impreso y en tienda', monto: 600 },
];


// ---------- Balance al cierre del año 1 (para liquidez) ----------
// La caja NO se inventa: sale del flujo de efectivo del año 1 (ver calcular()).
export const balance = {
  inventario: 14500, // café, vasos e insumos (igual al inventario inicial)
  cuentasPorCobrar: 4500, // ventas con tarjeta pendientes de depósito
  proveedores: 18000, // compras de diciembre pendientes de pago
  // + ISR de diciembre por pagar y porción del crédito que vence en 12 meses (se calculan solos)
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
  const depreciable = sum(inversion, (i) => (i.depreciable === true ? i.monto : i.depreciable || 0));
  const depAnual = depreciable / anosDepreciacion;

  const fijoMensual = sum(gastosFijos, (g) => g.monto);

  // Crédito (amortización francesa: pago fijo)
  const otras = sum(financiamiento.fuentes.filter((f) => !f.esCredito), (f) => f.monto);
  const montoCredito = Math.max(0, inversionTotal - otras);
  const fuentes = financiamiento.fuentes.map((f) => {
    const monto = f.esCredito ? montoCredito : f.monto;
    return { ...f, monto, pct: monto / inversionTotal };
  });
  const iva = financiamiento.ivaIntereses || 0;
  const r = (financiamiento.tasaAnual * (1 + iva)) / 12; // interés + IVA
  const comision = montoCredito * (financiamiento.comisionContratacion || 0) * (1 + iva);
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
  const interesesAno1 = sum(amort.slice(0, 12), (a) => a.interes);
  const interesAno1 = interesesAno1 + comision; // gastos financieros del año 1
  const capitalAno1 = sum(amort.slice(0, 12), (a) => a.capital);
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
  const recuperadoAno1 = flujoAnual / inversionTotal; // % de la inversión recuperada en el año 1
  const fijoTotalMensual = fijoMensual + depAnual / 12 + interesAno1 / 12;
  const equilibrioVasosMes = fijoTotalMensual / margenUnit;
  const equilibrioVasosDia = equilibrioVasosMes / diasPorMes;
  const equilibrioPesosMes = equilibrioVasosMes * precioProm;

  // Flujo de efectivo del año 1 (de aquí sale la caja del balance)
  const capTrabajoInicial = (inversion.find((i) => /capital de trabajo/i.test(i.concepto)) || { monto: 0 }).monto;
  const efectivoInicial = capTrabajoInicial - balance.inventario;
  const isrPorPagar = isr / 12; // ISR de diciembre, se paga en enero
  const flujo = [
    { concepto: 'Efectivo inicial (capital de trabajo − inventario)', monto: efectivoInicial },
    { concepto: '(+) Utilidad neta del año', monto: utilidadNeta },
    { concepto: '(+) Depreciación (no es salida de efectivo)', monto: depAnual },
    { concepto: '(−) Abonos a capital del préstamo', monto: -capitalAno1 },
    { concepto: '(−) Ventas con tarjeta por cobrar', monto: -balance.cuentasPorCobrar },
    { concepto: '(+) Compras pendientes de pagar a proveedores', monto: balance.proveedores },
    { concepto: '(+) ISR de diciembre por pagar', monto: isrPorPagar },
  ];
  const caja = sum(flujo, (f) => f.monto);

  // Liquidez
  const activoCirculante = caja + balance.cuentasPorCobrar + balance.inventario;
  const pasivoCirculante = balance.proveedores + isrPorPagar + capitalAno2;
  const razonCirculante = activoCirculante / pasivoCirculante;
  const pruebaAcida = (activoCirculante - balance.inventario) / pasivoCirculante;
  const capitalTrabajo = activoCirculante - pasivoCirculante;
  const razonEfectivo = caja / pasivoCirculante;

  return {
    caja, flujo, isrPorPagar, capitalAno1, comision, interesesAno1, recuperadoAno1,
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
