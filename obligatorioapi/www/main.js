const URL_BASE = "https://goalify.develotion.com/";
const MENU = document.querySelector("#menu")
const ROUTER = document.querySelector("#ruteo")
const HOME = document.querySelector("#pantalla-home")
const LOGIN = document.querySelector("#pantalla-login")
const REGISTRO = document.querySelector("#pantalla-registro")
const EVALUACIONES = document.querySelector("#pantalla-evaluaciones")
const VEREVALUACIONES = document.querySelector("#pantalla-verEvaluaciones")
const VERINFORME = document.querySelector("#pantalla-verInforme")
const VERMAPA = document.querySelector("#pantalla-verMapa")
const NAV = document.querySelector("ion-nav")

inicio();

function inicio() {
    armarMenu()
    ROUTER.addEventListener("ionRouteDidChange", navegar);
    ROUTER.addEventListener("ionRouteDidChange", navegar);
    document.querySelector("#btnLogin").addEventListener("click", login);
    document.querySelector("#btnRegistrar").addEventListener("click", registrar)
    document.querySelector("#btnAgregarEvaluacion").addEventListener("click", agregarEvaluacion)
    document.querySelector("#logout").addEventListener("click", logout)
    document.querySelector("#filtroFecha").addEventListener("ionChange", function () {
        cargarTabla(listaEvaluaciones);
    });

    obtenerPaises()
    obtenerEvaluaciones()

}

async function login() {
    let usuario = document.querySelector("#usuarioLogin").value;
    let password = document.querySelector("#passwordLogin").value;

    console.log(usuario);
    console.log(password);

    if (!camposValidos(usuario, password)) {
        alert("Todos los campos son obligatorios");
    }
    else {
        let objLogin = new Login(usuario, password);
        console.log(objLogin)
        console.log(JSON.stringify(objLogin))

        const myHeaders = new Headers();
        myHeaders.append("Content-Type", "application/json");
        const rawBody = JSON.stringify(objLogin);
        const requestOptions = {
            method: "POST",
            headers: myHeaders,
            body: rawBody,
            redirect: "follow"
        };
        let response = await fetch("https://goalify.develotion.com/login.php", requestOptions);
        console.log(response);
        let body = await response.json();
        console.log(body);
        if (body.mensaje) {
            Alertar(body.mensaje)
        } else {
            NAV.push("page-home")
            token = body.token
            localStorage.setItem("token", body.token)
            localStorage.setItem("idUsuario", body.id);
            armarMenu()
            NAV.push("pantalla-home")
            document.querySelector("#usuarioLogin").value = ""
            document.querySelector("#passwordLogin").value = ""
        }

    }
}

function camposValidos(...datos) {
    for (let dato of datos) {
        if (dato == null || (dato == undefined) || dato == "") {
            return false;
        }
    }
    return true;
}


async function registrar() {
    let usuario = document.querySelector("#usuario").value;
    let password = document.querySelector("#password").value;
    let idPais = document.querySelector("#idPais").value;

    console.log(usuario);
    console.log(password);
    console.log(idPais);

    if (!camposValidos(usuario, password, idPais)) {
        Alertar("Todos los campos son obligatorios");
    }
    else {
        parseInt(idPais)
        let objUsuario = new Registro(usuario, password, idPais);
        console.log(objUsuario)
        console.log(JSON.stringify(objUsuario))

        const myHeaders = new Headers();
        myHeaders.append("Content-Type", "application/json");
        const rawBody = JSON.stringify(objUsuario);
        const requestOptions = {
            method: "POST",
            headers: myHeaders,
            body: rawBody,
            redirect: "follow"
        };
        let response = await fetch(URL_BASE + "usuarios.php", requestOptions);
        console.log(response);
        let body = await response.json();
        console.log(body);
        if (body.mensaje) {
            Alertar(body.mensaje)
        } else {
            Alertar("Usuario registrado correctamente");

        }
    }
}

