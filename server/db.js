import { mkdirSync, readFileSync, existsSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { DatabaseSync } from 'node:sqlite'

const databasePath = resolve(process.env.DATABASE_PATH || 'data/electro-hub.sqlite')
mkdirSync(dirname(databasePath), { recursive: true })
export const db = new DatabaseSync(databasePath)
db.exec('PRAGMA foreign_keys = ON; PRAGMA journal_mode = WAL;')
db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    email TEXT NOT NULL UNIQUE COLLATE NOCASE,
    password_hash TEXT NOT NULL,
    role TEXT NOT NULL DEFAULT 'customer' CHECK(role IN ('customer','admin')),
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
  );
  CREATE TABLE IF NOT EXISTS sessions (
    id TEXT PRIMARY KEY,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    expires_at INTEGER NOT NULL,
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
  );
  CREATE TABLE IF NOT EXISTS products (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    brand TEXT NOT NULL,
    category TEXT NOT NULL,
    description TEXT NOT NULL,
    price INTEGER NOT NULL CHECK(price >= 0),
    compare_at INTEGER,
    rating REAL NOT NULL DEFAULT 4.5,
    image_url TEXT NOT NULL,
    stock INTEGER NOT NULL DEFAULT 0,
    tag TEXT NOT NULL DEFAULT '',
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
  );
  CREATE TABLE IF NOT EXISTS favorites (
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    product_id TEXT NOT NULL REFERENCES products(id) ON DELETE CASCADE,
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY(user_id, product_id)
  );
  CREATE TABLE IF NOT EXISTS product_events (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
    product_id TEXT NOT NULL REFERENCES products(id) ON DELETE CASCADE,
    event_type TEXT NOT NULL CHECK(event_type IN ('view','favorite','cart')),
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
  );
  CREATE TABLE IF NOT EXISTS search_events (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    query TEXT NOT NULL,
    source TEXT NOT NULL DEFAULT 'site' CHECK(source IN ('site','chat')),
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
  );
  CREATE TABLE IF NOT EXISTS carts (
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    product_id TEXT NOT NULL REFERENCES products(id) ON DELETE CASCADE,
    quantity INTEGER NOT NULL CHECK(quantity > 0),
    updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY(user_id, product_id)
  );
  CREATE TABLE IF NOT EXISTS orders (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL REFERENCES users(id),
    status TEXT NOT NULL DEFAULT 'placed',
    total INTEGER NOT NULL,
    payment_method TEXT NOT NULL DEFAULT 'cash_on_delivery',
    contact_email TEXT NOT NULL,
    phone TEXT NOT NULL,
    full_name TEXT NOT NULL,
    address TEXT NOT NULL,
    city TEXT NOT NULL,
    governorate TEXT NOT NULL,
    notes TEXT NOT NULL DEFAULT '',
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
  );
  CREATE TABLE IF NOT EXISTS order_items (
    order_id INTEGER NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
    product_id TEXT NOT NULL REFERENCES products(id),
    product_name TEXT NOT NULL,
    unit_price INTEGER NOT NULL,
    quantity INTEGER NOT NULL CHECK(quantity > 0),
    PRIMARY KEY(order_id, product_id)
  );
  CREATE INDEX IF NOT EXISTS products_category_idx ON products(category);
  CREATE INDEX IF NOT EXISTS products_brand_idx ON products(brand);
  CREATE INDEX IF NOT EXISTS favorites_user_idx ON favorites(user_id);
  CREATE INDEX IF NOT EXISTS events_user_created_idx ON product_events(user_id, created_at);
  CREATE INDEX IF NOT EXISTS searches_user_created_idx ON search_events(user_id, created_at);
  CREATE INDEX IF NOT EXISTS orders_user_idx ON orders(user_id, created_at);
