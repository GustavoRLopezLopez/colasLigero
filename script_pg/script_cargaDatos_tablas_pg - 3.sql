-- ============================================
-- DATOS DE PRUEBA v3.0 - SISTEMA DE COLAS
-- Basado en script_crea_tablas_pg - 3.sql
-- ============================================

-- Limpiar datos existentes (opcional, descomentar si necesitas resetear)
/*
TRUNCATE TABLE ticketTransacciones CASCADE;
TRUNCATE TABLE tickets CASCADE;
TRUNCATE TABLE transacciones CASCADE;
TRUNCATE TABLE tiposTicket CASCADE;
TRUNCATE TABLE tiposAtencion CASCADE;
TRUNCATE TABLE ventanillas CASCADE;
TRUNCATE TABLE tiposVentanilla CASCADE;
TRUNCATE TABLE dispensadores CASCADE;
TRUNCATE TABLE ambientes CASCADE;
TRUNCATE TABLE atendedores CASCADE;
TRUNCATE TABLE estadosAtendedor CASCADE;
TRUNCATE TABLE estadosTicket CASCADE;
TRUNCATE TABLE tiposDocumento CASCADE;
TRUNCATE TABLE oficina CASCADE;
TRUNCATE TABLE modulos CASCADE;
TRUNCATE TABLE usuarios CASCADE;
TRUNCATE TABLE sesiones CASCADE;
TRUNCATE TABLE aux_clientes_info CASCADE;
TRUNCATE TABLE aux_clientes_psuministro CASCADE;
*/
-- ============================================
-- 1. MÓDULOS
-- ============================================
INSERT INTO modulos (modulo_id, nombre, descripcion) VALUES
(1, 'Dispensador', 'Módulo dispensador de tickets'),
(2, 'Atendedor', 'Módulo de atención al cliente'),
(3, 'Display', 'Módulo display de visualización'),
(4, 'Administrador', 'Módulo de administración del sistema'),
(5, 'Reportes', 'Módulo de reportes y estadísticas');

-- ============================================
-- 2. OFICINAS
-- ============================================
INSERT INTO oficina (oficina_id, codigo, nombre, descripcion, zona, nombre_servidor, ip_servidor, nombre_bd, horas_max_pReactivar) VALUES
(1, 'OF001', 'Oficina Principal Lima', 'Oficina central de atención', 'Lima Centro', 'SRV-LIMA01', '192.168.1.100', 'sistema_colas', 24),
(2, 'OF002', 'Oficina San Isidro', 'Sucursal San Isidro', 'Lima Moderna', 'SRV-LIMA02', '192.168.1.101', 'sistema_colas', 24),
(3, 'OF003', 'Oficina Miraflores', 'Sucursal Miraflores', 'Lima Sur', 'SRV-LIMA03', '192.168.1.102', 'sistema_colas', 24);

-- ============================================
-- 3. ESTADOS DE TICKET
-- ============================================
INSERT INTO estadosTicket (estadoTicket_id, nombre, descripcion) VALUES
(1, 'En Espera', 'Ticket generado, cliente esperando ser llamado'),
(2, 'Llamando', 'Cliente siendo llamado a ventanilla'),
(3, 'En Atención', 'Cliente siendo atendido actualmente'),
(4, 'Atendido', 'Atención finalizada exitosamente'),
(5, 'Ausente', 'Cliente no se presentó al llamado'),
(6, 'Cancelado', 'Ticket cancelado por el sistema'),
(7, 'Derivado', 'Ticket derivado a otra área');

-- ============================================
-- 4. ESTADOS ATENDEDOR
-- ============================================
INSERT INTO estadosAtendedor (estadoAtendedor_id, nombre, descripcion) VALUES
(1, 'Disponible', 'Atendedor disponible para atender'),
(2, 'Ocupado', 'Atendedor atendiendo cliente'),
(3, 'Ausente', 'Atendedor ausente temporalmente'),
(4, 'En Descanso', 'Atendedor en horario de descanso'),
(5, 'Desconectado', 'Atendedor desconectado del sistema');