async function mostrarObjetivos() {
    const myHeaders = new Headers();
    myHeaders.append("Content-Type", "application/json");
    myHeaders.append("token", localStorage.getItem("token"));
    myHeaders.append("iduser", localStorage.getItem("idUsuario"));

    const requestOptions = {
        method: "GET",
        headers: myHeaders,
        redirect: "follow"
    };
    let response = await fetch(URL_BASE + "objetivos.php", requestOptions);
    if (response.status == 401) {
        MostrarToast("sesión caducada", 2500)
        logout()
        return;
    }
    console.log(response);
    let body = await response.json();
    console.log(body);
    cargarSelectObjetivos(body.objetivos)

}

function cargarSelectObjetivos(lista) {
    let texto = ``;
    for (let obj of lista) {
        texto += ` <ion-select-option  value="${obj.id}">${obj.nombre}${obj.emoji}</ion-select-option>`
    }
    document.querySelector("#selectObjetivos").innerHTML = texto;
}

function cargarSelectCalificaciones() {
    let texto = ``;
    for (i = -5; i < 6; i++) {
        texto += ` <ion-select-option  value="${i}">${i}</ion-select-option>`
    }
    document.querySelector("#selectCalificacion").innerHTML = texto;
}
let paises = [];
async function obtenerPaises() {
    const myHeaders = new Headers();
    myHeaders.append("Content-Type", "application/json");
    const requestOptions = {
        method: "GET",
        headers: myHeaders,
        redirect: "follow"
    };
    try {
        let response = await fetch(URL_BASE + "paises.php", requestOptions);
        let body = await response.json();
        paises = body.paises;
        cargarSelectPaises(paises);
    } catch (error) {
        console.error("Error al obtener los países:");
        Alertar("Error", "No se pudieron cargar los países", error.message);
    }

}

function cargarSelectPaises(paises) {
    let texto = ""
    for (elPais of paises) {
        texto += `<ion-select-option value="${elPais.id}">${elPais.name}-${elPais.currency}${elPais.latitude}${elPais.longitude}</ion-select-option>`;
    }
    document.querySelector("#idPais").innerHTML = texto;
}




function logout() {
    localStorage.removeItem("token")
    MENU.close();
    armarMenu();
    NAV.push("page-home")
}

async function navegar(event) {
    let ruta = event.detail.to;
    console.log(ruta)
    ocultarPantallas();
    MENU.close();
    switch (ruta) {
        case "/":
            HOME.style.display = "block";
            break;
        case "/login":
            LOGIN.style.display = "block";
            break;
        case "/registro":
            REGISTRO.style.display = "block";
            break;
        case "/evaluaciones":
            EVALUACIONES.style.display = "block";
            mostrarObjetivos()
            cargarSelectCalificaciones()
            break;
        case "/verEvaluaciones":
            VEREVALUACIONES.style.display = "block";
            await obtenerEvaluaciones();
            cargarTabla(listaEvaluaciones)
            break;
        case "/verInforme":
            VERINFORME.style.display = "block";
            await obtenerEvaluaciones();
            mostrarPuntajeGlobal(listaEvaluaciones);
            mostrarPuntajeDiario(listaEvaluaciones);

            break;
        case "/verMapa":
            VERMAPA.style.display = "block";
            cargarMapa()
            break;

    }
}
function mostrarPuntajeGlobal(listaEvaluaciones) {
    let suma = 0;
    for (let evaluacion of listaEvaluaciones) {
        suma += evaluacion.calificacion
    }
    let promedio = listaEvaluaciones.length > 0 ? (suma / listaEvaluaciones.length).toFixed(2) : 0;
    document.querySelector("#puntajeGlobal").innerHTML = promedio;
}
function mostrarPuntajeDiario(listaEvaluaciones) {
    let hoy = new Date().toISOString().split("T")[0];
    let suma = 0;
    let count = 0;

    for (let evaluacion of listaEvaluaciones) {
        if (evaluacion.fecha === hoy) {
            suma += evaluacion.calificacion;
            count++;
        }
    }

    let promedio = count > 0 ? (suma / count).toFixed(2) : 0;
    document.querySelector("#puntajeDiario").innerHTML = promedio;
}



