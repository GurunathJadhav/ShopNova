-- Seed initial admin user (credentials: admin@atelier.test / Admin@1234)
INSERT IGNORE INTO users (email, password_hash, full_name, role)
VALUES ('admin@atelier.test', '$2a$10$RQSZuneukNJXZRpFfMIUWe5ni5b671yXgroexJ7N3clEFH3gUV/UO', 'Atelier Admin', 'ADMIN');

-- Seed categories
INSERT IGNORE INTO categories (name, slug, description) VALUES
('Outerwear', 'outerwear', 'Tailored coats, jackets, and seasonal layers.'),
('Shirts', 'shirts', 'Crisp poplin, washed linen, and overshirts.'),
('Trousers', 'trousers', 'Pleated wool, Japanese selvedge, and relaxed silhouettes.'),
('Knitwear', 'knitwear', 'Fine merino, cashmere, and textured rib knits.'),
('Footwear', 'footwear', 'Minimalist leather sneakers, loafers, and boots.'),
('Accessories', 'accessories', 'Structured totes, scarves, and leather belts.');

-- Seed 18 fashion products
INSERT IGNORE INTO products (external_id, slug, name, category_id, base_price, description) VALUES
('prod-merino-coat', 'tailored-merino-overcoat', 'Tailored Merino Overcoat', (SELECT id FROM categories WHERE slug = 'outerwear'), 280.00, 'Double-faced Italian merino wool overcoat with a relaxed dropped shoulder, concealed horn button placket, and breathable cupro lining.'),
('prod-linen-shirt', 'relaxed-linen-overshirt', 'Relaxed Linen Overshirt', (SELECT id FROM categories WHERE slug = 'shirts'), 125.00, 'Garment-washed European flax linen overshirt with corozo nut buttons and twin chest pockets.'),
('prod-selvedge-trouser', 'pleated-wool-trouser', 'Pleated Wool Trouser', (SELECT id FROM categories WHERE slug = 'trousers'), 165.00, 'High-waisted single-pleat trouser tailored in breathable worsted wool.'),
('prod-cashmere-crew', 'brushed-cashmere-crewneck', 'Brushed Cashmere Crewneck', (SELECT id FROM categories WHERE slug = 'knitwear'), 210.00, 'Grade-A Inner Mongolian cashmere knitted at a medium gauge for lofty warmth.'),
('prod-waxed-field-jacket', 'waxed-cotton-field-jacket', 'Waxed Cotton Field Jacket', (SELECT id FROM categories WHERE slug = 'outerwear'), 245.00, 'Weather-resistant Scottish waxed canvas jacket with storm flap and corduroy collar.'),
('prod-poplin-shirt', 'crisp-poplin-atelier-shirt', 'Crisp Poplin Atelier Shirt', (SELECT id FROM categories WHERE slug = 'shirts'), 110.00, 'Long-staple organic cotton poplin shirt with mother-of-pearl buttons and French seams.'),
('prod-selvedge-denim', 'raw-selvedge-straight-jean', 'Raw Selvedge Straight Jean', (SELECT id FROM categories WHERE slug = 'trousers'), 175.00, '13.5oz Japanese shuttle-loom selvedge denim in a clean straight leg cut.'),
('prod-merino-cardigan', 'ribbed-merino-cardigan', 'Ribbed Merino Cardigan', (SELECT id FROM categories WHERE slug = 'knitwear'), 185.00, 'Full-needle ribbed extra-fine merino cardigan with horn buttons and welt pockets.'),
('prod-cropped-trench', 'double-breasted-cropped-trench', 'Double-Breasted Cropped Trench', (SELECT id FROM categories WHERE slug = 'outerwear'), 260.00, 'Water-repellent cotton gabardine cropped trench with raglan sleeves and storm yoke.'),
('prod-oxford-button-down', 'heavyweight-oxford-shirt', 'Heavyweight Oxford Shirt', (SELECT id FROM categories WHERE slug = 'shirts'), 98.00, 'Brushed organic cotton oxford cloth with locker loop and relaxed box pleat.'),
('prod-drawstring-chino', 'relaxed-twill-drawstring-trouser', 'Relaxed Twill Drawstring Trouser', (SELECT id FROM categories WHERE slug = 'trousers'), 140.00, 'Peached organic cotton twill trouser with concealed internal drawcord.'),
('prod-mockneck-sweater', 'seamless-lambswool-mockneck', 'Seamless Lambswool Mockneck', (SELECT id FROM categories WHERE slug = 'knitwear'), 155.00, 'Whole-garment knitted Geelong lambswool sweater with zero-bulk shoulder seams.'),
('prod-leather-sneaker', 'minimalist-calfskin-sneaker', 'Minimalist Calfskin Sneaker', (SELECT id FROM categories WHERE slug = 'footwear'), 220.00, 'Full-grain Italian calfskin low-top sneaker on a stitched Margom cupsole.'),
('prod-chelsea-boot', 'suede-chelsea-boot', 'Suede Chelsea Boot', (SELECT id FROM categories WHERE slug = 'footwear'), 295.00, 'Goodyear-welted water-repellent Repello suede boot with storm welt.'),
('prod-penny-loafer', 'handsewn-leather-loafer', 'Handsewn Leather Loafer', (SELECT id FROM categories WHERE slug = 'footwear'), 265.00, 'Unlined Horween chromexcel penny loafer with flexible leather outsole.'),
('prod-leather-tote', 'structured-bridle-leather-tote', 'Structured Bridle Leather Tote', (SELECT id FROM categories WHERE slug = 'accessories'), 310.00, 'Vegetable-tanned bridle leather everyday tote with solid brass hardware.'),
('prod-cashmere-scarf', 'woven-cashmere-scarf', 'Woven Cashmere Scarf', (SELECT id FROM categories WHERE slug = 'accessories'), 115.00, 'Generously proportioned Scottish-woven cashmere scarf with hand-twisted fringe.'),
('prod-calf-belt', 'reversible-calfskin-belt', 'Reversible Calfskin Belt', (SELECT id FROM categories WHERE slug = 'accessories'), 95.00, '30mm reversible box-calf dress belt with brushed palladium buckle.');

