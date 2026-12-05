import { readFileSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'

const sourcePath = resolve('data/technova_products_abo_300.json')
const outputPath = resolve('data/electro_hub_catalog.json')
const source = JSON.parse(readFileSync(sourcePath, 'utf8'))

const categoryConfig = {
  Computers: { brands: ['ASUS', 'Acer', 'Dell', 'HP', 'Lenovo', 'MSI', 'Microsoft'], types: ['Laptop', 'Ultrabook', 'Desktop PC', 'Monitor', 'Keyboard', 'Laptop Dock', 'Webcam'], models: ['VivoBook', 'Aspire', 'Latitude', 'Pavilion', 'ThinkPad', 'Modern', 'Surface'], min: 650, max: 95000 },
  'Power & Connectivity': { brands: ['Anker', 'Belkin', 'UGREEN', 'Baseus', 'TP-Link', 'AmazonBasics'], types: ['USB-C Charger', 'Power Bank', 'USB-C Hub', 'Braided Cable', 'Wireless Charger', 'Surge Protector', 'Wi-Fi Adapter'], models: ['PowerCore', 'Connect Pro', 'FlexCharge', 'Link Hub', 'Everyday', 'FastCharge'], min: 120, max: 14000 },
  Audio: { brands: ['Sony', 'JBL', 'Bose', 'Anker', 'Sennheiser', 'AmazonBasics'], types: ['Wireless Headphones', 'Bluetooth Speaker', 'Earbuds', 'Soundbar', 'Studio Headset', 'Portable Speaker'], models: ['SoundWave', 'Studio', 'Tune', 'Pulse', 'Travel', 'Signature'], min: 350, max: 32000 },
  'Phones & Accessories': { brands: ['Samsung', 'Apple', 'Xiaomi', 'OnePlus', 'Anker', 'AmazonBasics'], types: ['Smartphone', 'Protective Case', 'Screen Protector', 'Car Mount', 'Wireless Charger', 'Selfie Stick'], models: ['Galaxy', 'iPhone', 'Redmi', 'Nord', 'Edge', 'Essential'], min: 90, max: 78000 },
  Cameras: { brands: ['Canon', 'Sony', 'Nikon', 'Fujifilm', 'GoPro', 'AmazonBasics'], types: ['Mirrorless Camera', 'Action Camera', 'Tripod', 'Camera Lens', 'LED Video Light', 'Camera Bag'], models: ['EOS', 'Alpha', 'Z Series', 'X Series', 'Creator', 'Adventure'], min: 450, max: 145000 },
  'TV & Video': { brands: ['Samsung', 'LG', 'Sony', 'TCL', 'BenQ', 'AmazonBasics'], types: ['4K Smart TV', 'Streaming Device', 'Projector', 'HDMI Cable', 'TV Wall Mount', 'Soundbar'], models: ['Crystal View', 'BrightView', 'Cinema', 'Vision', 'Stream', 'Ultra'], min: 100, max: 180000 },
  'Smart Home & Security': { brands: ['TP-Link', 'Philips', 'Google', 'Amazon', 'Eufy', 'Xiaomi'], types: ['Smart Plug', 'Indoor Security Camera', 'Smart Bulb', 'Video Doorbell', 'Smart Speaker', 'Wi-Fi Sensor'], models: ['Tapo', 'Hue', 'Nest', 'Echo', 'Home Connect', 'Secure'], min: 250, max: 26000 },
  'Home Electronics': { brands: ['Philips', 'Panasonic', 'Black+Decker', 'Xiaomi', 'AmazonBasics', 'Braun'], types: ['Air Fryer', 'Hand Mixer', 'Desk Fan', 'Air Purifier', 'Coffee Maker', 'Electric Kettle'], models: ['Daily', 'Comfort', 'Pure Air', 'Home Pro', 'Essential', 'Smart Living'], min: 350, max: 52000 },
  Gaming: { brands: ['Sony', 'Microsoft', 'Nintendo', 'Logitech', 'Razer', 'SteelSeries'], types: ['Wireless Controller', 'Gaming Headset', 'Mechanical Keyboard', 'Gaming Mouse', 'Game Console', 'Mouse Pad'], models: ['Pulse', 'Elite', 'Switch', 'Pro', 'Rival', 'Core'], min: 180, max: 88000 },
  'Office Electronics': { brands: ['HP', 'Canon', 'Brother', 'Logitech', 'Dell', 'Epson'], types: ['Laser Printer', 'Wireless Keyboard', 'Document Scanner', 'Office Monitor', 'Webcam', 'Desk Lamp'], models: ['OfficeJet', 'Laser Pro', 'WorkMate', 'ClearView', 'Business', 'Focus'], min: 220, max: 65000 },
}

function hash(value) {
  let result = 2166136261
  for (const character of value) result = Math.imul(result ^ character.charCodeAt(0), 16777619) >>> 0
  return result
}
function buildPrice(config, seed) {
  return Math.round((config.min + seed % (config.max - config.min + 1)) / 10) * 10
}
function generatedFields(product, config, seed) {
  const price = buildPrice(config, seed)
  const isSale = seed % 5 === 0
  return { price, compare_at: isSale ? Math.round(price * 1.18 / 10) * 10 : null, rating: Number((4 + (seed % 10) / 10).toFixed(1)), stock: 5 + seed % 46, tag: seed % 19 === 0 ? 'BEST SELLER' : seed % 11 === 0 ? 'NEW ARRIVAL' : '', price_status: 'available', stock_status: 'in_stock', price_origin: 'generated_sample' }
}

const products = source.products.map((product) => {
  const seed = hash(product.source_product_key)
  const config = categoryConfig[product.category] || categoryConfig.Audio
  const description = product.description || product.title
  return { ...product, ...generatedFields(product, config, seed), description, image_url: product.main_image_url || product.main_image_cdn_url, image_thumbnail_url: product.main_image_url || product.main_image_cdn_url, source_dataset: source.dataset, attribution: product.attribution || 'Amazon.com; Amazon Berkeley Objects (ABO)', license: product.license || source.license, license_url: product.license_url || source.license_url }
})

const imagePoolByCategory = new Map()
for (const product of source.products) {
  const image = product.main_image_url || product.main_image_cdn_url
  if (!image) continue
  if (!imagePoolByCategory.has(product.category)) imagePoolByCategory.set(product.category, [])
  imagePoolByCategory.get(product.category).push(image)
}

const categoryNames = Object.keys(categoryConfig)
const generatedCount = 900
for (let index = 1; index <= generatedCount; index += 1) {
  const category = categoryNames[(index - 1) % categoryNames.length]
  const config = categoryConfig[category]
  const round = Math.floor((index - 1) / categoryNames.length)
  const seed = hash(`electro-hub-${index}`)
  const brand = config.brands[(round + index) % config.brands.length]
  const model = config.models[(round * 3 + index) % config.models.length]
  const type = config.types[(round + index * 2) % config.types.length]
  const series = String(100 + index).padStart(4, '0')
  const color = ['Black', 'Silver', 'White', 'Graphite', 'Blue', 'Sand'][seed % 6]
  const title = `${brand} ${model} ${type} ${series}`
  const imagePool = imagePoolByCategory.get(category) || []
  const image = imagePool[seed % imagePool.length] || source.products[index % source.products.length].main_image_url
  const priceData = generatedFields(null, config, seed)
  products.push({
    source_product_key: `electro-hub:generated:${series}`,
    item_id: `EH-${series}`,
    title,
    brand,
    category,
    product_type: type.toUpperCase(),
    category_paths: [category, type],
    description: `${title} is a carefully selected ${type.toLowerCase()} for dependable everyday use. Finished in ${color.toLowerCase()}, with practical controls, reliable performance and a compact design for home, work or travel.`,
    features: [`${type} from the ${model} collection`, `${color} finish with a durable everyday design`, `Designed for simple setup and comfortable daily use`, `Includes the essential accessories for getting started`],
    specifications: { model_number: `EH-${series}`, color: color.toLowerCase(), warranty: '1 year limited warranty', collection: model },
    price_egp: priceData.price,
    price_usd: null,
    price_status: priceData.price_status,
    stock_status: priceData.stock_status,
    stock_quantity: priceData.stock,
    rating: priceData.rating,
    compare_at_egp: priceData.compare_at,
    tag: priceData.tag,
    price_origin: priceData.price_origin,
    main_image_url: image,
    main_image_cdn_url: image,
    source_product_url: null,
    source_dataset: 'Electro Hub generated catalog',
    source_dataset_url: null,
    license: source.license,
    license_url: source.license_url,
    attribution: 'Product details and demo pricing generated by Electro Hub; product photography from Amazon Berkeley Objects (ABO)',
    image_url: image,
    image_thumbnail_url: image,
  })
}

const dataset = {
  dataset: 'Electro Hub catalog: 300 Amazon Berkeley Objects products and 900 generated products',
  dataset_url: source.dataset_url,
  license: source.license,
  license_url: source.license_url,
  notes: 'All EGP prices, compare-at prices, ratings and stock quantities are generated sample values for the local store demo. The catalog contains 300 ABO source products and 900 generated demo products. Images are attributed to the ABO source dataset.',
  products,
}
writeFileSync(outputPath, `${JSON.stringify(dataset, null, 2)}\n`, 'utf8')
console.log(`Generated ${products.length} catalog records at ${outputPath}`)
