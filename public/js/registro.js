const form=document.getElementById('registroForm');
const mensaje=document.getElementById('mensaje');
function mostrar(texto,error=false){mensaje.textContent=texto;mensaje.className='message '+(error?'error':'');}
form.addEventListener('submit',async e=>{
 e.preventDefault();
 const body={paterno:paterno.value,materno:materno.value,nombres:nombres.value,ci:ci.value,telefono:telefono.value,correo:correo.value,password:password.value,rol:rol.value};
 try{
  const r=await fetch('/api/auth/register',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});
  const data=await r.json();
  if(!r.ok||!data.ok) throw new Error(data.mensaje||'No se pudo registrar');
  mostrar('Usuario registrado correctamente. Redirigiendo al login...');
  form.reset();
  setTimeout(()=>location.href='/',1500);
 }catch(err){mostrar(err.message,true);}
});