"use strict";

/* =========================================================
   ESTUDIO JURÍDICO HUILCAPI & AROCA
   Asistente legal + calculadoras + conexión a WhatsApp
   ========================================================= */

const SBU = 482;
const NUMEROS = {
  luis: "593982794792",
  dixy: "593994643660"
};
const NOMBRES = {
  luis: "Abg. Luis Huilcapi",
  dixy: "Abg. Dixy Aroca"
};

const estado = {
  abierto: false,
  noLeidos: 1,
  ultimaPregunta: "",
  ultimoTema: null,
  historial: []
};

let mensajePendiente = "";

const $ = (id) => document.getElementById(id);

/* ============================= UTILIDADES ============================= */

function normalizar(texto) {
  return String(texto || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9ñ\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function escaparHtml(texto) {
  return String(texto).replace(/[&<>"']/g, (caracter) => {
    const mapa = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
    return mapa[caracter];
  });
}

function formatearBot(texto) {
  return escaparHtml(texto).replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
}

function limpiarTexto(texto) {
  return String(texto || "")
    .replace(/\*\*/g, "")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

function recortar(texto, maximo) {
  const limpio = limpiarTexto(texto);
  return limpio.length > maximo ? limpio.slice(0, maximo).trim() + "…" : limpio;
}

function dinero(valor) {
  const numero = Number.isFinite(valor) ? valor : 0;
  try {
    return "$" + numero.toLocaleString("es-EC", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    });
  } catch (error) {
    return "$" + numero.toFixed(2);
  }
}

function numero(id) {
  const valor = parseFloat(($(id) || {}).value);
  return Number.isFinite(valor) ? valor : 0;
}

function entero(id) {
  const valor = parseInt(($(id) || {}).value, 10);
  return Number.isFinite(valor) ? valor : 0;
}

function fechaLarga() {
  try {
    return new Date().toLocaleDateString("es-EC", {
      day: "2-digit",
      month: "long",
      year: "numeric"
    });
  } catch (error) {
    return new Date().toLocaleDateString();
  }
}

function horaActual() {
  try {
    return new Date().toLocaleTimeString("es-EC", {
      hour: "2-digit",
      minute: "2-digit"
    });
  } catch (error) {
    return "";
  }
}

function scrollChat() {
  const contenedor = $("chatMessages");
  if (!contenedor) return;
  contenedor.scrollTop = contenedor.scrollHeight;
}

function mostrarToast(html, duracion = 6500) {
  const toast = $("toast");
  if (!toast) return;
  toast.innerHTML = html;

  const cerrar = document.createElement("button");
  cerrar.type = "button";
  cerrar.className = "toast-close";
  cerrar.setAttribute("aria-label", "Cerrar aviso");
  cerrar.textContent = "×";
  cerrar.addEventListener("click", () => {
    window.clearTimeout(toast._timer);
    toast.classList.remove("show");
  });
  toast.appendChild(cerrar);

  toast.classList.add("show");
  window.clearTimeout(toast._timer);
  toast._timer = window.setTimeout(() => {
    toast.classList.remove("show");
  }, duracion);
}

async function copiarTexto(texto) {
  const limpio = limpiarTexto(texto);
  if (!limpio) return;

  try {
    await navigator.clipboard.writeText(limpio);
    mostrarToast("Mensaje copiado. Ya puedes pegarlo en WhatsApp.");
    return;
  } catch (error) {
    /* Fallback para navegadores sin Clipboard API */
  }

  const area = document.createElement("textarea");
  area.value = limpio;
  area.setAttribute("readonly", "");
  area.style.position = "fixed";
  area.style.opacity = "0";
  document.body.appendChild(area);
  area.select();

  try {
    document.execCommand("copy");
    mostrarToast("Mensaje copiado. Ya puedes pegarlo en WhatsApp.");
  } catch (error) {
    mostrarToast("No se pudo copiar automáticamente. Selecciona el texto y cópialo manualmente.");
  }

  area.remove();
}

/* ============================= BASE DE CONOCIMIENTO ============================= */

const TEMAS = [
  {
    id: "alimentos",
    title: "Pensión alimenticia",
    question: "¿Cómo puedo iniciar un juicio de alimentos?",
    keywords: ["pension alimenticia", "alimentos", "alimentante", "manutencion", "tabla de pensiones", "supa", "pension de hijos"],
    answer: `⚖️ **PENSIÓN ALIMENTICIA**

La Constitución protege de forma prioritaria a niñas, niños y adolescentes (arts. 44, 45 y 46). El Código de la Niñez y Adolescencia regula el derecho de alimentos en su Libro II, Título V.

Para iniciar el trámite suele necesitarse:
• Cédula del representante y del niño/a.
• Partida de nacimiento.
• Datos del domicilio y de los ingresos del alimentante.

El juez puede fijar una pensión provisional mientras se tramita la demanda. La pensión definitiva se calcula con la tabla 2026 (Acuerdo MDH-DM-2026-0005-A): para 1 hijo de 3 años o más, el mínimo del nivel 1 es $142,14; el monto sube según ingresos y necesidades.

📚 Base legal: Constitución arts. 44-46; CNA, Libro II, Título V (alimentos); Acuerdo MDH-DM-2026-0005-A.

¿Quieres que revisemos tu caso?`
  },
  {
    id: "pension-atrasada",
    title: "Pensiones atrasadas",
    question: "El padre de mi hijo no paga la pensión, ¿qué puedo hacer?",
    keywords: ["pension atrasada", "no paga", "no me paga", "deuda de pension", "apremio", "embargo", "deudor de pension", "pensiones impagas"],
    answer: `💰 **PENSIONES ATRASADAS**

Si el obligado no paga dos o más pensiones, puedes pedir al juez medidas como embargo de sueldo, prohibición de salida del país, inclusión en el registro de deudores o apremio. La pensión alimenticia tiene prioridad y su cobro no debería depender de la voluntad del deudor.

Reúne el acta o auto que fijó la pensión, los comprobantes de pago y el detalle de los valores adeudados.

📚 Base legal: CNA; COGEP; Acuerdo MDH-DM-2026-0005-A.

¿Te ayudo a preparar el reclamo?`
  },
  {
    id: "renuncia",
    title: "Renuncia y finiquito",
    question: "Voy a renunciar, ¿qué me corresponde?",
    keywords: ["renuncia", "renuncie", "renunciar", "desahucio", "desahuciar", "finiquito", "preaviso", "carta de renuncia", "salida del trabajo"],
    answer: `📄 **RENUNCIA, DESAHUCIO Y FINIQUITO**

Hay que distinguir dos salidas:

• **Renuncia simple:** no genera la bonificación del 25 % por desahucio.
• **Desahucio:** es la renuncia con preaviso mínimo de 15 días; sí genera la bonificación del 25 % de la última remuneración por cada año de servicio (arts. 184 y 185 del Código del Trabajo).

En ambos casos corresponden los proporcionales de décimo tercero, décimo cuarto, vacaciones y fondos de reserva pendientes.

Si te están presionando para renunciar, no firmes sin asesoría: la forma de documentar la salida cambia lo que te pagan.

📚 Base legal: Código del Trabajo arts. 169, 184 y 185; Constitución arts. 33 y 326.

¿Quieres que revisemos tu caso?`
  },
  {
    id: "despido",
    title: "Despido y liquidación laboral",
    question: "¿Qué hago si me despidieron del trabajo?",
    keywords: ["despido", "despid", "despedido", "despidieron", "liquidacion", "indemnizacion", "finiquito", "visto bueno", "trabajo", "laboral", "patrono", "empleador", "salario", "sueldo"],
    answer: `⚖️ **DESPIDO LABORAL**

Tus derechos se sustentan en los arts. 33, 325, 326 y 328 de la Constitución y en el Código del Trabajo.

Si te despidieron:
• No firmes una renuncia ni un finiquito sin revisarlo.
• Conserva contrato, roles de pago, mensajes y datos de testigos.
• Pide el detalle de la liquidación y el acta de finiquito.

En el despido intempestivo (art. 188 del Código del Trabajo) corresponde indemnización: 3 meses si trabajaste hasta 3 años; desde ahí, 1 mes por año, con tope de 25. La fracción de año cuenta como año completo. También se paga la bonificación por desahucio del 25 % por año (art. 185) y los proporcionales de décimo tercero, décimo cuarto, vacaciones y fondos de reserva.

📚 Base legal: Constitución arts. 33, 325, 326 y 328; Código del Trabajo arts. 185, 188, 190, 196 y ss.

¿Quieres que revisemos tu liquidación?`
  },
  {
    id: "acoso",
    title: "Acoso laboral",
    question: "¿Qué puedo hacer si sufro acoso en el trabajo?",
    keywords: ["acoso laboral", "acoso sexual", "mobbing", "hostigamiento", "me acosa", "acoso en el trabajo"],
    answer: `🧑‍💼 **ACOSO LABORAL**

El acoso laboral y el acoso sexual están prohibidos. Documenta fechas, mensajes, testigos y cualquier acto de hostigamiento. Puedes denunciar ante el Ministerio del Trabajo, la Fiscalía (si constituye delito) o el juez laboral.

No renuncies por presión sin asesoría: una salida mal planteada puede afectar tus derechos.

📚 Base legal: Constitución arts. 33 y 66; Código del Trabajo (reformas sobre acoso); COIP.

¿Necesitas orientación sobre cómo denunciar?`
  },
  {
    id: "divorcio",
    title: "Divorcio",
    question: "¿Cuáles son los requisitos para divorciarme?",
    keywords: ["divorcio", "divorci", "divorciarme", "separacion", "separarme", "matrimonio", "conyuge", "esposo", "esposa", "mutuo consentimiento"],
    answer: `⚖️ **DIVORCIO EN ECUADOR**

El divorcio disuelve el vínculo matrimonial (Código Civil, arts. 106 y 110). Puede ser por mutuo consentimiento o contencioso cuando no hay acuerdo.

Además del divorcio se deben definir:
• Tenencia y régimen de visitas de los hijos.
• Pensión alimenticia.
• Liquidación de la sociedad conyugal.

Documentos habituales: cédulas, partida de matrimonio, partidas de nacimiento y documentos de los bienes.

📚 Base legal: Constitución arts. 67 y 69; Código Civil arts. 106-110; CNA; COGEP.

¿Tu divorcio sería de mutuo acuerdo o hay conflicto?`
  },
  {
    id: "tenencia",
    title: "Tenencia y visitas",
    question: "¿Cómo se define la tenencia de los hijos?",
    keywords: ["tenencia", "custodia", "visitas", "regimen de visitas", "patria potestad", "hijo", "hija", "nino", "nina", "adolescente", "pension"],
    answer: `👨‍👩‍👧 **TENENCIA Y VISITAS**

La tenencia y el régimen de visitas se deciden bajo el interés superior del niño (Constitución arts. 44-46; Código de la Niñez y Adolescencia, Libro II).

El juez valora:
• Quién ha ejercido el cuidado diario.
• La estabilidad y el entorno de cada progenitor.
• La opinión del niño/a según su edad.
• La posibilidad de mantener el vínculo con ambos padres.

La mediación puede ayudar, siempre que no exista violencia.

📚 Base legal: Constitución arts. 44-46; CNA; COGEP.

¿Quieres que revisemos tu situación?`
  },
  {
    id: "violencia",
    title: "Violencia y medidas de protección",
    question: "Necesito ayuda por violencia intrafamiliar",
    keywords: ["violencia", "violenci", "maltrato", "golpe", "golpeo", "agresion", "agredio", "abuso", "acoso", "amenaza", "femicidio", "pareja", "esposo", "esposa", "intrafamiliar", "911"],
    answer: `🚨 **VIOLENCIA O MALTRATO**

Si estás en peligro, llama al 911 o acude a la Fiscalía o a la Unidad Judicial más cercana. No tienes que enfrentar esto sola/o.

La Ley Orgánica Integral para Prevenir y Erradicar la Violencia contra las Mujeres y el COIP (arts. 155 y ss.) protegen a las víctimas. Puedes solicitar medidas de protección, atención médica y psicológica, y denunciar los hechos.

Conserva evidencia: mensajes, audios, fotos, partes médicos y datos de testigos. Si hay niños, niñas o adolescentes, el juez debe proteger su interés superior.

📚 Base legal: Constitución arts. 66, 75 y 81; Ley Orgánica Integral (2018); COIP arts. 155 y ss.

¿Necesitas acompañamiento para la denuncia o las medidas de protección?`
  },
  {
    id: "arriendo",
    title: "Arriendo e inquilinato",
    question: "Tengo un conflicto con mi arrendador, ¿qué puedo hacer?",
    keywords: ["arriendo", "arriend", "alquiler", "arrendador", "arrendatario", "inquilino", "desalojo", "desaloj", "deposito", "contrato de arriendo", "renta"],
    answer: `🏠 **ARRIENDO / INQUILINATO**

El contrato de arrendamiento se rige por la Ley de Inquilinato y el Código Civil. Revisa por escrito: canon, plazo, depósito, servicios, mantenimiento y causales de terminación.

Si hay conflicto:
• No dejes de pagar sin respaldo legal.
• Guarda comprobantes y comunicaciones.
• El desalojo debe ordenarlo una autoridad competente; no se puede hacer justicia por mano propia.

📚 Base legal: Ley de Inquilinato; Código Civil; COGEP.

¿Quieres que revisemos tu contrato o el reclamo?`
  },
  {
    id: "herencia",
    title: "Herencia y sucesión",
    question: "¿Cómo se tramita una herencia?",
    keywords: ["herencia", "herenci", "sucesion", "fallecio", "murio", "testamento", "heredero", "particion", "bienes de difunto", "adjudicacion"],
    answer: `📜 **HERENCIAS Y SUCESIONES**

La sucesión se tramita según el Código Civil (Libro III). Puede ser testada, si hay testamento, o intestada, si no lo hay.

Pasos habituales:
• Certificado de defunción.
• Identificar herederos y bienes.
• Inventario y avalúo cuando corresponde.
• Partición y adjudicación, por notaría o por juez según el caso.

📚 Base legal: Código Civil, Libro III; COGEP; Ley Notarial.

¿Hay testamento y qué bienes existen?`
  },
  {
    id: "penal",
    title: "Defensa penal y denuncia",
    question: "Necesito defensa penal o quiero denunciar un delito",
    keywords: ["penal", "delito", "denuncia", "denunciar", "fiscalia", "detenido", "detuvieron", "detencion", "robo", "estafa", "estaf", "fraude", "imputado", "acusado", "abogado penal", "juicio penal"],
    answer: `🛡️ **DEFENSA PENAL Y DENUNCIA**

Toda persona es inocente hasta que se demuestre lo contrario (Constitución art. 76). Si te detuvieron o te investigan, tienes derecho a guardar silencio, a un abogado y a que se respete el debido proceso (arts. 75, 76 y 77).

Si vas a denunciar un delito, reúne pruebas y acude a la Fiscalía. No firmes declaraciones ni acuerdos sin asesoría.

📚 Base legal: Constitución arts. 75, 76 y 77; COIP; COGEP.

¿Es una denuncia o ya existe una investigación en tu contra?`
  },
  {
    id: "accidente",
    title: "Accidentes de tránsito",
    question: "Tuve un accidente de tránsito, ¿qué debo hacer?",
    keywords: ["accidente", "transito", "choque", "chocaron", "chocar", "atropello", "atropell", "vehiculo", "carro", "moto", "seguro", "parte policial"],
    answer: `🚗 **ACCIDENTES DE TRÁNSITO**

Tras un accidente: llama al 911 si hay heridos, no abandones el lugar, colabora con el informe y toma fotos, videos y datos de testigos. Si hay lesiones o daños, conserva el parte policial y la atención médica.

La responsabilidad civil y penal se determina según el COIP y la Ley de Tránsito; el seguro puede cubrir daños según la póliza.

📚 Base legal: COIP (infracciones de tránsito); Ley Orgánica de Transporte Terrestre, Tránsito y Seguridad Vial.

¿Quieres que revisemos la viabilidad de un reclamo?`
  },
  {
    id: "jubilacion",
    title: "Jubilación e IESS",
    question: "¿Qué requisitos necesito para jubilarme por el IESS?",
    keywords: ["jubilacion", "jubil", "iess", "pension de vejez", "vejez", "aportes", "seguridad social", "cesantia", "invalidez"],
    answer: `👵 **JUBILACIÓN / IESS**

La seguridad social es un derecho (Constitución arts. 34, 37 y 38). La jubilación ordinaria del IESS exige edad y un número mínimo de aportaciones; los requisitos cambian según el caso y las reformas vigentes.

Si te negaron la pensión o no reconocen aportes, puedes solicitar certificaciones, revisar tu historia laboral y presentar un reclamo administrativo o judicial.

📚 Base legal: Constitución arts. 34, 37 y 38; Ley de Seguridad Social.

¿Quieres que revisemos tu historia de aportes?`
  },
  {
    id: "contratos",
    title: "Contratos y empresas",
    question: "Necesito revisar un contrato o constituir una empresa",
    keywords: ["contrato", "contrat", "empresa", "sociedad", "compania", "comercial", "corporativo", "socio", "accionista", "factura", "cobro", "deuda comercial"],
    answer: `💼 **CONTRATOS Y EMPRESAS**

Antes de firmar revisa: objeto, precio, plazos, obligaciones, multas, terminación y forma de resolver conflictos. Un contrato mal redactado puede costar más que la asesoría.

En materia societaria, la Ley de Compañías regula la constitución, administración y responsabilidad de socios y accionistas.

📚 Base legal: Código Civil; Código de Comercio; Ley de Compañías.

Envíame el tipo de contrato o negocio y te oriento.`
  },
  {
    id: "consumidor",
    title: "Derechos del consumidor",
    question: "¿Cómo reclamo por un producto defectuoso?",
    keywords: ["consumidor", "garantia", "devolucion", "producto defectuoso", "publicidad enganosa", "cobro indebido", "compra", "servicio", "reclamo"],
    answer: `🛒 **DERECHOS DEL CONSUMIDOR**

La Ley Orgánica de Defensa del Consumidor protege frente a productos defectuosos, publicidad engañosa, cobros indebidos y falta de información.

Pasos: reclama por escrito al proveedor, guarda la factura y la publicidad, y si no hay respuesta acude a la autoridad de protección al consumidor o a la justicia.

📚 Base legal: Ley Orgánica de Defensa del Consumidor; Constitución (derechos del consumidor).

¿Qué producto o servicio adquiriste?`
  },
  {
    id: "constitucion",
    title: "Derechos constitucionales y amparo",
    question: "¿Qué es la acción de protección y cuándo procede?",
    keywords: ["constitucion", "constitucional", "derechos", "amparo", "accion de proteccion", "tutela efectiva", "debido proceso", "garantia", "seguridad juridica", "vulneracion"],
    answer: `📚 **DERECHOS CONSTITUCIONALES Y AMPARO**

La Constitución es norma suprema (art. 424) y los derechos son de directa aplicación (art. 11). Toda persona tiene derecho al acceso a la justicia y a la tutela efectiva (art. 75), al debido proceso (art. 76) y a la seguridad jurídica (art. 82).

Si un acto u omisión vulnera un derecho constitucional, puede proceder la acción de protección (art. 88), que se presenta ante un juez y se tramita por la Ley Orgánica de Garantías Jurisdiccionales.

📚 Base legal: Constitución arts. 1, 11, 75, 76, 82, 88 y 424; LOGJCC.

¿Qué derecho consideras vulnerado y quién lo estaría afectando?`
  },
  {
    id: "discapacidad",
    title: "Discapacidad y despido",
    question: "Me despidieron y tengo una discapacidad, ¿tengo protección especial?",
    keywords: ["discapacidad", "discapacitado", "diversidad funcional", "despido de persona con discapacidad"],
    answer: `♿ **DISCAPACIDAD Y DESPIDO**

Las personas con discapacidad tienen derechos reforzados (Constitución arts. 47-49) y protección especial frente al despido. Si te despidieron o discriminaron por discapacidad, la indemnización puede ser mayor; el caso debe revisarse con detalle.

📚 Base legal: Constitución arts. 47-49; Ley Orgánica de las Personas con Discapacidad; Código del Trabajo.

¿Quieres que revisemos tu situación?`
  },
  {
    id: "cobertura",
    title: "Cobertura nacional",
    question: "¿Atienden en todo el país?",
    keywords: ["cobertura", "nacional", "pais", "provincia", "quito", "guayaquil", "cuenca", "ambato", "riobamba", "virtual", "presencial", "atencion"],
    answer: `🌎 **COBERTURA**

Sí. El Estudio Jurídico Huilcapi & Aroca atiende casos a nivel nacional, con modalidad virtual y presencial previa coordinación.

Puedes contactar al Abg. Luis Huilcapi o a la Abg. Dixy Aroca por WhatsApp y enviar un resumen de tu caso. También puedes agendar desde el formulario de la web.

¿Prefieres atención virtual o presencial?`
  },
  {
    id: "honorarios",
    title: "Honorarios",
    question: "¿Cuánto cuesta una consulta legal?",
    keywords: ["honorarios", "precio", "costo", "cuanto cuesta", "tarifa", "gratis", "consulta gratuita", "pago"],
    answer: `💬 **HONORARIOS**

Los honorarios dependen del tipo de caso, su complejidad y la etapa procesal. Antes de iniciar, el estudio debe informarte el valor y la forma de pago por escrito.

La orientación de este chat es referencial y no genera un contrato de patrocinio. Si deseas una propuesta para tu caso, envíanos los detalles por WhatsApp.

📚 Base legal: Código Orgánico de la Función Judicial; tarifas referenciales del Foro de Abogados.

¿Quieres que un abogado te contacte?`
  },
  {
    id: "cita",
    title: "Agendar cita",
    question: "Quiero agendar una cita con un abogado",
    keywords: ["cita", "agendar", "agenda", "reunion", "horario", "turno", "consulta presencial", "consulta virtual"],
    answer: `📅 **AGENDAR UNA CITA**

Puedes agendar de dos formas:
1. Completa el formulario de la sección "Agendar Asesoría" y pulsa "Solicitar cita por WhatsApp".
2. Escríbenos al 098 279 4792 (Abg. Luis Huilcapi) o al 099 464 3660 (Abg. Dixy Aroca).

Indícanos tu nombre, el área del caso y si prefieres atención virtual o presencial.

¿Te ayudo a preparar el mensaje?`
  },
  {
    id: "contacto",
    title: "Contacto directo",
    question: "Quiero hablar con un abogado",
    keywords: ["contacto", "contactar", "hablar con un abogado", "hablar con abogado", "whatsapp", "telefono", "llamar", "comunicarme"],
    answer: `📞 **CONTACTO DIRECTO**

Abg. Luis Huilcapi: 098 279 4792
Abg. Dixy Aroca: 099 464 3660

Puedes escribir por WhatsApp con el resumen de tu caso. Incluye: nombre, área legal, hechos principales y fechas importantes.

¿Enviamos tu consulta a uno de los abogados o a ambos?`
  },
  {
    id: "privacidad",
    title: "Confidencialidad",
    question: "¿Mis datos están seguros?",
    keywords: ["privacidad", "confidencialidad", "datos personales", "seguro", "informacion confidencial"],
    answer: `🔒 **CONFIDENCIALIDAD**

La información que compartes en este chat se usa solo para orientarte y, si lo autorizas, para preparar el mensaje que se envía por WhatsApp. Evita enviar documentos sensibles por el chat; un abogado te indicará la forma segura de hacerlo.

¿Quieres continuar con tu consulta?`
  }
];

const ESPECIALES = {
  saludo: {
    id: "saludo",
    title: "Saludo",
    question: "Hola",
    keywords: [],
    answer: `¡Hola! 👋 Bienvenido al **Estudio Jurídico Huilcapi & Aroca**. Cuéntame qué necesitas: pensión alimenticia, despido, divorcio, tenencia, arriendo, herencia, violencia, defensa penal u otra consulta. También puedo ayudarte a contactar a un abogado.`
  },
  gracias: {
    id: "gracias",
    title: "Agradecimiento",
    question: "Gracias",
    keywords: [],
    answer: `¡Con gusto! Si tu caso requiere revisión de documentos o una estrategia legal, puedo preparar el mensaje para que un abogado del estudio te atienda por WhatsApp.`
  },
  pension: {
    id: "pension",
    title: "Pensión",
    question: "Tengo una consulta sobre pensiones",
    keywords: [],
    answer: `Para orientarte mejor: ¿te refieres a **pensión alimenticia**, **pensión por jubilación del IESS** o a **pensiones alimenticias atrasadas**? Elige una opción o descríbeme tu caso.`
  }
};

function buscarTema(texto) {
  const consulta = normalizar(texto);
  if (!consulta) return null;

  if (/^(hola|holi|buenas|buenos dias|buenas tardes|buenas noches|hey|saludos|que tal)\b/.test(consulta)) {
    return ESPECIALES.saludo;
  }

  if (/(muchas gracias|gracias|te agradezco|muy amable)/.test(consulta)) {
    return ESPECIALES.gracias;
  }

  if (/(emergencia|auxilio|911|peligro|me va a matar|me esta matando)/.test(consulta)) {
    return TEMAS.find((tema) => tema.id === "violencia") || null;
  }

  let mejor = null;
  let puntaje = 0;

  TEMAS.forEach((tema) => {
    let actual = 0;

    tema.keywords.forEach((palabra) => {
      const clave = normalizar(palabra);
      if (!clave) return;
      if (consulta.includes(clave)) {
        actual += clave.includes(" ") ? 4 : 2;
      }
    });

    normalizar(tema.title)
      .split(" ")
      .filter((parte) => parte.length > 4)
      .forEach((parte) => {
        if (consulta.includes(parte)) actual += 1;
      });

    if (actual > puntaje) {
      puntaje = actual;
      mejor = tema;
    }
  });

  if (mejor && puntaje >= 2) return mejor;

  if (consulta.includes("pension")) return ESPECIALES.pension;

  if (/(abogado|abogada|whatsapp|contactar|contacto|comunicarme|llamar|telefono|agendar|cita)/.test(consulta)) {
    return TEMAS.find((tema) => tema.id === "contacto") || null;
  }

  return null;
}

function respuestaFallback() {
  return `No encontré una coincidencia exacta con tu consulta.

Puedo orientarte sobre: pensión alimenticia, despido y liquidación, renuncia y finiquito, divorcio, tenencia, violencia, arriendo, herencias, defensa penal, jubilación, contratos o derechos del consumidor.

Si tu caso es distinto, escríbelo con otras palabras o envía la consulta a un abogado por WhatsApp para que la revise.`;
}

/* ============================= CHAT ============================= */

function actualizarNoLeidos() {
  const badge = $("chatUnread");
  if (!badge) return;
  badge.textContent = estado.noLeidos > 9 ? "9+" : String(estado.noLeidos);
  badge.classList.toggle("hidden", estado.noLeidos === 0);
}

function agregarMensaje(rol, texto, opciones = {}) {
  const contenedor = $("chatMessages");
  if (!contenedor) return null;

  const mensaje = document.createElement("div");
  mensaje.className = "msg " + rol;

  if (rol === "bot") {
    const avatar = document.createElement("div");
    avatar.className = "msg-avatar";
    avatar.setAttribute("aria-hidden", "true");
    avatar.textContent = "⚖️";
    mensaje.appendChild(avatar);
  }

  const burbuja = document.createElement("div");
  burbuja.className = "msg-bubble";

  if (rol === "bot") {
    burbuja.innerHTML = formatearBot(texto);
  } else {
    burbuja.textContent = texto;
  }

  const hora = document.createElement("span");
  hora.className = "msg-time";
  hora.textContent = horaActual();

  if (rol === "bot" && opciones.acciones !== false) {
    const acciones = document.createElement("div");
    acciones.className = "msg-actions";
    acciones.innerHTML = `
      <button type="button" class="wa" data-wa="luis">WhatsApp Luis</button>
      <button type="button" class="wa" data-wa="dixy">WhatsApp Dixy</button>
      <button type="button" class="wa-both" data-wa="ambos">Enviar a ambos</button>
      <button type="button" data-copy="1">Copiar</button>
    `;
    burbuja.appendChild(acciones);
  }

  burbuja.appendChild(hora);

  mensaje.dataset.respuesta = texto;
  mensaje.dataset.pregunta = opciones.pregunta || estado.ultimaPregunta || "";
  mensaje.dataset.tema = opciones.tema || (estado.ultimoTema && estado.ultimoTema.title) || "Consulta legal";

  mensaje.appendChild(burbuja);
  contenedor.appendChild(mensaje);

  if (!estado.abierto && rol === "bot") {
    estado.noLeidos += 1;
    actualizarNoLeidos();
  }

  scrollChat();
  return mensaje;
}

function mostrarEscribiendo() {
  const contenedor = $("chatMessages");
  if (!contenedor) return;

  const indicador = document.createElement("div");
  indicador.className = "msg bot";
  indicador.id = "typingIndicator";
  indicador.innerHTML = `
    <div class="msg-avatar" aria-hidden="true">⚖️</div>
    <div class="msg-bubble typing-bubble" aria-label="El asistente está escribiendo">
      <span></span><span></span><span></span>
    </div>
  `;
  contenedor.appendChild(indicador);
  scrollChat();

  if (!estado.abierto) {
    estado.noLeidos += 1;
    actualizarNoLeidos();
  }
}

function quitarEscribiendo() {
  const indicador = $("typingIndicator");
  if (indicador) indicador.remove();
}

function responderTexto(texto) {
  const consulta = String(texto || "").trim();
  if (!consulta) return;

  const entrada = $("chatInput");
  if (entrada) entrada.value = "";

  agregarMensaje("user", consulta);
  estado.ultimaPregunta = consulta;
  estado.historial.push({ rol: "user", texto: consulta });

  mostrarEscribiendo();

  const retardo = 620 + Math.min(1000, consulta.length * 9);

  window.setTimeout(() => {
    quitarEscribiendo();

    const tema = buscarTema(consulta);
    const respuesta = tema ? tema.answer : respuestaFallback();

    if (tema) estado.ultimoTema = tema;

    agregarMensaje("bot", respuesta, {
      tema: tema ? tema.title : "Consulta general",
      pregunta: consulta
    });

    estado.historial.push({ rol: "bot", texto: respuesta });
  }, retardo);
}

function responderTema(id) {
  const tema = TEMAS.find((item) => item.id === id) || ESPECIALES[id];
  if (!tema) return;

  toggleChat(true);

  const pregunta = tema.question || tema.title;
  agregarMensaje("user", pregunta);
  estado.ultimaPregunta = pregunta;
  estado.ultimoTema = tema;
  estado.historial.push({ rol: "user", texto: pregunta });

  mostrarEscribiendo();

  window.setTimeout(() => {
    quitarEscribiendo();
    agregarMensaje("bot", tema.answer, {
      tema: tema.title,
      pregunta
    });
    estado.historial.push({ rol: "bot", texto: tema.answer });
  }, 520);
}

function toggleChat(forzar) {
  const ventana = $("chatWindow");
  if (!ventana) return;

  const abrir = typeof forzar === "boolean" ? forzar : ventana.classList.contains("hidden");

  ventana.classList.toggle("hidden", !abrir);
  estado.abierto = abrir;
  document.body.classList.toggle("chat-open", abrir);

  const lanzador = $("chatLauncher");
  if (lanzador) lanzador.setAttribute("aria-expanded", String(abrir));

  if (abrir) {
    toggleWa(false);
    estado.noLeidos = 0;
    actualizarNoLeidos();
    scrollChat();

    window.setTimeout(() => {
      const entrada = $("chatInput");
      if (entrada) entrada.focus({ preventScroll: true });
    }, 180);
  } else {
    const lanzadorActual = $("chatLauncher");
    if (lanzadorActual) lanzadorActual.focus({ preventScroll: true });
  }
}

function abrirChat() {
  toggleChat(true);
}

function toggleWa(forzar) {
  const menu = $("waMenu");
  if (!menu) return;

  const abrir = typeof forzar === "boolean" ? forzar : menu.classList.contains("hidden");
  menu.classList.toggle("hidden", !abrir);

  const boton = document.querySelector(".wa-launcher");
  if (boton) boton.setAttribute("aria-expanded", String(abrir));

  if (abrir) toggleChat(false);
}

/* ============================= WHATSAPP ============================= */

function urlWhatsApp(destino, mensaje) {
  return "https://wa.me/" + NUMEROS[destino] + "?text=" + encodeURIComponent(mensaje);
}

function abrirWhatsApp(destino, mensaje) {
  if (!NUMEROS[destino]) return;

  const url = urlWhatsApp(destino, mensaje);
  const ventana = window.open(url, "_blank");

  if (ventana) {
    try {
      ventana.opener = null;
    } catch (error) {
      /* Ignorar restricciones del navegador */
    }
    return;
  }

  mensajePendiente = mensaje;
  mostrarToast(
    `No se pudo abrir WhatsApp automáticamente. <a href="${url}" target="_blank" rel="noopener">Abrir el chat</a> <button type="button" data-copy-msg="1">Copiar mensaje</button>`,
    16000
  );
}

function enviarAAmbos(mensaje) {
  const urlLuis = urlWhatsApp("luis", mensaje);
  const urlDixy = urlWhatsApp("dixy", mensaje);

  const ventanaLuis = window.open(urlLuis, "_blank");

  if (ventanaLuis) {
    try {
      ventanaLuis.opener = null;
    } catch (error) {
      /* Ignorar */
    }
  }

  if (!ventanaLuis) {
    mensajePendiente = mensaje;
    mostrarToast(
      `El navegador bloqueó la apertura automática. <a href="${urlLuis}" target="_blank" rel="noopener">Abrir a Luis</a> · <a href="${urlDixy}" target="_blank" rel="noopener">Abrir a Dixy</a> <button type="button" data-copy-msg="1">Copiar mensaje</button>`,
      20000
    );
    return;
  }

  window.setTimeout(() => {
    const ventanaDixy = window.open(urlDixy, "_blank");

    if (ventanaDixy) {
      try {
        ventanaDixy.opener = null;
      } catch (error) {
        /* Ignorar */
      }
      mostrarToast("Se abrieron los dos chats de WhatsApp con el mismo mensaje.", 7000);
      return;
    }

    mensajePendiente = mensaje;
    mostrarToast(
      `Se abrió el chat de Luis. <a href="${urlDixy}" target="_blank" rel="noopener">Abrir el de Dixy</a> con el mismo mensaje listo. <button type="button" data-copy-msg="1">Copiar mensaje</button>`,
      22000
    );
  }, 500);
}

function datosFormulario(requerirNombre = true) {
  const nombre = (($("nombreCliente") || {}).value || "").trim();
  const especialidad = (($("tipoConsulta") || {}).value || "Consulta general").trim();
  const modalidad = (($("modalidad") || {}).value || "Virtual").trim();
  const detalle = (($("detalleCaso") || {}).value || "").trim();

  if (requerirNombre && !nombre) {
    mostrarToast("Por favor, escribe tu nombre completo para enviar la consulta.");
    const campo = $("nombreCliente");
    if (campo) campo.focus();
    const seccion = $("consultas");
    if (seccion) seccion.scrollIntoView({ behavior: "smooth", block: "center" });
    return null;
  }

  return {
    nombre: nombre || "No indicado",
    especialidad,
    modalidad,
    detalle
  };
}

function mensajeCita(datos) {
  const lineas = [
    "⚖️ SOLICITUD DE ASESORÍA LEGAL",
    "ESTUDIO JURÍDICO HUILCAPI & AROCA",
    "",
    `👤 Nombre: ${datos.nombre}`,
    `⚖️ Especialidad: ${datos.especialidad}`,
    `📍 Modalidad: ${datos.modalidad}`
  ];

  if (datos.detalle) {
    lineas.push("", "📝 Detalle:", recortar(datos.detalle, 700));
  }

  lineas.push(
    "",
    "Solicito información para coordinar una asesoría jurídica.",
    "Gracias por su atención."
  );

  return lineas.join("\n");
}

function mensajeConsulta(datos, tema, detalle, respuesta) {
  const lineas = [
    "⚖️ CONSULTA LEGAL",
    "ESTUDIO JURÍDICO HUILCAPI & AROCA",
    "",
    `👤 Nombre: ${datos.nombre}`,
    `📋 Tema: ${tema || "Consulta legal"}`,
    "",
    "💬 Consulta:",
    recortar(detalle || datos.detalle || "Consulta enviada desde la web.", 700)
  ];

  if (respuesta) {
    lineas.push("", "📝 Orientación del asistente:", recortar(respuesta, 700));
  }

  lineas.push(
    "",
    "Solicito que un abogado revise mi caso.",
    `📅 ${fechaLarga()}`
  );

  return lineas.join("\n");
}

function confirmarCita() {
  const datos = datosFormulario(true);
  if (!datos) return;

  const destino = (($("lineaContacto") || {}).value || "luis").trim();
  const mensaje = mensajeCita(datos);

  if (destino === "ambos") {
    enviarAAmbos(mensaje);
  } else {
    abrirWhatsApp(destino, mensaje);
  }
}

function contactarAbogado(destino) {
  const datos = datosFormulario(false);
  if (!datos) return;

  const tema = estado.ultimoTema ? estado.ultimoTema.title : datos.especialidad;
  const detalle = estado.ultimaPregunta || datos.detalle || "Consulta desde la web.";
  const respuesta = estado.historial
    .slice()
    .reverse()
    .find((item) => item.rol === "bot");

  const mensaje = mensajeConsulta(datos, tema, detalle, respuesta ? respuesta.texto : "");

  if (destino === "ambos") {
    enviarAAmbos(mensaje);
  } else {
    abrirWhatsApp(destino, mensaje);
  }

  toggleWa(false);
}

/* ============================= CALCULADORAS ============================= */

function calcularLiquidacion() {
  const sueldo = numero("sueldoLaboral");
  const anios = Math.max(0, entero("aniosTrabajo"));
  const mesesAdicionales = Math.min(11, Math.max(0, entero("mesesAdicionales")));
  const mesesAnio = Math.min(12, Math.max(0, entero("mesesAnio")));
  const motivo = (($("motivoSalida") || {}).value || "renuncia").trim();

  if (sueldo <= 0) {
    mostrarToast("Ingresa un sueldo mensual mayor a cero.");
    return;
  }

  if (anios === 0 && mesesAdicionales === 0) {
    mostrarToast("Ingresa al menos un mes de servicio para calcular la liquidación.");
    return;
  }

  const tiempo = anios + mesesAdicionales / 12;

  const aplicaDesahucio = motivo !== "renuncia";
  const desahucio = aplicaDesahucio ? sueldo * 0.25 * tiempo : 0;

  let indemnizacion = 0;
  if (motivo === "despido") {
    indemnizacion = tiempo <= 3
      ? sueldo * 3
      : sueldo * Math.min(25, Math.ceil(tiempo));
  }

  const decimoTercero = sueldo * mesesAnio / 12;
  const decimoCuarto = SBU * mesesAnio / 12;
  const vacaciones = sueldo * mesesAnio / 24;
  const fondosReserva = anios >= 1 && mesesAnio > 0 ? sueldo * 0.0833 : 0;

  const filas = [];

  if (aplicaDesahucio) {
    filas.push(["Bonificación por desahucio (25 % por año)", desahucio]);
  }

  if (motivo === "despido") {
    filas.push(["Indemnización por despido (art. 188)", indemnizacion]);
  }

  filas.push(
    ["Décimo tercero proporcional", decimoTercero],
    ["Décimo cuarto proporcional", decimoCuarto],
    ["Vacaciones proporcionales", vacaciones],
    ["Fondos de reserva (último mes)", fondosReserva]
  );

  const total = filas.reduce((suma, fila) => suma + fila[1], 0);

  let nota;
  if (motivo === "despido") {
    nota = "La fracción de año se cuenta como año completo para la indemnización.";
  } else if (motivo === "renuncia") {
    nota = "La renuncia simple no genera bonificación por desahucio (arts. 184 y 185 del Código del Trabajo).";
  } else {
    nota = "El desahucio se calcula de forma proporcional a la fracción de año.";
  }

  const detalle = $("detalleLiquidacion");
  if (detalle) {
    detalle.innerHTML = filas
      .map((fila) => `${fila[0]}: <strong>${dinero(fila[1])}</strong>`)
      .join("<br>") +
      `<br>Tiempo computado: <strong>${anios} año(s) y ${mesesAdicionales} mes(es)</strong>` +
      `<br><em>${nota}</em>`;
  }

  const totalElemento = $("totalLiquidacion");
  if (totalElemento) totalElemento.textContent = dinero(total);

  const resultado = $("resLiquidacion");
  if (resultado) {
    resultado.classList.add("show");
    resultado.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }
}

function calcularSupa() {
  const ingreso = numero("ingresosSupa");
  const tipo = (($("tipoIngreso") || {}).value || "bruto").trim();
  const hijos = (($("numHijos") || {}).value || "1").trim();
  const edad = (($("edadHijos") || {}).value || "menor").trim();

  if (ingreso <= 0) {
    mostrarToast("Ingresa un ingreso mensual mayor a cero.");
    return;
  }

  const netoCalculado = tipo === "bruto" ? ingreso * (1 - 0.0945) : ingreso;
  const base = Math.max(SBU, netoCalculado);
  const nivelSbu = base / SBU;

  let nivel = 1;
  if (nivelSbu > 9) nivel = 6;
  else if (nivelSbu > 6.5) nivel = 5;
  else if (nivelSbu > 4) nivel = 4;
  else if (nivelSbu > 3) nivel = 3;
  else if (nivelSbu > 1.25) nivel = 2;

  const tabla = {
    1: { "1": [28.12, 29.49], "2": [39.71, 43.13], "3": [52.18, 54.23] },
    2: { "1": [34.84, 36.96], "2": [47.45, 49.51], "3": [47.45, 49.51] },
    3: { "1": [38.49, 40.83], "2": [38.49, 40.83], "3": [38.49, 40.83] },
    4: { "1": [39.79, 42.21], "2": [39.79, 42.21], "3": [39.79, 42.21] },
    5: { "1": [41.14, 43.64], "2": [41.14, 43.64], "3": [41.14, 43.64] },
    6: { "1": [42.53, 45.12], "2": [42.53, 45.12], "3": [42.53, 45.12] }
  };

  const porcentaje = tabla[nivel][hijos][edad === "mayor" ? 1 : 0];
  const total = base * porcentaje / 100;
  const cantidadHijos = hijos === "3" ? 3 : Number(hijos);
  const porHijo = total / cantidadHijos;

  const seAplicoMinimo = netoCalculado < SBU;
  const notaNivel2 = nivel === 2 && hijos === "3";

  const detalle = $("detalleSupa");
  if (detalle) {
    detalle.innerHTML =
      `Ingreso neto para el cálculo: <strong>${dinero(netoCalculado)}</strong><br>` +
      `Base usada: <strong>${dinero(base)}</strong><br>` +
      `Nivel de la tabla: <strong>${nivel}</strong> (${nivelSbu.toFixed(2)} SBU)<br>` +
      `Porcentaje aplicado: <strong>${porcentaje.toFixed(2)} %</strong>` +
      (seAplicoMinimo ? "<br><em>Se aplicó el piso referencial de 1 SBU ($482).</em>" : "") +
      (notaNivel2
        ? "<br><em>El Acuerdo 2026 no fija un renglón para 3 o más hijos en el Nivel 2: se usa el porcentaje de 2 hijos como estimación prudente.</em>"
        : "");
  }

  const totalElemento = $("totalSupa");
  if (totalElemento) totalElemento.textContent = dinero(total);

  const porHijoElemento = $("porHijoSupa");
  if (porHijoElemento) {
    if (hijos === "3") {
      porHijoElemento.textContent = `Monto total para 3 o más hijos/as (${dinero(porHijo)} referencial por hijo).`;
    } else if (cantidadHijos === 2) {
      porHijoElemento.textContent = `Equivale a ${dinero(porHijo)} por cada hijo/a.`;
    } else {
      porHijoElemento.textContent = "Monto mensual para 1 hijo/a.";
    }
  }

  const resultado = $("resSupa");
  if (resultado) {
    resultado.classList.add("show");
    resultado.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }
}

/* ============================= INICIALIZACIÓN ============================= */

function inicializarNavegacion() {
  const toggle = $("navToggle");
  const links = $("navLinks");

  if (toggle && links) {
    toggle.addEventListener("click", () => {
      const abierto = links.classList.toggle("open");
      toggle.setAttribute("aria-expanded", String(abierto));
    });

    links.querySelectorAll("a").forEach((enlace) => {
      enlace.addEventListener("click", () => {
        links.classList.remove("open");
        toggle.setAttribute("aria-expanded", "false");
      });
    });
  }

  const header = $("siteHeader");
  const actualizarHeader = () => {
    if (header) header.classList.toggle("scrolled", window.scrollY > 12);
  };
  window.addEventListener("scroll", actualizarHeader, { passive: true });
  actualizarHeader();

  const enlacesSeccion = Array.from(document.querySelectorAll('.nav-links a[href^="#"]'));
  const mapaSecciones = new Map(
    enlacesSeccion.map((enlace) => [enlace.getAttribute("href").slice(1), enlace])
  );

  if ("IntersectionObserver" in window) {
    const observador = new IntersectionObserver((entradas) => {
      entradas.forEach((entrada) => {
        if (!entrada.isIntersecting) return;
        enlacesSeccion.forEach((enlace) => enlace.classList.remove("active"));
        const activo = mapaSecciones.get(entrada.target.id);
        if (activo) activo.classList.add("active");
      });
    }, { rootMargin: "-42% 0px -52% 0px", threshold: 0 });

    document.querySelectorAll("main section[id]").forEach((seccion) => {
      observador.observe(seccion);
    });
  }
}

function inicializarChat() {
  const formulario = $("chatForm");
  const entrada = $("chatInput");
  const contenedor = $("chatMessages");
  const rapido = $("chatQuick");

  if (formulario) {
    formulario.addEventListener("submit", (evento) => {
      evento.preventDefault();
      responderTexto(entrada ? entrada.value : "");
    });
  }

  if (rapido) {
    rapido.addEventListener("click", (evento) => {
      const boton = evento.target.closest("button[data-topic]");
      if (boton) responderTema(boton.dataset.topic);
    });
  }

  if (contenedor) {
    contenedor.addEventListener("click", (evento) => {
      const boton = evento.target.closest("button");
      if (!boton) return;

      const mensaje = boton.closest(".msg");
      if (!mensaje) return;

      const respuesta = mensaje.dataset.respuesta || "";
      const pregunta = mensaje.dataset.pregunta || "";
      const tema = mensaje.dataset.tema || "Consulta legal";

      if (boton.dataset.wa) {
        const datos = datosFormulario(false);
        if (!datos) return;

        const mensajeWhatsApp = mensajeConsulta(datos, tema, pregunta, respuesta);

        if (boton.dataset.wa === "ambos") {
          enviarAAmbos(mensajeWhatsApp);
        } else {
          abrirWhatsApp(boton.dataset.wa, mensajeWhatsApp);
        }
        return;
      }

      if (boton.hasAttribute("data-copy")) {
        copiarTexto(respuesta);
      }
    });
  }

  document.addEventListener("keydown", (evento) => {
    if (evento.key !== "Escape") return;
    const ventana = $("chatWindow");
    const menu = $("waMenu");
    if (ventana && !ventana.classList.contains("hidden")) toggleChat(false);
    if (menu && !menu.classList.contains("hidden")) toggleWa(false);
  });

  document.addEventListener("click", (evento) => {
    const menu = $("waMenu");
    if (!menu || menu.classList.contains("hidden")) return;
    if (evento.target.closest(".wa-menu") || evento.target.closest(".wa-launcher")) return;
    toggleWa(false);
  });

  const toast = $("toast");
  if (toast) {
    toast.addEventListener("click", (evento) => {
      const boton = evento.target.closest("[data-copy-msg]");
      if (boton) copiarTexto(mensajePendiente);
    });
  }

  const anio = $("anioActual");
  if (anio) anio.textContent = String(new Date().getFullYear());

  actualizarNoLeidos();
}

document.addEventListener("DOMContentLoaded", () => {
  inicializarNavegacion();
  inicializarChat();
});