`)

// Keep legacy catalog records for existing favorites and order history, but only
// expose the imported ABO catalog in the storefront.
const existingColumns = new Set(db.prepare('PRAGMA table_info(products)').all().map((column) => column.name))
const productMigrations = [
  ['is_active', 'INTEGER NOT NULL DEFAULT 1'],
  ['price_status', "TEXT NOT NULL DEFAULT 'available'"],
  ['stock_status', "TEXT NOT NULL DEFAULT 'in_stock'"],
  ['source_dataset', "TEXT NOT NULL DEFAULT 'Demo catalog'"],
  ['source_product_key', 'TEXT'],
  ['source_url', 'TEXT'],
  ['license', 'TEXT'],
  ['license_url', 'TEXT'],
  ['attribution', 'TEXT'],
  ['product_type', 'TEXT'],
  ['features_json', 'TEXT'],
  ['specifications_json', 'TEXT'],
  ['image_thumbnail_url', 'TEXT'],
  ['price_origin', "TEXT NOT NULL DEFAULT 'store'"],
]
for (const [name, definition] of productMigrations) {
  if (!existingColumns.has(name)) db.exec(`ALTER TABLE products ADD COLUMN ${name} ${definition}`)
}

const catalogs = [
  { category: 'Laptops', brands: ['Apple', 'ASUS', 'Acer', 'Dell', 'HP', 'Lenovo', 'Microsoft', 'MSI'], models: ['Air', 'Pro', 'Creator', 'Everyday', 'Studio', 'Ultra', 'Signature', 'Edition'], image: 'photo-1496181133206-80ce9b88a853', base: 26000, span: 59000 },
  { category: 'Smartphones', brands: ['Apple', 'Samsung', 'Google', 'Xiaomi', 'OnePlus', 'Motorola', 'OPPO', 'Nothing'], models: ['Plus', 'Pro', 'Max', 'Ultra', 'Edge', 'Note', 'Signature', 'Edition'], image: 'photo-1592750475338-74b7b21085ab', base: 6500, span: 42000 },
  { category: 'Audio', brands: ['Sony', 'JBL', 'Bose', 'Apple', 'Sennheiser', 'Beats', 'Anker', 'Marshall'], models: ['Studio', 'Travel', 'Air', 'Sound', 'Bass', 'Wave', 'Signature', 'Edition'], image: 'photo-1505740420928-5e560c06d30e', base: 1800, span: 19000 },
  { category: 'Tablets', brands: ['Apple', 'Samsung', 'Lenovo', 'Xiaomi', 'Huawei', 'Microsoft'], models: ['Air', 'Pro', 'Plus', 'Lite', 'Go', 'Ultra', 'Signature', 'Edition'], image: 'photo-1544244015-0df4b3ffc6b0', base: 8000, span: 37000 },
  { category: 'Wearables', brands: ['Apple', 'Samsung', 'Garmin', 'Fitbit', 'Huawei', 'Amazfit'], models: ['Active', 'Fit', 'Pro', 'Sport', 'Classic', 'Pulse', 'Signature', 'Edition'], image: 'photo-1546868871-7041f2a55e12', base: 1600, span: 22000 },
  { category: 'Cameras', brands: ['Canon', 'Sony', 'Nikon', 'Fujifilm', 'Panasonic', 'GoPro'], models: ['Creator', 'Travel', 'Pro', 'Focus', 'Hybrid', 'Vlog', 'Signature', 'Edition'], image: 'photo-1516035069371-29a1b244cc32', base: 6000, span: 69000 },
  { category: 'Gaming', brands: ['Sony', 'Microsoft', 'Nintendo', 'Logitech', 'Razer', 'SteelSeries'], models: ['Elite', 'Core', 'Pro', 'Wireless', 'Arcade', 'Next', 'Signature', 'Edition'], image: 'photo-1593305841991-05c297ba4575', base: 1200, span: 26000 },
  { category: 'Monitors', brands: ['Samsung', 'LG', 'Dell', 'ASUS', 'Acer', 'BenQ'], models: ['View', 'UltraWide', 'Studio', 'Gaming', 'Smart', 'Vision', 'Signature', 'Edition'], image: 'photo-1527443224154-c4a3942d3acf', base: 5400, span: 34000 },
  { category: 'Accessories', brands: ['Anker', 'Belkin', 'Logitech', 'Apple', 'UGREEN', 'Baseus', 'Razer', 'JBL'], models: ['Everyday', 'Essential', 'Flex', 'Pro', 'Travel', 'Connect', 'Signature', 'Edition'], image: 'photo-1583394838336-acd977736f90', base: 250, span: 6500 },
  { category: 'Smart Home', brands: ['Google', 'Amazon', 'Philips', 'Xiaomi', 'TP-Link', 'Eufy'], models: ['Home', 'Smart', 'Vision', 'Connect', 'Ambient', 'Secure', 'Signature', 'Edition'], image: 'photo-1558002038-1055907df827', base: 750, span: 12500 },
  { category: 'Networking', brands: ['TP-Link', 'ASUS', 'Netgear', 'Linksys', 'D-Link', 'Ubiquiti'], models: ['Mesh', 'Wi-Fi', 'Connect', 'Router', 'Pro', 'Range', 'Signature', 'Edition'], image: 'photo-1544197150-b99a580bb7a8', base: 900, span: 17000 },
  { category: 'Storage', brands: ['Samsung', 'SanDisk', 'Kingston', 'Seagate', 'Western Digital', 'Crucial'], models: ['Pocket', 'Pro', 'Portable', 'Ultra', 'Speed', 'Vault', 'Signature', 'Edition'], image: 'photo-1597872200969-2b65d56bd16b', base: 450, span: 15000 },
]

const seedProducts = db.prepare(`INSERT OR IGNORE INTO products
  (id,name,brand,category,description,price,compare_at,rating,image_url,stock,tag) VALUES
  (@id,@name,@brand,@category,@description,@price,@compare_at,@rating,@image_url,@stock,@tag)`)
if (!existsSync(resolve('data/technova_products_abo_300.json'))) {
  let index = 0
  for (const catalog of catalogs) {
    for (const [brandIndex, brand] of catalog.brands.entries()) {
      for (const [modelIndex, model] of catalog.models.entries()) {
        index += 1
        const series = 10 + ((brandIndex * 11 + modelIndex * 7) % 90)
        const name = `${brand} ${model} ${series}`
        const price = Math.round((catalog.base + ((brandIndex * 7919 + modelIndex * 3571 + index * 613) % catalog.span)) / 50) * 50
        const sale = (index % 4 === 0) ? Math.round(price * 1.12 / 50) * 50 : null
        const slug = `${brand}-${model}-${series}-${catalog.category}`.toLowerCase().replace(/[^a-z0-9]+/g, '-')
        seedProducts.run({ id: slug, name, brand, category: catalog.category, description: `${name} brings thoughtful design and reliable performance to your ${catalog.category.toLowerCase()} setup. Carefully selected by Electro Hub.`, price, compare_at: sale, rating: Number((4.2 + ((index * 13) % 9) / 10).toFixed(1)), image_url: `https://images.unsplash.com/${catalog.image}?auto=format&fit=crop&w=900&q=80`, stock: 4 + ((index * 17) % 46), tag: index % 13 === 0 ? 'BEST SELLER' : sale ? 'SPECIAL PRICE' : '' })
      }
    }
  }
}

