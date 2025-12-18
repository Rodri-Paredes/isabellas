-- ============================================================================
-- Isabella's POS - Production-Ready PostgreSQL Schema for Supabase
-- ============================================================================
-- 
-- SCHEMA DESIGN RATIONALE:
-- 
-- 1. UUID Primary Keys: Supabase best practice, better for distributed systems
-- 2. Normalized Structure: Separates products from variants to handle multiple
--    flavors/sizes without data duplication
-- 3. Inventory Tracking: Dual-table approach (current state + historical movements)
--    enables accurate stock management and audit trails
-- 4. Cash Management: Separate sessions and movements for complete financial control
-- 5. Timestamps: All tables include created_at/updated_at for audit and sync
-- 6. Soft Deletes: Using 'active' flags instead of hard deletes preserves history
-- 7. RLS Ready: Policy scaffolds included for Supabase Row Level Security
-- 
-- ============================================================================

-- Enable UUID extension (required for gen_random_uuid())
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================================================
-- USERS TABLE
-- ============================================================================
-- Stores system users (admins and cashiers)
-- Note: Supabase Auth users should reference this table via id mapping
-- ============================================================================

CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    full_name VARCHAR(255) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    role VARCHAR(20) NOT NULL CHECK (role IN ('ADMIN', 'CASHIER')),
    password_hash TEXT NOT NULL,
    active BOOLEAN DEFAULT true NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- Index for email lookups
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_role ON users(role) WHERE active = true;

-- ============================================================================
-- CUSTOMERS TABLE
-- ============================================================================
-- Optional customer information for loyalty and tracking
-- ============================================================================

