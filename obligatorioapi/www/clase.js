class Registro{
    constructor(usuario, password, idPais){
        this.usuario = usuario;
        this.password = password;
        this.idPais = idPais;
    }
}

class Login{
    constructor(usuario, password){
        this.usuario = usuario;
        this.password = password;
    }
}

class Evaluacion{
    constructor(idObjetivo, idUsuario, calificacion, fecha){
        this.idObjetivo = idObjetivo;
        this.idUsuario = idUsuario;
        this.calificacion = calificacion;
        this.fecha = fecha;
    }
}
