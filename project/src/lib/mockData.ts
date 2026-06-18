import type {
  Category, Product, Order, OrderItem, DiscountCode,
  InventoryLog, Post, Profile
} from '../types';

export const mockCategories: Category[] = [
  { id: 'cat-1', name: 'Literary Fiction', slug: 'literary-fiction', description: 'Works of profound narrative depth', created_at: '2024-01-01T00:00:00Z' },
  { id: 'cat-2', name: 'Nature & Environment', slug: 'nature-environment', description: 'Explorations of the natural world', created_at: '2024-01-01T00:00:00Z' },
  { id: 'cat-3', name: 'Philosophy', slug: 'philosophy', description: 'Timeless works of thought and inquiry', created_at: '2024-01-01T00:00:00Z' },
  { id: 'cat-4', name: 'Travel & Exploration', slug: 'travel-exploration', description: 'Journeys across land and mind', created_at: '2024-01-01T00:00:00Z' },
];

export const mockProfiles: Profile[] = [
  { id: 'user-1', full_name: 'Eleanor Voss', avatar_url: null, is_admin: true, updated_at: null, created_at: '2024-01-01T00:00:00Z' },
  { id: 'user-2', full_name: 'Marcus Ashford', avatar_url: null, is_admin: false, updated_at: null, created_at: '2024-02-15T00:00:00Z' },
  { id: 'user-3', full_name: 'Saoirse Brennan', avatar_url: null, is_admin: false, updated_at: null, created_at: '2024-03-10T00:00:00Z' },
  { id: 'user-4', full_name: 'Julian Mercer', avatar_url: null, is_admin: false, updated_at: null, created_at: '2024-04-05T00:00:00Z' },
];

export const mockProducts: Product[] = [
  {
    id: 'prod-1', name: 'The Understory', author: 'Helena Ward', genre: 'Literary Fiction',
    slug: 'the-understory', description: 'A luminous novel set in an ancient forest where memory and myth intertwine.',
    price: 28.95, stock: 42, category_id: 'cat-1',
    theme_tags: ['forest', 'memory', 'myth', 'solitude'],
    images: ['https://images.pexels.com/photos/3358707/pexels-photo-3358707.jpeg'],
    created_at: '2024-01-15T00:00:00Z', updated_at: null,
  },
  {
    id: 'prod-2', name: 'Lichen & Stone', author: 'Declan Foye', genre: 'Nature Writing',
    slug: 'lichen-and-stone', description: 'A meditative journey through the world\'s oldest living organisms.',
    price: 24.50, stock: 7, category_id: 'cat-2',
    theme_tags: ['lichen', 'geology', 'wilderness', 'time'],
    images: ['https://images.pexels.com/photos/1770809/pexels-photo-1770809.jpeg'],
    created_at: '2024-02-01T00:00:00Z', updated_at: null,
  },
  {
    id: 'prod-3', name: 'The Quiet Meridian', author: 'Aoife Callahan', genre: 'Philosophy',
    slug: 'the-quiet-meridian', description: 'Essays on stillness, perception, and the ethics of attention.',
    price: 32.00, stock: 18, category_id: 'cat-3',
    theme_tags: ['philosophy', 'mindfulness', 'ethics', 'attention'],
    images: ['https://images.pexels.com/photos/2280547/pexels-photo-2280547.jpeg'],
    created_at: '2024-02-20T00:00:00Z', updated_at: null,
  },
  {
    id: 'prod-4', name: 'Salt Roads', author: 'Emre Yilmaz', genre: 'Travel Writing',
    slug: 'salt-roads', description: 'Traversing ancient trade routes from the Sahara to the Baltic coast.',
    price: 26.75, stock: 3, category_id: 'cat-4',
    theme_tags: ['travel', 'history', 'desert', 'salt'],
    images: ['https://images.pexels.com/photos/1770809/pexels-photo-1770809.jpeg'],
    created_at: '2024-03-10T00:00:00Z', updated_at: null,
  },
  {
    id: 'prod-5', name: 'Boreal Drift', author: 'Ingrid Halvorsen', genre: 'Nature Writing',
    slug: 'boreal-drift', description: 'A season living in the taiga, tracking wolves and silence.',
    price: 29.95, stock: 55, category_id: 'cat-2',
    theme_tags: ['taiga', 'wolves', 'winter', 'survival'],
    images: ['https://images.pexels.com/photos/3309643/pexels-photo-3309643.jpeg'],
    created_at: '2024-03-25T00:00:00Z', updated_at: null,
  },
  {
    id: 'prod-6', name: 'On Thresholds', author: 'Petra Novak', genre: 'Philosophy',
    slug: 'on-thresholds', description: 'A philosophical inquiry into liminality, transition, and becoming.',
    price: 22.00, stock: 0, category_id: 'cat-3',
    theme_tags: ['liminality', 'transition', 'identity'],
    images: ['https://images.pexels.com/photos/2280547/pexels-photo-2280547.jpeg'],
    created_at: '2024-04-01T00:00:00Z', updated_at: null,
  },
];

