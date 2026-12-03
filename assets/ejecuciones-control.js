(function () {
  const estadoEl = document.getElementById('control-estado');
  const metaEl = document.getElementById('control-meta');
  const btn = document.getElementById('control-btn');
  const errEl = document.getElementById('control-error');
  let activo = null;

  function fmtFecha(iso) {
    if (!iso) return '';
    return new Date(iso).toLocaleString('es-ES', { dateStyle: 'short', timeStyle: 'short' });
  }

  function pinta(c) {
    activo = c.activo;
    estadoEl.textContent = c.activo ? 'Activa: el cron diario ejecuta la ingesta y el análisis' : 'Pausada: el cron diario no ejecuta nada';
    estadoEl.className = 'control-estado ' + (c.activo ? 'control-estado--on' : 'control-estado--off');
    const quien = c.actualizado_por ? ' por ' + c.actualizado_por : '';
    metaEl.textContent = c.actualizado_en ? 'Último cambio ' + fmtFecha(c.actualizado_en) + quien : '';
    btn.textContent = c.activo ? 'Pausar ejecuciones' : 'Reanudar ejecuciones';
    btn.className = 'control-btn ' + (c.activo ? 'control-btn--pausar' : 'control-btn--reanudar');
    btn.disabled = false;
  }

  async function cargar() {
    try {
      const r = await fetch('/api/licitaciones/control', { credentials: 'same-origin' });
      if (!r.ok) throw new Error('HTTP ' + r.status);
      pinta(await r.json());
    } catch (e) {
      estadoEl.textContent = 'No se pudo leer el estado de la ejecución automática';
      estadoEl.className = 'control-estado control-estado--off';
      errEl.textContent = e.message;
      errEl.hidden = false;
    }
  }

  btn.addEventListener('click', async () => {
    if (activo === null) return;
    const siguiente = !activo;
    const confirmacion = siguiente
      ? '¿Reanudar la ejecución automática del pipeline?'
      : '¿Pausar la ejecución automática del pipeline? Las próximas noches no se ingerirá ni analizará nada hasta reanudarla.';
    if (!window.confirm(confirmacion)) return;
    btn.disabled = true;
    errEl.hidden = true;
    try {
      const r = await fetch('/api/licitaciones/control', {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ activo: siguiente }),
      });
      if (!r.ok) throw new Error('HTTP ' + r.status);
      pinta(await r.json());
    } catch (e) {
      errEl.textContent = 'No se pudo cambiar el estado: ' + e.message;
      errEl.hidden = false;
      btn.disabled = false;
    }
  });

  cargar();
})();
