CREATE EXTENSION IF NOT EXISTS pgcrypto;

CREATE TABLE suppliers (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(150) NOT NULL,
    country VARCHAR(100),
    contact_email VARCHAR(150),
    phone VARCHAR(50),
    lead_time_days NUMERIC(10, 2) DEFAULT 21,
    reliability_score NUMERIC(5, 2) DEFAULT 85,
    created_at TIMESTAMP DEFAULT now()
);

CREATE TABLE companies (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(180) NOT NULL,
    company_code VARCHAR(40) UNIQUE NOT NULL,
    sector VARCHAR(60) DEFAULT 'industrial' CHECK (
        sector IN ('industrial', 'services', 'commercial', 'hospitality', 'healthcare', 'other')
    ),
    subscription_status VARCHAR(30) DEFAULT 'ACTIVE' CHECK (
        subscription_status IN ('ACTIVE', 'PAUSED', 'ARCHIVED')
    ),
    created_at TIMESTAMP DEFAULT now()
);

CREATE TABLE spare_parts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    company_id UUID REFERENCES companies(id),
    code VARCHAR(80) NOT NULL,
    name VARCHAR(200) NOT NULL,
    category VARCHAR(100) NOT NULL,
    type VARCHAR(100),
    manufacturer VARCHAR(150),
    technical_reference VARCHAR(150),
    unit VARCHAR(30) DEFAULT 'piece',
    stock_type VARCHAR(50) NOT NULL CHECK (
        stock_type IN ('SAFETY_STOCK', 'GOODS_STOCK', 'WORK_IN_PROGRESS', 'MATERIALS_SUPPLIES')
    ),
    ved_class VARCHAR(20) NOT NULL CHECK (ved_class IN ('VITAL', 'ESSENTIAL', 'DESIRABLE')),
    abc_class CHAR(1) CHECK (abc_class IN ('A', 'B', 'C')),
    abc_ved_class VARCHAR(5),
    min_stock INTEGER DEFAULT 0,
    safety_stock INTEGER DEFAULT 0,
    current_stock INTEGER DEFAULT 0,
    reorder_point INTEGER DEFAULT 0,
    average_lead_time_days NUMERIC(10, 2) DEFAULT 21,
    unit_price NUMERIC(14, 2) NOT NULL,
    location_code VARCHAR(80),
    part_family VARCHAR(120),
    standard_designation VARCHAR(120),
    tags TEXT[] DEFAULT '{}',
    attributes_json JSONB DEFAULT '{}'::jsonb,
    cad_step_ref VARCHAR(255),
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP DEFAULT now(),
    updated_at TIMESTAMP DEFAULT now(),
    UNIQUE(company_id, code)
);

CREATE TABLE assembly_bom_items (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    parent_part_id UUID NOT NULL REFERENCES spare_parts(id) ON DELETE CASCADE,
    child_part_code VARCHAR(80) NOT NULL,
    child_part_name VARCHAR(200) NOT NULL,
    quantity_required NUMERIC(10, 2) NOT NULL DEFAULT 1,
    unit VARCHAR(30) DEFAULT 'piece',
    sourcing_type VARCHAR(40) DEFAULT 'OEM' CHECK (sourcing_type IN ('OEM', 'COTS', '3D_PRINTED', 'CNC_MACHINED', 'LOCAL')),
    notes TEXT
);

CREATE TABLE lifecycle_profiles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    spare_part_id UUID NOT NULL REFERENCES spare_parts(id),
    manufacturer_standard VARCHAR(180),
    operating_life VARCHAR(120),
    calendar_life VARCHAR(120),
    replacement_mode VARCHAR(80) CHECK (
        replacement_mode IN ('SCHEDULED', 'CONDITION_BASED', 'ON_DISASSEMBLY', 'FAILURE_BASED', 'CALIBRATION_BASED')
    ),
    inspection_frequency VARCHAR(120),
    reorder_before_life_end_months INTEGER DEFAULT 1,
    recommendation TEXT,
    created_at TIMESTAMP DEFAULT now(),
    updated_at TIMESTAMP DEFAULT now()
);

