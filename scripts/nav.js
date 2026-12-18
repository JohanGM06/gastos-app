// ── Selectores de año y mes ──────────────────────────────────────
const sel = document.getElementById('mes-sel');
const selAnio = document.getElementById('anio-sel');
MESES.forEach(m => {
    const o = document.createElement('option');
    o.value = m; o.textContent = m;
    if (m === mesActual) o.selected = true;
    sel.appendChild(o);
});

const OPCION_CREAR = '__crear__';
let anioNuevoPropuesto = null;   // año que se crearía (solo si la lista vino del script)

function pintarAnios(lista, desdeScript) {
    selAnio.innerHTML = '';
    lista.forEach(a => {
        const o = document.createElement('option');
        o.value = a; o.textContent = a;
        if (a === anioActual) o.selected = true;
        selAnio.appendChild(o);
    });
    anioNuevoPropuesto = desdeScript ? Math.max.apply(null, lista) + 1 : null;
    if (anioNuevoPropuesto) {
        const o = document.createElement('option');
        o.value = OPCION_CREAR; o.textContent = '＋ Crear ' + anioNuevoPropuesto;
        selAnio.appendChild(o);
    }
}

// Pide al script los años que existen (CONTROL_GASTOS_ANUAL_<año>). Si falla, usa solo el actual.
async function cargarAnios() {
    let lista = [];
    try {
        const r = await fetch(`${SCRIPT_URL}?modulo=anios&t=${Date.now()}`);
        const d = await r.json();
        lista = (d.anios || []).map(Number).filter(Boolean);
    } catch (e) { /* sin conexión: se usa el año actual */ }
    const desdeScript = lista.length > 0;   // solo se ofrece "Crear" si la lista es real
    if (!lista.length) lista = [anioActual];
    // Si el año recordado ya no existe, se usa el más cercano disponible
    if (lista.indexOf(anioActual) < 0) {
        anioActual = lista.reduce((a, b) => Math.abs(b - anioActual) < Math.abs(a - anioActual) ? b : a);
        guardarVista();
    }
    pintarAnios(lista, desdeScript);
}

function recargarPantalla() {
    const active = document.querySelector('.screen.active').id.replace('screen-', '');
    if (active === 'gastos') cargarGastos();
    else if (active === 'ingresos') cargarControl();
    else if (active === 'control') cargarControl();
}

sel.addEventListener('change', () => {
    mesActual = sel.value;
    guardarVista();
    recargarPantalla();
});
selAnio.addEventListener('change', () => {
    if (selAnio.value === OPCION_CREAR) {
        selAnio.value = String(anioActual);   // el selector vuelve al año actual; la creación pide confirmación
        abrirCrearAnio();
        return;
    }
    anioActual = parseInt(selAnio.value, 10);
    guardarVista();
    recargarPantalla();
});

// ── Nav ───────────────────────────────────────────────────────────
function navTo(name, btn) {
    document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
    document.querySelectorAll('.nav-btn').forEach(b => b.classList.remove('active'));
    document.getElementById('screen-' + name).classList.add('active');
    btn.classList.add('active');
    if (name === 'gastos') cargarGastos();
    else if (name === 'ingresos') cargarControl();
    else if (name === 'control') cargarControl();
    else if (name === 'ahorro') cargarAhorro();
}