function armarMenu() {
    let elemsClaseDeslogueado = document.querySelectorAll(".deslogueado")
    let elemsClaseLogueado = document.querySelectorAll(".logueado")
    for (let elem of elemsClaseDeslogueado) {
        elem.style.display = "none"
    }
    for (let elem of elemsClaseLogueado) {
        elem.style.display = "none"
    }
    let estoyLogueado = localStorage.getItem("token") != null;
    if (estoyLogueado) {
        for (let elem of elemsClaseLogueado) {
            elem.style.display = "block"
        }

    } else {
        for (let elem of elemsClaseDeslogueado) {
            elem.style.display = "block"
        }

    }
}

function ocultarPantallas() {
    HOME.style.display = "none";
    LOGIN.style.display = "none";
    REGISTRO.style.display = "none";
    EVALUACIONES.style.display = "none";
    VEREVALUACIONES.style.display = "none";
    VERINFORME.style.display = "none";
    VERMAPA.style.display = "none";


}

async function agregarEvaluacion() {
    let idObjetivo = parseInt(document.querySelector("#selectObjetivos").value);
    let idUsuario = parseInt(localStorage.getItem("idUsuario"));
    let calificacion = document.querySelector("#selectCalificacion").value;
    const fechaCompleta = document.querySelector("#fecha").value;

    console.log(idObjetivo);
    console.log(idUsuario);
    console.log(calificacion);
    console.log(fechaCompleta);

    if (!camposValidos(idObjetivo, idUsuario, calificacion, fechaCompleta)) {
        Alertar("Todos los campos son obligatorios");
        return; // salimos de la función
    }

    // Validar que la fecha no sea posterior a hoy
    const fecha = fechaCompleta.split("T")[0]; // extraemos solo la fecha (yyyy-mm-dd)
    const fechaIngresada = new Date(fecha);

    const hoy = new Date();
    hoy.setHours(0, 0, 0, 0); // eliminamos hora para comparar solo fechas

    if (fechaIngresada > hoy) {
        Alertar("No se puede ingresar una fecha futura");
        return; // salimos de la función
    }

    let objEvaluacion = new Evaluacion(idObjetivo, idUsuario, calificacion, fecha);
    console.log(objEvaluacion);
    console.log(JSON.stringify(objEvaluacion));

    const myHeaders = new Headers();
    myHeaders.append("Content-Type", "application/json");
    myHeaders.append("token", localStorage.getItem("token"));
    myHeaders.append("iduser", idUsuario);

    const rawBody = JSON.stringify(objEvaluacion);
    const requestOptions = {
        method: "POST",
        headers: myHeaders,
        body: rawBody,
        redirect: "follow"
    };

    let response = await fetch(URL_BASE + "evaluaciones.php", requestOptions);
    if (response.status == 401) {
        MostrarToast("sesión caducada", 2500)
        logout()
        return;
    }
    let body = await response.json();

    if (body.mensaje) {
        Alertar(body.mensaje);
    } else {
        Alertar("Se agregó la Evaluación");
    }
}

let listaEvaluaciones = []

async function obtenerEvaluaciones() {
    const idUsuario = localStorage.getItem("idUsuario");
    const token = localStorage.getItem("token");
    console.log("ID Usuario:", idUsuario);
    console.log("Token:", token);

    const myHeaders = new Headers();
    myHeaders.append("Content-Type", "application/json");
    myHeaders.append("token", token);
    myHeaders.append("iduser", idUsuario);
    const requestOptions = {
        method: "GET",
        headers: myHeaders,
        redirect: "follow"
    };
    try {
        let response = await fetch(URL_BASE + `evaluaciones.php?idUsuario=${idUsuario}`, requestOptions);
        if (response.status == 401) {
            MostrarToast("sesión caducada", 2500)
            logout()
            return;
        }
        let body = await response.json();
        listaEvaluaciones = body.evaluaciones;
        return listaEvaluaciones;
    } catch (error) {
        Alertar("Error", "No se pudieron cargar las evaluaciones", error.message);
    }
}

