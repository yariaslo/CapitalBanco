// js/CuentaCorriente.js
import { Cuenta } from './Cuenta.js';

export class CuentaCorriente extends Cuenta {
    constructor(numeroCuenta, saldo = 0) {
        super(numeroCuenta, saldo);
        this.limiteSobregiro = 500000; // $500,000 COP
    }

    // Sobrescribe el método realizarRetiro para permitir sobregiros
    realizarRetiro(monto) {
        if (monto <= 0) {
            throw new Error('El monto debe ser mayor a cero');
        }
        
        const saldoDisponible = this.saldo + this.limiteSobregiro;
        
        if (monto > saldoDisponible) {
            throw new Error(`Límite de sobregiro excedido. Máximo disponible: $${saldoDisponible.toLocaleString()}`);
        }
        
        this.saldo -= monto;
        
        // Registrar el tipo de movimiento según si usa sobregiro o no
        if (this.saldo < 0) {
            this.registrarMovimiento('Retiro con sobregiro', monto);
        } else {
            this.registrarMovimiento('Retiro', monto);
        }
        
        return this.saldo;
    }

    // Método específico para consultar el sobregiro disponible
    consultarSobregiროDisponible() {
        if (this.saldo >= 0) {
            return this.limiteSobregiro;
        } else {
            return this.limiteSobregiro + this.saldo; // saldo es negativo
        }
    }

    // Método para verificar si está en sobregiro
    estaEnSobregiro() {
        return this.saldo < 0;
    }

    // Método para obtener el monto del sobregiro utilizado
    obtenerSobregiროUtilizado() {
        return this.saldo < 0 ? Math.abs(this.saldo) : 0;
    }

    // Sobrescribe consultarSaldo para mostrar información completa
    consultarSaldo() {
        return {
            saldo: this.saldo,
            estaEnSobregiro: this.estaEnSobregiro(),
            sobregiროUtilizado: this.obtenerSobregiროUtilizado(),
            sobregiროDisponible: this.consultarSobregiროDisponible(),
            limiteSobregiro: this.limiteSobregiro
        };
    }

    // Información específica del tipo de cuenta
    obtenerTipoCuenta() {
        return 'Cuenta Corriente';
    }

    obtenerCaracteristicas() {
        return [
            `Permite sobregiro hasta $${this.limiteSobregiro.toLocaleString()}`,
            'Ideal para movimientos frecuentes',
            'Acceso inmediato a fondos adicionales'
        ];
    }

    // Método para aplicar comisión por sobregiro (si se requiere)
    aplicarComisionSobregiro(porcentaje = 0.02) {
        if (this.estaEnSobregiro()) {
            const comision = this.obtenerSobregiროUtilizado() * porcentaje;
            this.saldo -= comision;
            this.registrarMovimiento('Comisión sobregiro', comision);
            return comision;
        }
        return 0;
    }
}