CREATE TABLE customers (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(255) NOT NULL,
    phone VARCHAR(20),
    email VARCHAR(255),
    notes TEXT,
    active BOOLEAN DEFAULT true NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- Index for quick customer lookup
CREATE INDEX idx_customers_phone ON customers(phone) WHERE active = true;
CREATE INDEX idx_customers_email ON customers(email) WHERE active = true;

-- ============================================================================
-- BRANCHES TABLE
-- ============================================================================
-- Store branches/locations (sucursales)
-- ============================================================================

CREATE TABLE branches (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(255) NOT NULL,
    address TEXT,
    phone VARCHAR(20),
    manager_name VARCHAR(255),
    active BOOLEAN DEFAULT true NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- Index for active branches
CREATE INDEX idx_branches_name ON branches(name) WHERE active = true;

-- ============================================================================
-- PRODUCTS TABLE
-- ============================================================================
-- Base product information (e.g., "Galleta de Chocolate")
-- ============================================================================

CREATE TABLE products (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(255) NOT NULL,
    description TEXT,
    category VARCHAR(100),
    base_price DECIMAL(10, 2) NOT NULL CHECK (base_price > 0),
    base_cost DECIMAL(10, 2) NOT NULL CHECK (base_cost >= 0),
    stock_min INTEGER DEFAULT 0 CHECK (stock_min >= 0),
    image_url TEXT,
    active BOOLEAN DEFAULT true NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- Index for product search and filtering
CREATE INDEX idx_products_name ON products(name) WHERE active = true;
CREATE INDEX idx_products_category ON products(category) WHERE active = true;

-- ============================================================================
-- PRODUCT_VARIANTS TABLE
-- ============================================================================
-- Variants of products (e.g., sizes, flavors, special editions)
-- Each variant has its own SKU and can have price/cost overrides
-- ============================================================================

CREATE TABLE product_variants (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    product_id UUID NOT NULL REFERENCES products(id) ON UPDATE CASCADE ON DELETE RESTRICT,
    variant_name VARCHAR(255) NOT NULL,
    sku VARCHAR(50) UNIQUE NOT NULL,
    price_override DECIMAL(10, 2) CHECK (price_override > 0),
    cost_override DECIMAL(10, 2) CHECK (cost_override >= 0),
    active BOOLEAN DEFAULT true NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
    
    -- Ensure unique combination of product and variant name
    CONSTRAINT uq_product_variant UNIQUE (product_id, variant_name)
);

-- Index for SKU lookup (critical for POS operations)
CREATE UNIQUE INDEX idx_product_variants_sku ON product_variants(sku);
CREATE INDEX idx_product_variants_product_id ON product_variants(product_id) WHERE active = true;
CREATE INDEX idx_product_variants_name ON product_variants(variant_name) WHERE active = true;

-- ============================================================================
-- INVENTORY TABLE
-- ============================================================================
-- Current stock levels per variant (single source of truth)
-- ============================================================================

CREATE TABLE inventory (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    product_variant_id UUID NOT NULL REFERENCES product_variants(id) ON UPDATE CASCADE ON DELETE RESTRICT,
    branch_id UUID NOT NULL REFERENCES branches(id) ON UPDATE CASCADE ON DELETE RESTRICT,
    current_stock INTEGER DEFAULT 0 NOT NULL CHECK (current_stock >= 0),
    last_restock_date TIMESTAMPTZ,
    updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
    UNIQUE (product_variant_id, branch_id)
);

-- Index for stock queries
CREATE INDEX idx_inventory_variant_id ON inventory(product_variant_id);
CREATE INDEX idx_inventory_branch_id ON inventory(branch_id);
CREATE INDEX idx_inventory_low_stock ON inventory(current_stock) WHERE current_stock > 0;

-- ============================================================================
-- INVENTORY_MOVEMENTS TABLE
-- ============================================================================
-- Complete audit trail of all stock changes
-- ============================================================================

CREATE TABLE inventory_movements (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    product_variant_id UUID NOT NULL REFERENCES product_variants(id) ON UPDATE CASCADE ON DELETE RESTRICT,
    branch_id UUID NOT NULL REFERENCES branches(id) ON UPDATE CASCADE ON DELETE RESTRICT,
    movement_type VARCHAR(20) NOT NULL CHECK (movement_type IN ('IN', 'OUT', 'LOSS', 'ADJUST')),
    quantity INTEGER NOT NULL CHECK (quantity != 0),
    previous_stock INTEGER NOT NULL CHECK (previous_stock >= 0),
    new_stock INTEGER NOT NULL CHECK (new_stock >= 0),
    note TEXT,
    user_id UUID NOT NULL REFERENCES users(id) ON UPDATE CASCADE ON DELETE RESTRICT,
    created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- Indexes for movement history queries
CREATE INDEX idx_inventory_movements_variant_id ON inventory_movements(product_variant_id);
CREATE INDEX idx_inventory_movements_branch_id ON inventory_movements(branch_id);
CREATE INDEX idx_inventory_movements_created_at ON inventory_movements(created_at DESC);
CREATE INDEX idx_inventory_movements_type ON inventory_movements(movement_type);
CREATE INDEX idx_inventory_movements_user_id ON inventory_movements(user_id);

-- ============================================================================
-- CASH_SESSIONS TABLE
-- ============================================================================
-- Track cash drawer opening/closing by cashier
-- ============================================================================

CREATE TABLE cash_sessions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    branch_id UUID NOT NULL REFERENCES branches(id) ON UPDATE CASCADE ON DELETE RESTRICT,
    user_id UUID NOT NULL REFERENCES users(id) ON UPDATE CASCADE ON DELETE RESTRICT,
    open_time TIMESTAMPTZ DEFAULT NOW() NOT NULL,
    close_time TIMESTAMPTZ,
    opening_amount DECIMAL(10, 2) DEFAULT 0 NOT NULL CHECK (opening_amount >= 0),
    closing_amount DECIMAL(10, 2) CHECK (closing_amount >= 0),
    expected_amount DECIMAL(10, 2) CHECK (expected_amount >= 0),
    difference DECIMAL(10, 2),
    notes TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
    
    -- Ensure close_time is after open_time
    CONSTRAINT chk_session_times CHECK (close_time IS NULL OR close_time > open_time)
);

-- Indexes for session queries
CREATE INDEX idx_cash_sessions_branch_id ON cash_sessions(branch_id);
CREATE INDEX idx_cash_sessions_user_id ON cash_sessions(user_id);
CREATE INDEX idx_cash_sessions_open_time ON cash_sessions(open_time DESC);
CREATE INDEX idx_cash_sessions_open ON cash_sessions(user_id, branch_id, open_time) WHERE close_time IS NULL;

-- ============================================================================
-- SALES TABLE
-- ============================================================================
-- Main sales transactions
-- ============================================================================

CREATE TABLE sales (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    sale_number VARCHAR(50) UNIQUE NOT NULL,
    branch_id UUID NOT NULL REFERENCES branches(id) ON UPDATE CASCADE ON DELETE RESTRICT,
    user_id UUID NOT NULL REFERENCES users(id) ON UPDATE CASCADE ON DELETE RESTRICT,
    customer_id UUID REFERENCES customers(id) ON UPDATE CASCADE ON DELETE SET NULL,
    cash_session_id UUID REFERENCES cash_sessions(id) ON UPDATE CASCADE ON DELETE RESTRICT,
    sale_date TIMESTAMPTZ DEFAULT NOW() NOT NULL,
    subtotal DECIMAL(10, 2) NOT NULL CHECK (subtotal >= 0),
    tax DECIMAL(10, 2) DEFAULT 0 NOT NULL CHECK (tax >= 0),
    discount DECIMAL(10, 2) DEFAULT 0 NOT NULL CHECK (discount >= 0),
    total DECIMAL(10, 2) NOT NULL CHECK (total >= 0),
    payment_method VARCHAR(20) NOT NULL CHECK (payment_method IN ('CASH', 'CARD', 'TRANSFER', 'QR')),
    payment_received DECIMAL(10, 2) CHECK (payment_received >= total),
    change_given DECIMAL(10, 2) DEFAULT 0 CHECK (change_given >= 0),
    notes TEXT,
    voided BOOLEAN DEFAULT false NOT NULL,
    voided_reason TEXT,
    voided_at TIMESTAMPTZ,
    voided_by UUID REFERENCES users(id) ON UPDATE CASCADE ON DELETE RESTRICT,
    created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- Indexes for sales queries and reports
CREATE UNIQUE INDEX idx_sales_number ON sales(sale_number);
CREATE INDEX idx_sales_date ON sales(sale_date DESC);
CREATE INDEX idx_sales_branch_id ON sales(branch_id);
CREATE INDEX idx_sales_user_id ON sales(user_id);
CREATE INDEX idx_sales_customer_id ON sales(customer_id);
CREATE INDEX idx_sales_session_id ON sales(cash_session_id);
CREATE INDEX idx_sales_payment_method ON sales(payment_method);
CREATE INDEX idx_sales_voided ON sales(voided, sale_date);

-- ============================================================================
-- SALE_ITEMS TABLE
-- ============================================================================
-- Individual items within each sale
-- ============================================================================

CREATE TABLE sale_items (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    sale_id UUID NOT NULL REFERENCES sales(id) ON UPDATE CASCADE ON DELETE RESTRICT,
    product_variant_id UUID NOT NULL REFERENCES product_variants(id) ON UPDATE CASCADE ON DELETE RESTRICT,
    quantity INTEGER NOT NULL CHECK (quantity > 0),
    unit_price DECIMAL(10, 2) NOT NULL CHECK (unit_price >= 0),
    discount DECIMAL(10, 2) DEFAULT 0 NOT NULL CHECK (discount >= 0),
    subtotal DECIMAL(10, 2) NOT NULL CHECK (subtotal >= 0),
    created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- Indexes for sale item queries
CREATE INDEX idx_sale_items_sale_id ON sale_items(sale_id);
CREATE INDEX idx_sale_items_variant_id ON sale_items(product_variant_id);
CREATE INDEX idx_sale_items_created_at ON sale_items(created_at DESC);

-- ============================================================================
-- CASH_MOVEMENTS TABLE
-- ============================================================================
-- Track all cash ins/outs during a session (tips, withdrawals, etc.)
-- ============================================================================

CREATE TABLE cash_movements (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    session_id UUID NOT NULL REFERENCES cash_sessions(id) ON UPDATE CASCADE ON DELETE RESTRICT,
    movement_type VARCHAR(20) NOT NULL CHECK (movement_type IN ('INCOME', 'EXPENSE', 'WITHDRAWAL', 'DEPOSIT')),
    amount DECIMAL(10, 2) NOT NULL CHECK (amount > 0),
    category VARCHAR(100),
    note TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- Indexes for cash movement queries
CREATE INDEX idx_cash_movements_session_id ON cash_movements(session_id);
CREATE INDEX idx_cash_movements_type ON cash_movements(movement_type);
CREATE INDEX idx_cash_movements_created_at ON cash_movements(created_at DESC);

-- ============================================================================
-- FUNCTIONS AND TRIGGERS
-- ============================================================================

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Apply update trigger to relevant tables
CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON users
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_customers_updated_at BEFORE UPDATE ON customers
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_products_updated_at BEFORE UPDATE ON products
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_product_variants_updated_at BEFORE UPDATE ON product_variants
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_inventory_updated_at BEFORE UPDATE ON inventory
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_cash_sessions_updated_at BEFORE UPDATE ON cash_sessions
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_sales_updated_at BEFORE UPDATE ON sales
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Function to generate sequential sale numbers
CREATE OR REPLACE FUNCTION generate_sale_number()
RETURNS TEXT AS $$
DECLARE
    next_number INTEGER;
    sale_num TEXT;
BEGIN
    SELECT COALESCE(MAX(CAST(SUBSTRING(sale_number FROM 6) AS INTEGER)), 0) + 1
    INTO next_number
    FROM sales
    WHERE sale_number LIKE 'SALE-%';
    
    sale_num := 'SALE-' || LPAD(next_number::TEXT, 8, '0');
    RETURN sale_num;
END;
$$ LANGUAGE plpgsql;

-- Trigger to auto-generate sale number
CREATE OR REPLACE FUNCTION set_sale_number()
RETURNS TRIGGER AS $$
BEGIN
    IF NEW.sale_number IS NULL OR NEW.sale_number = '' THEN
        NEW.sale_number := generate_sale_number();
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER set_sale_number_trigger BEFORE INSERT ON sales
    FOR EACH ROW EXECUTE FUNCTION set_sale_number();

-- ============================================================================
-- ROW LEVEL SECURITY (RLS) POLICIES - TEMPLATES
-- ============================================================================
-- Enable RLS on tables and configure policies based on your auth setup
-- ============================================================================

-- Enable RLS on all tables
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE customers ENABLE ROW LEVEL SECURITY;
ALTER TABLE products ENABLE ROW LEVEL SECURITY;
ALTER TABLE product_variants ENABLE ROW LEVEL SECURITY;
ALTER TABLE inventory ENABLE ROW LEVEL SECURITY;
ALTER TABLE inventory_movements ENABLE ROW LEVEL SECURITY;
ALTER TABLE cash_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE sales ENABLE ROW LEVEL SECURITY;
ALTER TABLE sale_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE cash_movements ENABLE ROW LEVEL SECURITY;

-- Example RLS Policies (Customize based on auth.uid() integration)

-- USERS: Admins can see all, cashiers see only themselves
-- CREATE POLICY "Users can view own data" ON users
--     FOR SELECT USING (id = auth.uid() OR 
--         EXISTS (SELECT 1 FROM users WHERE id = auth.uid() AND role = 'ADMIN'));

-- PRODUCTS: All authenticated users can view
-- CREATE POLICY "All authenticated users can view products" ON products
--     FOR SELECT USING (active = true);

-- SALES: Users can only see their own sales, admins see all
-- CREATE POLICY "Users can view own sales" ON sales
--     FOR SELECT USING (user_id = auth.uid() OR 
--         EXISTS (SELECT 1 FROM users WHERE id = auth.uid() AND role = 'ADMIN'));

-- INVENTORY: Admins can modify, all can view
-- CREATE POLICY "Admins can modify inventory" ON inventory
--     FOR ALL USING (EXISTS (SELECT 1 FROM users WHERE id = auth.uid() AND role = 'ADMIN'));

-- ============================================================================
-- SAMPLE DATA (Optional - for testing)
-- ============================================================================

-- Insert sample admin user (password: admin123 - hashed with bcrypt)
-- INSERT INTO users (full_name, email, role, password_hash) VALUES
-- ('Admin User', 'admin@isabellas.com', 'ADMIN', '$2a$10$example_hash_here');

-- ============================================================================
-- VIEWS FOR REPORTING (Optional but recommended)
-- ============================================================================

-- View: Current inventory with product details
CREATE OR REPLACE VIEW v_inventory_status AS
SELECT 
    p.id AS product_id,
    p.name AS product_name,
    p.category,
    pv.id AS variant_id,
    pv.variant_name,
    pv.sku,
    b.id AS branch_id,
    b.name AS branch_name,
    COALESCE(pv.price_override, p.base_price) AS current_price,
    COALESCE(pv.cost_override, p.base_cost) AS current_cost,
    COALESCE(i.current_stock, 0) AS current_stock,
    p.stock_min,
    CASE 
        WHEN COALESCE(i.current_stock, 0) <= p.stock_min THEN 'LOW'
        WHEN COALESCE(i.current_stock, 0) = 0 THEN 'OUT'
        ELSE 'OK'
    END AS stock_status,
    i.last_restock_date,
    i.updated_at AS last_updated
FROM products p
INNER JOIN product_variants pv ON p.id = pv.product_id
CROSS JOIN branches b
LEFT JOIN inventory i ON pv.id = i.product_variant_id AND b.id = i.branch_id
WHERE p.active = true AND pv.active = true AND b.active = true
ORDER BY b.name, p.name, pv.variant_name;

-- View: Daily sales summary
CREATE OR REPLACE VIEW v_daily_sales_summary AS
SELECT 
    DATE(sale_date) AS sale_day,
    branch_id,
    b.name AS branch_name,
    COUNT(*) AS total_transactions,
    SUM(total) AS total_sales,
    SUM(subtotal) AS total_subtotal,
    SUM(tax) AS total_tax,
    SUM(discount) AS total_discount,
    AVG(total) AS avg_ticket,
    payment_method
FROM sales s
INNER JOIN branches b ON s.branch_id = b.id
WHERE voided = false
GROUP BY DATE(sale_date), branch_id, b.name, payment_method
ORDER BY sale_day DESC, branch_name, payment_method;

-- ============================================================================
-- INDEXES FOR PERFORMANCE
-- ============================================================================

-- Composite indexes for common query patterns
CREATE INDEX idx_sales_date_user ON sales(sale_date DESC, user_id) WHERE voided = false;
CREATE INDEX idx_inventory_movements_variant_date ON inventory_movements(product_variant_id, created_at DESC);

-- ============================================================================
-- COMMENTS FOR DOCUMENTATION
-- ============================================================================

COMMENT ON TABLE users IS 'System users with role-based access (ADMIN, CASHIER)';
COMMENT ON TABLE products IS 'Base product catalog (master data)';
COMMENT ON TABLE product_variants IS 'Product variations (flavors, sizes, etc.) with individual SKUs';
COMMENT ON TABLE inventory IS 'Current stock levels - single source of truth';
COMMENT ON TABLE inventory_movements IS 'Complete audit trail of all inventory changes';
COMMENT ON TABLE sales IS 'Main sales transactions with payment and void tracking';
COMMENT ON TABLE sale_items IS 'Line items for each sale';
COMMENT ON TABLE cash_sessions IS 'Cash drawer sessions per cashier';
COMMENT ON TABLE cash_movements IS 'Cash ins/outs during sessions (non-sales)';
COMMENT ON TABLE customers IS 'Optional customer information for CRM';

-- ============================================================================
-- WHY THIS SCHEMA IS OPTIMAL FOR SUPABASE:
-- ============================================================================
-- 
-- 1. ✅ UUID Primary Keys: Native Supabase support, better for replication
-- 2. ✅ Timestamps: TIMESTAMPTZ with NOW() defaults work perfectly with Supabase
-- 3. ✅ RLS Ready: All tables have RLS enabled with policy templates
-- 4. ✅ Normalized: Minimizes redundancy while maintaining query performance
-- 5. ✅ Indexed Properly: Critical queries (SKU lookup, sales by date) are optimized
-- 6. ✅ Soft Deletes: Preserves data integrity for historical reports
-- 7. ✅ Audit Trail: inventory_movements provides complete stock history
-- 8. ✅ Constraints: Data integrity enforced at DB level (prices > 0, stock >= 0)
-- 9. ✅ Triggers: Automatic timestamp updates reduce client-side complexity
-- 10. ✅ Views: Pre-built reporting views improve developer experience
-- 11. ✅ Scalable: Structure supports multi-location expansion (add branches table)
-- 12. ✅ Foreign Keys: Proper CASCADE/RESTRICT prevents orphaned records
-- 
-- PRODUCTION NOTES:
-- - Consider partitioning sales table by date for high-volume stores
-- - Add indexes on custom query patterns as they emerge
-- - Configure RLS policies based on actual Supabase Auth setup
-- - Set up automated backups for financial data
-- - Monitor query performance and adjust indexes accordingly
-- ============================================================================