const catalogPath = resolve('data/electro_hub_catalog.json')
const sourcePath = resolve('data/technova_products_abo_300.json')
const activeCatalogPath = existsSync(catalogPath) ? catalogPath : sourcePath
if (existsSync(activeCatalogPath)) {
  const dataset = JSON.parse(readFileSync(activeCatalogPath, 'utf8'))
  const importedCount = db.prepare('SELECT COUNT(*) AS count FROM products WHERE is_active=1').get().count
  const firstProduct = dataset.products[0]
  const firstKey = firstProduct.source_product_key || firstProduct.item_id
  const firstId = `${String(firstKey).startsWith('electro-hub:') ? 'eh' : 'abo'}-${String(firstKey).toLowerCase().replace(/[^a-z0-9]+/g, '-')}`
  const firstImage = firstProduct.image_url || firstProduct.main_image_url || firstProduct.main_image_cdn_url
  const firstDescription = firstProduct.description || firstProduct.title
  const currentFirst = db.prepare('SELECT image_url,description FROM products WHERE id=? AND is_active=1').get(firstId)
  if (importedCount !== dataset.products.length || currentFirst?.image_url !== firstImage || currentFirst?.description !== firstDescription) {
  db.exec('BEGIN IMMEDIATE')
  try {
      db.prepare('UPDATE products SET is_active=0').run()
    const insert = db.prepare(`INSERT INTO products
      (id,name,brand,category,description,price,compare_at,rating,image_url,stock,tag,is_active,price_status,stock_status,source_dataset,source_product_key,source_url,license,license_url,attribution,product_type,features_json,specifications_json,image_thumbnail_url,price_origin)
      VALUES (@id,@name,@brand,@category,@description,@price,@compare_at,@rating,@image_url,@stock,@tag,1,@price_status,@stock_status,@source_dataset,@source_product_key,@source_url,@license,@license_url,@attribution,@product_type,@features_json,@specifications_json,@image_thumbnail_url,@price_origin)
      ON CONFLICT(id) DO UPDATE SET name=excluded.name,brand=excluded.brand,category=excluded.category,description=excluded.description,price=excluded.price,compare_at=excluded.compare_at,rating=excluded.rating,image_url=excluded.image_url,stock=excluded.stock,tag=excluded.tag,is_active=1,price_status=excluded.price_status,stock_status=excluded.stock_status,source_dataset=excluded.source_dataset,source_product_key=excluded.source_product_key,source_url=excluded.source_url,license=excluded.license,license_url=excluded.license_url,attribution=excluded.attribution,product_type=excluded.product_type,features_json=excluded.features_json,specifications_json=excluded.specifications_json,image_thumbnail_url=excluded.image_thumbnail_url,price_origin=excluded.price_origin`)
    for (const item of dataset.products) {
      const sourceKey = item.source_product_key || item.item_id
      const id = `${String(sourceKey).startsWith('electro-hub:') ? 'eh' : 'abo'}-${String(sourceKey).toLowerCase().replace(/[^a-z0-9]+/g, '-')}`
      insert.run({ id, name: item.title, brand: item.brand || 'Unbranded', category: item.category || item.product_type || 'Electronics', description: item.description || item.title, price: item.price ?? item.price_egp ?? 0, compare_at: item.compare_at ?? item.compare_at_egp ?? null, rating: item.rating ?? 0, image_url: item.image_url || item.main_image_url || item.main_image_cdn_url, stock: item.stock ?? item.stock_quantity ?? 0, tag: item.tag || '', price_status: item.price_status || 'not_provided_by_source', stock_status: item.stock_status || 'unknown_not_provided_by_source', source_dataset: item.source_dataset || dataset.dataset, source_product_key: sourceKey, source_url: item.source_product_url || null, license: item.license || dataset.license, license_url: item.license_url || dataset.license_url, attribution: item.attribution || 'Amazon Berkeley Objects (ABO)', product_type: item.product_type || null, features_json: JSON.stringify(item.features || []), specifications_json: JSON.stringify(item.specifications || {}), image_thumbnail_url: item.image_thumbnail_url || item.main_image_url || item.main_image_cdn_url, price_origin: item.price_origin || 'source' })
    }
    db.prepare('DELETE FROM carts WHERE product_id IN (SELECT id FROM products WHERE is_active=0)').run()
    db.exec('COMMIT')
  } catch (error) { db.exec('ROLLBACK'); throw error }
  }
}

export const productCount = db.prepare('SELECT COUNT(*) AS count FROM products WHERE is_active=1').get().count
export const categories = db.prepare('SELECT category, COUNT(*) AS count FROM products WHERE is_active=1 GROUP BY category ORDER BY category').all()
export const brands = db.prepare('SELECT brand, COUNT(*) AS count FROM products WHERE is_active=1 GROUP BY brand ORDER BY brand').all()
