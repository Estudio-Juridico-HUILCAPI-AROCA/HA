function abrirChat(numero, texto) {
  var host = "api.whatsapp" + ".com";
  var url = "https://" + host + "/send?phone=" + numero + "&text=" + encodeURIComponent(texto);
  window.open(url, "_blank");
}

function toggleChat() {
  document.getElementById("chatWindow").classList.toggle("hidden");
}

function toggleWa() {
  document.getElementById("waMenu").classList.toggle("hidden");
}

function responderBot(tema) {
  var chatMessages = document.getElementById("chatMessages");
  var respuesta = "";
  var mensaje = "";

  if (tema === "alimentos") {
    respuesta = "<strong>Juicio de Alimentos:</strong> Se requiere partida de nacimiento del menor, copia de cédula del solicitante y datos del demandado.";
    mensaje = "Hola Estudio Jurídico HUILCAPI & AROCA, deseo asesoría sobre Juicio de Alimentos.";
  } else if (tema === "despido") {
    respuesta = "<strong>Despido Intempestivo:</strong> No firme acta de finiquito sin revisarla. Tiene derecho a indemnización, desahucio y proporcionales.";
    mensaje = "Hola Estudio Jurídico HUILCAPI & AROCA, deseo asesoría sobre Despido Intempestivo.";
  } else if (tema === "divorcio") {
    respuesta = "<strong>Divorcio:</strong> De mutuo acuerdo sin hijos menores se tramita rápido en Notaría; con hijos o desacuerdo es vía judicial.";
    mensaje = "Hola Estudio Jurídico HUILCAPI & AROCA, deseo asesoría sobre Trámite de Divorcio.";
  } else if (tema === "cobertura") {
    respuesta = "<strong>Cobertura Nacional:</strong> Brindamos patrocinio y asesoría jurídica a nivel nacional en todo el Ecuador.";
    mensaje = "Hola Estudio Jurídico HUILCAPI & AROCA, necesito asesoría jurídica a nivel nacional.";
  }

  var caja = document.createElement("div");
  caja.className = "bot-msg";
  caja.innerHTML = respuesta + "<br><small style='color:#e4c580;'>Enviar consulta a ambos abogados:</small>";

  var fila = document.createElement("div");
  fila.className = "bot-wa-links";

  var b1 = document.createElement("button");
  b1.type = "button";
  b1.innerText = "1. Abg. Luis";
  b1.onclick = function() { abrirChat("593982794792", mensaje); };

  var b2 = document.createElement("button");
  b2.type = "button";
  b2.innerText = "2. Abg. Dixy";
  b2.onclick = function() { abrirChat("593994643660", mensaje); };

  fila.appendChild(b1);
  fila.appendChild(b2);
  caja.appendChild(fila);
  chatMessages.appendChild(caja);
  chatMessages.scrollTop = chatMessages.scrollHeight;
}

function enviarAmbosForm() {
  var nombre = document.getElementById("nombreCliente").value.trim() || "Cliente";
  var especialidad = document.getElementById("tipoConsulta").value;
  var modalidad = document.getElementById("modalidad").value;
  var texto = "Hola Estudio Jurídico HUILCAPI & AROCA, deseo solicitar una asesoría legal:\n\n• Nombre: " + nombre + "\n• Área: " + especialidad + "\n• Modalidad: " + modalidad;

  abrirChat("593982794792", texto);

  var paso2 = document.getElementById("paso2Form");
  paso2.classList.remove("hidden");
  document.getElementById("btnSegundoEnvio").onclick = function() {
    abrirChat("593994643660", texto);
  };
}

function calcularLiquidacion() {
  var sueldo = parseFloat(document.getElementById("sueldoLaboral").value) || 482;
  var anios = parseInt(document.getElementById("aniosTrabajo").value) || 0;
  var motivo = document.getElementById("motivoSalida").value;
  var desahucio = (sueldo * 0.25) * anios;
  var despido = 0;
  if (motivo === "despido") {
    var aniosCalculo = anios <= 3 ? 3 : anios;
    despido = sueldo * aniosCalculo;
  }
  var proporcionales = (sueldo / 2) + (482 / 2) + (sueldo / 24);
  var total = desahucio + despido + proporcionales;

  document.getElementById("detalleLiquidacion").innerText = 
    motivo === "despido" 
      ? "Incluye indemnización por despido ($" + despido.toFixed(2) + "), desahucio ($" + desahucio.toFixed(2) + ") y proporcionales de ley."
      : "Incluye bonificación por desahucio ($" + desahucio.toFixed(2) + ") y proporcionales de décimos/vacaciones.";

  document.getElementById("totalLiquidacion").innerText = "$" + total.toFixed(2);
  document.getElementById("resLiquidacion").classList.remove("hidden");
}

function calcularSupa() {
  var sbu = 482;
  var ingresos = parseFloat(document.getElementById("ingresosSupa").value) || sbu;
  if (ingresos < sbu) ingresos = sbu;
  var hijos = document.getElementById("numHijos").value;
  var edad = document.getElementById("edadHijos").value;
  var ratioSbu = ingresos / sbu;
  var porcentaje = 28.12;

  if (ratioSbu <= 1.25) {
    if (hijos === "1") porcentaje = edad === "menor" ? 28.12 : 29.49;
    if (hijos === "2") porcentaje = edad === "menor" ? 39.71 : 43.13;
    if (hijos === "3") porcentaje = edad === "menor" ? 52.18 : 54.23;
  } else if (ratioSbu <= 3) {
    if (hijos === "1") porcentaje = edad === "menor" ? 34.84 : 36.96;
    if (hijos === "2") porcentaje = edad === "menor" ? 47.45 : 49.51;
    if (hijos === "3") porcentaje = edad === "menor" ? 58.31 : 60.45;
  } else if (ratioSbu <= 4) {
    if (hijos === "1") porcentaje = edad === "menor" ? 38.49 : 40.83;
    if (hijos === "2") porcentaje = edad === "menor" ? 51.10 : 53.38;
    if (hijos === "3") porcentaje = edad === "menor" ? 61.96 : 64.32;
  } else {
    if (hijos === "1") porcentaje = edad === "menor" ? 41.34 : 43.87;
    if (hijos === "2") porcentaje = edad === "menor" ? 53.95 : 56.42;
    if (hijos === "3") porcentaje = edad === "menor" ? 64.81 : 67.36;
  }

  var pension = (ingresos * porcentaje) / 100;
  document.getElementById("detalleSupa").innerText = "Porcentaje aplicable según tabla oficial: " + porcentaje + "% sobre ingresos netos (más 2 pensiones adicionales al año).";
  document.getElementById("totalSupa").innerText = "$" + pension.toFixed(2);
  document.getElementById("resSupa").classList.remove("hidden");
}