-- Seed category-accurate product images
INSERT IGNORE INTO product_images (product_id, sort_order, image_url) VALUES
((SELECT id FROM products WHERE external_id = 'prod-merino-coat'), 0, 'https://images.unsplash.com/photo-1591047139829-d91aecb6caea?auto=format&fit=crop&w=800&q=80'),
((SELECT id FROM products WHERE external_id = 'prod-merino-coat'), 1, 'https://cdn.dummyjson.com/product-images/womens-dresses/marni-red-&-black-suit/thumbnail.webp'),
((SELECT id FROM products WHERE external_id = 'prod-merino-coat'), 2, 'https://cdn.dummyjson.com/product-images/womens-dresses/dress-pea/thumbnail.webp'),
((SELECT id FROM products WHERE external_id = 'prod-linen-shirt'), 0, 'https://cdn.dummyjson.com/product-images/mens-shirts/man-short-sleeve-shirt/thumbnail.webp'),
((SELECT id FROM products WHERE external_id = 'prod-linen-shirt'), 1, 'https://cdn.dummyjson.com/product-images/mens-shirts/men-check-shirt/thumbnail.webp'),
((SELECT id FROM products WHERE external_id = 'prod-selvedge-trouser'), 0, 'https://upload.wikimedia.org/wikipedia/commons/3/3e/Chino_pants.jpg'),
((SELECT id FROM products WHERE external_id = 'prod-selvedge-trouser'), 1, 'https://upload.wikimedia.org/wikipedia/commons/a/a8/Chino_pants_close-up_-_DSC02850.JPG'),
((SELECT id FROM products WHERE external_id = 'prod-cashmere-crew'), 0, 'https://cdn.dummyjson.com/product-images/tops/gray-dress/thumbnail.webp'),
((SELECT id FROM products WHERE external_id = 'prod-cashmere-crew'), 1, 'https://cdn.dummyjson.com/product-images/tops/tartan-dress/thumbnail.webp'),
((SELECT id FROM products WHERE external_id = 'prod-waxed-field-jacket'), 0, 'https://images.unsplash.com/photo-1591047139829-d91aecb6caea?auto=format&fit=crop&w=800&q=80'),
((SELECT id FROM products WHERE external_id = 'prod-waxed-field-jacket'), 1, 'https://cdn.dummyjson.com/product-images/mens-shirts/blue-&-black-check-shirt/thumbnail.webp'),
((SELECT id FROM products WHERE external_id = 'prod-poplin-shirt'), 0, 'https://cdn.dummyjson.com/product-images/mens-shirts/men-check-shirt/thumbnail.webp'),
((SELECT id FROM products WHERE external_id = 'prod-poplin-shirt'), 1, 'https://cdn.dummyjson.com/product-images/mens-shirts/man-plaid-shirt/thumbnail.webp'),
((SELECT id FROM products WHERE external_id = 'prod-selvedge-denim'), 0, 'https://upload.wikimedia.org/wikipedia/commons/7/77/Chino_Pant_Stack.jpg'),
((SELECT id FROM products WHERE external_id = 'prod-selvedge-denim'), 1, 'https://upload.wikimedia.org/wikipedia/commons/3/3e/Chino_pants.jpg'),
((SELECT id FROM products WHERE external_id = 'prod-merino-cardigan'), 0, 'https://cdn.dummyjson.com/product-images/mens-shirts/blue-&-black-check-shirt/thumbnail.webp'),
((SELECT id FROM products WHERE external_id = 'prod-merino-cardigan'), 1, 'https://cdn.dummyjson.com/product-images/tops/gray-dress/thumbnail.webp'),
((SELECT id FROM products WHERE external_id = 'prod-cropped-trench'), 0, 'https://cdn.dummyjson.com/product-images/womens-dresses/dress-pea/thumbnail.webp'),
((SELECT id FROM products WHERE external_id = 'prod-cropped-trench'), 1, 'https://images.unsplash.com/photo-1591047139829-d91aecb6caea?auto=format&fit=crop&w=800&q=80'),
((SELECT id FROM products WHERE external_id = 'prod-oxford-button-down'), 0, 'https://cdn.dummyjson.com/product-images/mens-shirts/man-plaid-shirt/thumbnail.webp'),
((SELECT id FROM products WHERE external_id = 'prod-oxford-button-down'), 1, 'https://cdn.dummyjson.com/product-images/mens-shirts/man-short-sleeve-shirt/thumbnail.webp'),
((SELECT id FROM products WHERE external_id = 'prod-drawstring-chino'), 0, 'https://upload.wikimedia.org/wikipedia/commons/a/a8/Chino_pants_close-up_-_DSC02850.JPG'),
((SELECT id FROM products WHERE external_id = 'prod-drawstring-chino'), 1, 'https://upload.wikimedia.org/wikipedia/commons/7/77/Chino_Pant_Stack.jpg'),
((SELECT id FROM products WHERE external_id = 'prod-mockneck-sweater'), 0, 'https://cdn.dummyjson.com/product-images/tops/tartan-dress/thumbnail.webp'),
((SELECT id FROM products WHERE external_id = 'prod-mockneck-sweater'), 1, 'https://cdn.dummyjson.com/product-images/tops/gray-dress/thumbnail.webp'),
((SELECT id FROM products WHERE external_id = 'prod-leather-sneaker'), 0, 'https://cdn.dummyjson.com/product-images/mens-shoes/puma-future-rider-trainers/thumbnail.webp'),
((SELECT id FROM products WHERE external_id = 'prod-leather-sneaker'), 1, 'https://cdn.dummyjson.com/product-images/mens-shoes/sports-sneakers-off-white-&-red/thumbnail.webp'),
((SELECT id FROM products WHERE external_id = 'prod-chelsea-boot'), 0, 'https://cdn.dummyjson.com/product-images/mens-shoes/sports-sneakers-off-white-red/thumbnail.webp'),
((SELECT id FROM products WHERE external_id = 'prod-chelsea-boot'), 1, 'https://cdn.dummyjson.com/product-images/womens-shoes/black-&-brown-slipper/thumbnail.webp'),
((SELECT id FROM products WHERE external_id = 'prod-penny-loafer'), 0, 'https://cdn.dummyjson.com/product-images/womens-shoes/black-&-brown-slipper/thumbnail.webp'),
((SELECT id FROM products WHERE external_id = 'prod-penny-loafer'), 1, 'https://cdn.dummyjson.com/product-images/mens-shoes/puma-future-rider-trainers/thumbnail.webp'),
((SELECT id FROM products WHERE external_id = 'prod-leather-tote'), 0, 'https://cdn.dummyjson.com/product-images/womens-bags/heshe-women''s-leather-bag/thumbnail.webp'),
((SELECT id FROM products WHERE external_id = 'prod-leather-tote'), 1, 'https://cdn.dummyjson.com/product-images/womens-bags/women-handbag-black/thumbnail.webp'),
((SELECT id FROM products WHERE external_id = 'prod-cashmere-scarf'), 0, 'https://cdn.dummyjson.com/product-images/womens-bags/prada-women-bag/thumbnail.webp'),
((SELECT id FROM products WHERE external_id = 'prod-cashmere-scarf'), 1, 'https://cdn.dummyjson.com/product-images/womens-bags/blue-women''s-handbag/thumbnail.webp'),
((SELECT id FROM products WHERE external_id = 'prod-calf-belt'), 0, 'https://cdn.dummyjson.com/product-images/mens-watches/brown-leather-belt-watch/thumbnail.webp'),
((SELECT id FROM products WHERE external_id = 'prod-calf-belt'), 1, 'https://cdn.dummyjson.com/product-images/womens-bags/women-handbag-black/thumbnail.webp');

