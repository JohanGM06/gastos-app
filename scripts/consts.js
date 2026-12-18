const SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbwJz3WCu8C3K-kl9UOThEWztFWv8FhKSAFNQg4InATPOpxHkYr_WnUfeOBCsz8iyh0/exec';
const MESES = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'];
const TIPOS = {
    'Comida': { color: '#FF6B6B', emoji: '🍔' },
    'Transporte': { color: '#4ECDC4', emoji: '🚌' },
    'Ocio': { color: '#A78BFA', emoji: '🎮' },
    'Mascotas': { color: '#F59E0B', emoji: '🐱' },
    'Salud': { color: '#34D399', emoji: '💊' },
    'Hogar': { color: '#F472B6', emoji: '🏠' },
    'Personal': { color: '#F472B6', emoji: '🏠' },   // nombre anterior de "Hogar": solo para gastos viejos
    'Regalos': { color: '#60A5FA', emoji: '🎁' },
    'Otros': { color: '#94A3B8', emoji: '💸' },
};
const AHORRO_COLORS = ['#4CAF50', '#2196F3', '#FF5722', '#9C27B0'];

const now = new Date();
const VISTA_KEY = 'finanzas_vista';   // año y mes que dejaste seleccionados

// Año y mes que se muestran. Se RECUERDA lo último que elegiste (no salta solo al mes actual).
// Solo la primera vez (sin nada guardado) se usa la regla: el mes siguiente al actual,
// porque la plata de este mes se gasta el próximo (en Diciembre → Enero del año que viene).
let anioActual, mesActual;
(function () {
    let guardada = null;
    try { guardada = JSON.parse(localStorage.getItem(VISTA_KEY)); } catch (e) { /* sin datos guardados */ }
    if (guardada && MESES.indexOf(guardada.mes) >= 0 && parseInt(guardada.anio, 10) > 2000) {
        anioActual = parseInt(guardada.anio, 10);
        mesActual = guardada.mes;
    } else {
        const m = now.getMonth() + 1;
        anioActual = m > 11 ? now.getFullYear() + 1 : now.getFullYear();
        mesActual = MESES[m % 12];
    }
})();
function guardarVista() {
    try { localStorage.setItem(VISTA_KEY, JSON.stringify({ anio: anioActual, mes: mesActual })); } catch (e) { /* ignorar */ }
}
let mesBloque = mesActual;   // mes del bloque que se muestra en Control/Ingresos
let anioBloque = anioActual; // año de la hoja de ese bloque
let gastos = [],
    sobrasteBase = 0,
    donutChart = null,
    modalTipo = 'deuda';