-- ============================================
-- 5. AMBIENTES
-- ============================================
INSERT INTO ambientes (ambiente_id, nombre, descripcion, estado) VALUES
(1, 'Piso 1 - Atención General', 'Primer piso - Área de atención general', true),
(2, 'Piso 1 - Atención VIP', 'Primer piso - Área VIP', true),
(3, 'Piso 2 - Área Comercial', 'Segundo piso - Atención comercial y empresarial', true),
(4, 'Piso 2 - Área Técnica', 'Segundo piso - Soporte técnico', true);

-- ============================================
-- 6. DISPENSADORES
-- ============================================
INSERT INTO dispensadores (dispensador_id, ambiente_id, nombre, descripcion, puerto, velocidad, estado) VALUES
(1, 1, 'Dispensador Principal 01', 'Dispensador entrada principal piso 1', 'COM1', 9600, true),
(2, 1, 'Dispensador Principal 02', 'Dispensador secundario piso 1', 'COM2', 9600, true),
(3, 2, 'Dispensador VIP 01', 'Dispensador área VIP', 'COM3', 9600, true),
(4, 3, 'Dispensador Comercial 01', 'Dispensador área comercial piso 2', 'COM4', 9600, true);

-- ============================================
-- 7. TIPOS DE DOCUMENTO
-- ============================================
INSERT INTO tiposDocumento (tipoDocumento_id, nombre, descripcion) VALUES
(1, 'DNI', 'Documento Nacional de Identidad'),
(2, 'RUC', 'Registro Único de Contribuyentes'),
(3, 'Carnet Extranjería', 'Carnet de extranjería'),
(4, 'Pasaporte', 'Pasaporte'),
(5, 'Código Suministro', 'Código de suministro del cliente'),
(6, 'Sin Documento', 'Cliente sin documento');

-- ============================================
-- 8. USUARIOS
-- ============================================
INSERT INTO usuarios (usuario_id, turno_id, perfil_id, dni, codigo, nombre, ape_paterno, ape_materno, login, clave, pin, fecha_ingreso, estado) VALUES
(1, 1, 2, '12345678', 'USR001', 'Juan Carlos', 'Pérez', 'García', 'jperez', 'pass123', '1234', '2024-01-15 08:00:00', true),
(2, 1, 2, '23456789', 'USR002', 'María Elena', 'Rodríguez', 'López', 'mrodriguez', 'pass123', '2345', '2024-01-15 08:00:00', true),
(3, 2, 2, '34567890', 'USR003', 'Carlos Alberto', 'Fernández', 'Silva', 'cfernandez', 'pass123', '3456', '2024-02-01 08:00:00', true),
(4, 1, 2, '45678901', 'USR004', 'Ana Patricia', 'Martínez', 'Díaz', 'amartinez', 'pass123', '4567', '2024-02-15 08:00:00', true),
(5, 1, 2, '56789012', 'USR005', 'Roberto Miguel', 'Sánchez', 'Torres', 'rsanchez', 'pass123', '5678', '2024-03-01 08:00:00', true),
(6, 2, 2, '67890123', 'USR006', 'Laura Isabel', 'Ramírez', 'Castro', 'lramirez', 'pass123', '6789', '2024-03-15 08:00:00', true);

-- ============================================
-- 9. TIPOS DE ATENCIÓN
-- NOTA: grupo_visual agrupa tipos de atención en la UI
-- grupo_visual = 1: Operaciones principales
-- grupo_visual = 2: Operaciones especiales
-- ============================================
INSERT INTO tiposAtencion (tipoAtencion_id, nombre, descripcion, orden, estado, visible_es, grupo_visual) VALUES
(1, 'Atención General', 'Consultas generales y trámites básicos', 1, true, true, 1),
(2, 'Reclamos', 'Registro y seguimiento de reclamos', 2, true, true, 1),
(3, 'Pagos', 'Pagos, facturación y consultas de deuda', 3, true, true, 1),
(4, 'Información', 'Información y orientación general', 4, true, true, 1),
(5, 'Atención VIP', 'Atención preferencial para clientes especiales', 5, true, true, 2),
(6, 'Atención Empresarial', 'Atención para clientes corporativos', 6, true, true, 2),
(7, 'Nuevos Suministros', 'Solicitud de nuevos servicios', 7, true, true, 1),
(8, 'Corte y Reconexión', 'Gestión de cortes y reconexiones', 8, true, true, 1),
-- IMPORTANTE: Reactivar NO tiene tipos de ticket asociados
(9, 'Reactivar', 'Reactivación de tickets vencidos o perdidos', 99, true, false, 2);

