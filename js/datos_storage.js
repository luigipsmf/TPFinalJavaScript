// datos_storage.js para la gestion asincrona de datos
// ----------

//muestro un mensaje temporal con Toastify en reemplazo de alert
function mostrarMensaje(mensaje, esError = false, duration = 3000) {
    Toastify({
        text: mensaje,
        duration: duration,
        gravity: "top", 
        position: "center", 
        stopOnFocus: true, 
        style: {
            background: esError ? "#f8d7da" : "#d4edda", 
            color: esError ? "#721c24" : "#155724",
            fontWeight: "bold",
            borderRadius: "5px",
            border: esError ? "1px solid #f5c6cb" : "1px solid #c3e6cb",
        }
    }).showToast();
}

//establezco las variables GLOBALES de datos
let usuarios = [];
let maquinarias = [];
let sectores = [];
let inventario = [];
let proximoIdInventario = 1;

//constantes de almacenamiento
const CLAVE_USUARIOS = 'inventario_usuarios';
const CLAVE_INVENTARIO = 'inventario_controles';
const CLAVE_MAQUINARIAS = 'inventario_maquinarias';
const CLAVE_SECTORES = 'inventario_sectores';
const RUTA_DATOS_JSON = 'data/datos.json';

//datos para fallback-inicio
const datosInventarioBase = [
    {id: 1, maquinariaNombre: "Torno Paralelo", sectorConcatenado: "Taller Mecánica - En planta - A25", controlAnio: 2025},
    {id: 2, maquinariaNombre: "Taladro de banco", sectorConcatenado: "Taller Mecánica - Armario 1 - M1", controlAnio: 2025},
];


//Funcion para guardar datos en el almacenamiento.
function guardarDatos(clave, array, tipoStorage = sessionStorage) {
    tipoStorage.setItem(clave, JSON.stringify(array));
}

// Funcion para obtener datos del almacenamiento.
function obtenerStorage(clave, tipoStorage = sessionStorage) {
    const datosGuardados = tipoStorage.getItem(clave);
    return datosGuardados ? JSON.parse(datosGuardados) : null;
}


function cargarInventarioLocal() {
    let inventarioGuardado = obtenerStorage(CLAVE_INVENTARIO, sessionStorage);
    inventario = inventarioGuardado ? inventarioGuardado : datosInventarioBase;
    if (inventario.length > 0) {
        proximoIdInventario = inventario.reduce((max, item) => item.id > max ? item.id : max, 0) + 1; 
    }
}

function cargarUsuariosLocal() {
    let usuariosGuardados = obtenerStorage(CLAVE_USUARIOS, sessionStorage); 
    usuarios = usuariosGuardados ? usuariosGuardados : [];

}


//fncin ASÍNCRONA paa la carga inicia "FETCH + JSON + TRY-CATCH"

async function cargarDatosIniciales() {
    
    mostrarMensaje('Iniciando carga de datos...', false, 1500); //llamada desde logica_app.js

    //inciializo asegurando que tanto usuarios como inventario tengan valores en sessionStorage
    cargarUsuariosLocal(); 
    cargarInventarioLocal();
    
    //variables de verficacion de storage
    let maquinariasGuardadas = obtenerStorage(CLAVE_MAQUINARIAS, sessionStorage);
    let sectoresGuardados = obtenerStorage(CLAVE_SECTORES, sessionStorage);
    let usuariosGuardados = obtenerStorage(CLAVE_USUARIOS, sessionStorage);

    let datos = null; //variable temporal para fetch
    try {
        //carga de MAQUINARIAS/SECTORES
        if (maquinariasGuardadas && sectoresGuardados) {
            maquinarias = maquinariasGuardadas;
            sectores = sectoresGuardados;
        } else {
            //Si no hay sessionStorage, hacer FETCH
            const respuesta = await fetch(RUTA_DATOS_JSON);
            if (!respuesta.ok) { 
                throw new Error(`Error HTTP ${respuesta.status}: No se pudo cargar el archivo de datos.`); 
            }
            // asignar a la variable de scope superior
            datos = await respuesta.json(); 
            
            maquinarias = datos.maquinarias;
            sectores = datos.sectores;
            
            guardarDatos(CLAVE_MAQUINARIAS, maquinarias, sessionStorage);
            guardarDatos(CLAVE_SECTORES, sectores, sessionStorage);
        }

        //carga de USUARIOS
        if (usuariosGuardados) {
            usuarios = usuariosGuardados;
        } else {
            if (datos && datos.usuarios) {
                usuarios = datos.usuarios;
                guardarDatos(CLAVE_USUARIOS, usuarios, sessionStorage);
            } else {
                //si "datos" es null porque el fetch se saltó y no hay usuarios locales tendria que hacer otro fetch;
                //y para evitarlo, uso la base fija del catch
                usuarios = [
                    {"nombre": "Luis Miguel", "añoNac": 1987, "usu": "luis123", "pass": "lu87", "privilegioagregar": true},
                    {"nombre": "Juan Gomez", "añoNac": 2000, "usu": "juan25", "pass": "ju00", "privilegioagregar": false}
                ];
                guardarDatos(CLAVE_USUARIOS, usuarios, sessionStorage);
            }
           
        }
        
    } catch (error) {
        //manejo de error con TRY-CATCH
        console.error("Error en la carga inicial:", error);
        mostrarMensaje('Error al cargar datos remotos. Usando datos de respaldo.', true); 
        
        //si el FETCH falló, aseguro la base de usuarios si no hay Nnada
        if (!usuariosGuardados) {
            usuarios = [
                {"nombre": "Luis Miguel", "añoNac": 1987, "usu": "luis123", "pass": "lu87", "privilegioagregar": true},
                {"nombre": "Juan Gomez", "añoNac": 2000, "usu": "juan25", "pass": "ju00", "privilegioagregar": false}
            ];
            guardarDatos(CLAVE_USUARIOS, usuarios, sessionStorage);
        } else {
            usuarios = usuariosGuardados;
        }

        //fallback de tablas......((si no se cargaron del sessionStorage, quedan vacías)
        if (!maquinariasGuardadas) { maquinarias = []; }
        if (!sectoresGuardados) { sectores = []; }
    }
    finally {
        cargarInventarioLocal();
        
    }
    
    //devuelvo el resultado de la verificación del array
    return usuarios.length > 0;
}