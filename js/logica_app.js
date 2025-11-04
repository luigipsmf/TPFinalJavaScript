// ............
// logica_app.js - LÓGICA PRINCIPAL, DOM Y EVENTOS
// ....


//constante paa mantener sesión activa para sessionStorage
const CLAVE_SESION_ACTIVA = 'inventario_sesion';

//Variables de ESTADO y referecnias del DOM

//estado de la sesión
let usuarioLogueado = null; 

//Referencias del DOM y coherentes con index.html
const modalAcceso = document.getElementById('login-modal');
const modalFormulario = document.getElementById('form-modal-contenido'); 
const contenidoFormulario = document.getElementById('form-contenido'); 
const barraInfoUsuario = document.getElementById('user-info-barra'); 
const contenedorMensajes = document.getElementById('contenedor-mensajes-app')


//LIBRERÍAS (SweetAlert y Toastify)

function confirmarAccion(titulo, texto, callback) {
    Swal.fire({
        title: titulo,
        text: texto,
        icon: 'warning',
        showCancelButton: true,
        confirmButtonColor: '#3085d6',
        cancelButtonColor: '#d33',
        confirmButtonText: 'Sí, estoy seguro',
        cancelButtonText: 'Cancelar'
    }).then((resultado) => {
        if (resultado.isConfirmed) {
            callback();
        }
    });
}

//la logica de  modales
function cerrarFormulario() {
    modalFormulario.classList.add('hidden');
    contenidoFormulario.innerHTML = '';
}

function mostrarFormulario() {
    modalFormulario.classList.remove('hidden');
}


//Funciones de acceso y salida de usuarios
function iniciarSesion(evento) {
    evento.preventDefault();
    const alias = document.getElementById('alias-acceso').value; 
    const pass = document.getElementById('pass-acceso').value; 
    const mensajeErrorAcceso = document.getElementById('login-error-mensaje');
    
    //uso find para buscar el usuario
    const encontrado = usuarios.find(u => u.usu === alias && u.pass === pass);
    
    if (encontrado) {
        usuarioLogueado = encontrado;

        //guardar el estado de la sesión en sessionStorage
        sessionStorage.setItem(CLAVE_SESION_ACTIVA, JSON.stringify(encontrado));

        modalAcceso.classList.add('hidden');
        mostrarMensaje(`Bienvenido ${usuarioLogueado.nombre}. Sesión iniciada.`, false);
        renderizarContenidoApp();
    } else {
        mensajeErrorAcceso.textContent = 'Error: El Alias o la contraseña son incorrectos.';
    }
}

function salirUsuario() {
    confirmarAccion('Cerrar Sesión', '¿Estás seguro de que quieres cerrar la sesión? Se reiniciarán los datos.', () => {
        //eliminar la sesión de sessionStorage
        sessionStorage.removeItem(CLAVE_SESION_ACTIVA);
        
        //limpio las variables de estado
        usuarioLogueado = null;
        barraInfoUsuario.innerHTML = '';
        mostrarMensaje('Sesión cerrada.', false);
        
        //oculto las secciones de contenido para que no se vean detrás del login
        document.getElementById('area-contenido').style.display = 'none';
        iniciarSistema();
    });
}

//funciones de datos - utilidades para formularios CRUD
function obtenerOpcionesMaquinarias() {
    //retorno una cadena de todas las opciones
    return maquinarias.map(m => `<option value="${m.nombre}">${m.nombre}</option>`).join('');
}

function obtenerSectoresConcatenados() {
    //tambien retorno una cadena de todas las opciones
    return sectores.map(s => {
        const concatenado = `${s.nombre} - ${s.subsector} - ${s.referencia}`;
        return `<option value="${concatenado}">${concatenado}</option>`;
    }).join('');
}

function obtenerOpcionesUnicasSectorNombre() {
    const todosLosNombres = sectores.map(s => s.nombre);
    const nombresUnicos = todosLosNombres.filter((nombre, indice) => {
        return todosLosNombres.indexOf(nombre) === indice;
    });
    return nombresUnicos.map(nombre => `<option value="${nombre}">${nombre}</option>`).join('');
}
function obtenerOpcionesUnicasSubsector() {
    const todosLosSubsectores = sectores.map(s => s.subsector);
    const subsectoresUnicos = todosLosSubsectores.filter((subsector, indice) => {
        return todosLosSubsectores.indexOf(subsector) === indice;
    });
    return subsectoresUnicos.map(sub => `<option value="${sub}">${sub}</option>`).join('');
}


// ################  FUNCIONES CRUD ################

//CRUD DE MAQUINARIAS
function mostrarFormularioNuevoMaquinaria() {
    contenedorMensajes.innerHTML = '';  //limpiar mensajes previos
    
    //opciones para la lista desplegable
    const RUBROS_LISTA = ["Mecánica", "Automatización", "Soldadura", "Electricidad", "Carpinteria", "Otros"];
    const PLANES_LISTA = ["INET – PMI", "INET Programa 39", "FANI – Regional", "FANI – Ministerial", "Subsidio Senaduría", "Asociación Cooperadora", "FAE"];
    
    const rubrosOptions = RUBROS_LISTA.map(r => `<option value="${r}">${r}</option>`).join('');
    const planesOptions = PLANES_LISTA.map(p => `<option value="${p}">${p}</option>`).join('');

    contenidoFormulario.innerHTML = `
        <span class="cerrar-btn" id="cerrar-form-btn">&times;</span>
        <h2>Registrar Nueva Maquinaria</h2>
        <form id="nuevo-maquinaria-form">
            <label for="nombre">Nombre:</label>
            <input type="text" id="maq-nombre" required><br>

            <label for="marca">Marca:</label>
            <input type="text" id="maq-marca" required><br>

            <label for="especificaciones">Especificaciones:</label>
            <textarea id="maq-especificaciones" required></textarea><br>

            <label for="rubro">Rubro:</label>
            <select id="maq-rubro" required>${rubrosOptions}</select><br>

            <label for="plan">Programa Plan:</label>
            <select id="maq-plan" required>${planesOptions}</select><br>

            <label for="anio">Año Compra:</label>
            <input type="number" id="maq-anio" required><br>

            <button type="submit">Guardar Maquinaria</button>
        </form>
    `;

    document.getElementById('nuevo-maquinaria-form').addEventListener('submit', gestionarNuevoMaquinaria);
    document.getElementById('cerrar-form-btn').addEventListener('click', cerrarFormulario);
    mostrarFormulario(); //Llamo a la funcion mostrar el modal
}