-- ============================================
-- 10. TIPOS DE TICKET
-- NOTA: NO hay tipos de ticket para tipoAtencion_id = 9 (Reactivar)
-- ============================================
INSERT INTO tiposTicket (tipoTicket_id, tipoAtencion_id, nombre, descripcion, codigo_impresion, codigo_tarjeta, tiempo_optimo_atencion, tiempo_optimo_espera, tiempo_demora_atencion, orden, estado, visible_es) VALUES
-- Atención General (tipoAtencion_id = 1)
(1, 1, 'Preferencial', 'Ticket preferencial para adultos mayores, gestantes y discapacitados', 'P', 'PREF01', 8, 5, 12, 1, true, true),
(2, 1, 'Regular', 'Ticket regular para atención general', 'R', 'REG01', 12, 10, 18, 2, true, true),
(3, 1, 'Express', 'Atención rápida para trámites simples', 'E', 'EXP01', 5, 3, 8, 3, true, true),

-- Reclamos (tipoAtencion_id = 2)
(4, 2, 'Preferencial', 'Reclamo con prioridad', 'P', 'PREF02', 10, 5, 15, 1, true, true),
(5, 2, 'Regular', 'Reclamo estándar', 'R', 'REG02', 15, 10, 20, 2, true, true),
(6, 2, 'Urgente', 'Reclamo urgente', 'U', 'URG01', 8, 5, 12, 3, true, true),

-- Pagos (tipoAtencion_id = 3)
(7, 3, 'Empresarial', 'Pagos de clientes empresariales', 'E', 'EMP01', 20, 15, 25, 1, true, true),
(8, 3, 'Regular', 'Pagos de clientes regulares', 'R', 'REG03', 12, 10, 18, 2, true, true),
(9, 3, 'Express', 'Pago rápido con tarjeta', 'X', 'EXP02', 5, 3, 8, 3, true, true),

-- Información (tipoAtencion_id = 4)
(10, 4, 'Información', 'Consultas informativas generales', 'I', 'INF01', 5, 3, 8, 1, true, true),
(11, 4, 'Orientación', 'Orientación sobre trámites', 'O', 'ORI01', 8, 5, 12, 2, true, true),

-- VIP (tipoAtencion_id = 5)
(12, 5, 'VIP', 'Atención VIP exclusiva', 'V', 'VIP01', 15, 2, 20, 1, true, true),

-- Empresarial (tipoAtencion_id = 6)
(13, 6, 'Empresarial', 'Atención empresarial corporativa', 'E', 'EMP02', 25, 10, 35, 1, true, true),
(14, 6, 'Express Empresarial', 'Atención rápida empresarial', 'X', 'EXP03', 15, 8, 20, 2, true, true),

-- Nuevos Suministros (tipoAtencion_id = 7)
(15, 7, 'Nuevo Suministro', 'Solicitud de nuevo servicio', 'N', 'NEW01', 20, 15, 30, 1, true, true),

-- Corte y Reconexión (tipoAtencion_id = 8)
(16, 8, 'Reconexión', 'Solicitud de reconexión de servicio', 'C', 'REC01', 15, 10, 20, 1, true, true),
(17, 8, 'Corte Programado', 'Gestión de corte programado', 'CP', 'COR01', 10, 8, 15, 2, true, true);

-- NOTA: NO hay tipos de ticket para tipoAtencion_id = 9 (Reactivar)

