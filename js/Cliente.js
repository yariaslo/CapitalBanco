// js/Cliente.js
export class Cliente {
    constructor(nombre, apellido, direccion, numeroIdentificacion, usuario, contrasena) {
        this.nombre = nombre;
        this.apellido = apellido;
        this.direccion = direccion;
        this.numeroIdentificacion = numeroIdentificacion;
        this.usuario = usuario;
        this.contrasena = contrasena;
        this.cuenta = null; // Se asignará después de crear la cuenta
    }

    // Métodos que delegan a la cuenta
    consultarSaldo() {
        if (!this.cuenta) {
            throw new Error('Cliente no tiene cuenta asignada');
        }
        return this.cuenta.consultarSaldo();
    }

    realizarDeposito(monto) {
        if (!this.cuenta) {
            throw new Error('Cliente no tiene cuenta asignada');
        }
        return this.cuenta.realizarDeposito(monto);
    }

    realizarRetiro(monto) {
        if (!this.cuenta) {
            throw new Error('Cliente no tiene cuenta asignada');
        }
        return this.cuenta.realizarRetiro(monto);
    }

    consultarMovimientos() {
        if (!this.cuenta) {
            throw new Error('Cliente no tiene cuenta asignada');
        }
        return this.cuenta.consultarMovimientos();
    }

    // Métodos propios del cliente
    obtenerNombreCompleto() {
        return `${this.nombre} ${this.apellido}`;
    }

    actualizarInformacion(nombre, apellido, direccion, contrasena = null) {
        this.nombre = nombre;
        this.apellido = apellido;
        this.direccion = direccion;
        
        if (contrasena) {
            this.contrasena = contrasena;
        }
    }

    validarCredenciales(usuario, contrasena) {
        return this.usuario === usuario && this.contrasena === contrasena;
    }
}