const API_URL = 'http://localhost:3000/api';
let usuarioActual = JSON.parse(localStorage.getItem('usuario')) || null;
let tokenActual = localStorage.getItem('token') || null; // Recuperamos el token guardado

function cambiarVista(vista) {
    document.getElementById('view-login').classList.add('hidden');
    document.getElementById('view-registro').classList.add('hidden');
    document.getElementById('view-dashboard').classList.add('hidden');

    if (vista === 'login') document.getElementById('view-login').classList.remove('hidden');
    if (vista === 'registro') document.getElementById('view-registro').classList.remove('hidden');
    if (vista === 'dashboard') {
        document.getElementById('view-dashboard').classList.remove('hidden');
        cargarTareas();
    }
}

async function ejecutarRegistro() {
    const correo = document.getElementById('reg-email').value;
    const contrasena = document.getElementById('reg-password').value;

    if (!correo || !contrasena) return alert('Rellena todos los campos.');

    try {
        const res = await fetch(`${API_URL}/registrar`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ correo, contrasena })
        });
        const data = await res.json();
        if (res.ok) {
            alert('¡Usuario creado con éxito!');
            cambiarVista('login');
        } else {
            alert(data.error);
        }
    } catch (e) { alert('Error de conexión'); }
}

async function ejecutarLogin() {
    const correo = document.getElementById('login-email').value;
    const contrasena = document.getElementById('login-password').value;

    try {
        const res = await fetch(`${API_URL}/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ correo, contrasena })
        });
        const data = await res.json();
        if (res.ok) {
            usuarioActual = data.usuario;
            tokenActual = data.token; 
            
            localStorage.setItem('usuario', JSON.stringify(usuarioActual));
            localStorage.setItem('token', tokenActual); 
            
            cambiarVista('dashboard');
        } else {
            alert(data.error);
        }
    } catch (e) { alert('Error de conexión'); }
}

async function cargarTareas() {
    try {
        const res = await fetch(`${API_URL}/tareas`, {
            method: 'GET',
            headers: { 
                'Authorization': `Bearer ${tokenActual}` 
            }
        });
        
        if (res.status === 401 || res.status === 403) {
            alert('Tu sesión ha expirado.');
            cerrarSesion();
            return;
        }

        const tareas = await res.json();
        const lista = document.getElementById('lista-tareas');
        lista.innerHTML = '';
        
        if (tareas.length === 0) {
            lista.innerHTML = '<p style="text-align:center; color:#999;">No hay tareas pendientes.</p>';
            return;
        }

        tareas.forEach(tarea => {
            lista.innerHTML += `
                <div class="todo-item">
                    <span>${tarea.titulo}</span>
                    <button class="btn-delete" onclick="eliminarTarea(${tarea.id})">Eliminar</button>
                </div>
            `;
        });
    } catch (e) { console.error(e); }
}

async function agregarTarea() {
    const inputTarea = document.getElementById('nueva-tarea');
    const titulo = inputTarea.value.trim();
    if (!titulo) return;

    try {
        const res = await fetch(`${API_URL}/tareas`, {
            method: 'POST',
            headers: { 
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${tokenActual}` 
            },
            body: JSON.stringify({ titulo })
        });
        if (res.ok) {
            inputTarea.value = '';
            cargarTareas();
        }
    } catch (e) { alert('Error al añadir tarea'); }
}

async function eliminarTarea(id) {
    try {
        const res = await fetch(`${API_URL}/tareas/${id}`, { 
            method: 'DELETE',
            headers: { 
                'Authorization': `Bearer ${tokenActual}` 
            }
        });
        if (res.ok) cargarTareas();
    } catch (e) { alert('Error al eliminar tarea'); }
}

function cerrarSesion() {
    localStorage.removeItem('usuario');
    localStorage.removeItem('token'); 
    usuarioActual = null;
    tokenActual = null;
    cambiarVista('login');
}

if (usuarioActual && tokenActual) {
    cambiarVista('dashboard');
} else {
    cambiarVista('login');
}