-- ============================================
-- 11. TIPOS DE VENTANILLA
-- ============================================
INSERT INTO tiposVentanilla (tipoVentanilla_id, nombre, Descripcion) VALUES
(1, 'Ventanilla General', 'Ventanilla de atención general'),
(2, 'Ventanilla Preferencial', 'Ventanilla para atención preferencial'),
(3, 'Ventanilla Empresarial', 'Ventanilla para clientes empresariales'),
(4, 'Ventanilla Express', 'Ventanilla para atención rápida'),
(5, 'Ventanilla VIP', 'Ventanilla exclusiva para clientes VIP');

-- ============================================
-- 12. VENTANILLAS
-- NOTA: Ahora cada ventanilla tiene un tipoAtencion_id asignado
-- ============================================
INSERT INTO ventanillas (ventanilla_id, tipoVentanilla_id, tipoAtencion_id, oficina_id, ambiente_id, nombre, nombre_tv, mac, Descripcion, HoraInicioAten, HoraFinAten, PermiteDerivacion, AceptaTickDerivados, tiempo_minimo_espera, tiempo_retardo_rellamada, numero_max_rellamada, estado) VALUES
-- Ventanillas para Atención General (tipoAtencion_id = 1)
(1, 1, 1, 1, 1, 'Ventanilla 01', 'VENT-01', '00:11:22:33:44:01', 'Ventanilla general 1', NULL, NULL, true, true, false, 2, 3, true),
(2, 1, 1, 1, 1, 'Ventanilla 02', 'VENT-02', '00:11:22:33:44:02', 'Ventanilla general 2', NULL, NULL, true, true, false, 2, 3, true),
(3, 2, 1, 1, 2, 'Ventanilla 03', 'VENT-03', '00:11:22:33:44:03', 'Ventanilla preferencial 1', NULL, NULL, false, false, false, 1, 3, true),

-- Ventanillas para Reclamos (tipoAtencion_id = 2)
(4, 1, 2, 1, 1, 'Ventanilla 04', 'VENT-04', '00:11:22:33:44:04', 'Ventanilla reclamos 1', NULL, NULL, true, true, false, 2, 3, true),

-- Ventanillas para Pagos (tipoAtencion_id = 3)
(5, 1, 3, 1, 1, 'Ventanilla 05', 'VENT-05', '00:11:22:33:44:05', 'Ventanilla pagos 1', NULL, NULL, false, false, false, 2, 2, true),
(6, 4, 3, 1, 1, 'Ventanilla 06', 'VENT-06', '00:11:22:33:44:06', 'Ventanilla pagos express', NULL, NULL, false, false, false, 1, 2, true),

-- Ventanillas VIP (tipoAtencion_id = 5)
(7, 5, 5, 1, 2, 'Ventanilla 07', 'VENT-07', '00:11:22:33:44:07', 'Ventanilla VIP 1', NULL, NULL, false, false, false, 1, 2, true),

-- Ventanillas Empresariales (tipoAtencion_id = 6)
(8, 3, 6, 1, 3, 'Ventanilla 08', 'VENT-08', '00:11:22:33:44:08', 'Ventanilla empresarial 1', NULL, NULL, false, false, false, 2, 2, true);

-- ============================================
-- 13. TRANSACCIONES
-- ============================================
INSERT INTO transacciones (transaccion_id, nombre, Descripcion, tipoAtencion_id, orden) VALUES
(1, 'Consulta de Cuenta', 'Consulta de estado de cuenta corriente', 1, 1),
(2, 'Actualización de Datos', 'Actualización de datos personales', 1, 2),
(3, 'Solicitud de Certificado', 'Solicitud de certificados diversos', 1, 3),
(4, 'Registro de Reclamo', 'Registro de nuevo reclamo', 2, 1),
(5, 'Seguimiento de Reclamo', 'Consulta estado de reclamo existente', 2, 2),
(6, 'Pago en Efectivo', 'Pago de factura en efectivo', 3, 1),
(7, 'Pago con Tarjeta', 'Pago de factura con tarjeta', 3, 2),
(8, 'Pago Empresarial', 'Pago de clientes corporativos', 3, 3),
(9, 'Información General', 'Consultas informativas', 4, 1),
(10, 'Orientación de Trámites', 'Orientación sobre procedimientos', 4, 2);

