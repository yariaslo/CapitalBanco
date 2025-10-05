// js/main.js
import { Cliente } from './Cliente.js';
import { CuentaAhorros } from './CuentaAhorros.js';
import { CuentaCorriente } from './CuentaCorriente.js';

class CapitalBancoATM {
    constructor() {
        this.clientes = this.loadClientes();
        this.clienteActual = null;
        this.intentosLogin = 0;
        this.maxIntentos = 3;
        this.init();
    }

    init() {
        this.setupEventListeners();
        this.createDemoUser();
    }

    createDemoUser() {
        if (this.clientes.length === 0) {
            const cliente = new Cliente(
                'Juan', 'Pérez', 'Calle 123 #45-67',
                '12345678', 'demo', '123'
            );
            const cuenta = new CuentaAhorros(1001, 100000);
            cliente.cuenta = cuenta;
            this.clientes.push(cliente);
            this.saveClientes();
        }
    }

    setupEventListeners() {
        // Login screen
        document.getElementById('loginBtn').addEventListener('click', () => this.login());
        document.getElementById('registerBtn').addEventListener('click', () => this.showRegisterScreen());
        
        // Register screen  
        document.getElementById('registerSubmitBtn').addEventListener('click', () => {
            console.log('Botón registrar clickeado');
            this.register();
        });
        document.getElementById('backToLoginBtn').addEventListener('click', () => this.showLoginScreen());
        
        // Transaction screen
        document.getElementById('consultarSaldoBtn').addEventListener('click', () => this.consultarSaldo());
        document.getElementById('depositarBtn').addEventListener('click', () => this.showDepositModal());
        document.getElementById('retirarBtn').addEventListener('click', () => this.showRetiroModal());
        document.getElementById('transferirBtn').addEventListener('click', () => this.showTransferModal());
        document.getElementById('consultarMovimientosBtn').addEventListener('click', () => this.consultarMovimientos());
        document.getElementById('modificarDatosBtn').addEventListener('click', () => this.showModifyDataModal());
        document.getElementById('salirBtn').addEventListener('click', () => this.logout());
        
        // Modal
        document.querySelector('.close').addEventListener('click', () => this.closeModal());
        document.getElementById('modal').addEventListener('click', (e) => {
            if (e.target === document.getElementById('modal')) {
                this.closeModal();
            }
        });

        // Enter key listeners
        document.getElementById('password').addEventListener('keypress', (e) => {
            if (e.key === 'Enter') this.login();
        });
        
        // Debugging
        console.log('Event listeners configurados correctamente');
    }

    login() {
        const username = document.getElementById('username').value.trim();
        const password = document.getElementById('password').value.trim();
        const errorDiv = document.getElementById('loginError');
        const attemptsDiv = document.getElementById('loginAttempts');

        if (!username || !password) {
            this.showError(errorDiv, 'Por favor complete todos los campos');
            return;
        }

        const cliente = this.clientes.find(c => c.usuario === username && c.contrasena === password);
        
        if (cliente) {
            this.clienteActual = cliente;
            this.intentosLogin = 0;
            this.showTransactionScreen();
            this.clearForm();
        } else {
            this.intentosLogin++;
            const remainingAttempts = this.maxIntentos - this.intentosLogin;
            
            if (remainingAttempts > 0) {
                this.showError(errorDiv, 'Usuario o contraseña incorrectos');
                attemptsDiv.textContent = `Intentos restantes: ${remainingAttempts}`;
            } else {
                this.showError(errorDiv, 'Máximo número de intentos alcanzado. Inténtelo más tarde.');
                document.getElementById('loginBtn').disabled = true;
                setTimeout(() => {
                    document.getElementById('loginBtn').disabled = false;
                    this.intentosLogin = 0;
                    attemptsDiv.textContent = '';
                }, 30000);
            }
        }
    }

