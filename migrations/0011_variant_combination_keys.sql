-- Retain legacy variants and their stock as-is, including any pre-existing duplicate options.
-- Every new combination receives a normalized key and concurrent writers share the unique index.
ALTER TABLE variants ADD COLUMN combination_key TEXT;
CREATE UNIQUE INDEX variants_product_combination_key_idx ON variants(product_id, combination_key);