-- Seed variants for all 18 products
INSERT IGNORE INTO product_variants (external_id, product_id, size, color, color_hex, price, stock, image_url) VALUES
('var-mc-charcoal-s', (SELECT id FROM products WHERE external_id = 'prod-merino-coat'), 'S', 'Charcoal', '#1f2937', 280.00, 8, 'https://images.unsplash.com/photo-1591047139829-d91aecb6caea?auto=format&fit=crop&w=800&q=80'),
('var-mc-charcoal-m', (SELECT id FROM products WHERE external_id = 'prod-merino-coat'), 'M', 'Charcoal', '#1f2937', 280.00, 3, 'https://images.unsplash.com/photo-1591047139829-d91aecb6caea?auto=format&fit=crop&w=800&q=80'),
('var-mc-charcoal-l', (SELECT id FROM products WHERE external_id = 'prod-merino-coat'), 'L', 'Charcoal', '#1f2937', 295.00, 0, 'https://images.unsplash.com/photo-1591047139829-d91aecb6caea?auto=format&fit=crop&w=800&q=80'),
('var-mc-oatmeal-s', (SELECT id FROM products WHERE external_id = 'prod-merino-coat'), 'S', 'Oatmeal', '#d6cfc2', 290.00, 5, 'https://cdn.dummyjson.com/product-images/womens-dresses/dress-pea/thumbnail.webp'),
('var-mc-oatmeal-m', (SELECT id FROM products WHERE external_id = 'prod-merino-coat'), 'M', 'Oatmeal', '#d6cfc2', 290.00, 2, 'https://cdn.dummyjson.com/product-images/womens-dresses/dress-pea/thumbnail.webp'),
('var-mc-oatmeal-l', (SELECT id FROM products WHERE external_id = 'prod-merino-coat'), 'L', 'Oatmeal', '#d6cfc2', 305.00, 6, 'https://cdn.dummyjson.com/product-images/womens-dresses/dress-pea/thumbnail.webp'),
('var-linen-shirt-s', (SELECT id FROM products WHERE external_id = 'prod-linen-shirt'), 'S', 'Sage', '#5f6f65', 125.00, 12, 'https://cdn.dummyjson.com/product-images/mens-shirts/man-short-sleeve-shirt/thumbnail.webp'),
('var-linen-shirt-m', (SELECT id FROM products WHERE external_id = 'prod-linen-shirt'), 'M', 'Sage', '#5f6f65', 125.00, 10, 'https://cdn.dummyjson.com/product-images/mens-shirts/man-short-sleeve-shirt/thumbnail.webp'),
('var-linen-shirt-l', (SELECT id FROM products WHERE external_id = 'prod-linen-shirt'), 'L', 'Ecru', '#ede8df', 135.00, 9, 'https://cdn.dummyjson.com/product-images/mens-shirts/men-check-shirt/thumbnail.webp'),
('var-selvedge-trouser-s', (SELECT id FROM products WHERE external_id = 'prod-selvedge-trouser'), 'S', 'Slate', '#334155', 165.00, 7, 'https://upload.wikimedia.org/wikipedia/commons/3/3e/Chino_pants.jpg'),
('var-selvedge-trouser-m', (SELECT id FROM products WHERE external_id = 'prod-selvedge-trouser'), 'M', 'Slate', '#334155', 165.00, 5, 'https://upload.wikimedia.org/wikipedia/commons/3/3e/Chino_pants.jpg'),
('var-selvedge-trouser-l', (SELECT id FROM products WHERE external_id = 'prod-selvedge-trouser'), 'L', 'Espresso', '#3f2e26', 175.00, 4, 'https://upload.wikimedia.org/wikipedia/commons/a/a8/Chino_pants_close-up_-_DSC02850.JPG'),
('var-cashmere-crew-s', (SELECT id FROM products WHERE external_id = 'prod-cashmere-crew'), 'S', 'Oatmeal', '#d6cfc2', 210.00, 9, 'https://cdn.dummyjson.com/product-images/tops/gray-dress/thumbnail.webp'),
('var-cashmere-crew-m', (SELECT id FROM products WHERE external_id = 'prod-cashmere-crew'), 'M', 'Oatmeal', '#d6cfc2', 210.00, 7, 'https://cdn.dummyjson.com/product-images/tops/gray-dress/thumbnail.webp'),
('var-cashmere-crew-l', (SELECT id FROM products WHERE external_id = 'prod-cashmere-crew'), 'L', 'Obsidian', '#111827', 220.00, 6, 'https://cdn.dummyjson.com/product-images/tops/tartan-dress/thumbnail.webp'),
('var-waxed-field-jacket-s', (SELECT id FROM products WHERE external_id = 'prod-waxed-field-jacket'), 'S', 'Olive', '#4a5d4e', 245.00, 5, 'https://images.unsplash.com/photo-1591047139829-d91aecb6caea?auto=format&fit=crop&w=800&q=80'),
('var-waxed-field-jacket-m', (SELECT id FROM products WHERE external_id = 'prod-waxed-field-jacket'), 'M', 'Olive', '#4a5d4e', 245.00, 3, 'https://images.unsplash.com/photo-1591047139829-d91aecb6caea?auto=format&fit=crop&w=800&q=80'),
('var-waxed-field-jacket-l', (SELECT id FROM products WHERE external_id = 'prod-waxed-field-jacket'), 'L', 'Navy', '#1e293b', 255.00, 2, 'https://cdn.dummyjson.com/product-images/mens-shirts/blue-&-black-check-shirt/thumbnail.webp'),
('var-poplin-shirt-s', (SELECT id FROM products WHERE external_id = 'prod-poplin-shirt'), 'S', 'Optic White', '#f8fafc', 110.00, 14, 'https://cdn.dummyjson.com/product-images/mens-shirts/men-check-shirt/thumbnail.webp'),
('var-poplin-shirt-m', (SELECT id FROM products WHERE external_id = 'prod-poplin-shirt'), 'M', 'Optic White', '#f8fafc', 110.00, 12, 'https://cdn.dummyjson.com/product-images/mens-shirts/men-check-shirt/thumbnail.webp'),
('var-poplin-shirt-l', (SELECT id FROM products WHERE external_id = 'prod-poplin-shirt'), 'L', 'Sky', '#93c5fd', 120.00, 11, 'https://cdn.dummyjson.com/product-images/mens-shirts/man-plaid-shirt/thumbnail.webp'),
('var-selvedge-denim-s', (SELECT id FROM products WHERE external_id = 'prod-selvedge-denim'), 'S', 'Indigo', '#1e3a5f', 175.00, 10, 'https://upload.wikimedia.org/wikipedia/commons/7/77/Chino_Pant_Stack.jpg'),
('var-selvedge-denim-m', (SELECT id FROM products WHERE external_id = 'prod-selvedge-denim'), 'M', 'Indigo', '#1e3a5f', 175.00, 8, 'https://upload.wikimedia.org/wikipedia/commons/7/77/Chino_Pant_Stack.jpg'),
('var-selvedge-denim-l', (SELECT id FROM products WHERE external_id = 'prod-selvedge-denim'), 'L', 'Washed Black', '#27272a', 185.00, 7, 'https://upload.wikimedia.org/wikipedia/commons/3/3e/Chino_pants.jpg'),
('var-merino-cardigan-s', (SELECT id FROM products WHERE external_id = 'prod-merino-cardigan'), 'S', 'Camel', '#c29b61', 185.00, 6, 'https://cdn.dummyjson.com/product-images/mens-shirts/blue-&-black-check-shirt/thumbnail.webp'),
('var-merino-cardigan-m', (SELECT id FROM products WHERE external_id = 'prod-merino-cardigan'), 'M', 'Camel', '#c29b61', 185.00, 4, 'https://cdn.dummyjson.com/product-images/mens-shirts/blue-&-black-check-shirt/thumbnail.webp'),
('var-merino-cardigan-l', (SELECT id FROM products WHERE external_id = 'prod-merino-cardigan'), 'L', 'Charcoal', '#374151', 195.00, 3, 'https://cdn.dummyjson.com/product-images/tops/gray-dress/thumbnail.webp'),
('var-cropped-trench-s', (SELECT id FROM products WHERE external_id = 'prod-cropped-trench'), 'S', 'Stone', '#d6d3cd', 260.00, 4, 'https://cdn.dummyjson.com/product-images/womens-dresses/dress-pea/thumbnail.webp'),
('var-cropped-trench-m', (SELECT id FROM products WHERE external_id = 'prod-cropped-trench'), 'M', 'Stone', '#d6d3cd', 260.00, 2, 'https://cdn.dummyjson.com/product-images/womens-dresses/dress-pea/thumbnail.webp'),
('var-cropped-trench-l', (SELECT id FROM products WHERE external_id = 'prod-cropped-trench'), 'L', 'Black', '#18181b', 270.00, 1, 'https://images.unsplash.com/photo-1591047139829-d91aecb6caea?auto=format&fit=crop&w=800&q=80'),
('var-oxford-button-down-s', (SELECT id FROM products WHERE external_id = 'prod-oxford-button-down'), 'S', 'Chambray', '#64748b', 98.00, 15, 'https://cdn.dummyjson.com/product-images/mens-shirts/man-plaid-shirt/thumbnail.webp'),
('var-oxford-button-down-m', (SELECT id FROM products WHERE external_id = 'prod-oxford-button-down'), 'M', 'Chambray', '#64748b', 98.00, 13, 'https://cdn.dummyjson.com/product-images/mens-shirts/man-plaid-shirt/thumbnail.webp'),
('var-oxford-button-down-l', (SELECT id FROM products WHERE external_id = 'prod-oxford-button-down'), 'L', 'Chalk', '#f1f5f9', 108.00, 12, 'https://cdn.dummyjson.com/product-images/mens-shirts/man-short-sleeve-shirt/thumbnail.webp'),
('var-drawstring-chino-s', (SELECT id FROM products WHERE external_id = 'prod-drawstring-chino'), 'S', 'Sand', '#c8b9a6', 140.00, 11, 'https://upload.wikimedia.org/wikipedia/commons/a/a8/Chino_pants_close-up_-_DSC02850.JPG'),
('var-drawstring-chino-m', (SELECT id FROM products WHERE external_id = 'prod-drawstring-chino'), 'M', 'Sand', '#c8b9a6', 140.00, 9, 'https://upload.wikimedia.org/wikipedia/commons/a/a8/Chino_pants_close-up_-_DSC02850.JPG'),
('var-drawstring-chino-l', (SELECT id FROM products WHERE external_id = 'prod-drawstring-chino'), 'L', 'Forest', '#2d4235', 150.00, 8, 'https://upload.wikimedia.org/wikipedia/commons/7/77/Chino_Pant_Stack.jpg'),
('var-mockneck-sweater-s', (SELECT id FROM products WHERE external_id = 'prod-mockneck-sweater'), 'S', 'Rust', '#9a3412', 155.00, 8, 'https://cdn.dummyjson.com/product-images/tops/tartan-dress/thumbnail.webp'),
('var-mockneck-sweater-m', (SELECT id FROM products WHERE external_id = 'prod-mockneck-sweater'), 'M', 'Rust', '#9a3412', 155.00, 6, 'https://cdn.dummyjson.com/product-images/tops/tartan-dress/thumbnail.webp'),
('var-mockneck-sweater-l', (SELECT id FROM products WHERE external_id = 'prod-mockneck-sweater'), 'L', 'Heather Grey', '#9ca3af', 165.00, 5, 'https://cdn.dummyjson.com/product-images/tops/gray-dress/thumbnail.webp'),
('var-leather-sneaker-s', (SELECT id FROM products WHERE external_id = 'prod-leather-sneaker'), 'S', 'White', '#f8fafc', 220.00, 9, 'https://cdn.dummyjson.com/product-images/mens-shoes/puma-future-rider-trainers/thumbnail.webp'),
('var-leather-sneaker-m', (SELECT id FROM products WHERE external_id = 'prod-leather-sneaker'), 'M', 'White', '#f8fafc', 220.00, 7, 'https://cdn.dummyjson.com/product-images/mens-shoes/puma-future-rider-trainers/thumbnail.webp'),
('var-leather-sneaker-l', (SELECT id FROM products WHERE external_id = 'prod-leather-sneaker'), 'L', 'Taupe', '#a89f91', 230.00, 6, 'https://cdn.dummyjson.com/product-images/mens-shoes/sports-sneakers-off-white-&-red/thumbnail.webp'),
('var-chelsea-boot-s', (SELECT id FROM products WHERE external_id = 'prod-chelsea-boot'), 'S', 'Snuff', '#78533a', 295.00, 5, 'https://cdn.dummyjson.com/product-images/mens-shoes/sports-sneakers-off-white-red/thumbnail.webp'),
('var-chelsea-boot-m', (SELECT id FROM products WHERE external_id = 'prod-chelsea-boot'), 'M', 'Snuff', '#78533a', 295.00, 3, 'https://cdn.dummyjson.com/product-images/mens-shoes/sports-sneakers-off-white-red/thumbnail.webp'),
('var-chelsea-boot-l', (SELECT id FROM products WHERE external_id = 'prod-chelsea-boot'), 'L', 'Black', '#18181b', 305.00, 2, 'https://cdn.dummyjson.com/product-images/womens-shoes/black-&-brown-slipper/thumbnail.webp'),
('var-penny-loafer-s', (SELECT id FROM products WHERE external_id = 'prod-penny-loafer'), 'S', 'Burgundy', '#581c24', 265.00, 6, 'https://cdn.dummyjson.com/product-images/womens-shoes/black-&-brown-slipper/thumbnail.webp'),
('var-penny-loafer-m', (SELECT id FROM products WHERE external_id = 'prod-penny-loafer'), 'M', 'Burgundy', '#581c24', 265.00, 4, 'https://cdn.dummyjson.com/product-images/womens-shoes/black-&-brown-slipper/thumbnail.webp'),
('var-penny-loafer-l', (SELECT id FROM products WHERE external_id = 'prod-penny-loafer'), 'L', 'Espresso', '#3b261d', 275.00, 3, 'https://cdn.dummyjson.com/product-images/mens-shoes/puma-future-rider-trainers/thumbnail.webp'),
('var-leather-tote-s', (SELECT id FROM products WHERE external_id = 'prod-leather-tote'), 'S', 'Chestnut', '#6b3e26', 310.00, 4, 'https://cdn.dummyjson.com/product-images/womens-bags/heshe-women''s-leather-bag/thumbnail.webp'),
('var-leather-tote-m', (SELECT id FROM products WHERE external_id = 'prod-leather-tote'), 'M', 'Chestnut', '#6b3e26', 310.00, 2, 'https://cdn.dummyjson.com/product-images/womens-bags/heshe-women''s-leather-bag/thumbnail.webp'),
('var-leather-tote-l', (SELECT id FROM products WHERE external_id = 'prod-leather-tote'), 'L', 'Black', '#111827', 320.00, 1, 'https://cdn.dummyjson.com/product-images/womens-bags/women-handbag-black/thumbnail.webp'),
('var-cashmere-scarf-s', (SELECT id FROM products WHERE external_id = 'prod-cashmere-scarf'), 'S', 'Oatmeal', '#e5dfd5', 115.00, 13, 'https://cdn.dummyjson.com/product-images/womens-bags/prada-women-bag/thumbnail.webp'),
('var-cashmere-scarf-m', (SELECT id FROM products WHERE external_id = 'prod-cashmere-scarf'), 'M', 'Oatmeal', '#e5dfd5', 115.00, 11, 'https://cdn.dummyjson.com/product-images/womens-bags/prada-women-bag/thumbnail.webp'),
('var-cashmere-scarf-l', (SELECT id FROM products WHERE external_id = 'prod-cashmere-scarf'), 'L', 'Charcoal', '#374151', 125.00, 10, 'https://cdn.dummyjson.com/product-images/womens-bags/blue-women''s-handbag/thumbnail.webp'),
('var-calf-belt-s', (SELECT id FROM products WHERE external_id = 'prod-calf-belt'), 'S', 'Black/Brown', '#1f2937', 95.00, 16, 'https://cdn.dummyjson.com/product-images/mens-watches/brown-leather-belt-watch/thumbnail.webp'),
('var-calf-belt-m', (SELECT id FROM products WHERE external_id = 'prod-calf-belt'), 'M', 'Black/Brown', '#1f2937', 95.00, 14, 'https://cdn.dummyjson.com/product-images/mens-watches/brown-leather-belt-watch/thumbnail.webp'),
('var-calf-belt-l', (SELECT id FROM products WHERE external_id = 'prod-calf-belt'), 'L', 'Cognac', '#854d27', 105.00, 13, 'https://cdn.dummyjson.com/product-images/womens-bags/women-handbag-black/thumbnail.webp');