    register() {
        const formData = {
            nombre: document.getElementById('regNombre').value.trim(),
            apellido: document.getElementById('regApellido').value.trim(),
            direccion: document.getElementById('regDireccion').value.trim(),
            identificacion: document.getElementById('regIdentificacion').value.trim(),
            usuario: document.getElementById('regUsuario').value.trim(),
            contrasena: document.getElementById('regContrasena').value.trim(),
            tipoCuenta: document.getElementById('tipoCuenta').value,
            saldoInicial: parseFloat(document.getElementById('saldoInicial').value) || 0
        };

        const errorDiv = document.getElementById('registerError');

        // Validar datos
        if (!this.validateRegistrationData(formData)) {
            this.showError(errorDiv, 'Por favor complete todos los campos obligatorios correctamente');
            return;
        }

        // Validar longitud mínima de contraseña
        if (formData.contrasena.length < 3) {
            this.showError(errorDiv, 'La contraseña debe tener al menos 3 caracteres');
            return;
        }

        // Verificar si el usuario ya existe
        if (this.clientes.some(c => c.usuario === formData.usuario)) {
            this.showError(errorDiv, 'El nombre de usuario ya está en uso');
            return;
        }

        // Verificar si la identificación ya existe
        if (this.clientes.some(c => c.numeroIdentificacion === formData.identificacion)) {
            this.showError(errorDiv, 'Ya existe un cliente con esta identificación');
            return;
        }

        try {
            // Crear el cliente
            const cliente = new Cliente(
                formData.nombre,
                formData.apellido,
                formData.direccion,
                formData.identificacion,
                formData.usuario,
                formData.contrasena
            );

            // Crear la cuenta con número único
            const numeroCuenta = 1000 + this.clientes.length + 1;
            const cuenta = formData.tipoCuenta === 'ahorros' 
                ? new CuentaAhorros(numeroCuenta, formData.saldoInicial)
                : new CuentaCorriente(numeroCuenta, formData.saldoInicial);

            // Asignar la cuenta al cliente
            cliente.cuenta = cuenta;
            
            // Agregar el cliente a la lista
            this.clientes.push(cliente);
            this.saveClientes();

            // Mostrar mensaje de éxito
            this.showSuccess(errorDiv, `¡Usuario registrado exitosamente!\nNúmero de cuenta: ${numeroCuenta}\nTipo: ${formData.tipoCuenta === 'ahorros' ? 'Cuenta de Ahorros' : 'Cuenta Corriente'}`);
            
            // Limpiar formulario
            this.clearRegisterForm();
            
            // Volver al login después de 3 segundos
            setTimeout(() => this.showLoginScreen(), 3000);

        } catch (error) {
            console.error('Error al registrar usuario:', error);
            this.showError(errorDiv, 'Error al registrar el usuario. Por favor intente nuevamente.');
        }
    }

    validateRegistrationData(data) {
        // Verificar campos obligatorios (excluyendo saldoInicial que puede ser 0)
        const requiredFields = ['nombre', 'apellido', 'direccion', 'identificacion', 'usuario', 'contrasena'];
        
        for (let field of requiredFields) {
            if (!data[field] || data[field].trim() === '') {
                return false;
            }
        }
        
        // Verificar que tipoCuenta esté seleccionado
        if (!data.tipoCuenta) {
            return false;
        }
        
        // saldoInicial puede ser 0, pero debe ser un número válido
        if (isNaN(data.saldoInicial) || data.saldoInicial < 0) {
            return false;
        }
        
        return true;
    }

    showDepositModal() {
        const modalContent = `
            <h3>💳 Depositar</h3>
            <div class="form-group">
                <label for="depositAmount">Monto a depositar:</label>
                <input type="number" id="depositAmount" min="1" placeholder="Ingrese el monto">
            </div>
            <button class="btn btn-primary" onclick="atm.realizarDeposito()">Depositar</button>
        `;
        this.showModal(modalContent);
    }

