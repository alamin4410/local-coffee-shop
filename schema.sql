CREATE TABLE IF NOT EXISTS contact_messages (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  subject TEXT NOT NULL,
  message TEXT NOT NULL,
  is_read INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS reviews (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  rating INTEGER NOT NULL CHECK (rating BETWEEN 1 AND 5),
  comment TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved')),
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS newsletter_subscribers (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  email TEXT NOT NULL UNIQUE,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS site_settings (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL DEFAULT '',
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS media (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  mime_type TEXT NOT NULL,
  data_base64 TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS team_members (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  role TEXT NOT NULL,
  photo_url TEXT NOT NULL DEFAULT '',
  media_id INTEGER DEFAULT NULL,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS menu_categories (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  slug TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  icon TEXT NOT NULL DEFAULT '',
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS menu_items (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  category TEXT NOT NULL,
  price REAL NOT NULL CHECK (price >= 0),
  description TEXT NOT NULL,
  badge TEXT NOT NULL DEFAULT '',
  is_favorite INTEGER NOT NULL DEFAULT 0,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS highlight_cards (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  icon_key TEXT NOT NULL DEFAULT 'coffee',
  photo_url TEXT NOT NULL DEFAULT '',
  media_id INTEGER DEFAULT NULL,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS gallery_items (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  caption TEXT NOT NULL,
  alt_text TEXT NOT NULL,
  photo_url TEXT NOT NULL DEFAULT '',
  media_id INTEGER DEFAULT NULL,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS rate_limits (
  bucket_key TEXT PRIMARY KEY,
  count INTEGER NOT NULL DEFAULT 1,
  window_start INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS admin_users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  username TEXT NOT NULL UNIQUE,
  display_name TEXT NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('owner', 'manager', 'staff')),
  password_hash TEXT NOT NULL,
  is_active INTEGER NOT NULL DEFAULT 1,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS admin_sessions (
  token_hash TEXT PRIMARY KEY,
  user_id INTEGER NOT NULL,
  expires_at INTEGER NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS audit_logs (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  actor_username TEXT NOT NULL,
  actor_role TEXT NOT NULL,
  action TEXT NOT NULL,
  target TEXT NOT NULL DEFAULT '',
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

INSERT OR IGNORE INTO site_settings (key, value) VALUES
  ('brand_name', 'Local Coffee Shop'),
  ('currency', '$'),
  ('address', 'Thana Road, Faridpur Sadar, Faridpur'),
  ('phone', '+880 1700-000000'),
  ('email', 'hello@localcoffeeshop.com'),
  ('weekday_hours', '7:00 AM – 8:00 PM'),
  ('weekend_hours', '8:00 AM – 9:00 PM'),
  ('hours_summary', 'Mon–Fri 7am–8pm, Sat–Sun 8am–9pm'),
  ('map_query', 'Thana Road, Faridpur Sadar, Faridpur'),
  ('facebook_url', 'https://www.facebook.com'),
  ('instagram_url', 'https://www.instagram.com'),
  ('twitter_url', 'https://twitter.com'),
  ('story_text', 'Local Coffee Shop is a cozy neighborhood cafe and bakery. We serve freshly brewed coffee and warm homemade pastries every day in a calm, friendly setting.'),
  ('mission_text', 'Our goal is simple: use quality ingredients, bake fresh every morning, and create a welcoming place where friends, families, and neighbors feel at home.'),
  ('hero_eyebrow', 'Fresh Coffee Every Day'),
  ('hero_subtitle', 'Enjoy fresh coffee, warm pastries, and a cozy place to relax with friends.'),
  ('hero_photo_url', 'assets/hero-coffee.jpg'),
  ('hero_trust_1_title', 'Fresh Coffee'),
  ('hero_trust_1_sub', 'Quality Beans'),
  ('hero_trust_2_title', 'Fresh Bakery'),
  ('hero_trust_2_sub', 'Made Daily'),
  ('hero_trust_3_title', 'Free Wi-Fi'),
  ('hero_trust_3_sub', 'Relax & Enjoy'),
  ('show_highlights', '1'),
  ('show_favorites', '1'),
  ('show_hours', '1'),
  ('show_reviews', '1'),
  ('show_about', '1'),
  ('show_team', '1'),
  ('show_menu', '1'),
  ('show_gallery', '1'),
  ('show_newsletter', '1');

INSERT INTO team_members (name, role, photo_url, sort_order)
SELECT 'Al Amin', 'Manager', 'assets/team-alamin.jpg', 1
WHERE NOT EXISTS (SELECT 1 FROM site_settings WHERE key = 'team_seeded');

INSERT INTO team_members (name, role, photo_url, sort_order)
SELECT 'Mahmud Hasan', 'Master Baker', 'assets/team-mahmud.jpg', 2
WHERE NOT EXISTS (SELECT 1 FROM site_settings WHERE key = 'team_seeded');

INSERT INTO team_members (name, role, photo_url, sort_order)
SELECT 'Irfat Hossain Akib', 'Head Barista', 'assets/team-irfat.jpg', 3
WHERE NOT EXISTS (SELECT 1 FROM site_settings WHERE key = 'team_seeded');

INSERT OR IGNORE INTO site_settings (key, value) VALUES ('team_seeded', '1');

INSERT INTO menu_categories (slug, name, icon, sort_order)
SELECT 'drinks', 'Drinks', '☕', 1
WHERE NOT EXISTS (SELECT 1 FROM site_settings WHERE key = 'categories_seeded');

INSERT INTO menu_categories (slug, name, icon, sort_order)
SELECT 'pastries', 'Pastries', '🥐', 2
WHERE NOT EXISTS (SELECT 1 FROM site_settings WHERE key = 'categories_seeded');

INSERT OR IGNORE INTO site_settings (key, value) VALUES ('categories_seeded', '1');

INSERT INTO menu_items (name, category, price, description, badge, is_favorite, sort_order)
SELECT 'Espresso', 'drinks', 3.50, 'Rich and bold', '', 0, 1
WHERE NOT EXISTS (SELECT 1 FROM site_settings WHERE key = 'menu_seeded');
INSERT INTO menu_items (name, category, price, description, badge, is_favorite, sort_order)
SELECT 'Latte', 'drinks', 4.50, 'Smooth with steamed milk', 'Bestseller', 1, 2
WHERE NOT EXISTS (SELECT 1 FROM site_settings WHERE key = 'menu_seeded');
INSERT INTO menu_items (name, category, price, description, badge, is_favorite, sort_order)
SELECT 'Cappuccino', 'drinks', 4.00, 'Perfect foam balance', 'Classic', 1, 3
WHERE NOT EXISTS (SELECT 1 FROM site_settings WHERE key = 'menu_seeded');
INSERT INTO menu_items (name, category, price, description, badge, is_favorite, sort_order)
SELECT 'Hot Chocolate', 'drinks', 4.00, 'Rich and creamy', '', 0, 4
WHERE NOT EXISTS (SELECT 1 FROM site_settings WHERE key = 'menu_seeded');
INSERT INTO menu_items (name, category, price, description, badge, is_favorite, sort_order)
SELECT 'Iced Coffee', 'drinks', 3.50, 'Refreshing cold brew', 'Iced', 1, 5
WHERE NOT EXISTS (SELECT 1 FROM site_settings WHERE key = 'menu_seeded');
INSERT INTO menu_items (name, category, price, description, badge, is_favorite, sort_order)
SELECT 'Chai Latte', 'drinks', 4.50, 'Spiced tea blend', '', 0, 6
WHERE NOT EXISTS (SELECT 1 FROM site_settings WHERE key = 'menu_seeded');

INSERT INTO menu_items (name, category, price, description, badge, is_favorite, sort_order)
SELECT 'Croissant', 'pastries', 3.00, 'Flaky and buttery', 'Baked Fresh', 1, 7
WHERE NOT EXISTS (SELECT 1 FROM site_settings WHERE key = 'menu_seeded');
INSERT INTO menu_items (name, category, price, description, badge, is_favorite, sort_order)
SELECT 'Blueberry Muffin', 'pastries', 3.50, 'Bursting with berries', '', 0, 8
WHERE NOT EXISTS (SELECT 1 FROM site_settings WHERE key = 'menu_seeded');
INSERT INTO menu_items (name, category, price, description, badge, is_favorite, sort_order)
SELECT 'Cinnamon Roll', 'pastries', 4.00, 'Sweet and gooey', '', 0, 9
WHERE NOT EXISTS (SELECT 1 FROM site_settings WHERE key = 'menu_seeded');
INSERT INTO menu_items (name, category, price, description, badge, is_favorite, sort_order)
SELECT 'Chocolate Chip Cookie', 'pastries', 2.50, 'Classic favorite', '', 0, 10
WHERE NOT EXISTS (SELECT 1 FROM site_settings WHERE key = 'menu_seeded');
INSERT INTO menu_items (name, category, price, description, badge, is_favorite, sort_order)
SELECT 'Scone', 'pastries', 3.00, 'Perfect with tea', '', 0, 11
WHERE NOT EXISTS (SELECT 1 FROM site_settings WHERE key = 'menu_seeded');
INSERT INTO menu_items (name, category, price, description, badge, is_favorite, sort_order)
SELECT 'Danish Pastry', 'pastries', 3.50, 'Fruity and sweet', '', 0, 12
WHERE NOT EXISTS (SELECT 1 FROM site_settings WHERE key = 'menu_seeded');

INSERT OR IGNORE INTO site_settings (key, value) VALUES ('menu_seeded', '1');

INSERT INTO highlight_cards (title, description, icon_key, photo_url, sort_order)
SELECT 'Fresh Coffee', 'Rich, freshly brewed coffee made with care for every cup.', 'coffee', 'assets/coffee-cup.jpg', 1
WHERE NOT EXISTS (SELECT 1 FROM site_settings WHERE key = 'highlights_seeded');

INSERT INTO highlight_cards (title, description, icon_key, photo_url, sort_order)
SELECT 'Homemade Pastries', 'Soft croissants, muffins, and cookies baked fresh every morning.', 'pastry', 'assets/pastries.jpg', 2
WHERE NOT EXISTS (SELECT 1 FROM site_settings WHERE key = 'highlights_seeded');

INSERT INTO highlight_cards (title, description, icon_key, photo_url, sort_order)
SELECT 'Cozy Atmosphere', 'A peaceful, comfortable space to relax, work, or hang out.', 'heart', 'assets/cafe-interior.jpg', 3
WHERE NOT EXISTS (SELECT 1 FROM site_settings WHERE key = 'highlights_seeded');

INSERT OR IGNORE INTO site_settings (key, value) VALUES ('highlights_seeded', '1');

INSERT INTO gallery_items (caption, alt_text, photo_url, sort_order)
SELECT 'Coffee Cup', 'Warm ceramic coffee cup on a sunlit wooden cafe table', 'assets/coffee-cup.jpg', 1
WHERE NOT EXISTS (SELECT 1 FROM site_settings WHERE key = 'gallery_seeded');

INSERT INTO gallery_items (caption, alt_text, photo_url, sort_order)
SELECT 'Coffee Shop', 'Specialty coffee shop bar counter with espresso machine and pendant lights', 'assets/coffee-shop-bar.jpg', 2
WHERE NOT EXISTS (SELECT 1 FROM site_settings WHERE key = 'gallery_seeded');

INSERT INTO gallery_items (caption, alt_text, photo_url, sort_order)
SELECT 'Pastries', 'Freshly baked golden croissants and pastries', 'assets/pastries.jpg', 3
WHERE NOT EXISTS (SELECT 1 FROM site_settings WHERE key = 'gallery_seeded');

INSERT INTO gallery_items (caption, alt_text, photo_url, sort_order)
SELECT 'Coffee Beans', 'Freshly roasted coffee beans pouring into a cooling tray', 'assets/coffee-beans.jpg', 4
WHERE NOT EXISTS (SELECT 1 FROM site_settings WHERE key = 'gallery_seeded');

INSERT INTO gallery_items (caption, alt_text, photo_url, sort_order)
SELECT 'Coffee Shop Interior', 'Cozy warm-lit coffee shop interior with wooden tables and chairs', 'assets/cafe-interior.jpg', 5
WHERE NOT EXISTS (SELECT 1 FROM site_settings WHERE key = 'gallery_seeded');

INSERT INTO gallery_items (caption, alt_text, photo_url, sort_order)
SELECT 'Latte Art', 'Close-up of rosetta latte art being poured into a ceramic cup', 'assets/latte-art.jpg', 6
WHERE NOT EXISTS (SELECT 1 FROM site_settings WHERE key = 'gallery_seeded');

INSERT OR IGNORE INTO site_settings (key, value) VALUES ('gallery_seeded', '1');