-- ============================================
-- 14. CLIENTES AUXILIARES - SUMINISTRO
-- ============================================
INSERT INTO aux_clientes_psuministro (dni, codigo_cliente) VALUES
('12345678', 'CLI001'),
('23456789', 'CLI002'),
('34567890', 'SUM12345'),
('45678901', 'SUM67890'),
('56789012', '20123456789'),
('67890123', 'CLI003'),
('78901234', 'SUM11111'),
('89012345', '20234567890'),
('90123456', 'CLI004'),
('01234567', 'SUM22222'),
('11223344', 'CLI005'),
('22334455', 'SUM33333'),
('33445566', 'CLI006'),
('44556677', 'SUM44444'),
('55667788', 'CLI007');

-- ============================================
-- 15. CLIENTES AUXILIARES - INFO
-- ============================================
INSERT INTO aux_clientes_info (dni, info1, info2, info3, info4, info5) VALUES
('12345678', '2024-12-15', 'S/', '150.00', 'Al día', 'Lima'),
('23456789', '2024-12-10', 'S/', '250.50', 'Deuda pendiente', 'Lima'),
('34567890', '2024-12-20', 'S/', '0.00', 'Al día', 'Callao'),
('45678901', '2024-12-05', 'S/', '180.00', 'Al día', 'Lima'),
('56789012', '2024-11-30', 'S/', '500.00', 'Deuda pendiente', 'Lima'),
('67890123', '2024-12-18', 'S/', '320.00', 'Al día', 'San Isidro'),
('78901234', '2024-12-08', 'S/', '95.00', 'Al día', 'Miraflores');

-- ============================================
-- 16. SESIONES DE EJEMPLO
-- ============================================
INSERT INTO sesiones (modulo_id, usuario_id, hora_inicio, hora_fin) VALUES
-- Sesión activa de dispensador
(1, 1, CURRENT_TIMESTAMP - INTERVAL '2 hours', NULL),
-- Sesiones cerradas del día
(2, 2, CURRENT_TIMESTAMP - INTERVAL '5 hours', CURRENT_TIMESTAMP - INTERVAL '1 hour'),
(1, 3, CURRENT_TIMESTAMP - INTERVAL '6 hours', CURRENT_TIMESTAMP - INTERVAL '4 hours');


-- ============================================
-- 17. ATENDEDORES (Estado actual)
-- ============================================
INSERT INTO atendedores (id_usuario, id_ventanilla, fecha, estadoatendedor_id) VALUES
(1, 1, CURRENT_TIMESTAMP, 1),  -- Disponible
(2, 2, CURRENT_TIMESTAMP, 2),  -- Ocupado
(3, 4, CURRENT_TIMESTAMP, 1),  -- Disponible
(4, 5, CURRENT_TIMESTAMP, 2),  -- Ocupado
(5, 7, CURRENT_TIMESTAMP, 3);  -- Ausente

-- ============================================
-- 18. TICKETS DE EJEMPLO (OPCIONAL - comentados por defecto)
-- Descomenta si quieres tickets de prueba
-- ============================================

DO $$
DECLARE
  v_sesion_id INTEGER;
