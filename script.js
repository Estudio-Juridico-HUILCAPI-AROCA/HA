function calcularLiquidacion() {
  const sueldo = parseFloat(document.getElementById('sueldoLaboral').value) || 482;
  const anios = parseInt(document.getElementById('aniosTrabajo').value) || 0;
  const motivo = document.getElementById('motivoSalida').value;
  const desahucio = (sueldo * 0.25) * anios;
  let despido = 0;
  if (motivo === 'despido') {
    const aniosCalculo = anios <= 3 ? 3 : anios;
    despido = sueldo * aniosCalculo;
  }
  const proporcionales = (sueldo / 2) + (482 / 2) + (sueldo / 24);
  const total = desahucio + despido + proporcionales;

  document.getElementById('detalleLiquidacion').innerText = 
    motivo === 'despido' 
      ? `Incluye indemnización por despido ($${despido.toFixed(2)}), desahucio ($${desahucio.toFixed(2)}) y proporcionales de ley.`
      : `Incluye bonificación por desahucio ($${desahucio.toFixed(2)}) y proporcionales de décimos/vacaciones.`;

  document.getElementById('totalLiquidacion').innerText = `$${total.toFixed(2)}`;
  document.getElementById('resLiquidacion').classList.remove('hidden');
}

function calcularSupa() {
  const sbu = 482;
  let ingresos = parseFloat(document.getElementById('ingresosSupa').value) || sbu;
  if (ingresos < sbu) ingresos = sbu;
  const hijos = document.getElementById('numHijos').value;
  const edad = document.getElementById('edadHijos').value;
  const ratioSbu = ingresos / sbu;
  let porcentaje = 28.12;

  if (ratioSbu <= 1.25) {
    if (hijos === '1') porcentaje = edad === 'menor' ? 28.12 : 29.49;
    if (hijos === '2') porcentaje = edad === 'menor' ? 39.71 : 43.13;
    if (hijos === '3') porcentaje = edad === 'menor' ? 52.18 : 54.23;
  } else if (ratioSbu <= 3) {
    if (hijos === '1') porcentaje = edad === 'menor' ? 34.84 : 36.96;
    if (hijos === '2') porcentaje = edad === 'menor' ? 47.45 : 49.51;
    if (hijos === '3') porcentaje = edad === 'menor' ? 58.31 : 60.45;
  } else if (ratioSbu <= 4) {
    if (hijos === '1') porcentaje = edad === 'menor' ? 38.49 : 40.83;
    if (hijos === '2') porcentaje = edad === 'menor' ? 51.10 : 53.38;
    if (hijos === '3') porcentaje = edad === 'menor' ? 61.96 : 64.32;
  } else {
    if (hijos === '1') porcentaje = edad === 'menor' ? 41.34 : 43.87;
    if (hijos === '2') porcentaje = edad === 'menor' ? 53.95 : 56.42;
    if (hijos === '3') porcentaje = edad === 'menor' ? 64.81 : 67.36;
  }

  const pension = (ingresos * porcentaje) / 100;
  document.getElementById('detalleSupa').innerText = 
    `Porcentaje aplicable según tabla oficial: ${porcentaje}% sobre ingresos netos (más 2 pensiones adicionales al año).`;
  document.getElementById('totalSupa').innerText = `$${pension.toFixed(2)}`;
  document.getElementById('resSupa').classList.remove('hidden');
}

function abrirWhatsApp(numero, temaExtra) {
  const saludo = temaExtra 
    ? `Hola Estudio Jurídico HUILCAPI & AROCA, deseo asesoría sobre: ${temaExtra}.`
    : "Hola Estudio Jurídico HUILCAPI & AROCA, necesito asesoría legal.";
  const texto = encodeURIComponent(saludo);
  const urlBase = ["https://", "https://whatsapp.com", "/send?phone="].join("");
  window.open(urlBase + numero + "&text=" + texto, "_blank");
}

function toggleWa() {
  document.getElementById('waMenu').classList.toggle('hidden');
}

function confirmarCita() {
  const nombre = document.getElementById('nombreCliente').value.trim() || "Cliente";
  const especialidad = document.getElementById('tipoConsulta').value;
  const modalidad = document.getElementById('modalidad').value;
  const telefono = document.getElementById('lineaContacto').value;
  const mensaje = encodeURIComponent(
    `Hola Estudio Jurídico HUILCAPI & AROCA, deseo solicitar una asesoría legal:\n\n` +
    `• Nombre: ${nombre}\n` +
    `• Área: ${especialidad}\n` +
    `• Modalidad: ${modalidad}`
  );
  const urlBase = ["https://", "https://whatsapp.com", "/send?phone="].join("");
  window.open(urlBase + telefono + "&text=" + mensaje, "_blank");
}

function toggleChat() {
  document.getElementById('chatWindow').classList.toggle('hidden');
}

function responderBot(tema) {
  const chatMessages = document.getElementById('chatMessages');
  let respuesta = "";
  let asuntoWa = "";

  if (tema === 'alimentos') {
    respuesta = "<strong>Juicio de Alimentos:</strong> Se requiere partida de nacimiento del menor, copia de cédula del solicitante y datos del demandado. La pensión corre desde que se presenta la demanda.";
    asuntoWa = "Juicio de Alimentos";
  } else if (tema === 'despido') {
    respuesta = "<strong>Despido Intempestivo:</strong> No firme ningún acta de finiquito sin revisarla. Tiene derecho a indemnización por despido, desahucio y décimos proporcionales.";
    asuntoWa = "Despido Intempestivo / Liquidación";
  } else if (tema === 'divorcio') {
    respuesta = "<strong>Divorcio:</strong> Si es de mutuo acuerdo sin hijos menores, puede tramitarse rápido en Notaría. Si hay hijos o desacuerdo, se tramita vía judicial.";
    asuntoWa = "Trámite de Divorcio";
  } else if (tema === 'cobertura') {
    respuesta = "<strong>Cobertura Nacional:</strong> Brindamos patrocinio y asesoría jurídica a nivel nacional en todo el Ecuador.";
    asuntoWa = "Consulta Jurídica a Nivel Nacional";
  }

  const botonesContacto = `
    <div class="bot-wa-links">
      <button type="button" onclick="abrirWhatsApp('593982794792', '${asuntoWa}')">WhatsApp Abg. Luis</button>
      <button type="button" onclick="abrirWhatsApp('593994643660', '${asuntoWa}')">WhatsApp Abg. Dixy</button>
    </div>
  `;

  chatMessages.innerHTML += `<div class="bot-msg">${respuesta}${botonesContacto}</div>`;
  chatMessages.scrollTop = chatMessages.scrollHeight;
}
