// js/CuentaAhorros.js
import { Cuenta } from './Cuenta.js';

export class CuentaAhorros extends Cuenta {
    constructor(numeroCuenta, saldo = 0) {
        super(numeroCuenta, saldo);
    }

    // Sobrescribe el método realizarRetiro para no permitir sobregiros
    realizarRetiro(monto) {
        if (monto <= 0) {
            throw new Error('El monto debe ser mayor a cero');
        }
        
        if (monto > this.saldo) {
            throw new Error('Saldo insuficiente. Las cuentas de ahorros no permiten sobregiros.');
        }
        
        this.saldo -= monto;
        this.registrarMovimiento('Retiro', monto);
        return this.saldo;
    }

    // Método específico de cuenta de ahorros
    calcularIntereses(tasaAnual = 0.02) {
        const intereses = this.saldo * (tasaAnual / 12); // Interés mensual
        if (intereses > 0) {
            this.realizarDeposito(intereses);
            this.movimientos[this.movimientos.length - 1].tipo = 'Intereses';
        }
        return intereses;
    }

    // Información específica del tipo de cuenta
    obtenerTipoCuenta() {
        return 'Cuenta de Ahorros';
    }

    obtenerCaracteristicas() {
        return [
            'No permite sobregiros',
            'Genera intereses mensuales',
            'Ideal para ahorro a largo plazo'
        ];
    }
}