BEGIN
    -- Paso 1: Obtener el sesion_id
    SELECT sesion_id INTO v_sesion_id
    FROM sesiones 
    WHERE modulo_id = 1 AND usuario_id = 1 AND hora_fin IS NULL 
    LIMIT 1;

    -- Tickets en espera
    INSERT INTO tickets (oficina_id, ambiente_id, dispensador_id, ventanilla_id, usuario_id, tipoAtencion_id, tipoTicket_id, estadosTicket_id, ticket, fecha, tipoDocumento_id, documento, nombre_cliente, codigo_cliente, hora_emision, hora_asignacion, hora_inicio_atencion, hora_fin_atencion, tipoRegistro, sesion_id_origen) VALUES
    (1, 1, 1, 0, 0, 1, 2, 1, 'R-001', CURRENT_TIMESTAMP, 1, '12345678', 'Pedro Martínez López', 'CLI001', CURRENT_TIMESTAMP - INTERVAL '10 minutes', NULL, NULL, NULL, 'A', v_sesion_id),
    (1, 1, 1, 0, 0, 1, 1, 1, 'P-001', CURRENT_TIMESTAMP, 1, '78901234', 'Rosa García Flores', 'SUM11111', CURRENT_TIMESTAMP - INTERVAL '8 minutes', NULL, NULL, NULL, 'A', v_sesion_id),
    (1, 1, 1, 0, 0, 2, 5, 1, 'R-002', CURRENT_TIMESTAMP, 1, '34567890', 'Luis Alberto Mendoza', 'SUM12345', CURRENT_TIMESTAMP - INTERVAL '5 minutes', NULL, NULL, NULL, 'A', v_sesion_id),
    (1, 1, 2, 0, 0, 3, 8, 1, 'R-003', CURRENT_TIMESTAMP, 1, '45678901', 'Carmen Rosa Tejada', 'SUM67890', CURRENT_TIMESTAMP - INTERVAL '3 minutes', NULL, NULL, NULL, 'A', v_sesion_id);

    -- Tickets en atención
    INSERT INTO tickets (oficina_id, ambiente_id, dispensador_id, ventanilla_id, usuario_id, tipoAtencion_id, tipoTicket_id, estadosTicket_id, ticket, fecha, tipoDocumento_id, documento, nombre_cliente, codigo_cliente, hora_emision, hora_asignacion, hora_inicio_atencion, hora_fin_atencion, tipoRegistro, sesion_id_origen) VALUES
    (1, 1, 1, 1, 1, 1, 2, 3, 'R-004', CURRENT_TIMESTAMP, 1, '23456789', 'Jorge Luis Vargas', 'CLI002', CURRENT_TIMESTAMP - INTERVAL '15 minutes', CURRENT_TIMESTAMP - INTERVAL '5 minutes', CURRENT_TIMESTAMP - INTERVAL '5 minutes', NULL, 'A', v_sesion_id),
    (1, 1, 1, 2, 2, 1, 1, 3, 'P-002', CURRENT_TIMESTAMP, 1, '67890123', 'María Teresa Ochoa', 'CLI003', CURRENT_TIMESTAMP - INTERVAL '20 minutes', CURRENT_TIMESTAMP - INTERVAL '8 minutes', CURRENT_TIMESTAMP - INTERVAL '8 minutes', NULL, 'A', v_sesion_id);

    -- Tickets atendidos
    INSERT INTO tickets (oficina_id, ambiente_id, dispensador_id, ventanilla_id, usuario_id, tipoAtencion_id, tipoTicket_id, estadosTicket_id, ticket, fecha, tipoDocumento_id, documento, nombre_cliente, codigo_cliente, hora_emision, hora_asignacion, hora_inicio_atencion, hora_fin_atencion, tipoRegistro, sesion_id_origen) VALUES
    (1, 1, 1, 1, 1, 1, 2, 4, 'R-005', CURRENT_TIMESTAMP, 1, '56789012', 'Antonio Ramírez Cruz', '20123456789', CURRENT_TIMESTAMP - INTERVAL '2 hours', CURRENT_TIMESTAMP - INTERVAL '1 hour 50 minutes', CURRENT_TIMESTAMP - INTERVAL '1 hour 45 minutes', CURRENT_TIMESTAMP - INTERVAL '1 hour 30 minutes', 'A', v_sesion_id),
    (1, 1, 1, 2, 2, 1, 3, 4, 'E-001', CURRENT_TIMESTAMP, 1, '89012345', 'Sandra Patricia Luna', '20234567890', CURRENT_TIMESTAMP - INTERVAL '1 hour 45 minutes', CURRENT_TIMESTAMP - INTERVAL '1 hour 35 minutes', CURRENT_TIMESTAMP - INTERVAL '1 hour 30 minutes', CURRENT_TIMESTAMP - INTERVAL '1 hour 20 minutes', 'A', v_sesion_id);

END $$;