export const mockOrders: Order[] = [
  {
    id: 'order-1', user_id: 'user-2', status: 'shipped',
    subtotal: 53.45, discount_code_id: null, discount_amount: 0,
    tax: 4.82, shipping: 4.99, total_amount: 63.26,
    shipping_address_line1: '14 Elm Court', shipping_address_line2: null,
    shipping_city: 'Edinburgh', shipping_state: 'Scotland',
    shipping_postal_code: 'EH1 2AB', shipping_country: 'United Kingdom',
    created_at: '2024-05-10T10:30:00Z', updated_at: '2024-05-11T09:00:00Z',
  },
  {
    id: 'order-2', user_id: 'user-3', status: 'paid',
    subtotal: 28.95, discount_code_id: 'dc-1', discount_amount: 2.90,
    tax: 2.61, shipping: 4.99, total_amount: 33.65,
    shipping_address_line1: '88 Harbour Lane', shipping_address_line2: 'Apt 3',
    shipping_city: 'Cork', shipping_state: 'Munster',
    shipping_postal_code: 'T12 XY89', shipping_country: 'Ireland',
    created_at: '2024-05-14T15:00:00Z', updated_at: null,
  },
  {
    id: 'order-3', user_id: 'user-4', status: 'pending',
    subtotal: 58.75, discount_code_id: null, discount_amount: 0,
    tax: 5.29, shipping: 6.99, total_amount: 71.03,
    shipping_address_line1: '22 Rue du Faubourg', shipping_address_line2: null,
    shipping_city: 'Lyon', shipping_state: 'Auvergne-Rhône-Alpes',
    shipping_postal_code: '69002', shipping_country: 'France',
    created_at: '2024-05-20T08:45:00Z', updated_at: null,
  },
  {
    id: 'order-4', user_id: 'user-2', status: 'cancelled',
    subtotal: 32.00, discount_code_id: null, discount_amount: 0,
    tax: 2.88, shipping: 4.99, total_amount: 39.87,
    shipping_address_line1: '14 Elm Court', shipping_address_line2: null,
    shipping_city: 'Edinburgh', shipping_state: 'Scotland',
    shipping_postal_code: 'EH1 2AB', shipping_country: 'United Kingdom',
    created_at: '2024-05-22T11:20:00Z', updated_at: '2024-05-22T13:00:00Z',
  },
  {
    id: 'order-5', user_id: 'user-3', status: 'shipped',
    subtotal: 82.45, discount_code_id: null, discount_amount: 0,
    tax: 7.42, shipping: 6.99, total_amount: 96.86,
    shipping_address_line1: '88 Harbour Lane', shipping_address_line2: 'Apt 3',
    shipping_city: 'Cork', shipping_state: 'Munster',
    shipping_postal_code: 'T12 XY89', shipping_country: 'Ireland',
    created_at: '2024-06-01T09:10:00Z', updated_at: '2024-06-02T08:00:00Z',
  },
];

export const mockOrderItems: OrderItem[] = [
  { id: 'oi-1', order_id: 'order-1', product_id: 'prod-1', quantity: 1, price_at_purchase: 28.95, created_at: '2024-05-10T10:30:00Z' },
  { id: 'oi-2', order_id: 'order-1', product_id: 'prod-2', quantity: 1, price_at_purchase: 24.50, created_at: '2024-05-10T10:30:00Z' },
  { id: 'oi-3', order_id: 'order-2', product_id: 'prod-1', quantity: 1, price_at_purchase: 28.95, created_at: '2024-05-14T15:00:00Z' },
  { id: 'oi-4', order_id: 'order-3', product_id: 'prod-4', quantity: 2, price_at_purchase: 26.75, created_at: '2024-05-20T08:45:00Z' },
  { id: 'oi-5', order_id: 'order-3', product_id: 'prod-5', quantity: 1, price_at_purchase: 29.95, created_at: '2024-05-20T08:45:00Z' },
  { id: 'oi-6', order_id: 'order-4', product_id: 'prod-3', quantity: 1, price_at_purchase: 32.00, created_at: '2024-05-22T11:20:00Z' },
  { id: 'oi-7', order_id: 'order-5', product_id: 'prod-2', quantity: 2, price_at_purchase: 24.50, created_at: '2024-06-01T09:10:00Z' },
  { id: 'oi-8', order_id: 'order-5', product_id: 'prod-5', quantity: 1, price_at_purchase: 29.95, created_at: '2024-06-01T09:10:00Z' },
];

export const mockDiscountCodes: DiscountCode[] = [
  { id: 'dc-1', code: 'NATURE10', type: 'percentage', value: 10, active: true, max_uses: 100, uses_count: 34, created_at: '2024-01-01T00:00:00Z', updated_at: null },
  { id: 'dc-2', code: 'WELCOME5', type: 'fixed', value: 5, active: true, max_uses: 50, uses_count: 50, created_at: '2024-02-01T00:00:00Z', updated_at: null },
  { id: 'dc-3', code: 'AUTUMN2024', type: 'percentage', value: 15, active: false, max_uses: null, uses_count: 128, created_at: '2024-03-01T00:00:00Z', updated_at: null },
  { id: 'dc-4', code: 'TRAILBLAZE', type: 'fixed', value: 8, active: true, max_uses: 200, uses_count: 12, created_at: '2024-04-15T00:00:00Z', updated_at: null },
];