-- Seed reviews
INSERT IGNORE INTO reviews (external_id, product_id, author_name, rating, review_date, title, comment, verified_purchase) VALUES
('rev-1', (SELECT id FROM products WHERE external_id = 'prod-merino-coat'), 'Maya Lin', 5, '2026-11-18', 'Immaculate drape and warmth', 'The double-faced wool feels substantial without being heavy.', TRUE),
('rev-2', (SELECT id FROM products WHERE external_id = 'prod-merino-coat'), 'Daniel Park', 4, '2026-11-10', 'Clean tailoring', 'Sleeves are slightly long on me, otherwise effortless.', TRUE),
('rev-3', (SELECT id FROM products WHERE external_id = 'prod-merino-coat'), 'Elena Rostova', 5, '2026-10-29', 'Oatmeal shade is gorgeous', 'Pairs with everything in my wardrobe.', TRUE),
('rev-4', (SELECT id FROM products WHERE external_id = 'prod-merino-coat'), 'Marcus Vance', 5, '2026-10-14', 'My go-to winter layer', 'Wore it through a week of chilly commutes.', FALSE),
('rev-relaxed-linen-overshirt', (SELECT id FROM products WHERE external_id = 'prod-linen-shirt'), 'Alex Mercer', 5, '2026-11-12', 'Exceptional fabric and fit', 'Exactly as described with clean finishing throughout.', TRUE),
('rev-pleated-wool-trouser', (SELECT id FROM products WHERE external_id = 'prod-selvedge-trouser'), 'Alex Mercer', 5, '2026-11-12', 'Exceptional fabric and fit', 'Exactly as described with clean finishing throughout.', TRUE),
('rev-brushed-cashmere-crewneck', (SELECT id FROM products WHERE external_id = 'prod-cashmere-crew'), 'Alex Mercer', 5, '2026-11-12', 'Exceptional fabric and fit', 'Exactly as described with clean finishing throughout.', TRUE),
('rev-waxed-cotton-field-jacket', (SELECT id FROM products WHERE external_id = 'prod-waxed-field-jacket'), 'Alex Mercer', 5, '2026-11-12', 'Exceptional fabric and fit', 'Exactly as described with clean finishing throughout.', TRUE),
('rev-crisp-poplin-atelier-shirt', (SELECT id FROM products WHERE external_id = 'prod-poplin-shirt'), 'Alex Mercer', 5, '2026-11-12', 'Exceptional fabric and fit', 'Exactly as described with clean finishing throughout.', TRUE),
('rev-raw-selvedge-straight-jean', (SELECT id FROM products WHERE external_id = 'prod-selvedge-denim'), 'Alex Mercer', 5, '2026-11-12', 'Exceptional fabric and fit', 'Exactly as described with clean finishing throughout.', TRUE),
('rev-ribbed-merino-cardigan', (SELECT id FROM products WHERE external_id = 'prod-merino-cardigan'), 'Alex Mercer', 5, '2026-11-12', 'Exceptional fabric and fit', 'Exactly as described with clean finishing throughout.', TRUE),
('rev-double-breasted-cropped-trench', (SELECT id FROM products WHERE external_id = 'prod-cropped-trench'), 'Alex Mercer', 5, '2026-11-12', 'Exceptional fabric and fit', 'Exactly as described with clean finishing throughout.', TRUE),
('rev-heavyweight-oxford-shirt', (SELECT id FROM products WHERE external_id = 'prod-oxford-button-down'), 'Alex Mercer', 5, '2026-11-12', 'Exceptional fabric and fit', 'Exactly as described with clean finishing throughout.', TRUE),
('rev-relaxed-twill-drawstring-trouser', (SELECT id FROM products WHERE external_id = 'prod-drawstring-chino'), 'Alex Mercer', 5, '2026-11-12', 'Exceptional fabric and fit', 'Exactly as described with clean finishing throughout.', TRUE),
('rev-seamless-lambswool-mockneck', (SELECT id FROM products WHERE external_id = 'prod-mockneck-sweater'), 'Alex Mercer', 5, '2026-11-12', 'Exceptional fabric and fit', 'Exactly as described with clean finishing throughout.', TRUE),
('rev-minimalist-calfskin-sneaker', (SELECT id FROM products WHERE external_id = 'prod-leather-sneaker'), 'Alex Mercer', 5, '2026-11-12', 'Exceptional fabric and fit', 'Exactly as described with clean finishing throughout.', TRUE),
('rev-suede-chelsea-boot', (SELECT id FROM products WHERE external_id = 'prod-chelsea-boot'), 'Alex Mercer', 5, '2026-11-12', 'Exceptional fabric and fit', 'Exactly as described with clean finishing throughout.', TRUE),
('rev-handsewn-leather-loafer', (SELECT id FROM products WHERE external_id = 'prod-penny-loafer'), 'Alex Mercer', 5, '2026-11-12', 'Exceptional fabric and fit', 'Exactly as described with clean finishing throughout.', TRUE),
('rev-structured-bridle-leather-tote', (SELECT id FROM products WHERE external_id = 'prod-leather-tote'), 'Alex Mercer', 5, '2026-11-12', 'Exceptional fabric and fit', 'Exactly as described with clean finishing throughout.', TRUE),
('rev-woven-cashmere-scarf', (SELECT id FROM products WHERE external_id = 'prod-cashmere-scarf'), 'Alex Mercer', 5, '2026-11-12', 'Exceptional fabric and fit', 'Exactly as described with clean finishing throughout.', TRUE),
('rev-reversible-calfskin-belt', (SELECT id FROM products WHERE external_id = 'prod-calf-belt'), 'Alex Mercer', 5, '2026-11-12', 'Exceptional fabric and fit', 'Exactly as described with clean finishing throughout.', TRUE);