CREATE TABLE purchases (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    spare_part_id UUID NOT NULL REFERENCES spare_parts(id),
    supplier_id UUID NOT NULL REFERENCES suppliers(id),
    quantity INTEGER NOT NULL CHECK (quantity > 0),
    unit_price NUMERIC(14, 2) NOT NULL,
    purchase_date DATE NOT NULL,
    expected_delivery_date DATE,
    status VARCHAR(40) NOT NULL CHECK (
        status IN ('REQUESTED', 'DOCUMENT_CHECK', 'APPROVED', 'ORDERED', 'RECEIVED', 'REJECTED')
    ),
    created_at TIMESTAMP DEFAULT now()
);

CREATE TABLE stock_movements (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    spare_part_id UUID NOT NULL REFERENCES spare_parts(id),
    movement_type VARCHAR(40) NOT NULL CHECK (
        movement_type IN ('RECEIPT', 'STORAGE', 'MAINTENANCE_USE', 'TRANSFER', 'DISPOSAL')
    ),
    quantity INTEGER NOT NULL,
    movement_date TIMESTAMP DEFAULT now(),
    maintenance_order_ref VARCHAR(100),
    notes TEXT
);

CREATE TABLE maintenance_usage (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    spare_part_id UUID NOT NULL REFERENCES spare_parts(id),
    used_quantity INTEGER NOT NULL CHECK (used_quantity > 0),
    equipment_ref VARCHAR(120),
    department VARCHAR(120),
    usage_date DATE NOT NULL
);

CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    company_id UUID REFERENCES companies(id),
    full_name VARCHAR(150) NOT NULL,
    email VARCHAR(150) UNIQUE NOT NULL,
    department VARCHAR(120),
    role VARCHAR(80) NOT NULL CHECK (
        role IN (
            'SUPPLY_OFFICER',
            'SUPPLY_CHAIN_MANAGER',
            'INVENTORY_MANAGER',
            'MECHANICAL_TECHNICIAN',
            'ELECTRICAL_TECHNICIAN',
            'APPROVAL_MANAGER',
            'ADMIN'
        )
    ),
    created_at TIMESTAMP DEFAULT now()
);

CREATE TABLE company_invites (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    company_id UUID NOT NULL REFERENCES companies(id),
    invite_code VARCHAR(40) UNIQUE NOT NULL,
    created_by UUID REFERENCES users(id),
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP DEFAULT now()
);

CREATE TABLE purchase_workflows (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    purchase_id UUID NOT NULL REFERENCES purchases(id),
    requested_by UUID REFERENCES users(id),
    approved_by UUID REFERENCES users(id),
    approval_status VARCHAR(40) NOT NULL CHECK (
        approval_status IN ('PENDING', 'DOCUMENT_CHECK', 'APPROVED', 'REJECTED')
    ),
    administrative_notes TEXT,
    created_at TIMESTAMP DEFAULT now(),
    updated_at TIMESTAMP DEFAULT now()
);

CREATE TABLE smart_alerts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    spare_part_id UUID NOT NULL REFERENCES spare_parts(id),
    alert_level VARCHAR(20) NOT NULL CHECK (alert_level IN ('LOW', 'MEDIUM', 'HIGH', 'CRITICAL')),
    message TEXT NOT NULL,
    is_resolved BOOLEAN DEFAULT false,
    created_at TIMESTAMP DEFAULT now()
);

CREATE TABLE monthly_inventory_snapshots (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    spare_part_id UUID NOT NULL REFERENCES spare_parts(id),
    snapshot_month DATE NOT NULL,
    current_stock INTEGER NOT NULL,
    monthly_demand NUMERIC(12, 2),
    stock_coverage_months NUMERIC(12, 2),
    reorder_point INTEGER,
    recommended_action VARCHAR(120),
    created_at TIMESTAMP DEFAULT now()
);

CREATE INDEX idx_companies_code ON companies(company_code);
CREATE INDEX idx_spare_parts_company_code ON spare_parts(company_id, code);
CREATE INDEX idx_users_company ON users(company_id);
CREATE INDEX idx_lifecycle_profiles_part ON lifecycle_profiles(spare_part_id);
CREATE INDEX idx_stock_movements_part_date ON stock_movements(spare_part_id, movement_date);
CREATE INDEX idx_maintenance_usage_part_date ON maintenance_usage(spare_part_id, usage_date);
CREATE INDEX idx_monthly_inventory_part_month ON monthly_inventory_snapshots(spare_part_id, snapshot_month);
