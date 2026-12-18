// ── Modal ─────────────────────────────────────────────────────────
function abrirModal(tipo) {
    modalTipo = tipo;
    document.getElementById('modal-title').textContent = tipo === 'deuda' ? 'Agregar deuda' : 'Agregar pago';
    document.getElementById('modal-nombre').value = '';
    document.getElementById('modal-monto').value = '';
    document.getElementById('overlay').classList.add('open');
    setTimeout(() => document.getElementById('modal-nombre').focus(), 100);
}
function cerrarModal(e) {
    if (!e || e.target === document.getElementById('overlay')) document.getElementById('overlay').classList.remove('open');
}
async function guardarModal() {
    const nombre = document.getElementById('modal-nombre').value.trim();
    const monto = parseFloat(document.getElementById('modal-monto').value) || 0;
    if (!nombre || monto <= 0) { toast('Escribe nombre y monto', 'err'); return; }
    const accion = modalTipo === 'deuda' ? 'guardar_deuda' : 'guardar_pago';
    try {
        const r = await fetch(SCRIPT_URL, { method: 'POST', headers: { 'Content-Type': 'text/plain' }, body: JSON.stringify({ accion, anio: anioBloque, mes: mesBloque, nombre, monto }) });
        const d = await r.json();
        if (d.ok) { cerrarModal(); toast('✓ Guardado', 'ok'); await cargarControl(); }
        else throw new Error(d.error);
    } catch (e) { toast('Error: ' + e.message, 'err'); }
}

// ── Crear año nuevo (dos confirmaciones, en modales de la app) ────
const PALABRA_CONFIRMAR = 'Confirmar';
let creandoAnio = false;

function abrirCrearAnio() {
    if (!anioNuevoPropuesto) { toast('No pude leer los años de la hoja', 'err'); return; }
    document.getElementById('ca-anio-1').textContent = anioNuevoPropuesto;
    document.getElementById('ca-anio-2').textContent = anioNuevoPropuesto;
    document.getElementById('ca-input').value = '';
    document.getElementById('ca-error').textContent = '';
    document.getElementById('ca-paso-1').style.display = '';
    document.getElementById('ca-paso-2').style.display = 'none';
    validarConfirmar();
    document.getElementById('overlay-anio').classList.add('open');
}
function cerrarCrearAnio(e) {
    if (creandoAnio) return;   // no se cierra mientras se está creando
    if (!e || e.target === document.getElementById('overlay-anio')) document.getElementById('overlay-anio').classList.remove('open');
}
// Paso 1 → paso 2
function pasoConfirmar() {
    document.getElementById('ca-paso-1').style.display = 'none';
    document.getElementById('ca-paso-2').style.display = '';
    setTimeout(() => document.getElementById('ca-input').focus(), 100);
}
// El botón final solo se habilita cuando se escribió la palabra
function validarConfirmar() {
    const ok = document.getElementById('ca-input').value.trim().toLowerCase() === PALABRA_CONFIRMAR.toLowerCase();
    document.getElementById('ca-crear').disabled = !ok || creandoAnio;
}
async function crearAnioNuevoApp() {
    const btn = document.getElementById('ca-crear');
    if (creandoAnio || btn.disabled) return;   // el botón solo está activo si se escribió "Confirmar"
    const errEl = document.getElementById('ca-error');
    errEl.textContent = '';
    creandoAnio = true; btn.disabled = true; btn.textContent = 'Creando... (puede tardar)';
    try {
        const r = await fetch(SCRIPT_URL, { method: 'POST', headers: { 'Content-Type': 'text/plain' },
            body: JSON.stringify({ accion: 'crear_anio', anio: anioNuevoPropuesto, confirmacion: PALABRA_CONFIRMAR }) });
        const d = await r.json();
        if (!d.ok) throw new Error(d.error || 'No se pudo crear el año');
        creandoAnio = false;
        document.getElementById('overlay-anio').classList.remove('open');
        toast('✓ Año ' + d.anio + ' creado', 'ok');
        anioActual = d.anio; mesActual = 'Enero';
        document.getElementById('mes-sel').value = mesActual;
        guardarVista();
        await cargarAnios();
        recargarPantalla();
    } catch (e) {
        errEl.textContent = e.message;   // se queda el modal abierto mostrando el motivo
    } finally {
        creandoAnio = false; btn.textContent = 'Crear año'; validarConfirmar();
    }
}