-- Upgrade any previously seeded picsum.photos image URLs in existing MySQL databases
UPDATE product_images SET image_url = 'https://images.unsplash.com/photo-1591047139829-d91aecb6caea?auto=format&fit=crop&w=800&q=80'
WHERE image_url LIKE 'https://picsum.photos/%' AND product_id IN (SELECT id FROM products WHERE category_id = (SELECT id FROM categories WHERE slug = 'outerwear'));

UPDATE product_images SET image_url = 'https://cdn.dummyjson.com/product-images/mens-shirts/man-short-sleeve-shirt/thumbnail.webp'
WHERE image_url LIKE 'https://picsum.photos/%' AND product_id IN (SELECT id FROM products WHERE category_id = (SELECT id FROM categories WHERE slug = 'shirts'));

UPDATE product_images SET image_url = 'https://upload.wikimedia.org/wikipedia/commons/3/3e/Chino_pants.jpg'
WHERE image_url LIKE 'https://picsum.photos/%' AND product_id IN (SELECT id FROM products WHERE category_id = (SELECT id FROM categories WHERE slug = 'trousers'));

UPDATE product_images SET image_url = 'https://cdn.dummyjson.com/product-images/tops/gray-dress/thumbnail.webp'
WHERE image_url LIKE 'https://picsum.photos/%' AND product_id IN (SELECT id FROM products WHERE category_id = (SELECT id FROM categories WHERE slug = 'knitwear'));

