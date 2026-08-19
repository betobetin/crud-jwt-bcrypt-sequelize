const token=localStorage.getItem('token');
const usuario=JSON.parse(localStorage.getItem('usuario')||'null');
if(!token||!usuario) location.href='/';
const headers={'Authorization':`Bearer ${token}`,'Content-Type':'application/json'};
const msg=document.getElementById('mensaje');
function mostrar(t,error=false){msg.textContent=t;msg.className='message '+(error?'error':'');setTimeout(()=>msg.className='message hidden',3500);}
function cerrar(){localStorage.clear();location.href='/';}
document.getElementById('logoutBtn').onclick=cerrar;
document.getElementById('welcome').textContent=`Bienvenido, ${usuario.nombres} ${usuario.paterno}`;
document.getElementById('userBadge').textContent=`${usuario.rol} · ${usuario.correo}`;
document.getElementById('rolUsuario').textContent=usuario.rol;
document.getElementById('correoUsuario').textContent=usuario.correo;
document.querySelectorAll('.nav-item').forEach(btn=>btn.onclick=()=>{
 document.querySelectorAll('.nav-item').forEach(x=>x.classList.remove('active'));btn.classList.add('active');
 const sec=btn.dataset.section;
 document.getElementById('dashboardSection').classList.toggle('hidden',sec!=='dashboard');
 document.getElementById('usuariosSection').classList.toggle('hidden',sec!=='usuarios');
 document.getElementById('pageTitle').textContent=sec==='usuarios'?'Usuarios':'Dashboard';
 if(sec==='usuarios') cargarUsuarios();
});
async function cargarUsuarios(){
 const body=document.getElementById('usuariosBody');body.innerHTML='<tr><td colspan="7">Cargando...</td></tr>';
 try{
  const r=await fetch('/api/users',{headers});const data=await r.json();
  if(r.status===401||r.status===403){cerrar();return}
  if(!r.ok||!data.ok) throw new Error(data.mensaje||'Error al obtener usuarios');
  document.getElementById('totalUsuarios').textContent=data.total;
  body.innerHTML=data.usuarios.map(u=>`<tr>
   <td>${u.id}</td><td>${u.nombres||''} ${u.paterno||''} ${u.materno||''}</td><td>${u.ci||''}</td>
   <td>${u.telefono||''}</td><td>${u.correo||''}</td><td>${u.rol||'user'}</td>
   <td><button class="action edit" onclick='editar(${JSON.stringify(u)})'>Editar</button>
   <button class="action info" onclick='abrirComplementarios(${u.id}, ${JSON.stringify((u.nombres||'')+' '+(u.paterno||''))})'>Complementarios</button>
   <button class="action pdf" onclick='descargarPDF(${u.id})'>PDF</button>
   <button class="action delete" onclick='eliminar(${u.id})'>Eliminar</button></td></tr>`).join('');
 }catch(e){body.innerHTML=`<tr><td colspan="7">${e.message}</td></tr>`;mostrar(e.message,true)}
}
window.editar=function(u){
 document.getElementById('editId').value=u.id;document.getElementById('editPaterno').value=u.paterno||'';
 document.getElementById('editMaterno').value=u.materno||'';document.getElementById('editNombres').value=u.nombres||'';
 document.getElementById('editCi').value=u.ci||'';document.getElementById('editTelefono').value=u.telefono||'';
 document.getElementById('editCorreo').value=u.correo||'';document.getElementById('editRol').value=u.rol||'user';
 document.getElementById('editPassword').value='';document.getElementById('modal').classList.remove('hidden');
};
document.getElementById('closeModal').onclick=()=>document.getElementById('modal').classList.add('hidden');
document.getElementById('refreshBtn').onclick=cargarUsuarios;
document.getElementById('editarForm').onsubmit=async e=>{
 e.preventDefault();const id=editId.value;
 const body={paterno:editPaterno.value,materno:editMaterno.value,nombres:editNombres.value,ci:editCi.value,telefono:editTelefono.value,correo:editCorreo.value,rol:editRol.value};
 if(editPassword.value) body.password=editPassword.value;
 try{
  const r=await fetch(`/api/users/${id}`,{method:'PUT',headers,body:JSON.stringify(body)});const data=await r.json();
  if(!r.ok||!data.ok) throw new Error(data.mensaje||'No se pudo actualizar');
  document.getElementById('modal').classList.add('hidden');mostrar('Usuario actualizado');cargarUsuarios();
 }catch(e){mostrar(e.message,true)}
};
window.eliminar=async function(id){
 if(!confirm('¿Deseas eliminar este usuario?')) return;
 try{
  const r=await fetch(`/api/users/${id}`,{method:'DELETE',headers});const data=await r.json();
  if(!r.ok||!data.ok) throw new Error(data.mensaje||'No se pudo eliminar');
  mostrar('Usuario eliminado');cargarUsuarios();
 }catch(e){mostrar(e.message,true)}
};

