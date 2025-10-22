// ==== Datos simulados ====
const proyectos = [
  {id:1, titulo:'Rediseño de Sitio Web', fecha:'2025-11-15', estado:'Activo', total:12, done:8, miembros:['AG','MR','LS']},
  {id:2, titulo:'Aplicación Móvil', fecha:'2025-12-20', estado:'Activo', total:20, done:8, miembros:['CL','JM']},
  {id:3, titulo:'Sistema de Gestión', fecha:'2026-01-30', estado:'Pendiente', total:8, done:1, miembros:['AG','CL']},
  {id:4, titulo:'Migración de Base de Datos', fecha:'2025-10-10', estado:'Completado', total:15, done:15, miembros:['JM','DR']},
];

const tareas = [
  {id:11, titulo:'Revisar contenido', prj:1, prioridad:'media', estado:'pendiente', asignados:['AG','MR']},
  {id:12, titulo:'Rediseño de Sitio Web', prj:1, prioridad:'media', estado:'pendiente', asignados:['MR','LS']},
  {id:13, titulo:'Testing inicial', prj:2, prioridad:'baja', estado:'pendiente', asignados:['PF']},
  {id:14, titulo:'Desarrollar homepage', prj:1, prioridad:'alta', estado:'progreso', asignados:['LS']},
  {id:15, titulo:'Configurar backend', prj:2, prioridad:'alta', estado:'progreso', asignados:['CL','JM']},
  {id:16, titulo:'Diseñar wireframes', prj:1, prioridad:'alta', estado:'hecha', asignados:['MR']},
];

const personas = [
  {id:'AG', nombre:'Ana García', rol:'Desarrollo'},
  {id:'CL', nombre:'Carlos López', rol:'Desarrollo'},
  {id:'MR', nombre:'María Rodríguez', rol:'Diseño'},
  {id:'JM', nombre:'Juan Martínez', rol:'Backend'},
  {id:'LS', nombre:'Laura Sánchez', rol:'Frontend'},
  {id:'PF', nombre:'Pedro Fernández', rol:'QA'},
  {id:'ST', nombre:'Sofía Torres', rol:'Diseño'},
  {id:'DR', nombre:'Diego Ramírez', rol:'DevOps'},
];

// ==== Utilidades ====
const qs = s=>document.querySelector(s);
const qsa = s=>[...document.querySelectorAll(s)];
const fmtPct = (d,t)=> Math.round((d/t)*100);
const avatar = ini=>`<div class="avatar" title="${ini}">${ini}</div>`;
const progress = (d,t)=>{const p=Math.min(100,fmtPct(d,t));return `<div class="bar" aria-label="${p}% completado"><span style="width:${p}%"></span></div>`};

// ==== Render ====
function renderDashboard(){
  const active = proyectos.filter(p=>p.estado!=='Completado');
  qs('#kpi-proyectos').firstChild.nodeValue = active.length;
  qs('#kpi-completadas').firstChild.nodeValue = tareas.filter(t=>t.estado==='hecha').length;
  const cont = qs('#dash-projects');
  cont.innerHTML = '';
  active.slice(0,2).forEach(p=>{
    const card = document.createElement('div');
    card.className='panel project-card';
    card.innerHTML = `
      <div>
        <div class="muted">${p.fecha}</div>
        <div style="font-weight:700">${p.titulo}</div>
      </div>
      <div><span class="chip">${p.estado}</span></div>
      <div class="muted">${p.done} / ${p.total} tareas</div>
      ${progress(p.done,p.total)}
      <div class="avatars">${p.miembros.map(avatar).join('')}</div>
    `;
    cont.appendChild(card);
  });
}

function projectCard(p){
  const pct = fmtPct(p.done,p.total);
  return `
    <div class="panel project-card" data-id="${p.id}">
      <div class="muted">${p.fecha}</div>
      <div style="display:flex;justify-content:space-between;align-items:center">
        <div style="font-weight:700">${p.titulo}</div>
        <button class="btn btn-kebab" title="Opciones">⋮</button>
      </div>
      <div><span class="chip">${p.estado}</span></div>
      <div class="muted">${p.done} / ${p.total} tareas <span style="float:right">${pct}%</span></div>
      ${progress(p.done,p.total)}
      <div class="avatars">${p.miembros.map(avatar).join('')}</div>
    </div>`;
}