UPDATE product_images SET image_url = 'https://cdn.dummyjson.com/product-images/mens-shoes/puma-future-rider-trainers/thumbnail.webp'
WHERE image_url LIKE 'https://picsum.photos/%' AND product_id IN (SELECT id FROM products WHERE category_id = (SELECT id FROM categories WHERE slug = 'footwear'));

UPDATE product_images SET image_url = 'https://cdn.dummyjson.com/product-images/womens-bags/heshe-women''s-leather-bag/thumbnail.webp'
WHERE image_url LIKE 'https://picsum.photos/%' AND product_id IN (SELECT id FROM products WHERE category_id = (SELECT id FROM categories WHERE slug = 'accessories'));

UPDATE product_variants SET image_url = 'https://images.unsplash.com/photo-1591047139829-d91aecb6caea?auto=format&fit=crop&w=800&q=80'
WHERE image_url LIKE 'https://picsum.photos/%' AND product_id IN (SELECT id FROM products WHERE category_id = (SELECT id FROM categories WHERE slug = 'outerwear'));

UPDATE product_variants SET image_url = 'https://cdn.dummyjson.com/product-images/mens-shirts/man-short-sleeve-shirt/thumbnail.webp'
WHERE image_url LIKE 'https://picsum.photos/%' AND product_id IN (SELECT id FROM products WHERE category_id = (SELECT id FROM categories WHERE slug = 'shirts'));