function gestionarNuevoMaquinaria(evento) {
    evento.preventDefault();

    const nuevaMaquinaria = {
        nombre: document.getElementById('maq-nombre').value,
        marca: document.getElementById('maq-marca').value,
        especificaciones: document.getElementById('maq-especificaciones').value,
        rubro: document.getElementById('maq-rubro').value,
        programaPlan: document.getElementById('maq-plan').value,
        añoCompra: parseInt(document.getElementById('maq-anio').value)
    };

    maquinarias.push(nuevaMaquinaria);
    guardarDatos(CLAVE_MAQUINARIAS, maquinarias, sessionStorage); //Guardo todo en sessionStorage
    
    mostrarMensaje(`Maquinaria "${nuevaMaquinaria.nombre}" registrada exitosamente.`, false);
   
    cerrarFormulario();
    renderizarContenidoApp(); 
}

function mostrarFormularioEditarMaquinaria(indice) {
    contenedorMensajes.innerHTML = '';
    
    //busco la maquinaria a editar accediendo por índice
    const maquinaAEditar = maquinarias[indice];
    if (!maquinaAEditar) {
        mostrarMensaje('Error: Maquinaria no encontrada.', true);
        return;
    }
    
    //opciones para la lista desplegable
    const RUBROS_LISTA = ["Mecánica", "Automatización", "Soldadura", "Electricidad", "Carpinteria", "Otros"];
    const PLANES_LISTA = ["INET – PMI", "INET Programa 39", "FANI – Regional", "FANI – Ministerial", "Subsidio Senaduría", "Asociación Cooperadora", "FAE"];
    
    //dejo opciones preseleccionadas
    const rubrosOptions = RUBROS_LISTA.map(r => 
        `<option value="${r}" ${r === maquinaAEditar.rubro ? 'selected' : ''}>${r}</option>`
    ).join('');
    
    const planesOptions = PLANES_LISTA.map(p => 
        `<option value="${p}" ${p === maquinaAEditar.programaPlan ? 'selected' : ''}>${p}</option>`
    ).join('');

    contenidoFormulario.innerHTML = `
        <span class="cerrar-btn" id="cerrar-form-btn">&times;</span>
        <h2>Editar Maquinaria: ${maquinaAEditar.nombre}</h2>
        <form id="editar-maquinaria-form" data-indice="${indice}"> 
            <label for="nombre">Nombre:</label>
            <input type="text" id="maq-nombre" value="${maquinaAEditar.nombre}" required><br>

            <label for="marca">Marca:</label>
            <input type="text" id="maq-marca" value="${maquinaAEditar.marca}" required><br>

            <label for="especificaciones">Especificaciones:</label>
            <textarea id="maq-especificaciones" required>${maquinaAEditar.especificaciones}</textarea><br>

            <label for="rubro">Rubro:</label>
            <select id="maq-rubro" required>${rubrosOptions}</select><br>

            <label for="plan">Programa Plan:</label>
            <select id="maq-plan" required>${planesOptions}</select><br>

            <label for="anio">Año Compra:</label>
            <input type="number" id="maq-anio" value="${maquinaAEditar.añoCompra}" required><br>

            <button type="submit">Guardar Cambios</button>
        </form>
    `;

    document.getElementById('editar-maquinaria-form').addEventListener('submit', gestionarGuardarEdicionMaquinaria);
    document.getElementById('cerrar-form-btn').addEventListener('click', cerrarFormulario);
  
    mostrarFormulario(); 
}

function gestionarGuardarEdicionMaquinaria(evento) {
    evento.preventDefault();
    const indice = parseInt(evento.target.dataset.indice);

    const datosEditados = {
        nombre: document.getElementById('maq-nombre').value,
        marca: document.getElementById('maq-marca').value,
        especificaciones: document.getElementById('maq-especificaciones').value,
        rubro: document.getElementById('maq-rubro').value,
        programaPlan: document.getElementById('maq-plan').value,
        añoCompra: parseInt(document.getElementById('maq-anio').value)
    };

    //actualizo elregistro directamente en el array
    maquinarias[indice] = datosEditados; 
    
    guardarDatos(CLAVE_MAQUINARIAS, maquinarias, sessionStorage);
    mostrarMensaje(`La Maquinaria "${datosEditados.nombre}" se modificó exitosamente.`, false);
    cerrarFormulario();
    renderizarContenidoApp(); 
}

function gestionarEliminarMaquinaria(indice) {
    const maquina = maquinarias[indice];
    
    confirmarAccion('Eliminar Maquinaria', `¿Estás seguro de eliminar la maquinaria "${maquina.nombre}"?`, () => {
        
        maquinarias = maquinarias.filter((_, i) => i !== indice); //uso filter
        guardarDatos(CLAVE_MAQUINARIAS, maquinarias, sessionStorage);
        mostrarMensaje('Maquinaria eliminada con éxito.', false);
        renderizarContenidoApp();
    });
}