// ---- Datos complementarios (edad, ci, direccion, departamento, municipio) ----
document.getElementById('closeModalComplementarios').onclick=()=>document.getElementById('modalComplementarios').classList.add('hidden');

window.abrirComplementarios=async function(usuarioId,nombreCompleto){
 document.getElementById('compUsuarioId').value=usuarioId;
 document.getElementById('compUsuarioLabel').textContent=nombreCompleto;
 // Limpiar el formulario antes de intentar cargar datos existentes
 ['compEdad','compCi','compDireccion','compDepartamento','compMunicipio'].forEach(id=>document.getElementById(id).value='');
 try{
  const r=await fetch(`/api/complementarios/${usuarioId}`,{headers});
  if(r.status===404){
   // El usuario aún no tiene datos complementarios: formulario queda vacío para crearlos
  }else{
   const data=await r.json();
   if(r.ok&&data.ok&&data.complementario){
    const c=data.complementario;
    document.getElementById('compEdad').value=c.edad??'';
    document.getElementById('compCi').value=c.ci??'';
    document.getElementById('compDireccion').value=c.direccion??'';
    document.getElementById('compDepartamento').value=c.departamento??'';
    document.getElementById('compMunicipio').value=c.municipio??'';
   }
  }
 }catch(e){/* si falla la carga, se deja el formulario vacío para crear */}
 document.getElementById('modalComplementarios').classList.remove('hidden');
};

document.getElementById('complementariosForm').onsubmit=async e=>{
 e.preventDefault();
 const usuarioId=document.getElementById('compUsuarioId').value;
 const body={
  edad:Number(document.getElementById('compEdad').value),
  ci:document.getElementById('compCi').value,
  direccion:document.getElementById('compDireccion').value,
  departamento:document.getElementById('compDepartamento').value,
  municipio:document.getElementById('compMunicipio').value,
 };
 try{
  // PUT hace upsert: si no existían datos complementarios los crea, si ya existían los actualiza
  const r=await fetch(`/api/complementarios/${usuarioId}`,{method:'PUT',headers,body:JSON.stringify(body)});
  const data=await r.json();
  if(!r.ok||!data.ok) throw new Error(data.mensaje||'No se pudieron guardar los datos complementarios');
  document.getElementById('modalComplementarios').classList.add('hidden');
  mostrar('Datos complementarios guardados');
 }catch(e){mostrar(e.message,true)}
};

// ---- Descarga de PDF (usuario + datos complementarios) ----
window.descargarPDF=async function(usuarioId){
 try{
  const r=await fetch(`/api/users/${usuarioId}/pdf`,{headers:{'Authorization':`Bearer ${token}`}});
  if(!r.ok){
   const data=await r.json().catch(()=>({}));
   throw new Error(data.mensaje||'No se pudo generar el PDF');
  }
  const blob=await r.blob();
  const url=window.URL.createObjectURL(blob);
  const a=document.createElement('a');
  a.href=url;a.download=`ficha_usuario_${usuarioId}.pdf`;
  document.body.appendChild(a);a.click();a.remove();
  window.URL.revokeObjectURL(url);
 }catch(e){mostrar(e.message,true)}
};

cargarUsuarios();