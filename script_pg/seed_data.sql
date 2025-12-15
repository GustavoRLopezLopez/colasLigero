-- seed_data.sql
-- Datos de ejemplo para el proyecto Sistema de Colas
-- Ejecutar desde la carpeta script_pg: psql -d <db> -f seed_data.sql

BEGIN;

-- Ambientes
INSERT INTO ambientes (ambiente_id, nombre, descripcion, estado) VALUES
(1, 'Principal', 'Ambiente principal - planta baja', TRUE);

-- Dispensadores
INSERT INTO dispensadores (dispensador_id, ambiente_id, nombre, descripcion, puerto, velocidad, estado) VALUES
(1, 1, 'Dispensador-1', 'Dispensador frontal', 'COM1', 9600, TRUE);

-- Oficina
INSERT INTO oficina (oficina_id, codigo, nombre, descripcion, zona, nombre_servidor, ip_servidor, nombre_bd, horas_max_pReactivar) VALUES
(1, 'OF-01', 'Oficina Central', 'Oficina principal', 'Zona A', NULL, NULL, NULL, 0);

-- Modulos
INSERT INTO modulos (modulo_id, nombre, descripcion) VALUES
(1, 'Dispensador', 'Modulo de dispensador'),
(2, 'Atencion', 'Modulo de atencion al cliente');

-- Tipos de documento
INSERT INTO tiposDocumento (tipoDocumento_id, nombre, descripcion) VALUES
(1, 'DNI', 'Documento Nacional de Identidad'),
(5, 'Codigo Suministro', 'Codigo de suministro o RUC');

-- Estados de ticket
INSERT INTO estadosTicket (estadoTicket_id, nombre, descripcion) VALUES
(1, 'En espera', 'Ticket en cola'),
(3, 'En atencion', 'Ticket asignado y en atencion'),
(4, 'Atendido', 'Ticket atendido'),
(5, 'Ausente', 'Cliente ausente');

-- Tipos de atencion
INSERT INTO tiposAtencion (tipoAtencion_id, nombre, descripcion, orden, estado, visible_es, grupo_visual) VALUES
(1, 'Atencion General', 'Atencion para consultas generales', 1, TRUE, TRUE, 1),
(2, 'Pagos', 'Atencion para pagos y cobranzas', 2, TRUE, TRUE, 1);

-- Tipos de ticket
INSERT INTO tiposTicket (tipoTicket_id, tipoAtencion_id, nombre, descripcion, codigo_impresion, tiempo_optimo_atencion, tiempo_optimo_espera, orden, estado, visible_es) VALUES
(1, 1, 'Consulta General', 'Ticket para consultas', 'A', 5, 15, 1, TRUE, TRUE),
(2, 2, 'Pago de Servicio', 'Ticket para pagos', 'P', 10, 20, 1, TRUE, TRUE),
(3, 1, 'Preferencial', 'Atencion prioritaria', 'VIP', 3, 5, 0, TRUE, TRUE);

-- Tipos de ventanilla
INSERT INTO tiposVentanilla (tipoVentanilla_id, nombre, Descripcion) VALUES
(1, 'ATENDEDOR', 'Atendedor en mostrador'),
(2, 'OFICINA', 'Ventanilla de oficina');

-- VENTANILLAS (nota: la definición del schema tiene un posible typo en la FK a tiposAtencion)
-- Insertamos valores conservadores sin depender de restricciones adicionales
INSERT INTO ventanillas (ventanilla_id, tipoVentanilla_id, tipoAtencion_id, oficina_id, ambiente_id, nombre, nombre_tv, mac, Descripcion, HoraInicioAten, HoraFinAten, PermiteDerivacion, AceptaTickDerivados, tiempo_minimo_espera, tiempo_retardo_rellamada, numero_max_rellamada, estado)
VALUES
(1, 1, 1, 1, 1, 'Ventanilla-1', 'TV-1', '00:11:22:33:44:55', 'Ventanilla principal', NULL, NULL, FALSE, FALSE, FALSE, 1, 0, TRUE);

-- Estados de atendedor
INSERT INTO estadosAtendedor (estadoAtendedor_id, nombre, descripcion) VALUES
(1, 'Disponible', 'Atendedor disponible'),
(2, 'Ocupado', 'Atendedor en atencion'),
(3, 'Inactivo', 'No disponible');

-- Usuarios (operadores/dispensadores)
INSERT INTO usuarios (usuario_id, turno_id, perfil_id, dni, codigo, nombre, ape_paterno, ape_materno, login, clave, pin, fecha_ingreso, estado) VALUES
(1, 1, 1, '07712345', 'USR001', 'Juan', 'Perez', 'Lopez', 'jperez', 'changeme', '1234', NOW(), TRUE),
(2, 1, 2, '07854321', 'USR002', 'Maria', 'Garcia', 'Diaz', 'mgarcia', 'changeme', '4321', NOW(), TRUE);

-- Transacciones
INSERT INTO transacciones (transaccion_id, nombre, Descripcion, tipoAtencion_id, orden) VALUES
(1, 'Consulta Saldo', 'Transaccion de consulta de saldo', 1, 1),
(2, 'Pago Agua', 'Pago de suministro de agua', 2, 1);

-- Clientes auxiliares
INSERT INTO aux_clientes_pSuministro (dni, codigo_cliente) VALUES
('07712345', 'C-0001'),
('07854321', 'C-0002');

INSERT INTO aux_clientes_info (dni, info1, info2, info3, info4, info5) VALUES
('07712345', 'Ultimo pago: 2025-11-30', '', '', '', ''),
('07854321', 'Ultimo pago: 2025-12-05', '', '', '', '');

-- Ticket de ejemplo
INSERT INTO tickets (oficina_id, ambiente_id, dispensador_id, ventanilla_id, usuario_id, tipoAtencion_id, tipoTicket_id, estadosTicket_id, ticket, fecha, tipoDocumento_id, documento, nombre_cliente, codigo_cliente, hora_emision, tipoRegistro)
VALUES
(1, 1, 1, 1, 1, 1, 1, 1, 'A-001', NOW(), 1, '07712345', 'Juan Perez', 'C-0001', NOW(), 'A')
;

COMMIT;

-- Fin seed