//CRUD DE SECTORES

function mostrarFormularioNuevoSector() {
    contenedorMensajes.innerHTML = '';

    contenidoFormulario.innerHTML = `
        <span class="cerrar-btn" id="cerrar-form-btn">&times;</span>
        <h2>Registrar Nuevo Sector</h2>
        <form id="nuevo-sector-form">
            <label for="nombre">Taller/Nombre:</label>
            <input type="text" id="sec-nombre" required><br>

            <label for="subsector">Subsector (ej: Armario 1, En planta):</label>
            <input type="text" id="sec-subsector" required><br>

            <label for="referencia">Referencia (opcional):</label>
            <input type="text" id="sec-referencia"><br>

            <button type="submit">Guardar Sector</button>
        </form>
    `;

    document.getElementById('nuevo-sector-form').addEventListener('submit', gestionarNuevoSector);
    document.getElementById('cerrar-form-btn').addEventListener('click', cerrarFormulario);
    mostrarFormulario();
}

function gestionarNuevoSector(evento) {
    evento.preventDefault();

    const nuevoSector = {
        nombre: document.getElementById('sec-nombre').value,
        subsector: document.getElementById('sec-subsector').value,
        referencia: document.getElementById('sec-referencia').value 
    };

    sectores.push(nuevoSector);
    guardarDatos(CLAVE_SECTORES, sectores, sessionStorage); //tambien en sessionStorage

    mostrarMensaje(`Sector "${nuevoSector.nombre} - ${nuevoSector.subsector}" registrado exitosamente.`, false);
    cerrarFormulario();
    renderizarContenidoApp(); 
}

function mostrarFormularioEditarSector(indice) {
    contenedorMensajes.innerHTML = '';
    
    //buscoel sector a editar por el índice
    const sectorAEditar = sectores[indice];
    if (!sectorAEditar) {
        mostrarMensaje('Error: El Sector no se encontro.', true);
        return;
    }

    contenidoFormulario.innerHTML = `
        <span class="cerrar-btn" id="cerrar-form-btn">&times;</span>
        <h2>Editar Sector: ${sectorAEditar.nombre}</h2>
        <form id="editar-sector-form" data-indice="${indice}">
            <label for="nombre">Taller/Nombre:</label>
            <input type="text" id="sec-nombre" value="${sectorAEditar.nombre}" required><br> 

            <label for="subsector">Subsector:</label>
            <input type="text" id="sec-subsector" value="${sectorAEditar.subsector}" required><br>

            <label for="referencia">Referencia (opcional):</label>
            <input type="text" id="sec-referencia" value="${sectorAEditar.referencia}"><br>

            <button type="submit">Guardar Cambios</button>
        </form>
    `;

    document.getElementById('editar-sector-form').addEventListener('submit', gestionarGuardarEdicionSector);
    document.getElementById('cerrar-form-btn').addEventListener('click', cerrarFormulario);
    mostrarFormulario();
}

function gestionarGuardarEdicionSector(evento) {
    evento.preventDefault();
    const indice = parseInt(evento.target.dataset.indice);

    const datosEditados = {
        nombre: document.getElementById('sec-nombre').value,
        subsector: document.getElementById('sec-subsector').value,
        referencia: document.getElementById('sec-referencia').value 
    };

    //actualizo el registro en el array
    sectores[indice] = datosEditados;

    guardarDatos(CLAVE_SECTORES, sectores, sessionStorage);
    mostrarMensaje(`El Sector "${datosEditados.nombre} - ${datosEditados.subsector}" se ha modificado exitosamente.`, false);
    cerrarFormulario();
    renderizarContenidoApp(); 
}


function gestionarEliminarSector(indice) {
    const sector = sectores[indice];

    confirmarAccion('Eliminar Sector', `¿Estás seguro de eliminar el sector "${sector.nombre} - ${sector.subsector}"?`, () => {
        sectores = sectores.filter((_, i) => i !== indice);
        guardarDatos(CLAVE_SECTORES, sectores, sessionStorage);
        mostrarMensaje('Sector eliminado con éxito.', false);
        renderizarContenidoApp();
    });
}


//CRUD DE INVENTARIO

function mostrarFormularioModificarInventario() {
    contenedorMensajes.innerHTML = '';
    
    //establezco el primer modal solicitando ID
    contenidoFormulario.innerHTML = `
        <span class="cerrar-btn" id="cerrar-form-btn">&times;</span>
        <h2>Modificar Control de Inventario</h2>
        <form id="form-mod-inventario">
            <label for="mod-id">Ingrese ID del Control a Modificar:</label>
            <input type="number" id="mod-id" required><br>
            <button type="submit">Cargar Datos</button>
        </form>

        <div id="mod-inventario-formulario"></div>
    `;

    document.getElementById('form-mod-inventario').addEventListener('submit', gestionarCargarDatosInventario);
    document.getElementById('cerrar-form-btn').addEventListener('click', cerrarFormulario);
    mostrarFormulario();
}