function cargarTabla(lista) {
    let hoy = new Date();
    let haceUnaSemana = new Date();
    let haceUnMes = new Date();

    haceUnaSemana.setDate(hoy.getDate() - 7)
    haceUnMes.setDate(hoy.getDate() - 30)


    let filtro = document.querySelector("#filtroFecha").value
    let texto = ``;
    for (let obj of lista) {
        let fechaObj = new Date(obj.fecha)
        console.log("fecha obj    " + fechaObj)
        let mostrar = false;

        if (filtro == "ultimaSemana" && fechaObj >= haceUnaSemana) {
            mostrar = true;
        } else if (filtro == "ultimoMes" && fechaObj >= haceUnMes) {
            mostrar = true;


        } else if (filtro == "historico") {
            mostrar = true;
        }

        if (mostrar) {
            texto += `
                <tr id="fila-${obj.id}">
                    <td>${obj.idObjetivo}</td>
                    <td>${obj.calificacion}</td>
                    <td>${obj.fecha}</td>
                    <td>
                        <ion-button color="danger" size="small" onclick="eliminarEvaluacion(${obj.id})">
                            Eliminar
                        </ion-button>
                    </td>
                </tr>`;
        }

    }

    document.querySelector("#tablaEvaluaciones").innerHTML = texto;
}

async function eliminarEvaluacion(idEvaluacion) {
    const idUsuario = localStorage.getItem("idUsuario");
    const token = localStorage.getItem("token");

    const myHeaders = new Headers();
    myHeaders.append("Content-Type", "application/json");
    myHeaders.append("iduser", idUsuario);
    myHeaders.append("token", token);
    const requestOptions = {
        method: "DELETE",
        headers: myHeaders,
        redirect: "follow"
    };
    PrenderLoading("Eliminando evaluación...")
    let response = await fetch(URL_BASE + `evaluaciones.php?idEvaluacion=${idEvaluacion}`, requestOptions);
    let body = await response.json();
    ApagarLoading()
    if (body.mensaje) {
        Alertar(body.mensaje)
        document.getElementById(`fila-${idEvaluacion}`).remove();
    }
    else {
        alert("No se pudo eliminar la evaluación");
    }
}

let loading = document.createElement('ion-loading');
function PrenderLoading(texto) {
    document.body.appendChild(loading);
    loading.cssClass = 'my-custom-class';
    loading.message = texto;
    loading.present();
}

function ApagarLoading() {
    loading.dismiss();

}

function Alertar(titulo, subtitulo, mensaje) {
    const alert = document.createElement('ion-alert');
    document.body.appendChild(alert);
    alert.cssClass = 'my-custom-class';
    alert.header = titulo;
    alert.subHeader = subtitulo;
    alert.message = mensaje;
    alert.buttons = ['OK'];
    document.body.appendChild(alert);
    alert.present();
}

function MostrarToast(mensaje, duracion) {
    const toast = document.createElement('ion-toast');
    toast.message = mensaje;
    toast.duration = duracion;
    document.body.appendChild(toast);
    toast.present();
}



async function obtenerUsuariosPorPais() {
    const idUsuario = localStorage.getItem("idUsuario");
    const token = localStorage.getItem("token");

    const myHeaders = new Headers();
    myHeaders.append("Content-Type", "application/json");
    myHeaders.append("iduser", idUsuario);
    myHeaders.append("token", token);

    const requestOptions = {
        method: "GET",
        headers: myHeaders,
        redirect: "follow"
    };

    try {
        const response = await fetch(URL_BASE + "usuariosPorPais.php", requestOptions);

        if (!response.ok) {
            console.error("Error en la respuesta:", response.status);
            return null;
        }

        const body = await response.json();

        return body.paises;

    } catch (error) {
        return null;
    }
}

function cargarMapa() {
    setTimeout(function () { crearMapa(), 500 })
}
let map = null;
async function crearMapa() {
    let longitude = -58;
    let latitude = -19;
    if (map != null) {
        map.remove()
    }
    map = L.map('map').setView([latitude, longitude], 16)
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
        maxZoom: 3,
        attribution: '&copy; <a href="http://www.openstreetmap.org/copyright">OpenStreetMap</a>'
    }).addTo(map);

    let listaUsuariosPorPais = await obtenerUsuariosPorPais()

    for (let pais of paises) {
        let textoPopup = pais.name
        for (let unUsuarioPorPais of listaUsuariosPorPais) {
            if (unUsuarioPorPais.id == pais.id) {
                textoPopup += " cantidad de usuarios: " + unUsuarioPorPais.cantidadDeUsuarios
            }
        }
        L.marker([pais.latitude, pais.longitude]).addTo(map)
            .bindPopup(textoPopup)
    }
}