-- ============================================
-- VERIFICACIÓN DE DATOS INSERTADOS
-- ============================================
SELECT '=== VERIFICACIÓN DE DATOS INSERTADOS ===' as mensaje;

SELECT 'Módulos' as tabla, COUNT(*) as total FROM modulos
UNION ALL
SELECT 'Oficinas', COUNT(*) FROM oficina
UNION ALL
SELECT 'Estados de Ticket', COUNT(*) FROM estadosTicket
UNION ALL
SELECT 'Estados Atendedor', COUNT(*) FROM estadosAtendedor
UNION ALL
SELECT 'Ambientes', COUNT(*) FROM ambientes
UNION ALL
SELECT 'Dispensadores', COUNT(*) FROM dispensadores
UNION ALL
SELECT 'Tipos Documento', COUNT(*) FROM tiposDocumento
UNION ALL
SELECT 'Usuarios', COUNT(*) FROM usuarios
UNION ALL
SELECT 'Tipos de Atención', COUNT(*) FROM tiposAtencion
UNION ALL
SELECT 'Tipos de Ticket', COUNT(*) FROM tiposTicket
UNION ALL
SELECT 'Tipos Ventanilla', COUNT(*) FROM tiposVentanilla
UNION ALL
SELECT 'Ventanillas', COUNT(*) FROM ventanillas
UNION ALL
SELECT 'Transacciones', COUNT(*) FROM transacciones
UNION ALL
SELECT 'Clientes Suministro', COUNT(*) FROM aux_clientes_psuministro
UNION ALL
SELECT 'Clientes Info', COUNT(*) FROM aux_clientes_info
UNION ALL
SELECT 'Sesiones', COUNT(*) FROM sesiones
UNION ALL
SELECT 'Atendedores', COUNT(*) FROM atendedores
UNION ALL
SELECT 'Tickets', COUNT(*) FROM tickets;

-- Verificar tipos de atención (incluyendo Reactivar)
SELECT '=== TIPOS DE ATENCIÓN ===' as mensaje;
SELECT tipoatencion_id, nombre, visible_es, grupo_visual, 
       (SELECT COUNT(*) FROM tiposticket WHERE tipoatencion_id = ta.tipoatencion_id) as cant_tipos_ticket
FROM tiposatencion ta
ORDER BY orden;

-- Verificar que Reactivar no tiene tipos de ticket
SELECT '=== VERIFICAR REACTIVAR SIN TIPOS DE TICKET ===' as mensaje;
SELECT 
    ta.tipoatencion_id,
    ta.nombre,
    COUNT(tt.tipoticket_id) as cantidad_tipos_ticket
FROM tiposatencion ta
LEFT JOIN tiposticket tt ON ta.tipoatencion_id = tt.tipoatencion_id
WHERE ta.nombre = 'Reactivar'
GROUP BY ta.tipoatencion_id, ta.nombre;

-- Ver tickets del día (si hay)
SELECT '=== TICKETS DEL DÍA ===' as mensaje;
SELECT 
    COUNT(*) as total_tickets,
    COUNT(CASE WHEN estadosticket_id = 1 THEN 1 END) as en_espera,
    COUNT(CASE WHEN estadosticket_id = 3 THEN 1 END) as en_atencion,
    COUNT(CASE WHEN estadosticket_id = 4 THEN 1 END) as atendidos
FROM tickets
WHERE DATE(fecha) = CURRENT_DATE;




-- FIN DEL SCRIPT DE CARGA DE DATOS DE PRUEBA

INSERT INTO usuarios (usuario_id, turno_id, perfil_id, dni, codigo, nombre, ape_paterno, ape_materno, login, clave, pin, fecha_ingreso, estado)
VALUES (99, 0, 1, '99999999', 'ADMIN', 'Administrador', 'Sistema', 'Principal', 'admin', 'admin123', '9999', CURRENT_TIMESTAMP, true)
ON CONFLICT (usuario_id) DO NOTHING;

Select * From Tickets

Select * From usuarios

Select * From ventanillas


Select * From tiposatencion

Select * From estadosticket