function gestionarCargarDatosInventario(evento) {
    evento.preventDefault();
    const id = parseInt(document.getElementById('mod-id').value);

    //uso find para buscar el elemento a modificar
    const control = inventario.find(i => i.id === id);

    if (control) {
        const detalleFormDiv = document.getElementById('mod-inventario-formulario');

        const opcionesMaquinaria = obtenerOpcionesMaquinarias();
        const opcionesSector = obtenerSectoresConcatenados();

        detalleFormDiv.innerHTML = `
            <h3>Datos de control inventario ID: ${control.id}</h3>

            <form id="mod-inventario-final" data-id="${control.id}">

                <label for="maquinaria">Maquinaria:</label>
                <select id="mod-inventario-maquinaria" required>
                    <option value="${control.maquinariaNombre}" selected>${control.maquinariaNombre}</option>
                    ${opcionesMaquinaria}
                </select><br>
    
                <label for="sector">Ubicación:</label>
                <select id="mod-inventario-sector" required>
                    <option value="${control.sectorConcatenado}" selected>${control.sectorConcatenado}</option>
                    ${opcionesSector}
                </select><br>
    
                <label for="control-anio">Año de Control:</label>
                <input type="number" id="mod-inventario-control-anio" value="${control.controlAnio}" required><br>
    
                <button type="submit">Guardar Cambios</button>
            </form>
        `;
    
        document.getElementById('mod-inventario-final').addEventListener('submit', gestionarGuardarModificacionInventario);
    
    } else {
        //mensaje mostrando error ssi el Id no seencuentta
        mostrarMensaje(`No se encontró control de inventario con el ID: ${id}`, true);
    }
}

function gestionarGuardarModificacionInventario(evento) {
    evento.preventDefault();
    const formulario = evento.target;
    const id = parseInt(formulario.dataset.id);

    //cargo los nuevos datos del formulario
    const nuevaMaquinaria = document.getElementById('mod-inventario-maquinaria').value;
    const nuevoSector = document.getElementById('mod-inventario-sector').value;
    const nuevoAnio = parseInt(document.getElementById('mod-inventario-control-anio').value);

    //empleo eluso de map para crear un nuevo array con el elemento modificado
    inventario = inventario.map(item => {
        if (item.id === id) {
            //y luego retorno una copia del objeto con los nuevos datos
            return {
                ...item,
                maquinariaNombre: nuevaMaquinaria,
                sectorConcatenado: nuevoSector,
                controlAnio: nuevoAnio
            };
        }
        return item; //o sino retorna los elementos sin cambios
    });

    guardarDatos(CLAVE_INVENTARIO, inventario, sessionStorage);
    mostrarMensaje(`El Control de inventario ID Nº ${id} se modificó exitosamente.`, false);
    cerrarFormulario();
    renderizarContenidoApp(); 
}

function mostrarFormularioNuevoInventario() {
    contenedorMensajes.innerHTML = '';
    
    const opcionesMaquinaria = obtenerOpcionesMaquinarias();
    const opcionesSector = obtenerSectoresConcatenados();

    contenidoFormulario.innerHTML = `
        <span class="cerrar-btn" id="cerrar-form-btn">&times;</span>
        <h2>Registrar Nuevo Control de Inventario</h2>
        <form id="nuevo-inventario-form">
            <label for="maquinaria">Maquinaria:</label>
            <select id="inventario-maquinaria" required>${opcionesMaquinaria}</select><br>

            <label for="sector">Ubicación:</label>
            <select id="inventario-sector" required>${opcionesSector}</select><br>

            <label for="control-anio">Año de Control:</label>
            <input type="number" id="inventario-control-anio" value="${new Date().getFullYear()}" required><br>

            <button type="submit">Registrar Control</button>
        </form>
    `;

    document.getElementById('nuevo-inventario-form').addEventListener('submit', gestionarNuevoInventario);
    document.getElementById('cerrar-form-btn').addEventListener('click', cerrarFormulario);
    mostrarFormulario(); //muestro elmodal
}


function gestionarNuevoInventario(evento) {
    evento.preventDefault();

    const maquinariaNombre = document.getElementById('inventario-maquinaria').value;
    const sectorConcatenado = document.getElementById('inventario-sector').value;
    const controlAnio = parseInt(document.getElementById('inventario-control-anio').value);
    
    //creo el nuevo objeto de control de inventario
    const nuevoControl = {
        id: proximoIdInventario++, //uso el ID global y lo incremento, la variable de datos_storage.js
        maquinariaNombre: maquinariaNombre, 
        sectorConcatenado: sectorConcatenado, 
        controlAnio: controlAnio
    };

    inventario.push(nuevoControl); //agrego al array
    guardarDatos(CLAVE_INVENTARIO, inventario, sessionStorage);

    mostrarMensaje(`Control de inventario registrado exitosamente. ID Nº: ${nuevoControl.id}`, false);
    cerrarFormulario();
    renderizarContenidoApp(); //al finalizar renderizo la para mostrar el nuevo registro en la tabla
}

function mostrarFormularioBuscarInventario() {
    contenedorMensajes.innerHTML = '';
    
    contenidoFormulario.innerHTML = `
        <span class="cerrar-btn" id="cerrar-form-btn">&times;</span>
        <h2>Buscar Controles de Inventario</h2>

        <form id="buscar-inventario-form">
            <label for="dato-buscar">Buscar por Maquinaria o Año:</label>
            <input type="text" id="dato-buscar" required><br>
            <button type="submit">Buscar</button>
        </form>

        <div id="area-resultado-busqueda"></div>
    `;
    
    document.getElementById('buscar-inventario-form').addEventListener('submit', gestionarBuscarInventario);
    document.getElementById('cerrar-form-btn').addEventListener('click', cerrarFormulario);
    mostrarFormulario();
}

