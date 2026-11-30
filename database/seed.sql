INSERT INTO suppliers (name, country, contact_email, phone, lead_time_days, reliability_score) VALUES
('Siemens', 'Germany', 'industrial@siemens.example', '+49-000-000', 28, 91),
('Baker Hughes', 'USA', 'supply@bakerhughes.example', '+1-000-000', 35, 87),
('Schlumberger', 'France', 'parts@slb.example', '+33-000-000', 32, 89);

INSERT INTO spare_parts (
    code, name, category, type, manufacturer, technical_reference, stock_type,
    ved_class, min_stock, safety_stock, current_stock, reorder_point,
    average_lead_time_days, unit_price, location_code
) VALUES
('PUMP-HYD-001', 'Hydraulic Pump', 'Hydraulic', 'Industrial pump', 'Baker Hughes', 'BH-HP-900', 'SAFETY_STOCK', 'VITAL', 10, 15, 96, 119, 21, 450000, 'BIS-WH-A1'),
('SNS-PRS-014', 'Pressure Sensor', 'Instrumentation', 'Pressure sensor', 'Schlumberger', 'SLB-PS-14', 'MATERIALS_SUPPLIES', 'ESSENTIAL', 25, 40, 220, 130, 18, 12000, 'BIS-WH-B2'),
('RLY-ELC-210', 'Electrical Relay', 'Electrical', 'Relay', 'Siemens', 'SIE-RLY-210', 'GOODS_STOCK', 'DESIRABLE', 40, 60, 510, 80, 14, 1500, 'BIS-WH-C3'),
('VAL-PRS-088', 'Pressure Valve', 'Mechanical', 'Pressure valve', 'Baker Hughes', 'BH-VLV-088', 'SAFETY_STOCK', 'VITAL', 8, 12, 19, 31, 30, 86000, 'BIS-WH-A2'),
('PLC-CTRL-002', 'Control Board', 'Automation', 'PLC board', 'Siemens', 'SIE-PLC-002', 'WORK_IN_PROGRESS', 'ESSENTIAL', 4, 6, 8, 11, 42, 310000, 'BIS-WH-D1');