    showRetiroModal() {
        const modalContent = `
            <h3>💸 Retirar</h3>
            <div class="form-group">
                <label for="withdrawAmount">Monto a retirar:</label>
                <input type="number" id="withdrawAmount" min="1" placeholder="Ingrese el monto">
            </div>
            <p><strong>Saldo disponible:</strong> $${this.clienteActual.cuenta.saldo.toLocaleString()}</p>
            ${this.clienteActual.cuenta.constructor.name === 'CuentaCorriente' ? 
                '<p><em>Cuenta corriente: Sobregiro disponible hasta $500,000</em></p>' : 
                '<p><em>Cuenta de ahorros: No permite sobregiros</em></p>'}
            <button class="btn btn-primary" onclick="atm.realizarRetiro()">Retirar</button>
        `;
        this.showModal(modalContent);
    }

    showTransferModal() {
        const modalContent = `
            <h3>🔄 Transferir</h3>
            <div class="form-group">
                <label for="transferAccount">Número de cuenta destino:</label>
                <input type="number" id="transferAccount" placeholder="Ingrese el número de cuenta">
            </div>
            <div class="form-group">
                <label for="transferAmount">Monto a transferir:</label>
                <input type="number" id="transferAmount" min="1" placeholder="Ingrese el monto">
            </div>
            <button class="btn btn-primary" onclick="atm.realizarTransferencia()">Transferir</button>
        `;
        this.showModal(modalContent);
    }

    showModifyDataModal() {
        const cliente = this.clienteActual;
        const modalContent = `
            <h3>✏️ Modificar Datos</h3>
            <div class="form-group">
                <label for="modNombre">Nombre:</label>
                <input type="text" id="modNombre" value="${cliente.nombre}">
            </div>
            <div class="form-group">
                <label for="modApellido">Apellido:</label>
                <input type="text" id="modApellido" value="${cliente.apellido}">
            </div>
            <div class="form-group">
                <label for="modDireccion">Dirección:</label>
                <input type="text" id="modDireccion" value="${cliente.direccion}">
            </div>
            <div class="form-group">
                <label for="modContrasena">Nueva Contraseña (opcional):</label>
                <input type="password" id="modContrasena" placeholder="Dejar en blanco para mantener actual">
            </div>
            <button class="btn btn-primary" onclick="atm.modificarDatos()">Guardar Cambios</button>
        `;
        this.showModal(modalContent);
    }

    realizarDeposito() {
        const amount = parseFloat(document.getElementById('depositAmount').value);
        if (!amount || amount <= 0) {
            alert('Por favor ingrese un monto válido');
            return;
        }

        const resultado = this.clienteActual.realizarDeposito(amount);
        this.updateBalance();
        this.saveClientes();
        this.closeModal();
        alert(`Depósito realizado exitosamente.\nNuevo saldo: $${this.clienteActual.cuenta.saldo.toLocaleString()}`);
    }

    realizarRetiro() {
        const amount = parseFloat(document.getElementById('withdrawAmount').value);
        if (!amount || amount <= 0) {
            alert('Por favor ingrese un monto válido');
            return;
        }

        try {
            const resultado = this.clienteActual.realizarRetiro(amount);
            this.updateBalance();
            this.saveClientes();
            this.closeModal();
            alert(`Retiro realizado exitosamente.\nNuevo saldo: $${this.clienteActual.cuenta.saldo.toLocaleString()}`);
        } catch (error) {
            alert(error.message);
        }
    }

    realizarTransferencia() {
        const numeroCuentaDestino = parseInt(document.getElementById('transferAccount').value);
        const amount = parseFloat(document.getElementById('transferAmount').value);
        
        if (!numeroCuentaDestino || !amount || amount <= 0) {
            alert('Por favor complete todos los campos con valores válidos');
            return;
        }

        const clienteDestino = this.clientes.find(c => c.cuenta.numeroCuenta === numeroCuentaDestino);
        if (!clienteDestino) {
            alert('Cuenta destino no encontrada');
            return;
        }

        if (clienteDestino === this.clienteActual) {
            alert('No puede transferir a su propia cuenta');
            return;
        }

        try {
            // Realizar retiro de cuenta origen
            this.clienteActual.realizarRetiro(amount);
            // Realizar depósito en cuenta destino
            clienteDestino.realizarDeposito(amount);
            
            this.updateBalance();
            this.saveClientes();
            this.closeModal();
            alert(`Transferencia realizada exitosamente.\nMonto: ${amount.toLocaleString()}\nA cuenta: ${numeroCuentaDestino}\nNuevo saldo: ${this.clienteActual.cuenta.saldo.toLocaleString()}`);
        } catch (error) {
            alert(error.message);
        }
    }

