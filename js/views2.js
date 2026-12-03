/* Vistas v2: Configuración, Proyecto y Métricas */
'use strict';

Object.assign(ICONS, {
  chart: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
  gear: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/>',
  mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/>',
  up: '<path d="M6 15l6-6 6 6"/>',
  lightbulb: '<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3z"/>'
});

const V2 = (() => {
  const e = U.esc;
  const M = () => Model;
  const D = () => Model.datos;
  const ESTADOS_PROY = [['planeacion', 'Planeación'], ['encurso', 'En curso'], ['pausa', 'En pausa'], ['terminado', 'Terminado']];
  const ROLES = ['Técnico', 'Funcional', 'Negocio', 'Proveedor', 'Gestión', 'Seguridad', 'Otro'];
  const TIPO_TXT = { bandeja: 'Entrada', activo: 'Activo', espera: 'En espera', hecho: 'Terminado', parking: 'Estacionado' };

  /* Barra apilada por estado (con separación de 2 px entre segmentos) */
  function barraEstados(conteos, total, alto = 14) {
    if (!total) return `<div class="sbar" style="height:${alto}px"><span style="flex:1;background:var(--line)"></span></div>`;
    return `<div class="sbar" style="height:${alto}px" role="img" aria-label="${e(conteos.map(c => `${nombreEst(c.k)}: ${c.n}`).join(', '))}">${conteos.filter(c => c.n).map(c =>
      `<span style="flex:${c.n};background:${colorDe(c.k)}" title="${e(nombreEst(c.k))}: ${c.n} (${Math.round(c.n / total * 100)}%)"></span>`).join('')}</div>`;
  }
  function leyenda(conteos, total) {
    return `<div class="leyenda">${conteos.filter(c => c.n).map(c => `<span class="li"><span class="sw" style="background:${colorDe(c.k)}"></span>${e(nombreEst(c.k))}<b>${c.n}</b><span class="muted">${Math.round(c.n / total * 100)}%</span></span>`).join('')}</div>`;
  }
  const conteoPor = (ts, keys) => keys.map(k => ({ k, n: ts.filter(t => t.estado === k).length }));

  /* ---------- Configuración ---------- */
  function config() {
    const c = D().config;
    const est = c.estados.slice().sort((a, b) => a.orden - b.orden);
    const num = (k, l, min, max, ayuda) => `<div><label class="lbl" for="cfg-${k}">${l}</label><input id="cfg-${k}" class="inp" type="number" min="${min}" max="${max}" value="${e(c[k])}" data-ch="cfgSet" data-k="${k}"><span class="muted small">${ayuda}</span></div>`;
    const filas = est.map((s, i) => {
      const base = ESTADOS_BASE.some(b => b.key === s.key);
      const fijo = ['porhacer', 'hecho'].includes(s.key);
      return `<div class="est-row" style="--sc:${e(s.color)}">
        <div class="est-orden"><button class="iconbtn" data-a="estMover" data-id="${s.key}" data-v="-1" aria-label="Subir ${e(s.nombre)}" ${i === 0 ? 'disabled' : ''}>${ic('up', 's16')}</button><button class="iconbtn" data-a="estMover" data-id="${s.key}" data-v="1" aria-label="Bajar ${e(s.nombre)}" ${i === est.length - 1 ? 'disabled' : ''}>${ic('down', 's16')}</button></div>
        <label class="est-color" title="Elegir color"><span class="sw-big"></span><input type="color" value="${e(s.color)}" data-ch="estColor" data-id="${s.key}" aria-label="Color de ${e(s.nombre)}"></label>
        <div class="est-nombre"><label class="sr" for="est-${s.key}">Nombre</label><input id="est-${s.key}" class="inp" value="${e(s.nombre)}" data-ch="estNombre" data-id="${s.key}">
          <div class="est-sw">${COLORES_ESTADO.map(col => `<button style="background:${col}" class="${col.toLowerCase() === s.color.toLowerCase() ? 'on' : ''}" data-a="estColorSet" data-id="${s.key}" data-v="${col}" aria-label="Color ${col}"></button>`).join('')}</div></div>
        <span class="badge gray">${TIPO_TXT[s.tipo]}${base ? '' : ' · propio'}</span>
        <label class="est-vis"><input type="checkbox" ${s.visible ? 'checked' : ''} ${fijo ? 'disabled' : ''} data-a="estVisible" data-id="${s.key}">Columna en el tablero</label>
        ${base ? '<span style="width:42px"></span>' : `<button class="iconbtn" data-a="estEliminar" data-id="${s.key}" aria-label="Eliminar ${e(s.nombre)}">${ic('trash', 's16')}</button>`}
      </div>`;
    }).join('');
    const prev = est.filter(s => s.visible).map(s => `<span class="prev-col" style="--sc:${e(s.color)}">${e(s.nombre)}</span>`).join('');
    return `<div class="head"><div><h1>Configuración</h1><p class="sub">Los cambios se guardan al momento en tu carpeta.</p></div></div>
    <section class="card"><h2>Estados y columnas del tablero</h2>
      <p class="muted small" style="margin:0">Cambia el nombre, el color y el orden de cada estado, y decide cuáles se muestran como columna en el tablero. Puedes agregar estados propios (por ejemplo, “En revisión” o “Bloqueado”); se comportan como estados activos. Los estados base no se pueden borrar porque la app los usa para Mi día, En espera y el historial.</p>
      <div class="prev-board" aria-label="Vista previa del tablero">${prev}</div>
      <div class="est-list">${filas}</div>
      <div class="addrow" style="border-style:solid">${ic('plus', 's16')}<label class="sr" for="est-nuevo">Nuevo estado</label><input id="est-nuevo" data-enter="estAgregar" enterkeyhint="done" placeholder="Nuevo estado, ej. En revisión" autocomplete="off"><button class="btn pri sm btn-enviar" style="display:inline-flex" data-a="enviarCampo" data-for="est-nuevo">Agregar</button></div>
    </section>
    <section class="card"><h2>General</h2>
      <div class="grid2"><div><label class="lbl" for="cfg-espacio">Nombre del espacio</label><input id="cfg-espacio" class="inp" value="${e(c.espacio)}" data-ch="cfgSet" data-k="espacio"><span class="muted small">Se muestra junto al logo (ej. Trabajo, Personal).</span></div>
      ${num('maxPrioridades', 'Prioridades por día', 1, 50, 'Cuántas tareas caben en Mi día sin contar urgencias.')}
      ${num('diasEstancada', 'Días para considerar una tarea estancada', 3, 120, 'Sin movimiento por más de estos días aparece en “Necesitan atención”.')}
      ${num('diasHechoTablero', 'Días de tareas hechas visibles en el tablero', 1, 90, 'Las más antiguas siguen en la Cuadrícula y en la búsqueda.')}
      ${num('diasArchivo', 'Días para archivar tareas cerradas', 30, 3650, 'Pasan a archivo/AAAA.json para que la app siga rápida.')}</div>
    </section>
    <section class="card"><h2>Carpeta de datos</h2>
      <div class="att">${ic('folder', 's16')}<span class="nm"><b>${e(M().backend?.nombre || '')}</b></span><button class="btn sm" data-a="cambiarCarpeta">Cambiar carpeta</button></div>
      <span class="muted small">Ahí viven planner.json, los respaldos diarios (últimos 14), los adjuntos, el archivo y las exportaciones. Mi Planner versión 2.0.</span>
    </section>`;
  }

  /* ---------- Proyecto ---------- */
  function proyecto(UI) {
    const p = M().proyecto(UI.proyectoId);
    if (!p) return `<div class="empty">Ese proyecto ya no existe. <a href="#/proyectos">Ver proyectos</a></div>`;
    const ts = M().todas().filter(t => t.proyectoId === p.id);
    const act = ts.filter(t => M().activa(t)), hechas = ts.filter(t => tipoDe(t.estado) === 'hecho');
    const venc = act.filter(t => M().vencida(t)).length;
    const base = act.length + hechas.length;
    const avance = base ? Math.round(hechas.length / base * 100) : 0;
    const keys = ESTADOS.map(x => x[0]);
    const conteos = conteoPor(ts, keys);
    const h = U.hoy();
    const diasFin = p.fin ? U.diffDias(h, p.fin) : null;
    const fila = t => `<div class="prow ${tipoDe(t.estado) === 'hecho' ? 'done' : ''}">${V.checkBtn(t)}<div class="body"><button class="ttl" data-a="abrir" data-id="${t.id}">${e(t.titulo)}</button>
      <div class="meta">${t.fecha && M().activa(t) ? `<span class="${M().vencida(t) ? 'late' : ''}">${e(U.fRelativa(t.fecha))}</span>` : ''}${tipoDe(t.estado) === 'hecho' ? `<span>Hecha ${e(U.fCorta(U.dateOfTs(t.completada)))}</span>` : ''}${t.subtareas.length ? `<span class="m">${ic('sub', 's14')}${t.subtareas.filter(s => s.hecha).length}/${t.subtareas.length}</span>` : ''}${t.prioridad === 'alta' ? '<span class="prio-alta">Alta</span>' : ''}${t.estado === 'espera' && t.espera?.persona ? `<span class="m">${ic('clock', 's14')}${e(t.espera.persona)}</span>` : ''}</div></div></div>`;
    const grupos = ESTADOS.map(([k, l]) => {
      let lista = ts.filter(t => t.estado === k).sort((a, b) => (a.fecha || '9').localeCompare(b.fecha || '9'));
      if (!lista.length) return '';
      let mas = '';
      if (tipoDe(k) === 'hecho') { lista = lista.sort((a, b) => (b.completada || '').localeCompare(a.completada || '')); if (!UI.pHechasTodas && lista.length > 5) { mas = `<button class="btn link sm" data-a="pHechasTodas">Ver las ${lista.length} hechas</button>`; lista = lista.slice(0, 5); } }
      return `<div class="pgrupo"><div class="sec-title" style="margin:6px 0 2px"><span class="sw" style="background:${colorDe(k)}"></span>${e(l)}<span class="n">${ts.filter(t => t.estado === k).length}</span></div>${lista.map(fila).join('')}${mas}</div>`;
    }).join('');
    const notas = p.notas.slice().reverse();
    const campo = (k, l, tipo = 'text', ph = '') => `<div class="p"><label class="lbl" for="p-${k}">${l}</label><input id="p-${k}" class="inp" type="${tipo}" value="${e(p[k] || '')}" placeholder="${e(ph)}" data-ch="pSet" data-k="${k}"></div>`;
    const esCorreo = s => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s || '');
    return `<a href="#/proyectos" class="small" style="display:inline-flex;align-items:center;gap:6px;font-weight:600;text-decoration:none">${ic('back', 's16')}Proyectos</a>
    <div class="head"><div style="flex:1 1 360px;min-width:0;display:flex;flex-direction:column;gap:6px">
      <div class="meta"><span class="sw" style="background:${e(p.color)};width:14px;height:14px;border-radius:4px"></span><b>${p.id}</b>${p.fijado ? `<span class="m">${ic('pin', 's14')}Fijado</span>` : ''}</div>
      <label class="sr" for="p-nombre">Nombre del proyecto</label><input id="p-nombre" class="title-inp" value="${e(p.nombre)}" data-ch="pSet" data-k="nombre"></div>
      <div class="tools"><button class="btn" data-a="pTablero" data-id="${p.id}">${ic('board', 's16')}Ver en tablero</button><button class="btn ${p.fijado ? 'on' : ''}" data-a="proyFijar" data-id="${p.id}">${ic('pin', 's16')}${p.fijado ? 'Fijado' : 'Fijar'}</button></div></div>
    <div class="kpis">
      <div class="kpi"><span class="lab">Avance</span><b>${avance}%</b><div class="bar"><div style="width:${avance}%"></div></div><span class="muted small">${hechas.length} de ${base} tareas</span></div>
      <div class="kpi"><span class="lab">Activas</span><b>${act.length}</b><span class="muted small">${act.filter(t => t.estado === 'espera').length} en espera</span></div>
      <div class="kpi ${venc ? 'alerta' : ''}"><span class="lab">Vencidas</span><b>${venc}</b><span class="muted small">${venc ? 'requieren atención' : 'todo en tiempo'}</span></div>
      <div class="kpi"><span class="lab">Fechas</span><b style="font-size:17px">${p.inicio ? e(U.fCorta(p.inicio)) : '—'} → ${p.fin ? e(U.fCorta(p.fin)) : '—'}</b><span class="muted small ${diasFin != null && diasFin < 0 ? 'late' : ''}">${diasFin == null ? 'Sin fecha de fin' : diasFin < 0 ? `Venció hace ${-diasFin} días` : diasFin === 0 ? 'Termina hoy' : `Faltan ${diasFin} días`}</span></div>
    </div>
    <div class="cols2"><div class="col-main" style="gap:14px">
      <section class="card"><h2>Estado de las tareas</h2>${barraEstados(conteos, ts.length)}${ts.length ? leyenda(conteos, ts.length) : '<span class="muted small">Aún no hay tareas en este proyecto.</span>'}</section>
      <section class="card"><div style="display:flex;align-items:center;gap:10px"><h2>Tareas</h2><span class="muted small">${ts.length}</span></div>
        <div class="addrow" style="border-style:solid">${ic('plus', 's16')}<label class="sr" for="p-tarea">Nueva tarea del proyecto</label><input id="p-tarea" data-enter="pTarea" data-id="${p.id}" enterkeyhint="done" placeholder="Nueva tarea del proyecto…  !alta @viernes" autocomplete="off"><button class="btn pri sm btn-enviar" style="display:inline-flex" data-a="enviarCampo" data-for="p-tarea">Agregar</button></div>
        ${grupos || '<span class="muted small">Sin tareas todavía.</span>'}</section>
      <section class="card"><div style="display:flex;align-items:center;gap:10px"><h2>${ic('lightbulb', 's16')} Notas rápidas</h2><span class="muted small">ideas, acuerdos, pendientes por definir</span></div>
        <div style="display:flex;gap:8px;align-items:flex-start"><label class="sr" for="p-nota">Nueva nota</label><textarea id="p-nota" class="inp" rows="2" data-ctrlenter="pNota" data-id="${p.id}" placeholder="Anota algo del proyecto…"></textarea><button class="btn pri" data-a="pNota" data-id="${p.id}">Guardar</button></div>
        <ul class="pnotas">${notas.map(n => { const t = n.tareaId ? M().get(n.tareaId) : null; return `<li class="${n.tareaId ? 'conv' : ''}"><div class="tx">${U.linkify(n.texto)}</div>
          <div class="meta"><span>${e(U.fTs(n.ts))}</span>${n.tareaId ? `<button class="btn link sm" style="padding:0" data-a="abrir" data-id="${n.tareaId}">${ic('check', 's14')} Convertida en ${n.tareaId}${t ? ' · ' + e(nombreEst(t.estado)) : ''}</button>` : `<button class="btn sm" data-a="pNotaTarea" data-id="${p.id}" data-v="${n.id}">${ic('arrow', 's14')}Convertir en tarea</button>`}
          <button class="iconbtn del" data-a="pNotaQuitar" data-id="${p.id}" data-v="${n.id}" aria-label="Eliminar nota">${ic('x', 's14')}</button></div></li>`; }).join('') || '<li class="muted small">Sin notas. Úsalas para ideas que todavía no son tareas.</li>'}</ul></section>
    </div>
    <aside>
      <section class="card"><h2>Detalles</h2><div class="props">
        <div class="p"><label class="lbl" for="p-estadoP">Estado del proyecto</label><select id="p-estadoP" class="inp" data-ch="pSet" data-k="estadoP">${ESTADOS_PROY.map(([k, l]) => `<option value="${k}" ${p.estadoP === k ? 'selected' : ''}>${l}</option>`).join('')}</select></div>
        <div class="grid2" style="gap:8px">${campo('inicio', 'Inicio', 'date')}${campo('fin', 'Fin', 'date')}</div>
        ${campo('solicitante', 'Solicitado por', 'text', 'Quién lo pidió')}
        ${campo('responsable', 'Se entrega a / responsable', 'text', 'A quién se le entrega')}
        <div class="p"><label class="lbl" for="p-descripcion">Descripción</label><textarea id="p-descripcion" class="inp" rows="4" data-ch="pSet" data-k="descripcion" placeholder="Objetivo, alcance, enlaces…">${e(p.descripcion || '')}</textarea></div>
      </div></section>
      <section class="card"><h2>${ic('user', 's16')} Directorio</h2><span class="muted small">Con quién acercarte para temas técnicos, funcionales, etc.</span>
        ${p.contactos.map(c => `<div class="contacto"><div class="c-top"><label class="sr" for="c-n-${c.id}">Nombre</label><input id="c-n-${c.id}" class="cinp b" value="${e(c.nombre)}" placeholder="Nombre" data-ch="pContactoSet" data-id="${p.id}" data-v="${c.id}" data-k="nombre">
            <button class="iconbtn del" data-a="pContactoQuitar" data-id="${p.id}" data-v="${c.id}" aria-label="Eliminar contacto">${ic('x', 's14')}</button></div>
          <div class="c-top"><label class="sr" for="c-r-${c.id}">Rol</label><select id="c-r-${c.id}" class="cinp rol" data-ch="pContactoSet" data-id="${p.id}" data-v="${c.id}" data-k="rol">${ROLES.map(r => `<option ${c.rol === r ? 'selected' : ''}>${r}</option>`).join('')}</select>
          <label class="sr" for="c-t-${c.id}">Para qué acudir</label><input id="c-t-${c.id}" class="cinp" value="${e(c.tema)}" placeholder="Para qué acudir (ej. accesos a OIC)" data-ch="pContactoSet" data-id="${p.id}" data-v="${c.id}" data-k="tema"></div>
          <div style="display:flex;align-items:center;gap:4px">${esCorreo(c.contacto) ? `<a class="iconbtn" href="mailto:${e(c.contacto)}" aria-label="Enviar correo">${ic('mail', 's16')}</a>` : ''}<label class="sr" for="c-c-${c.id}">Contacto</label><input id="c-c-${c.id}" class="cinp" value="${e(c.contacto)}" placeholder="Correo, teléfono o Teams" data-ch="pContactoSet" data-id="${p.id}" data-v="${c.id}" data-k="contacto"></div></div>`).join('')}
        <div class="contacto nuevo"><div class="c-top"><label class="sr" for="pc-nombre">Nombre</label><input id="pc-nombre" class="cinp b" placeholder="Nombre" data-enter="pContactoAgregar" data-id="${p.id}"><label class="sr" for="pc-rol">Rol</label><select id="pc-rol" class="cinp rol">${ROLES.map(r => `<option>${r}</option>`).join('')}</select></div>
          <label class="sr" for="pc-tema">Para qué acudir</label><input id="pc-tema" class="cinp" placeholder="Para qué acudir" data-enter="pContactoAgregar" data-id="${p.id}">
          <label class="sr" for="pc-contacto">Contacto</label><input id="pc-contacto" class="cinp" placeholder="Correo, teléfono o Teams" data-enter="pContactoAgregar" data-id="${p.id}">
          <button class="btn sm" style="align-self:flex-start" data-a="pContactoAgregar" data-id="${p.id}">${ic('plus', 's16')}Agregar contacto</button></div>
      </section>
    </aside></div>`;
  }

  /* ---------- Métricas ---------- */
  function semanaDe(f) { return U.lunesDe(f); }
  function metricas(UI) {
    const pasa = t => !UI.proyectos.size || UI.proyectos.has(t.proyectoId || '');
    const ts = M().tareas().filter(pasa), todas = M().todas().filter(pasa);
    const h = U.hoy();
    const act = ts.filter(t => M().activa(t));
    const porIniciar = ts.filter(t => t.estado === 'bandeja' || t.estado === 'porhacer').length;
    const enProceso = ts.filter(t => tipoDe(t.estado) === 'activo' && t.estado !== 'porhacer').length;
    const espera = ts.filter(t => tipoDe(t.estado) === 'espera').length;
    const venc = act.filter(t => M().vencida(t));
    const mesIni = h.slice(0, 8) + '01';
    const dm = U.parse(h); const mesAntIni = U.iso(new Date(dm.getFullYear(), dm.getMonth() - 1, 1)); const mesAntFin = U.addDias(mesIni, -1);
    const diaMes = +h.slice(8);
    const mesAntMismoDia = U.iso(new Date(dm.getFullYear(), dm.getMonth() - 1, Math.min(diaMes, +mesAntFin.slice(8))));
    const cerr = todas.filter(t => tipoDe(t.estado) === 'hecho' && t.completada);
    const compMes = cerr.filter(t => U.dateOfTs(t.completada) >= mesIni).length;
    const compAnt = cerr.filter(t => { const f = U.dateOfTs(t.completada); return f >= mesAntIni && f <= mesAntMismoDia; }).length;
    const delta = compMes - compAnt;

    // Distribución por estado (todo lo no terminado)
    const keysAbiertos = ESTADOS.map(x => x[0]).filter(k => tipoDe(k) !== 'hecho');
    const abiertas = ts.filter(t => tipoDe(t.estado) !== 'hecho');
    const cDist = conteoPor(abiertas, keysAbiertos);

    // Por proyecto (activas)
    const keysAct = ESTADOS.map(x => x[0]).filter(k => !['hecho', 'parking'].includes(tipoDe(k)));
    const grupos = new Map();
    for (const t of act) { const k = t.proyectoId || ''; if (!grupos.has(k)) grupos.set(k, []); grupos.get(k).push(t); }
    let filasP = [...grupos.entries()].map(([pid, l]) => ({ pid, l, n: l.length })).sort((a, b) => b.n - a.n);
    const otros = filasP.slice(12); filasP = filasP.slice(0, 12);
    const maxP = Math.max(1, ...filasP.map(x => x.n));
    const proyHtml = filasP.map(({ pid, l, n }) => { const p = M().proyecto(pid); const c = conteoPor(l, keysAct);
      return `<div class="prow-m"><${p ? `a href="#/proyecto/${p.id}"` : 'span'} class="pn" title="${e(p?.nombre || 'Sin proyecto')}"><span class="sw" style="background:${e(p?.color || '#A3A7B1')}"></span>${e(p?.nombre || 'Sin proyecto')}</${p ? 'a' : 'span'}>
        <div class="pb"><div style="width:${n / maxP * 100}%">${barraEstados(c, n, 12)}</div></div><b class="pv">${n}</b></div>`; }).join('');

    // Completadas por semana (12 semanas)
    const lun = semanaDe(h); const semanas = [];
    for (let i = 11; i >= 0; i--) { const ini = U.addDias(lun, -7 * i); const fin = U.addDias(ini, 6); semanas.push({ ini, n: cerr.filter(t => { const f = U.dateOfTs(t.completada); return f >= ini && f <= fin; }).length }); }
    const maxS = Math.max(1, ...semanas.map(s => s.n));
    const prom = semanas.slice(0, 11).reduce((a, s) => a + s.n, 0) / 11;
    const W = 640, H = 190, pad = 28, bw = (W - pad) / 12;
    const yb = H - 26;
    const svg = `<svg viewBox="0 0 ${W} ${H}" class="chart" role="img" aria-label="Tareas completadas por semana, últimas 12 semanas">
      ${[...new Set([0, Math.round(maxS / 2), maxS])].map(v => { const y = yb - v / maxS * (yb - 18); return `<line x1="${pad}" x2="${W}" y1="${y}" y2="${y}" class="grid"/><text x="${pad - 6}" y="${y + 4}" class="ax" text-anchor="end">${v}</text>`; }).join('')}
      ${semanas.map((s, i) => { const hh = s.n / maxS * (yb - 18); const x = pad + i * bw + bw * 0.18; const w = bw * 0.64; const actual = i === 11;
        return `<g><title>Semana del ${U.fCorta(s.ini)}: ${s.n} completadas${actual ? ' (en curso)' : ''}</title>
        <rect x="${pad + i * bw}" y="0" width="${bw}" height="${H}" fill="transparent"/>
        ${s.n ? `<path d="M${x},${yb} v${-Math.max(hh - 4, 0)} q0,-4 4,-4 h${w - 8} q4,0 4,4 v${Math.max(hh - 4, 0)} z" class="${actual ? 'b-act' : 'b'}"/>` : ''}
        ${s.n && (actual || s.n === maxS) ? `<text x="${x + w / 2}" y="${yb - hh - 6}" text-anchor="middle" class="vl">${s.n}</text>` : ''}
        ${i % 2 === 1 || actual ? `<text x="${x + w / 2}" y="${H - 8}" text-anchor="middle" class="ax">${actual ? 'Esta sem.' : U.fCorta(s.ini)}</text>` : ''}</g>`; }).join('')}
      <line x1="${pad}" x2="${W}" y1="${yb}" y2="${yb}" class="base"/></svg>`;

    const esp = ts.filter(t => tipoDe(t.estado) === 'espera').sort((a, b) => (a.espera?.desde || '').localeCompare(b.espera?.desde || '')).slice(0, 5);
    const est = M().estancadas().filter(pasa).length;
    const sinFecha = act.filter(t => !t.fecha && t.estado !== 'bandeja').length;
    const items = D().plan.items.map(M().get).filter(Boolean); const hechasHoy = items.filter(t => tipoDe(t.estado) === 'hecho').length;
    const kpi = (lab, n, sub, cls = '', href = '') => `<${href ? `a href="${href}"` : 'div'} class="kpi ${cls}"><span class="lab">${lab}</span><b>${n}</b><span class="muted small">${sub}</span></${href ? 'a' : 'div'}>`;

    const hechasTot = ts.filter(t => tipoDe(t.estado) === 'hecho').length;
    const pctGen = hechasTot + act.length ? hechasTot / (hechasTot + act.length) * 100 : 0;
    const hora = new Date().getHours();
    const saludo = hora < 12 ? 'Buenos días' : hora < 19 ? 'Buenas tardes' : 'Buenas noches';
    const enDiaPend = items.length - hechasHoy;
    return `<section class="hero-agua"><canvas class="agua" aria-hidden="true"></canvas>
      <div class="hero-txt"><span class="kicker">Métricas · ${e(U.fLarga(h))}${UI.proyectos.size ? ` · ${UI.proyectos.size} ${UI.proyectos.size === 1 ? 'proyecto' : 'proyectos'}` : ''}</span>
        <h1>${saludo}</h1>
        <p>Tienes <b>${act.length}</b> ${act.length === 1 ? 'tarea activa' : 'tareas activas'}${venc.length ? `, <b>${venc.length}</b> ${venc.length === 1 ? 'vencida' : 'vencidas'}` : ''} y <b>${enDiaPend}</b> ${enDiaPend === 1 ? 'pendiente' : 'pendientes'} en tu día. Este mes llevas <b>${compMes}</b> ${compMes === 1 ? 'completada' : 'completadas'}.</p>
        <span class="hint-agua">Pasa el cursor o el dedo sobre el agua</span></div>
      <div class="hero-ring">${Efectos.anillo(pctGen, { tam: 156, grosor: 13, id: 'general', etiqueta: 'finalizadas', sub: `${hechasTot} de ${hechasTot + act.length}`, claro: true })}</div></section>
    <div class="filters">${V.filtroProyectos(UI)}</div>
    <div class="kpis">
      ${kpi('Activas', act.length, 'sin contar hechas ni Parking Lot', 'hero', '#/tablero')}
      ${kpi('Por iniciar', porIniciar, `${nombreEst('bandeja')} + ${nombreEst('porhacer')}`)}
      ${kpi('En proceso', enProceso, `${nombreEst('encurso')} y estados propios`)}
      ${kpi(nombreEst('espera'), espera, 'dependen de alguien', '', '#/espera')}
      ${kpi('Vencidas', venc.length, venc.length ? 'requieren atención' : 'todo en tiempo', venc.length ? 'alerta' : '')}
      ${kpi('Completadas este mes', compMes, `${delta === 0 ? 'igual que' : delta > 0 ? `+${delta} vs` : `${delta} vs`} el mes pasado a esta fecha`, delta > 0 ? 'bien' : '')}
    </div>
    <div class="cols2"><div class="col-main" style="gap:14px">
      <section class="card"><h2>Tareas abiertas por estado <span class="muted small" style="font-weight:400">· ${abiertas.length}</span></h2>${barraEstados(cDist, abiertas.length, 22)}${abiertas.length ? leyenda(cDist, abiertas.length) : ''}</section>
      <section class="card"><h2>Tareas activas por proyecto</h2>${proyHtml || '<span class="muted small">Sin tareas activas.</span>'}
        ${otros.length ? `<span class="muted small">Y ${otros.length} proyectos más con ${otros.reduce((a, x) => a + x.n, 0)} tareas.</span>` : ''}
        ${filasP.length ? `<div class="leyenda">${keysAct.map(k => `<span class="li"><span class="sw" style="background:${colorDe(k)}"></span>${e(nombreEst(k))}</span>`).join('')}</div>` : ''}</section>
      <section class="card"><h2>Completadas por semana <span class="muted small" style="font-weight:400">· últimas 12 semanas · promedio ${prom.toFixed(1)} por semana</span></h2>${svg}</section>
    </div>
    <aside>
      <section class="card"><h2>Mi día</h2><div><span style="font-size:28px;font-weight:700">${hechasHoy}</span> <span class="muted">de ${items.length} completadas hoy</span></div><div class="bar"><div style="width:${items.length ? Math.round(hechasHoy / items.length * 100) : 0}%"></div></div></section>
      <section class="card" ${venc.length ? 'style="border-color:#F0C4BF"' : ''}><h2>${ic('alert', 's16')} Vencidas</h2>${venc.sort((a, b) => a.fecha.localeCompare(b.fecha)).slice(0, 6).map(t => `<div class="mrow"><button class="ttl" data-a="abrir" data-id="${t.id}">${e(t.titulo)}</button><span class="late small">${e(U.fRelativa(t.fecha))}</span></div>`).join('') || '<span class="muted small">Ninguna. ✓</span>'}${venc.length > 6 ? `<span class="muted small">y ${venc.length - 6} más</span>` : ''}</section>
      <section class="card"><h2>${ic('clock', 's16')} Esperando más tiempo</h2>${esp.map(t => `<div class="mrow"><button class="ttl" data-a="abrir" data-id="${t.id}">${e(t.titulo)}</button><span class="muted small">${e(t.espera?.persona || '')} · ${U.diffDias(t.espera?.desde || h, h)} d</span></div>`).join('') || '<span class="muted small">No estás esperando a nadie.</span>'}</section>
      <section class="card"><h2>Salud del tablero</h2>
        <div class="mrow"><span>Estancadas (+${D().config.diasEstancada} días sin movimiento)</span>${est ? `<button class="btn link sm" style="padding:0" data-a="verEstancadas">${est}</button>` : '<b>0</b>'}</div>
        <div class="mrow"><span>Activas sin fecha</span><b>${sinFecha}</b></div>
        <div class="mrow"><span>En ${e(nombreEst('bandeja'))} sin clasificar</span><a href="#/bandeja"><b>${ts.filter(t => t.estado === 'bandeja').length}</b></a></div>
        <div class="mrow"><span>En ${e(nombreEst('parking'))}</span><a href="#/parking"><b>${ts.filter(t => t.estado === 'parking').length}</b></a></div></section>
    </aside></div>`;
  }

  return { config, proyecto, metricas, ESTADOS_PROY };
})();
