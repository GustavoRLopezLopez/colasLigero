-- ============================================
-- PROCEDIMIENTO ALMACENADO: sp_llamar_siguiente_ticket
-- Lógica para llamar el siguiente ticket según prioridad
-- ============================================

CREATE OR REPLACE FUNCTION sp_llamar_siguiente_ticket(
    p_ventanilla_id SMALLINT,
    p_usuario_id SMALLINT,
    p_tipo_atencion_id SMALLINT
)
RETURNS TABLE(
    ticket_id INTEGER,
    ticket VARCHAR(10),
    tipoatencion_id SMALLINT,
    tipoticket_id SMALLINT,
    nombre_cliente VARCHAR(100),
    codigo_cliente VARCHAR(50),
    tipo_atencion_nombre VARCHAR(50),
    tipo_ticket_nombre VARCHAR(50),
    es_derivado BOOLEAN,
    mensaje VARCHAR(200)
) 
LANGUAGE plpgsql
AS $$
DECLARE
    v_ticket_id INTEGER;
    v_count INTEGER;
BEGIN
    -- Verificar si hay tickets disponibles
    SELECT COUNT(*) INTO v_count
    FROM tickets t
    WHERE DATE(t.fecha) = CURRENT_DATE
      AND t.tipoatencion_id = p_tipo_atencion_id
      AND t.estadosticket_id = 1; -- En espera
    
    -- Si no hay tickets en espera
    IF v_count = 0 THEN
        RETURN QUERY
        SELECT 
            NULL::INTEGER,
            NULL::VARCHAR(10),
            NULL::SMALLINT,
            NULL::SMALLINT,
            NULL::VARCHAR(100),
            NULL::VARCHAR(50),
            NULL::VARCHAR(50),
            NULL::VARCHAR(50),
            NULL::BOOLEAN,
            'No hay tickets en espera'::VARCHAR(200);
        RETURN;
    END IF;

    -- Buscar el siguiente ticket según prioridad:
    -- 1. Tickets derivados (más antiguos primero)
    -- 2. Tickets preferenciales en espera (más antiguos primero)
    -- 3. Tickets regulares en espera (más antiguos primero)
    
    SELECT t.ticket_id INTO v_ticket_id
    FROM tickets t
    JOIN tiposticket tt ON t.tipoticket_id = tt.tipoticket_id
    WHERE DATE(t.fecha) = CURRENT_DATE
      AND t.tipoatencion_id = p_tipo_atencion_id
      AND t.estadosticket_id = 1 -- En espera
    ORDER BY 
        -- Prioridad 1: Derivados primero
        CASE WHEN t.tiporegistro = 'D' THEN 1 ELSE 2 END,
        -- Prioridad 2: Tickets preferenciales
        CASE WHEN tt.nombre ILIKE '%preferencial%' OR tt.nombre ILIKE '%vip%' THEN 1 ELSE 2 END,
        -- Prioridad 3: Por hora de emisión (más antiguo primero)
        t.hora_emision ASC
    LIMIT 1;

    -- Actualizar el ticket a estado "Llamando"
    UPDATE tickets
    SET estadosticket_id = 2,
        ventanilla_id = p_ventanilla_id,
        usuario_id = p_usuario_id,
        hora_asignacion = CURRENT_TIMESTAMP
    WHERE tickets.ticket_id = v_ticket_id;

    -- Retornar información del ticket llamado
    RETURN QUERY
    SELECT 
        t.ticket_id,
        t.ticket,
        t.tipoatencion_id,
        t.tipoticket_id,
        t.nombre_cliente,
        t.codigo_cliente,
        ta.nombre as tipo_atencion_nombre,
        tt.nombre as tipo_ticket_nombre,
        CASE WHEN t.tiporegistro = 'D' THEN TRUE ELSE FALSE END as es_derivado,
        'Ticket llamado correctamente'::VARCHAR(200) as mensaje
    FROM tickets t
    JOIN tiposatencion ta ON t.tipoatencion_id = ta.tipoatencion_id
    JOIN tiposticket tt ON t.tipoticket_id = tt.tipoticket_id
    WHERE t.ticket_id = v_ticket_id;

END;
$$;

-- ============================================
-- COMENTARIOS DEL PROCEDIMIENTO
-- ============================================
COMMENT ON FUNCTION sp_llamar_siguiente_ticket IS 
'Llama el siguiente ticket en espera según prioridad:
1. Tickets derivados (tiporegistro = D)
2. Tickets preferenciales (nombre contiene preferencial o vip)
3. Tickets regulares por orden de llegada (hora_emision)';

-- ============================================
-- EJEMPLO DE USO
-- ============================================
/*
SELECT * FROM sp_llamar_siguiente_ticket(
    1,  -- ventanilla_id
    1,  -- usuario_id
    1   -- tipo_atencion_id (Atención General)
);
*/