    modificarDatos() {
        const nombre = document.getElementById('modNombre').value.trim();
        const apellido = document.getElementById('modApellido').value.trim();
        const direccion = document.getElementById('modDireccion').value.trim();
        const nuevaContrasena = document.getElementById('modContrasena').value.trim();

        if (!nombre || !apellido || !direccion) {
            alert('Por favor complete todos los campos obligatorios');
            return;
        }

        this.clienteActual.nombre = nombre;
        this.clienteActual.apellido = apellido;
        this.clienteActual.direccion = direccion;
        
        if (nuevaContrasena) {
            this.clienteActual.contrasena = nuevaContrasena;
        }

        this.saveClientes();
        this.updateClientInfo();
        this.closeModal();
        alert('Datos actualizados exitosamente');
    }

    consultarSaldo() {
        const saldo = this.clienteActual.consultarSaldo();
        const content = `
            <div class="transaction-result">
                <h3>💰 Consulta de Saldo</h3>
                <div class="saldo-info">
                    <p><strong>Saldo actual:</strong> ${saldo.toLocaleString()}</p>
                    <p><strong>Tipo de cuenta:</strong> ${this.clienteActual.cuenta.constructor.name === 'CuentaAhorros' ? 'Cuenta de Ahorros' : 'Cuenta Corriente'}</p>
                    <p><strong>Número de cuenta:</strong> ${this.clienteActual.cuenta.numeroCuenta}</p>
                    ${this.clienteActual.cuenta.constructor.name === 'CuentaCorriente' ? 
                        '<p><strong>Sobregiro disponible:</strong> $500,000</p>' : 
                        '<p><em>Esta cuenta no permite sobregiros</em></p>'}
                </div>
            </div>
        `;
        document.getElementById('transactionContent').innerHTML = content;
    }

    consultarMovimientos() {
        const movimientos = this.clienteActual.consultarMovimientos();
        let content = '<h3>📋 Historial de Movimientos</h3>';
        
        if (movimientos.length === 0) {
            content += '<p>No hay movimientos registrados</p>';
        } else {
            content += `
                <table class="movements-table">
                    <thead>
                        <tr>
                            <th>Fecha</th>
                            <th>Tipo</th>
                            <th>Monto</th>
                            <th>Saldo</th>
                        </tr>
                    </thead>
                    <tbody>
            `;
            
            movimientos.forEach(mov => {
                content += `
                    <tr>
                        <td>${mov.fecha}</td>
                        <td>${mov.tipo}</td>
                        <td>${mov.monto.toLocaleString()}</td>
                        <td>${mov.saldoResultante.toLocaleString()}</td>
                    </tr>
                `;
            });
            
            content += '</tbody></table>';
        }
        
        document.getElementById('transactionContent').innerHTML = content;
    }

    // Screen navigation methods
    showLoginScreen() {
        this.hideAllScreens();
        document.getElementById('loginScreen').classList.add('active');
        this.clearForm();
    }

    showRegisterScreen() {
        this.hideAllScreens();
        document.getElementById('registerScreen').classList.add('active');
        this.clearForm();
    }

    showTransactionScreen() {
        this.hideAllScreens();
        document.getElementById('transactionScreen').classList.add('active');
        this.updateClientInfo();
        this.updateBalance();
        document.getElementById('transactionContent').innerHTML = `
            <div class="welcome-message">
                <h3>¡Bienvenido a Capital Banco! 🏧</h3>
                <p>Seleccione la operación que desea realizar usando los botones del menú.</p>
            </div>
        `;
    }

