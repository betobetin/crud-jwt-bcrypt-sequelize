const API='/api';
const form=document.getElementById('loginForm');
const mensaje=document.getElementById('mensaje');
function mostrar(texto,error=false){mensaje.textContent=texto;mensaje.className='message '+(error?'error':'');}
form.addEventListener('submit',async e=>{
 e.preventDefault();
 try{
  const r=await fetch(`${API}/auth/login`,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({correo:document.getElementById('correo').value,password:document.getElementById('password').value})});
  const data=await r.json();
  if(!r.ok||!data.ok) throw new Error(data.mensaje||'No se pudo iniciar sesión');
  localStorage.setItem('token',data.token);
  localStorage.setItem('usuario',JSON.stringify(data.usuario));
  location.href='/dashboard.html';
 }catch(err){mostrar(err.message,true);}
});