UPDATE product_variants SET image_url = 'https://upload.wikimedia.org/wikipedia/commons/3/3e/Chino_pants.jpg'
WHERE image_url LIKE 'https://picsum.photos/%' AND product_id IN (SELECT id FROM products WHERE category_id = (SELECT id FROM categories WHERE slug = 'trousers'));

UPDATE product_variants SET image_url = 'https://cdn.dummyjson.com/product-images/tops/gray-dress/thumbnail.webp'
WHERE image_url LIKE 'https://picsum.photos/%' AND product_id IN (SELECT id FROM products WHERE category_id = (SELECT id FROM categories WHERE slug = 'knitwear'));

UPDATE product_variants SET image_url = 'https://cdn.dummyjson.com/product-images/mens-shoes/puma-future-rider-trainers/thumbnail.webp'
WHERE image_url LIKE 'https://picsum.photos/%' AND product_id IN (SELECT id FROM products WHERE category_id = (SELECT id FROM categories WHERE slug = 'footwear'));

UPDATE product_variants SET image_url = 'https://cdn.dummyjson.com/product-images/womens-bags/heshe-women''s-leather-bag/thumbnail.webp'
WHERE image_url LIKE 'https://picsum.photos/%' AND product_id IN (SELECT id FROM products WHERE category_id = (SELECT id FROM categories WHERE slug = 'accessories'));