    hideAllScreens() {
        document.querySelectorAll('.screen').forEach(screen => {
            screen.classList.remove('active');
        });
    }

    // Modal methods
    showModal(content) {
        document.getElementById('modalContent').innerHTML = content;
        document.getElementById('modal').style.display = 'block';
    }

    closeModal() {
        document.getElementById('modal').style.display = 'none';
    }

    // Utility methods
    updateClientInfo() {
        if (this.clienteActual) {
            document.getElementById('clientName').textContent = `${this.clienteActual.nombre} ${this.clienteActual.apellido}`;
            document.getElementById('accountNumber').textContent = this.clienteActual.cuenta.numeroCuenta;
            document.getElementById('accountType').textContent = this.clienteActual.cuenta.constructor.name === 'CuentaAhorros' ? 'Cuenta de Ahorros' : 'Cuenta Corriente';
        }
    }

    updateBalance() {
        if (this.clienteActual) {
            document.getElementById('currentBalance').textContent = this.clienteActual.cuenta.saldo.toLocaleString();
        }
    }

    clearForm() {
        document.querySelectorAll('input').forEach(input => {
            if (input.type !== 'button' && input.type !== 'submit') {
                input.value = '';
            }
        });
        document.querySelectorAll('select').forEach(select => {
            select.selectedIndex = 0;
        });
        document.querySelectorAll('.error-message, .success-message').forEach(div => div.textContent = '');
        document.querySelectorAll('.attempts-info').forEach(div => div.textContent = '');
    }

    clearRegisterForm() {
        const registerInputs = ['regNombre', 'regApellido', 'regDireccion', 'regIdentificacion', 'regUsuario', 'regContrasena', 'saldoInicial'];
        
        registerInputs.forEach(id => {
            const element = document.getElementById(id);
            if (element) element.value = '';
        });
        
        document.getElementById('tipoCuenta').selectedIndex = 0;
    }

    showError(element, message) {
        element.textContent = message;
        element.className = 'error-message';
    }

    showSuccess(element, message) {
        element.innerHTML = message.replace(/\n/g, '<br>');
        element.className = 'success-message';
    }

    logout() {
        this.clienteActual = null;
        this.showLoginScreen();
    }

    // Data persistence methods
    saveClientes() {
        const clientesData = this.clientes.map(cliente => ({
            nombre: cliente.nombre,
            apellido: cliente.apellido,
            direccion: cliente.direccion,
            numeroIdentificacion: cliente.numeroIdentificacion,
            usuario: cliente.usuario,
            contrasena: cliente.contrasena,
            cuenta: {
                numeroCuenta: cliente.cuenta.numeroCuenta,
                saldo: cliente.cuenta.saldo,
                tipo: cliente.cuenta.constructor.name,
                movimientos: cliente.cuenta.movimientos
            }
        }));
        
        // Simulated storage - in a real app, this would be sent to a server
        this.clientesStorage = clientesData;
    }

    loadClientes() {
        // Simulated storage - in a real app, this would be loaded from a server
        if (!this.clientesStorage) return [];
        
        return this.clientesStorage.map(data => {
            const cliente = new Cliente(
                data.nombre,
                data.apellido,
                data.direccion,
                data.numeroIdentificacion,
                data.usuario,
                data.contrasena
            );
            
            const cuenta = data.cuenta.tipo === 'CuentaAhorros' 
                ? new CuentaAhorros(data.cuenta.numeroCuenta, data.cuenta.saldo)
                : new CuentaCorriente(data.cuenta.numeroCuenta, data.cuenta.saldo);
            
            cuenta.movimientos = data.cuenta.movimientos || [];
            cliente.cuenta = cuenta;
            
            return cliente;
        });
    }
}

// Initialize the application
const atm = new CapitalBancoATM();
window.atm = atm; // Make it globally accessible for modal callbacks