function gestionarBuscarInventario(evento) {
    evento.preventDefault();
    const datoBuscar = document.getElementById('dato-buscar').value.toLowerCase();
    const areaResultado = document.getElementById('area-resultado-busqueda');

    //uso filter para buscar elementos
    const resultados = inventario.filter(i =>  
        i.maquinariaNombre.toLowerCase().includes(datoBuscar) || 
        i.controlAnio.toString().includes(datoBuscar)
    );

    //si encuentra resultados, los va a mostrar en una tabla
    if (resultados.length > 0) {
        areaResultado.innerHTML = `
            <h4>Hay (${resultados.length}) Control de Inventario con el dato buscado.</h4>

            <table>
                <thead>
                    <tr>
                        <th>ID</th>
                        <th>Maquinaria</th>
                        <th>Ubicación</th>
                        <th>Año Control</th>
                    </tr>
                </thead>
                <tbody>
                    ${resultados.map(i => `
                        <tr>
                            <td>${i.id}</td>
                            <td>${i.maquinariaNombre}</td>
                            <td>${i.sectorConcatenado}</td>
                            <td>${i.controlAnio}</td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>
        `;
    } else {
        //y si no encuentra resultados, muestro un mensaje usando clase CSS
        areaResultado.innerHTML = `<p class="resultado-error">No se encontraron resultados para "${datoBuscar}".</p>`;
    }
}

function gestionarEliminarInventario(id) {
    confirmarAccion('Eliminar Control', `¿Estás seguro de eliminar el Control de Inventario #${id}?`, () => {

        inventario = inventario.filter(item => item.id !== id); //con filter elimino el elemento por ID
        guardarDatos(CLAVE_INVENTARIO, inventario, sessionStorage); //guardo la modificación en sessionStorage
        
        mostrarMensaje(`El Control de Inventario ID Nº${id} se eliminó correctamente.`, false);
        renderizarContenidoApp(); //y renderizo la tabla principal
    });
}


function mostrarFormularioFiltrarPorSector() {
    contenedorMensajes.innerHTML = '';
    
    //obtengo opciones únicas de los arrays
    const opcionesSector = obtenerOpcionesUnicasSectorNombre();
    const opcionesSubsector = obtenerOpcionesUnicasSubsector();

    contenidoFormulario.innerHTML = `
        <span class="cerrar-btn" id="cerrar-form-btn">&times;</span>
        <h2>Filtrar Inventario por Sector</h2>
        <form id="filtrar-sector-form">
            <label for="filtro-sector-nombre">Sector (Taller):</label>
            <select id="filtro-sector-nombre">
                <option value="">Todos los Sectores</option>
                ${opcionesSector}
            </select><br>

            <label for="filtro-subsector">Subsector:</label>
            <select id="filtro-subsector">
                <option value="">Todos los Subsectores</option>
                ${opcionesSubsector}
            </select><br>

            <button type="submit">Filtrar</button>
        </form>
        <div id="area-resultado-filtro"></div>
    `;
    
    document.getElementById('filtrar-sector-form').addEventListener('submit', gestionarFiltroSector);
    document.getElementById('cerrar-form-btn').addEventListener('click', cerrarFormulario);
    mostrarFormulario();
}