export const mockInventoryLogs: InventoryLog[] = [
  { id: 'inv-1', product_id: 'prod-1', change_amount: 50, reason: 'Initial stock intake', created_by: 'user-1', created_at: '2024-01-15T09:00:00Z' },
  { id: 'inv-2', product_id: 'prod-2', change_amount: 30, reason: 'Initial stock intake', created_by: 'user-1', created_at: '2024-02-01T09:00:00Z' },
  { id: 'inv-3', product_id: 'prod-1', change_amount: -8, reason: 'Order fulfillment batch #A1', created_by: 'user-1', created_at: '2024-05-11T10:00:00Z' },
  { id: 'inv-4', product_id: 'prod-2', change_amount: -3, reason: 'Damaged goods during transit', created_by: 'user-1', created_at: '2024-05-12T14:00:00Z' },
  { id: 'inv-5', product_id: 'prod-4', change_amount: 20, reason: 'Restock from publisher', created_by: 'user-1', created_at: '2024-05-15T11:00:00Z' },
  { id: 'inv-6', product_id: 'prod-3', change_amount: -20, reason: 'Trade show distribution', created_by: 'user-1', created_at: '2024-05-20T16:00:00Z' },
  { id: 'inv-7', product_id: 'prod-6', change_amount: -5, reason: 'Order cancelled — stock returned', created_by: 'user-1', created_at: '2024-05-22T13:30:00Z' },
];

export const mockPosts: Post[] = [
  {
    id: 'post-1', title: 'Walking the Ancient Ridgeline: A Trail Review', slug: 'walking-ancient-ridgeline',
    content: `# Walking the Ancient Ridgeline\n\nThe path begins at dawn, where mist still clings to the valley floor like a held breath...\n\nWe followed the ridgeline north for six hours, the landscape shifting from moorland to sparse boreal forest, until we reached the granite summit overlooking three counties.\n\n## The Trail\n\n**Distance:** 22km return  \n**Elevation gain:** 840m  \n**Difficulty:** Challenging\n\nThe first section crosses open heather moorland — exposed and wind-scoured, demanding a reckoning with pure sky. After the second waypoint, the trail dips into a birch corridor where lichen drapes every surface like a living archive.\n\n## What to Bring\n\n- Layered waterproofs (weather changes without warning)\n- Topo map (signal fails at altitude)\n- Patience — this trail rewards slowness`,
    category: 'trail-review', published_at: '2024-04-01T08:00:00Z',
    cover_image: 'https://images.pexels.com/photos/1770809/pexels-photo-1770809.jpeg',
    author_id: 'user-1', created_at: '2024-03-28T00:00:00Z', updated_at: null,
  },
  {
    id: 'post-2', title: 'A Reading List for the Changing Season', slug: 'reading-list-changing-season',
    content: `# A Reading List for the Changing Season\n\nAs the light shifts and the year begins its slow tilt toward darkness, we reach for books that match the mood — not escapism, but accompaniment.\n\n## Our Selections\n\n### 1. *The Understory* — Helena Ward\nA novel that moves at the pace of growth itself. Ward's prose is pellucid and unhurried.\n\n### 2. *Lichen & Stone* — Declan Foye\nFor those who want to understand what resilience truly means — not in the motivational sense, but in the geological one.\n\n### 3. *Boreal Drift* — Ingrid Halvorsen\nHalvorsen's winter chronicle is a masterclass in observational writing. Every page smells of cold pine.`,
    category: 'reading-list', published_at: '2024-05-01T08:00:00Z',
    cover_image: 'https://images.pexels.com/photos/3309643/pexels-photo-3309643.jpeg',
    author_id: 'user-1', created_at: '2024-04-25T00:00:00Z', updated_at: null,
  },
  {
    id: 'post-3', title: 'On the Aesthetics of Impermanence', slug: 'aesthetics-of-impermanence',
    content: `# On the Aesthetics of Impermanence\n\n*An editorial on what the natural world teaches us about holding things lightly.*\n\nThere is a philosophy embedded in the way a shoreline rewrites itself overnight — dunes shift, stones migrate, the line between land and sea is never the same twice. We tend to call this erosion. We might better call it honesty.\n\nThe books we curate at Nature & Narrative are chosen, in part, for this quality: they do not pretend to certainty. They hold questions open the way a valley holds weather — temporarily, generously.\n\nTo read about the natural world is to practice a kind of attention that modern life actively discourages. It is the opposite of optimization.`,
    category: 'editorial', published_at: null,
    cover_image: null,
    author_id: 'user-1', created_at: '2024-05-28T00:00:00Z', updated_at: null,
  },
];