function renderProyectos(list = proyectos){
  const grid = qs('#grid-proyectos');
  grid.innerHTML = list.map(projectCard).join('');
}

function renderTareas(){
  const mk = t => `
    <div class="task" data-id="${t.id}">
      <div class="task-left">
        <input type="checkbox" ${t.estado==='hecha'?'checked':''} aria-label="Marcar hecha"/>
        <div>
          <div style="font-weight:600">${t.titulo} <span class="pill">${t.prioridad}</span></div>
          <div class="muted">${proyectos.find(p=>p.id===t.prj)?.titulo||''}</div>
        </div>
      </div>
      <div class="avatars">${t.asignados.map(avatar).join('')}</div>
    </div>`;

  qs('#list-pendientes').innerHTML = tareas.filter(t=>t.estado==='pendiente').map(mk).join('');
  qs('#list-progreso').innerHTML = tareas.filter(t=>t.estado==='progreso').map(mk).join('');
  qs('#list-completadas').innerHTML = tareas.filter(t=>t.estado==='hecha').map(mk).join('');
}

function renderEquipo(){
  const grid = qs('#grid-equipo');
  grid.innerHTML = personas.map(p=>`
    <div class="member">
      <div class="avatars">${avatar(p.id)}</div>
      <h4>${p.nombre}</h4>
      <div class="pill">${p.rol}</div>
      <div style="margin-top:12px"><button class="btn" data-mail="${p.nombre} <${p.id.toLowerCase()}@acme.co>">Contactar</button></div>
    </div>`).join('');
}

// ==== Navegación ====
function show(view){
  qsa('[id^=view-]').forEach(v=>v.classList.add('hidden'));
  qs('#view-'+view).classList.remove('hidden');
  qsa('.nav-item').forEach(a=>a.classList.toggle('active', a.dataset.view===view));
}

qsa('.nav-item').forEach(a=>a.addEventListener('click',()=>{ show(a.dataset.view); }));

// ==== Búsqueda ====
qs('#searchBox').addEventListener('input', e =>{
  const q = e.target.value.toLowerCase().trim();
  const filtered = proyectos.filter(p => p.titulo.toLowerCase().includes(q));
  renderProyectos(filtered);
  if(q){
    const ids = new Set(filtered.map(p=>p.id));
    const filteredTasks = tareas.filter(t=> ids.has(t.prj));
    const renderSubset = list => list.filter(t=> ids.has(t.prj));
    const mk = t => `
      <div class="task">
        <div class="task-left">
          <input type="checkbox" ${t.estado==='hecha'?'checked':''}/>
          <div>
            <div style="font-weight:600">${t.titulo} <span class="pill">${t.prioridad}</span></div>
            <div class="muted">${proyectos.find(p=>p.id===t.prj)?.titulo||''}</div>
          </div>
        </div>
        <div class="avatars">${t.asignados.map(avatar).join('')}</div>
      </div>`;
    qs('#list-pendientes').innerHTML = renderSubset(filteredTasks.filter(t=>t.estado==='pendiente')).map(mk).join('');
    qs('#list-progreso').innerHTML = renderSubset(filteredTasks.filter(t=>t.estado==='progreso')).map(mk).join('');
    qs('#list-completadas').innerHTML = renderSubset(filteredTasks.filter(t=>t.estado==='hecha')).map(mk).join('');
  }else{ renderTareas(); }
});

// ==== Interacciones ====
document.addEventListener('change', (e)=>{
  if(e.target.matches('.task input[type="checkbox"]')){
    const card = e.target.closest('.task');
    const id = Number(card?.dataset.id);
    const t = tareas.find(x=>x.id===id);
    if(!t) return;
    t.estado = e.target.checked ? 'hecha' : 'pendiente';
    renderTareas(); renderDashboard();
  }
});