//genero el evento de submit del filtro, utilizando filterpara encontrar coincidencias
function gestionarFiltroSector(evento) {
    evento.preventDefault();
    const nombreSector = document.getElementById('filtro-sector-nombre').value;
    const subsector = document.getElementById('filtro-subsector').value;
    const areaResultado = document.getElementById('area-resultado-filtro');

    const resultados = inventario.filter(item => {
        //verifico si el "sectorConcatenado" ya incluye los valores seleccionados
        //si el valor está vacío, la condición sera "true"
        const incluyeNombre = nombreSector ? item.sectorConcatenado.includes(nombreSector) : true;
        const incluyeSubsector = subsector ? item.sectorConcatenado.includes(subsector) : true;
        
        //ebe cumplir con las dos condiciones
        return incluyeNombre && incluyeSubsector;
    });

    //utilizo lógica de "gestionarBuscarInventario" para mostrar la tabla de resultados
    if (resultados.length > 0) {
        areaResultado.innerHTML = `
            <h4>Cantidad de Control de Inventario registrados: (${resultados.length}).</h4>
            <table>
                <thead><tr><th>ID</th><th>Maquinaria</th><th>Ubicación</th><th>Año Control</th></tr></thead>
                <tbody>
                    ${resultados.map(i => `
                        <tr>
                            <td>${i.id}</td>
                            <td>${i.maquinariaNombre}</td>
                            <td>${i.sectorConcatenado}</td>
                            <td>${i.controlAnio}</td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>
        `;
    } else {
        areaResultado.innerHTML = `<p class="resultado-error">No se encontraron controles para ese filtro.</p>`;
    }
}


//CRUD DE USUARIOS

function mostrarFormularioNuevoUsuario() {
    contenedorMensajes.innerHTML = '';

    //deshabilito si no tiene privilegio ya está en renderizarSeccionUsuarios
    if (!usuarioLogueado || usuarioLogueado.privilegioagregar !== true) {
        Swal.fire('Acceso Denegado', 'No tienes privilegios para agregar nuevos usuarios.', 'error');
        return;
    }

    contenidoFormulario.innerHTML = `
        <span class="cerrar-btn" id="cerrar-form-btn">&times;</span>
        <h2>Registrar Nuevo Usuario</h2>
        <form id="nuevo-usuario-form">
            <label for="nombre">Nombre Completo:</label>
            <input type="text" id="user-nombre" required><br>

            <label for="nac">Año Nacimiento (ej: 1987):</label>
            <input type="number" id="user-nac" required><br>

            <label for="alias">Alias de Usuario:</label>
            <input type="text" id="user-alias" required><br>

            <label for="pass">Contraseña:</label>
            <input type="password" id="user-pass" required><br>

            <label for="privilegio">Privilegio (Agregar usuarios):</label>
            <select id="user-privilegio" required>
                <option value="true">Sí</option>
                <option value="false">No</option>
            </select><br>

            <button type="submit">Registrar Usuario</button>
        </form>
    `;

    document.getElementById('nuevo-usuario-form').addEventListener('submit', gestionarNuevoUsuario);
    document.getElementById('cerrar-form-btn').addEventListener('click', cerrarFormulario);
    mostrarFormulario();
}


function gestionarNuevoUsuario(evento) {
    evento.preventDefault();
    const anioNac = parseInt(document.getElementById('user-nac').value);
    
    if (isNaN(anioNac) || anioNac < 1900 || anioNac > 2025) {
        mostrarMensaje("Año de nacimiento no válido.", true);
        return;
    }
    
    const privilegioStr = document.getElementById('user-privilegio').value;

    const nuevoUsu = {
        nombre: document.getElementById('user-nombre').value,
        añoNac: anioNac,
        usu: document.getElementById('user-alias').value,
        pass: document.getElementById('user-pass').value,
        privilegioagregar: (privilegioStr === 'true') //string a booleano
    };

    usuarios.push(nuevoUsu);
    guardarDatos(CLAVE_USUARIOS, usuarios, sessionStorage);

    cerrarFormulario();
    renderizarContenidoApp();
}

function mostrarFormularioEditarUsuario(indice) {
    contenedorMensajes.innerHTML = '';
    
    const usuarioAEditar = usuarios[indice];
    if (!usuarioAEditar) {
        mostrarMensaje('Error: El usuario no se ha encontrado.', true);
        return;
    }
    
    //menu opciones para el privilegio
    const privilegioOptions = `
        <option value="true" ${usuarioAEditar.privilegioagregar ? 'selected' : ''}>Sí</option>
        <option value="false" ${!usuarioAEditar.privilegioagregar ? 'selected' : ''}>No</option>
    `;

    contenidoFormulario.innerHTML = `
        <span class="cerrar-btn" id="cerrar-form-btn">&times;</span>
        <h2>Editar Usuario: ${usuarioAEditar.nombre}</h2>
        <form id="editar-usuario-form" data-indice="${indice}">
            <label for="nombre">Nombre Completo:</label>
            <input type="text" id="user-nombre" value="${usuarioAEditar.nombre}" required><br>

            <label for="nac">Año Nacimiento:</label>
            <input type="number" id="user-nac" value="${usuarioAEditar.añoNac}" required><br>

            <label for="alias">Alias de Usuario:</label>
            <input type="text" id="user-alias" value="${usuarioAEditar.usu}" required><br>

            <label for="privilegio">Privilegio (Agregar usuarios):</label>
            <select id="user-privilegio" required>${privilegioOptions}</select><br>
            
            <button type="submit">Guardar Cambios</button>
        </form>
    `;

    document.getElementById('editar-usuario-form').addEventListener('submit', gestionarGuardarEdicionUsuario);
    document.getElementById('cerrar-form-btn').addEventListener('click', cerrarFormulario);
    mostrarFormulario();
}

function gestionarGuardarEdicionUsuario(evento) {
    evento.preventDefault();
    const indice = parseInt(evento.target.dataset.indice);
    
    const anioNac = parseInt(document.getElementById('user-nac').value);
    
    //valido el año para ver si esta dentro del rango
    if (isNaN(anioNac) || anioNac < 1900 || anioNac > 2025) { 
        mostrarMensaje("El año de nacimiento debe ser un valor entre 1900 y 2025.", true);
        return;
    }
    
    const privilegioStr = document.getElementById('user-privilegio').value;
    
    const datosEditados = {
        nombre: document.getElementById('user-nombre').value,
        añoNac: anioNac,
        usu: document.getElementById('user-alias').value,
        pass: usuarios[indice].pass, //la contraseña se mantiene, no se edita en elformulario
        privilegioagregar: (privilegioStr === 'true') 
    };

    usuarios[indice] = datosEditados; //actualizo el registro en el array
    guardarDatos(CLAVE_USUARIOS, usuarios);

    mostrarMensaje(`Usuario "${datosEditados.nombre}" modificado exitosamente.`, false);
    cerrarFormulario();
    renderizarContenidoApp(); 
}

function gestionarEliminarUsuario(indice) {
    const usuarioAeliminar = usuarios[indice];

    //evito que el usuario que esta logueado se elimine a sí mismo
    if (usuarioAeliminar.usu === usuarioLogueado.usu) {
        mostrarMensaje('ERROR: No puedes eliminar tu propia cuenta mientras está activa.', true);
        return;
    }

    //usp SweetAlert para la confirmación
        confirmarAccion('Eliminar Usuario', `...`, () => {
        usuarios = usuarios.filter((_, i) => i !== indice);
       guardarDatos(CLAVE_USUARIOS, usuarios);

        mostrarMensaje('Usuario eliminado con éxito.', false);
        renderizarContenidoApp(); //rearmo las tablas
    });
}



//.........RENDERIZADO (INYECCIÓN AL DOM)

function renderizarContenidoApp() {
    //mostrar el contenido al renderizar por si se ocultó al salir usuario
    document.getElementById('area-contenido').style.display = 'block';
    renderizarSeccionUsuario();
    renderizarTablaInventario();
    renderizarSeccionMaquinarias();
    renderizarSeccionSectores();
    renderizarSeccionUsuarios();
}


function renderizarSeccionUsuario() {
    if (usuarioLogueado) {
            const puedeGestionar = usuarioLogueado.privilegioagregar;

            //chequeo la pagina en la que estoy
            const esPaginaUsuarios = window.location.pathname.includes('usuarios.html');

            const botonUsuariosHTML = puedeGestionar 
                ? `<a href="usuarios.html" class="btn-header-usuarios">Gestionar Usuarios</a>`
                : ''; //si no posee privilegio, no va amostrar el botón

            barraInfoUsuario.innerHTML = `
                <span>Bienvenido ${usuarioLogueado.nombre}</span>
                <div class="btn-grupos">
                    ${botonUsuariosHTML} <button type="button" id="btn-salir">Salir</button>
                </div>
            `;
            const btnSalir = document.getElementById('btn-salir');
            if (btnSalir) btnSalir.addEventListener('click', salirUsuario); 
            
    }
}

function renderizarTablaInventario(datos = inventario) {
    const vistaInventario = document.getElementById('inventario-vista');

    //si el elemento no existe es porque estoy  en usuarios.html, salimos.
    if (!vistaInventario) {
        return; 
    }

    vistaInventario.innerHTML = `
        <h2>Control de Inventario Anual</h2>
        <div class="btn-grupos">
            <button type="button" id="btn-agregar-inventario">Agregar Nuevo Control</button>
            <button type="button" id="btn-mod-inventario">Modificar Control</button>
            <button type="button" id="btn-buscar-inventario">Buscar Control</button>
            <button type="button" id="btn-filtrar-sector">Filtrar por Sector</button>
        </div>
        <table>
            <thead><tr><th>ID</th><th>Maquinaria</th><th>Ubicación</th><th>Año Control</th><th>Acciones</th></tr></thead>
            <tbody>
                ${datos.map(i => `
                    <tr>
                        <td>${i.id}</td>
                        <td>${i.maquinariaNombre}</td>
                        <td>${i.sectorConcatenado}</td>
                        <td>${i.controlAnio}</td>
                        <td>
                            <button class="btn-eliminar-inv" data-id="${i.id}">Eliminar</button>
                        </td>
                    </tr>
                `).join('')}
            </tbody>
        </table>
    `;
    
    //eventos de los botones
    const btnAgregar = document.getElementById('btn-agregar-inventario');
    if (btnAgregar) btnAgregar.addEventListener('click', mostrarFormularioNuevoInventario);
    
    const btnMod = document.getElementById('btn-mod-inventario');
    if (btnMod) btnMod.addEventListener('click', mostrarFormularioModificarInventario);
    
    const btnBuscar = document.getElementById('btn-buscar-inventario');
    if (btnBuscar) btnBuscar.addEventListener('click', mostrarFormularioBuscarInventario);

    const btnFiltrarSector = document.getElementById('btn-filtrar-sector');
    if (btnFiltrarSector) btnFiltrarSector.addEventListener('click', mostrarFormularioFiltrarPorSector);

    //conexión de botones de eliminar en filas
    document.querySelectorAll('.btn-eliminar-inv').forEach(boton => {
        boton.addEventListener('click', (e) => gestionarEliminarInventario(parseInt(e.target.dataset.id)));
    });
}

function renderizarSeccionMaquinarias() {
    const seccionMaquinarias = document.getElementById('maquinarias-seccion');

    if (!seccionMaquinarias) {
        return; // Si estamos en usuarios.html, no renderizar
    }
    seccionMaquinarias.innerHTML = `
        <h2>Maquinarias Registradas</h2>
        <div class="btn-grupos">
            <button type="button" id="btn-agregar-maquinaria">Agregar Maquinaria</button>
        </div>
        <table>
            <thead><tr><th>Nombre</th><th>Marca</th><th>Rubro</th><th>Acciones</th></tr></thead>
            <tbody>
                ${maquinarias.map((maquina, indice) => `
                    <tr>
                        <td>${maquina.nombre}</td>
                        <td>${maquina.marca}</td>
                        <td>${maquina.rubro}</td>
                        <td>
                            <button class="btn-editar-maq" data-indice="${indice}">Editar</button>
                            <button class="btn-eliminar-maq" data-indice="${indice}">Eliminar</button>
                        </td>
                    </tr>
                `).join('')}
            </tbody>
        </table>
    `;
    
    document.getElementById('btn-agregar-maquinaria').addEventListener('click', mostrarFormularioNuevoMaquinaria); 
    
    document.querySelectorAll('.btn-editar-maq').forEach(boton => {
        boton.addEventListener('click', (e) => mostrarFormularioEditarMaquinaria(parseInt(e.target.dataset.indice)));
    });

    document.querySelectorAll('.btn-eliminar-maq').forEach(boton => {
        boton.addEventListener('click', (e) => gestionarEliminarMaquinaria(parseInt(e.target.dataset.indice)));
    });
}

function renderizarSeccionSectores() {
    const seccionSectores = document.getElementById('sectores-seccion');

    if (!seccionSectores) {
        return; //si no existe es poque estoy en usuarios.html, por lo que no hago nada
    }

    seccionSectores.innerHTML = `
         <h2>Sectores Registrados</h2>
         <div class="btn-grupos">
             <button type="button" id="btn-agregar-sector">Agregar Sector</button>
         </div>
         <table>
             <thead><tr><th>Nombre</th><th>Subsector</th><th>Referencia</th><th>Acciones</th></tr></thead>
             <tbody>
                 ${sectores.map((sector, indice) => `
                     <tr>
                         <td>${sector.nombre}</td>
                         <td>${sector.subsector}</td>
                         <td>${sector.referencia}</td>
                         <td>
                             <button class="btn-editar-sec" data-indice="${indice}">Editar</button>
                             <button class="btn-eliminar-sec" data-indice="${indice}">Eliminar</button>
                         </td>
                     </tr>
                 `).join('')}
             </tbody>
         </table>
     `;
     
     document.getElementById('btn-agregar-sector').addEventListener('click', mostrarFormularioNuevoSector);
     document.querySelectorAll('.btn-eliminar-sec').forEach(boton => {
         boton.addEventListener('click', (e) => gestionarEliminarSector(parseInt(e.target.dataset.indice)));
     });
     document.querySelectorAll('.btn-editar-sec').forEach(boton => {
         boton.addEventListener('click', (e) => mostrarFormularioEditarSector(parseInt(e.target.dataset.indice)));
     });
}

function renderizarSeccionUsuarios() {
    const seccionUsuarios = document.getElementById('usuarios-seccion');

    if (!seccionUsuarios) {
        return; //si estoy en la pagina index.html, no renderizo
    }

    //ahora verifico si el usuario logueado tiene permiso
    const puedeGestionar = usuarioLogueado && usuarioLogueado.privilegioagregar;
    
    //genero el botón de "Agregar" según el permiso
    const botonNuevoUsuario = puedeGestionar 
        ? `<button type="button" id="btn-nuevo-usuario">Agregar Nuevo Usuario</button>`
        : `<button type="button" id="btn-nuevo-usuario-deshabilitado" disabled title="No tiene permisos">Agregar Nuevo Usuario</button>`;

    seccionUsuarios.innerHTML = `
        <h2>Usuarios del Sistema</h2>
        <div class="btn-grupos">
            ${botonNuevoUsuario}
        </div>
        <table>
            <thead>
                <tr>
                    <th>Nombre</th>
                    <th>Alias (usu)</th>
                    <th>Año Nac.</th>
                    <th>Puede Agregar</th>
                    <th>Acciones</th>
                </tr>
            </thead>
            <tbody>
                ${usuarios.map((user, indice) => `
                    <tr>
                        <td>${user.nombre}</td>
                        <td>${user.usu}</td>
                        <td>${user.añoNac}</td>
                        <td>${user.privilegioagregar ? 'Sí' : 'No'}</td>
                        <td>
                            <button class="btn-editar-usuario" data-indice="${indice}" ${!puedeGestionar ? 'disabled' : ''}>Editar</button>
                            <button class="btn-eliminar-usuario" data-indice="${indice}" ${!puedeGestionar ? 'disabled' : ''}>Eliminar</button>
                        </td>
                    </tr>
                `).join('')}
            </tbody>
        </table>
    `;
    
    //eventos de los botones según privilegios
    if (puedeGestionar) {
        const btnNuevo = document.getElementById('btn-nuevo-usuario');
        if (btnNuevo) {
            btnNuevo.addEventListener('click', mostrarFormularioNuevoUsuario);
        }

        document.querySelectorAll('.btn-eliminar-usuario').forEach(boton => {
            boton.addEventListener('click', (e) => gestionarEliminarUsuario(parseInt(e.target.dataset.indice)));
        });

        document.querySelectorAll('.btn-editar-usuario').forEach(boton => {
            boton.addEventListener('click', (e) => mostrarFormularioEditarUsuario(parseInt(e.target.dataset.indice)));
        });

    } else {
        //un poco de logica, si no puede gestionar, los botones ya están 'disabled'.
        //y agrego un mensaje de ayuda si intentan clickearlos
        const msgDenegado = () => mostrarMensaje('ACCESO DENEGADO. No tienes privilegios de administrador.', true);

        document.querySelectorAll('.btn-editar-usuario, .btn-eliminar-usuario').forEach(boton => {
            if (boton.disabled) boton.addEventListener('click', msgDenegado);
        });
        const btnNuevoDeshabilitado = document.getElementById('btn-nuevo-usuario-deshabilitado');
        if (btnNuevoDeshabilitado) {
            btnNuevoDeshabilitado.addEventListener('click', msgDenegado);
        }
    }
}


//FUNCIÓN DE INICIO DEL SISTEMA
function iniciarSistema() {
    //cargo los datos iniciales, lo que poblara los arrays desde sessionStorage o fetch
    const promesaDeCarga = cargarDatosIniciales(); 
    
    promesaDeCarga
        .then(() => {
            //si los arrays de usuarios, maquinarias... están cargados
            //reviso si hay una sesión activa
            const sesionGuardada = sessionStorage.getItem(CLAVE_SESION_ACTIVA);
            
            if (sesionGuardada) {
                //si tengo una sesión, busco el usuario y lo asigno a 'usuarioLogueado'
                const usuSesion = JSON.parse(sesionGuardada);
                usuarioLogueado = usuarios.find(u => u.usu === usuSesion.usu); 
                
                if (usuarioLogueado) {
                    //todoo ok, renderizo la app
                    renderizarContenidoApp();
                    modalAcceso.classList.add('hidden'); //oculto el modal
                } else {
                    //si el usuario de la sesión no se encontró en la base de datos, cosa que nodeberia pasar
                    sessionStorage.removeItem(CLAVE_SESION_ACTIVA);
                    //muestro el login
                    const formularioAcceso = document.getElementById('form-inicio-sesion');
                    if (formularioAcceso) {
                        formularioAcceso.addEventListener('submit', iniciarSesion);
                    }
                    modalAcceso.classList.remove('hidden');
                }

            } else {
                //si NO hay sesión activa, muestro el modal de login
                const formularioAcceso = document.getElementById('form-inicio-sesion');
                if (formularioAcceso) {
                    formularioAcceso.addEventListener('submit', iniciarSesion);
                }
                modalAcceso.classList.remove('hidden');
            }
        })
        .catch(error => {
            console.error("El inicio del sistema falló. No se pudieron adjuntar eventos.", error);
            mostrarMensaje('Error fatal al iniciar la aplicación. Revise la consola.', true);
        });
}
//inicio la aplicación
iniciarSistema();