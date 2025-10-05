// js/Cuenta.js
export class Cuenta {
    constructor(numeroCuenta, saldo = 0) {
        this.numeroCuenta = numeroCuenta;
        this.saldo = saldo;
        this.movimientos = [];
    }

    consultarSaldo() {
        return this.saldo;
    }

    realizarDeposito(monto) {
        if (monto <= 0) {
            throw new Error('El monto debe ser mayor a cero');
        }
        
        this.saldo += monto;
        this.registrarMovimiento('Depósito', monto);
        return this.saldo;
    }

    realizarRetiro(monto) {
        if (monto <= 0) {
            throw new Error('El monto debe ser mayor a cero');
        }
        
        if (monto > this.saldo) {
            throw new Error('Saldo insuficiente');
        }
        
        this.saldo -= monto;
        this.registrarMovimiento('Retiro', monto);
        return this.saldo;
    }

    registrarMovimiento(tipo, monto) {
        const movimiento = {
            fecha: new Date().toLocaleString('es-CO'),
            tipo: tipo,
            monto: monto,
            saldoResultante: this.saldo
        };
        this.movimientos.push(movimiento);
        
        // Mantener solo los últimos 50 movimientos
        if (this.movimientos.length > 50) {
            this.movimientos = this.movimientos.slice(-50);
        }
    }

    consultarMovimientos() {
        return [...this.movimientos].reverse(); // Retorna una copia en orden inverso (más recientes primero)
    }
}