document.addEventListener('click', (e)=>{
  if(e.target.matches('.member .btn')){ alert('Abriría el correo a: '+ e.target.dataset.mail); }
});

function openModal(title, bodyHTML, cb){
  const dlg = document.querySelector('#modal');
  document.querySelector('#modal-title').textContent = title;
  document.querySelector('#modal-body').innerHTML = bodyHTML;
  dlg.returnValue='cancel';
  dlg.showModal();
  dlg.addEventListener('close', function onClose(){
    dlg.removeEventListener('close', onClose);
    cb && cb(dlg.returnValue==='ok');
  });
}

// Botones
const btnNuevoProyecto = document.querySelector('#btnNuevoProyecto');
if(btnNuevoProyecto){
  btnNuevoProyecto.addEventListener('click', ()=>{
    openModal('Nuevo Proyecto', `
      <label>Nombre<br><input id='np-nombre' style='width:100%;padding:8px;border-radius:8px;border:1px solid #22232b;background:#0c0c0f;color:white'></label>
      <label>Fecha límite<br><input id='np-fecha' type='date' style='width:100%;padding:8px;border-radius:8px;border:1px solid #22232b;background:#0c0c0f;color:white'></label>
    `, (ok)=>{
      if(!ok) return;
      const nombre = document.querySelector('#np-nombre').value.trim();
      const fecha = document.querySelector('#np-fecha').value || new Date().toISOString().slice(0,10);
      if(!nombre) return;
      proyectos.push({id:Date.now(), titulo:nombre, fecha, estado:'Activo', total:10, done:0, miembros:[]});
      renderProyectos(); renderDashboard();
    })
  });
}

const btnNuevaTarea = document.querySelector('#btnNuevaTarea');
if(btnNuevaTarea){
  btnNuevaTarea.addEventListener('click', ()=>{
    openModal('Nueva Tarea', `
      <label>Título<br><input id='nt-titulo' style='width:100%;padding:8px;border-radius:8px;border:1px solid #22232b;background:#0c0c0f;color:white'></label>
      <label>Proyecto<br>
        <select id='nt-prj' style='width:100%;padding:8px;border-radius:8px;border:1px solid #22232b;background:#0c0c0f;color:white'>
          ${proyectos.map(p=>`<option value='${p.id}'>${p.titulo}</option>`).join('')}
        </select>
      </label>
    `,(ok)=>{
      if(!ok) return;
      const titulo = document.querySelector('#nt-titulo').value.trim();
      const prj = Number(document.querySelector('#nt-prj').value);
      if(!titulo) return;
      tareas.push({id:Date.now(), titulo, prj, prioridad:'media', estado:'pendiente', asignados:[]});
      renderTareas(); renderDashboard();
    })
  });
}

const btnGuardarPerfil = document.querySelector('#btnGuardarPerfil');
if(btnGuardarPerfil){
  btnGuardarPerfil.addEventListener('click',()=>{
    const n = document.querySelector('#perfil-nombre').value||'Usuario';
    const e = document.querySelector('#perfil-email').value||'sin-email';
    alert('Perfil actualizado: '+n+' / '+e);
  });
}

const btnTema = document.querySelector('#btnTema');
if(btnTema){
  btnTema.addEventListener('click',()=>{
    document.documentElement.style.setProperty('--panel', '#101014');
    document.documentElement.style.setProperty('--panel-2', '#0e0e12');
    document.documentElement.style.setProperty('--chip', '#151519');
  });
}

const btnFiltrar = document.querySelector('#btnFiltrar');
if(btnFiltrar){
  btnFiltrar.addEventListener('click', ()=>{
    const estados = ['Todos','Activo','Pendiente','Completado'];
    const actual = prompt('Filtrar por estado (Todos/Activo/Pendiente/Completado):','Todos');
    const e = (actual||'').trim();
    if(!estados.includes(e)) return renderProyectos();
    renderProyectos(e==='Todos'? proyectos: proyectos.filter(p=>p.estado===e));
  });
}

// ==== Init ====
function init(){
  renderDashboard();
  renderProyectos();
  renderTareas();
  renderEquipo();
  show('dashboard');
}
init();
