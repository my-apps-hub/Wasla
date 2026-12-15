import {
  AuthUser,
  LiveComment,
  LiveProduct,
  Order,
  SocialPlatform,
  StoreSettings,
} from '../types';

export const PRODUCT_IMAGES = {
  carafe: '/src/assets/images/product_ceramic_carafe_1797179904943.jpg',
  coffee: '/src/assets/images/product_specialty_coffee_1797179908017.jpg',
  earbuds: '/src/assets/images/product_wireless_earbuds_1797179905010.jpg',
  sleeve: '/src/assets/images/product_leather_sleeve_1797179906263.jpg',
  diffuser: '/src/assets/images/product_oud_diffuser_1797179905590.jpg',
};

export const DEMO_STORE_USER: AuthUser = {
  name: 'Demo Store',
  email: 'demo@wasla.example',
  role: 'Demo Workspace',
  storeName: 'Demo Store',
  isDemo: true,
};

export const DEMO_STORE_SETTINGS: StoreSettings = {
  storeName: 'Demo Store',
  ownerName: 'Demo Store',
  phone: '+20 10 0000 0000',
  defaultCity: 'Cairo',
  defaultShipping: 50,
  lowStockThreshold: 6,
  currency: 'EGP',
};

export const DEMO_SAMPLE_PHONE_PRIMARY = '+20 10 0000 0099';

export const DEMO_ORDERS: Order[] = [
  {
    id: '#WSL-4084',
    customerName: 'Karim El-Masry',
    customerEmail: 'karim.masry@example.eg',
    customerPhone: '+20 10 0000 0001',
    shippingAddress: 'Apt 9B, Fawzy Moaz Tower, Smouha, Alexandria, Egypt',
    city: 'Alexandria',
    platform: 'Instagram',
    date: 'Dec 13, 2026',
    isoDate: '2026-12-13',
    items: [
      {
        id: 'item-4084-1',
        title: 'Studio Wireless ANC Earbuds',
        sku: 'WSL-AU-512',
        quantity: 1,
        unitPrice: 620,
        image: PRODUCT_IMAGES.earbuds,
      },
      {
        id: 'item-4084-2',
        title: 'Full-Grain Leather Laptop Sleeve',
        sku: 'WSL-LG-301',
        quantity: 1,
        unitPrice: 280,
        image: PRODUCT_IMAGES.sleeve,
      },
    ],
    subtotal: 900,
    shipping: 0,
    total: 900,
    paymentMethod: 'InstaPay',
    paymentStatus: 'Paid',
    status: 'Pending',
    activityLog: [
      {
        id: 'act-4084-2',
        title: 'Order placed by customer',
        description: 'Payment authorized via InstaPay. Awaiting warehouse confirmation.',
        timestamp: 'Dec 13, 2026 · 08:14 AM',
        actor: 'System',
        status: 'Pending',
      },
    ],
  },
  {
    id: '#WSL-4083',
    customerName: 'Salma Mansour',
    customerEmail: 'salma.mansour@example.eg',
    customerPhone: '+20 10 0000 0002',
    shippingAddress: 'Building 22, Abbas El-Akkad St, Nasr City, Cairo, Egypt',
    city: 'Cairo',
    platform: 'WhatsApp',
    date: 'Dec 13, 2026',
    isoDate: '2026-12-13',
    items: [
      {
        id: 'item-4083-1',
        title: 'Smoked Amber & Oak Reed Diffuser',
        sku: 'WSL-HM-409',
        quantity: 2,
        unitPrice: 195,
        image: PRODUCT_IMAGES.diffuser,
      },
    ],
    subtotal: 390,
    shipping: 45,
    total: 435,
    paymentMethod: 'Vodafone Cash',
    paymentStatus: 'Paid',
    status: 'Pending',
    activityLog: [
      {
        id: 'act-4083-1',
        title: 'Order placed by customer',
        description: 'Order queued for morning fulfillment batch in Cairo hub.',
        timestamp: 'Dec 13, 2026 · 07:42 AM',
        actor: 'System',
        status: 'Pending',
      },
    ],
  },
  {
    id: '#WSL-4082',
    customerName: 'Nourhan Adel',
    customerEmail: 'nourhan.adel@example.eg',
    customerPhone: '+20 10 0000 0003',
    shippingAddress: 'Villa 14, Road 9, Maadi, Cairo, Egypt',
    city: 'Cairo',
    platform: 'Instagram',
    date: 'Dec 12, 2026',
    isoDate: '2026-12-12',
    items: [
      {
        id: 'item-4082-1',
        title: 'Matte Ceramic Pour-Over Set',
        sku: 'WSL-CR-104',
        quantity: 1,
        unitPrice: 240,
        image: PRODUCT_IMAGES.carafe,
      },
      {
        id: 'item-4082-2',
        title: 'Single-Origin Yirgacheffe Tin',
        sku: 'WSL-CF-208',
        quantity: 1,
        unitPrice: 150,
        image: PRODUCT_IMAGES.coffee,
      },
    ],
    subtotal: 390,
    shipping: 50,
    total: 440,
    paymentMethod: 'InstaPay (•••• 4821)',
    paymentStatus: 'Paid',
    status: 'Shipped',
    activityLog: [
      {
        id: 'act-4082-3',
        title: 'Dispatched with Bosta Express',
        description: 'Waybill #BS-889412 handed to courier in Cairo Central Hub.',
        timestamp: 'Dec 12, 2026 · 04:30 PM',
        actor: 'Demo Store',
        status: 'Shipped',
      },
      {
        id: 'act-4082-2',
        title: 'Packed and quality checked',
        description: '2 items verified, protective packaging sealed.',
        timestamp: 'Dec 12, 2026 · 11:15 AM',
        actor: 'Fulfillment Team',
        status: 'Processing',
      },
      {
        id: 'act-4082-1',
        title: 'Order confirmed & paid',
        description: '440 EGP captured via InstaPay.',
        timestamp: 'Dec 12, 2026 · 09:04 AM',
        actor: 'System',
        status: 'Pending',
      },
    ],
  },
  {
    id: '#WSL-4081',
    customerName: 'Tarek Hassan',
    customerEmail: 'tarek.hassan@example.eg',
    customerPhone: '+20 10 0000 0004',
    shippingAddress: 'Office 402, Tahrir St, Dokki, Giza, Egypt',
    city: 'Giza',
    platform: 'WhatsApp',
    date: 'Dec 11, 2026',
    isoDate: '2026-12-11',
    items: [
      {
        id: 'item-4081-1',
        title: 'Full-Grain Leather Laptop Sleeve',
        sku: 'WSL-LG-301',
        quantity: 2,
        unitPrice: 280,
        image: PRODUCT_IMAGES.sleeve,
      },
    ],
    subtotal: 560,
    shipping: 0,
    total: 560,
    paymentMethod: 'Visa •••• 9034',
    paymentStatus: 'Paid',
    status: 'Delivered',
    activityLog: [
      {
        id: 'act-4081-4',
        title: 'Delivered to recipient',
        description: 'Signed by Tarek Hassan at Dokki Business Plaza reception.',
        timestamp: 'Dec 12, 2026 · 01:22 PM',
        actor: 'Aramex Egypt',
        status: 'Delivered',
      },
      {
        id: 'act-4081-3',
        title: 'Shipped from Cairo Hub',
        description: 'Out for local Giza courier drop.',
        timestamp: 'Dec 11, 2026 · 06:00 PM',
        actor: 'Demo Store',
        status: 'Shipped',
      },
      {
        id: 'act-4081-1',
        title: 'Order confirmed & paid',
        description: '560 EGP captured via Visa •••• 9034.',
        timestamp: 'Dec 11, 2026 · 10:12 AM',
        actor: 'System',
        status: 'Pending',
      },
    ],
  },
  {
    id: '#WSL-4080',
    customerName: 'Mariam Fathy',
    customerEmail: 'mariam.fathy@example.eg',
    customerPhone: '+20 10 0000 0005',
    shippingAddress: 'House 8, El-Mashaya El-Soflya, Mansoura, Egypt',
    city: 'Mansoura',
    platform: 'Facebook',
    date: 'Dec 10, 2026',
    isoDate: '2026-12-10',
    items: [
      {
        id: 'item-4080-1',
        title: 'Studio Wireless ANC Earbuds',
        sku: 'WSL-AU-512',
        quantity: 1,
        unitPrice: 620,
        image: PRODUCT_IMAGES.earbuds,
      },
      {
        id: 'item-4080-2',
        title: 'Smoked Amber & Oak Reed Diffuser',
        sku: 'WSL-HM-409',
        quantity: 1,
        unitPrice: 195,
        image: PRODUCT_IMAGES.diffuser,
      },
    ],
    subtotal: 815,
    shipping: 0,
    total: 815,
    paymentMethod: 'Vodafone Cash',
    paymentStatus: 'Paid',
    status: 'Processing',
    activityLog: [
      {
        id: 'act-4080-2',
        title: 'Picking & packing in progress',
        description: 'Assigned to Delta fulfillment station #4 for Mansoura dispatch.',
        timestamp: 'Dec 10, 2026 · 03:45 PM',
        actor: 'Demo Store',
        status: 'Processing',
      },
      {
        id: 'act-4080-1',
        title: 'Order confirmed & paid',
        description: '815 EGP authorized via Vodafone Cash.',
        timestamp: 'Dec 10, 2026 · 02:10 PM',
        actor: 'System',
        status: 'Pending',
      },
    ],
  },
  {
    id: '#WSL-4079',
    customerName: 'Omar Abdelrahman',
    customerEmail: 'omar.abdelrahman@example.eg',
    customerPhone: '+20 10 0000 0006',
    shippingAddress: 'Street 19, Miami Corniche, Alexandria, Egypt',
    city: 'Alexandria',
    platform: 'WhatsApp',
    date: 'Dec 08, 2026',
    isoDate: '2026-12-08',
    items: [
      {
        id: 'item-4079-1',
        title: 'Single-Origin Yirgacheffe Tin',
        sku: 'WSL-CF-208',
        quantity: 3,
        unitPrice: 150,
        image: PRODUCT_IMAGES.coffee,
      },
    ],
    subtotal: 450,
    shipping: 50,
    total: 500,
    paymentMethod: 'Apple Pay',
    paymentStatus: 'Paid',
    status: 'Delivered',
    activityLog: [
      {
        id: 'act-4079-3',
        title: 'Delivered to customer',
        description: 'Left with building concierge per delivery instructions.',
        timestamp: 'Dec 09, 2026 · 05:18 PM',
        actor: 'Bosta Express',
        status: 'Delivered',
      },
      {
        id: 'act-4079-1',
        title: 'Order confirmed & paid',
        description: '500 EGP captured via Apple Pay.',
        timestamp: 'Dec 08, 2026 · 04:05 PM',
        actor: 'System',
        status: 'Pending',
      },
    ],
  },
  {
    id: '#WSL-4078',
    customerName: 'Heba Mostafa',
    customerEmail: 'heba.mostafa@example.eg',
    customerPhone: '+20 10 0000 0007',
    shippingAddress: 'Villa 31, Brazil St, Zamalek, Cairo, Egypt',
    city: 'Cairo',
    platform: 'Instagram',
    date: 'Dec 06, 2026',
    isoDate: '2026-12-06',
    items: [
      {
        id: 'item-4078-1',
        title: 'Matte Ceramic Pour-Over Set',
        sku: 'WSL-CR-104',
        quantity: 2,
        unitPrice: 240,
        image: PRODUCT_IMAGES.carafe,
      },
    ],
    subtotal: 480,
    shipping: 0,
    total: 480,
    paymentMethod: 'Mastercard •••• 5401',
    paymentStatus: 'Paid',
    status: 'Shipped',
    activityLog: [
      {
        id: 'act-4078-2',
        title: 'Out for delivery',
        description: 'Courier en route to Zamalek, Cairo.',
        timestamp: 'Dec 07, 2026 · 09:30 AM',
        actor: 'Mylerz Courier',
        status: 'Shipped',
      },
      {
        id: 'act-4078-1',
        title: 'Order confirmed & paid',
        description: '480 EGP captured via Mastercard •••• 5401.',
        timestamp: 'Dec 06, 2026 · 08:20 PM',
        actor: 'System',
        status: 'Pending',
      },
    ],
  },
  {
    id: '#WSL-4077',
    customerName: 'Khaled El-Sayed',
    customerEmail: 'khaled.elsayed@example.eg',
    customerPhone: '+20 10 0000 0008',
    shippingAddress: 'Building 4, Fifth Settlement, New Cairo, Egypt',
    city: 'Cairo',
    platform: 'TikTok',
    date: 'Dec 04, 2026',
    isoDate: '2026-12-04',
    items: [
      {
        id: 'item-4077-1',
        title: 'Studio Wireless ANC Earbuds',
        sku: 'WSL-AU-512',
        quantity: 1,
        unitPrice: 620,
        image: PRODUCT_IMAGES.earbuds,
      },
    ],
    subtotal: 620,
    shipping: 50,
    total: 670,
    paymentMethod: 'InstaPay',
    paymentStatus: 'Paid',
    status: 'Delivered',
    activityLog: [
      {
        id: 'act-4077-2',
        title: 'Delivered to recipient',
        description: 'Signed by Khaled El-Sayed.',
        timestamp: 'Dec 05, 2026 · 02:55 PM',
        actor: 'Bosta Express',
        status: 'Delivered',
      },
      {
        id: 'act-4077-1',
        title: 'Order confirmed & paid',
        description: '670 EGP captured via InstaPay.',
        timestamp: 'Dec 04, 2026 · 11:40 AM',
        actor: 'System',
        status: 'Pending',
      },
    ],
  },
  {
    id: '#WSL-4076',
    customerName: 'Sara Nabil',
    customerEmail: 'sara.nabil@example.eg',
    customerPhone: '+20 10 0000 0009',
    shippingAddress: 'Apt 12, Stanley Bridge St, Alexandria, Egypt',
    city: 'Alexandria',
    platform: 'WhatsApp',
    date: 'Dec 02, 2026',
    isoDate: '2026-12-02',
    items: [
      {
        id: 'item-4076-1',
        title: 'Smoked Amber & Oak Reed Diffuser',
        sku: 'WSL-HM-409',
        quantity: 1,
        unitPrice: 195,
        image: PRODUCT_IMAGES.diffuser,
      },
      {
        id: 'item-4076-2',
        title: 'Single-Origin Yirgacheffe Tin',
        sku: 'WSL-CF-208',
        quantity: 1,
        unitPrice: 150,
        image: PRODUCT_IMAGES.coffee,
      },
    ],
    subtotal: 345,
    shipping: 50,
    total: 395,
    paymentMethod: 'Cash on Delivery',
    paymentStatus: 'Pending',
    status: 'Pending',
    activityLog: [
      {
        id: 'act-4076-1',
        title: 'Order placed (COD)',
        description: 'Awaiting phone verification for Cash on Delivery.',
        timestamp: 'Dec 02, 2026 · 06:15 PM',
        actor: 'System',
        status: 'Pending',
      },
    ],
  },
  {
    id: '#WSL-4075',
    customerName: 'Yasser Gamal',
    customerEmail: 'yasser.gamal@example.eg',
    customerPhone: '+20 10 0000 0010',
    shippingAddress: 'Villa 5, Sheikh Zayed District 4, Giza, Egypt',
    city: 'Giza',
    platform: 'Facebook',
    date: 'Nov 28, 2026',
    isoDate: '2026-11-28',
    items: [
      {
        id: 'item-4075-1',
        title: 'Full-Grain Leather Laptop Sleeve',
        sku: 'WSL-LG-301',
        quantity: 1,
        unitPrice: 280,
        image: PRODUCT_IMAGES.sleeve,
      },
      {
        id: 'item-4075-2',
        title: 'Matte Ceramic Pour-Over Set',
        sku: 'WSL-CR-104',
        quantity: 1,
        unitPrice: 240,
        image: PRODUCT_IMAGES.carafe,
      },
    ],
    subtotal: 520,
    shipping: 0,
    total: 520,
    paymentMethod: 'Visa •••• 6190',
    paymentStatus: 'Paid',
    status: 'Delivered',
    activityLog: [
      {
        id: 'act-4075-2',
        title: 'Delivered to recipient',
        description: 'Handed directly to recipient at Sheikh Zayed residence.',
        timestamp: 'Nov 29, 2026 · 04:10 PM',
        actor: 'Aramex Egypt',
        status: 'Delivered',
      },
      {
        id: 'act-4075-1',
        title: 'Order confirmed & paid',
        description: '520 EGP captured via Visa •••• 6190.',
        timestamp: 'Nov 28, 2026 · 01:05 PM',
        actor: 'System',
        status: 'Pending',
      },
    ],
  },
  {
    id: '#WSL-4074',
    customerName: 'Maha Ibrahim',
    customerEmail: 'maha.ibrahim@example.eg',
    customerPhone: '+20 10 0000 0011',
    shippingAddress: 'Floor 3, El-Bahr St, Tanta, Gharbia, Egypt',
    city: 'Tanta',
    platform: 'TikTok',
    date: 'Nov 24, 2026',
    isoDate: '2026-11-24',
    items: [
      {
        id: 'item-4074-1',
        title: 'Studio Wireless ANC Earbuds',
        sku: 'WSL-AU-512',
        quantity: 1,
        unitPrice: 620,
        image: PRODUCT_IMAGES.earbuds,
      },
    ],
    subtotal: 620,
    shipping: 55,
    total: 675,
    paymentMethod: 'Vodafone Cash',
    paymentStatus: 'Refunded',
    status: 'Cancelled',
    activityLog: [
      {
        id: 'act-4074-2',
        title: 'Order cancelled & refunded',
        description: 'Cancelled at customer request prior to dispatch. Full refund issued.',
        timestamp: 'Nov 24, 2026 · 05:22 PM',
        actor: 'Demo Store',
        status: 'Cancelled',
      },
      {
        id: 'act-4074-1',
        title: 'Order confirmed & paid',
        description: '675 EGP authorized via Vodafone Cash.',
        timestamp: 'Nov 24, 2026 · 03:10 PM',
        actor: 'System',
        status: 'Pending',
      },
    ],
  },
  {
    id: '#WSL-4073',
    customerName: 'Ahmed El-Shazly',
    customerEmail: 'ahmed.shazly@example.eg',
    customerPhone: '+20 10 0000 0012',
    shippingAddress: 'Villa 18, Korba, Heliopolis, Cairo, Egypt',
    city: 'Cairo',
    platform: 'Instagram',
    date: 'Nov 19, 2026',
    isoDate: '2026-11-19',
    items: [
      {
        id: 'item-4073-1',
        title: 'Smoked Amber & Oak Reed Diffuser',
        sku: 'WSL-HM-409',
        quantity: 2,
        unitPrice: 195,
        image: PRODUCT_IMAGES.diffuser,
      },
      {
        id: 'item-4073-2',
        title: 'Single-Origin Yirgacheffe Tin',
        sku: 'WSL-CF-208',
        quantity: 2,
        unitPrice: 150,
        image: PRODUCT_IMAGES.coffee,
      },
    ],
    subtotal: 690,
    shipping: 0,
    total: 690,
    paymentMethod: 'Apple Pay',
    paymentStatus: 'Paid',
    status: 'Delivered',
    activityLog: [
      {
        id: 'act-4073-2',
        title: 'Delivered to recipient',
        description: 'Signed by household staff at Heliopolis residence.',
        timestamp: 'Nov 20, 2026 · 12:08 PM',
        actor: 'Bosta Express',
        status: 'Delivered',
      },
      {
        id: 'act-4073-1',
        title: 'Order confirmed & paid',
        description: '690 EGP captured via Apple Pay.',
        timestamp: 'Nov 19, 2026 · 09:50 AM',
        actor: 'System',
        status: 'Pending',
      },
    ],
  },
];

export const DEMO_LIVE_PRODUCTS: LiveProduct[] = [
  {
    id: 'prod-carafe',
    title: 'Matte Ceramic Pour-Over Set',
    sku: 'WSL-CR-104',
    image: PRODUCT_IMAGES.carafe,
    stock: 12,
    maxStock: 24,
    unitPrice: 240,
    ctr: 28.76,
    clicks: 560,
    baseOrders: 0,
    basePaid: 0,
    lastOrderLabel: '5 min ago',
    lastPaidLabel: '12 min ago',
  },
  {
    id: 'prod-earbuds',
    title: 'Studio Wireless ANC Earbuds',
    sku: 'WSL-AU-512',
    image: PRODUCT_IMAGES.earbuds,
    stock: 4,
    maxStock: 20,
    unitPrice: 620,
    ctr: 62.08,
    clicks: 1650,
    baseOrders: 0,
    basePaid: 0,
    lastOrderLabel: '2 min ago',
    lastPaidLabel: '5 min ago',
  },
  {
    id: 'prod-diffuser',
    title: 'Smoked Amber & Oak Reed Diffuser',
    sku: 'WSL-HM-409',
    image: PRODUCT_IMAGES.diffuser,
    stock: 20,
    maxStock: 25,
    unitPrice: 195,
    ctr: 18.24,
    clicks: 340,
    baseOrders: 0,
    basePaid: 0,
    lastOrderLabel: '6 min ago',
    lastPaidLabel: '14 min ago',
  },
  {
    id: 'prod-sleeve',
    title: 'Full-Grain Leather Laptop Sleeve',
    sku: 'WSL-LG-301',
    image: PRODUCT_IMAGES.sleeve,
    stock: 8,
    maxStock: 20,
    unitPrice: 280,
    ctr: 46.82,
    clicks: 820,
    baseOrders: 0,
    basePaid: 0,
    lastOrderLabel: '5 min ago',
    lastPaidLabel: '16 min ago',
  },
  {
    id: 'prod-coffee',
    title: 'Single-Origin Yirgacheffe Tin',
    sku: 'WSL-CF-208',
    image: PRODUCT_IMAGES.coffee,
    stock: 26,
    maxStock: 30,
    unitPrice: 150,
    ctr: 24.4,
    clicks: 410,
    baseOrders: 0,
    basePaid: 0,
    lastOrderLabel: '9 min ago',
    lastPaidLabel: '18 min ago',
  },
];

export const DEMO_LIVE_COMMENTS: LiveComment[] = [
  {
    id: 'cmt-101',
    author: 'Rana El-Shenawy',
    city: 'Cairo',
    phone: '+20 10 0000 0013',
    address: 'Nasr City, Abbas El-Akkad St, Building 12, Cairo',
    platform: 'TikTok',
    message: 'Please reserve the Ceramic Pour-Over Set for Cairo delivery!',
    productId: 'prod-carafe',
    timestamp: 'Just now',
  },
  {
    id: 'cmt-102',
    author: 'Karim El-Masry',
    city: 'Alexandria',
    phone: '+20 10 0000 0014',
    address: 'Smouha, Fawzy Moaz St, Building 14, Alexandria',
    platform: 'TikTok',
    message: 'The matte finish looks amazing — can I grab the ANC Earbuds?',
    productId: 'prod-earbuds',
    timestamp: '1 min ago',
  },
  {
    id: 'cmt-103',
    author: 'Shahd El-Kholy',
    city: 'Giza',
    phone: '+20 10 0000 0015',
    address: 'Dokki, Tahrir St, Building 24, Giza',
    platform: 'Instagram',
    message: 'Need 1 Smoked Amber Reed Diffuser shipped today please.',
    productId: 'prod-diffuser',
    timestamp: '3 min ago',
  },
  {
    id: 'cmt-104',
    author: 'Ziad Mahmoud',
    city: 'Mansoura',
    phone: '+20 10 0000 0016',
    address: 'El-Mashaya El-Soflya, Mansoura, Dakahlia',
    platform: 'WhatsApp',
    message: 'Does the Leather Laptop Sleeve fit a 14-inch MacBook Pro?',
    productId: 'prod-sleeve',
    timestamp: '5 min ago',
  },
];

export interface CityBreakdownEntry {
  city: string;
  count: number;
  revenue: number;
}

export interface ProductMetrics {
  sku: string;
  title: string;
  image: string;
  unitsSold: number;
  paidUnits: number;
  revenue: number;
}

export interface StoreMetrics {
  totalOrders: number;
  activeOrdersCount: number;
  pendingCount: number;
  confirmedCount: number;
  processingCount: number;
  shippedCount: number;
  deliveredCount: number;
  cancelledCount: number;
  paidCount: number;
  totalRevenue: number;
  totalItemRevenue: number;
  totalShippingFees: number;
  totalUnitsSold: number;
  aov: number;
  collectionRate: number;
  byCity: [string, number][];
  cityBreakdown: CityBreakdownEntry[];
  byPlatform: { platform: SocialPlatform; count: number; revenue: number }[];
  platformCounts: Record<SocialPlatform, number>;
  byProduct: ProductMetrics[];
}

const PLATFORMS_ORDER: SocialPlatform[] = ['Instagram', 'WhatsApp', 'Facebook', 'TikTok'];

export function computeStoreMetrics(orders: Order[]): StoreMetrics {
  const activeOrders = orders.filter((o) => o.status !== 'Cancelled');
  const totalRevenue = activeOrders.reduce((sum, o) => sum + o.total, 0);
  const totalShippingFees = activeOrders.reduce((sum, o) => sum + (o.shipping || 0), 0);
  const totalItemRevenue = activeOrders.reduce(
    (sum, o) => sum + o.items.reduce((s, item) => s + item.unitPrice * item.quantity, 0),
    0
  );
  const totalUnitsSold = activeOrders.reduce(
    (sum, o) => sum + o.items.reduce((s, item) => s + item.quantity, 0),
    0
  );
  const pendingCount = orders.filter((o) => o.status === 'Pending').length;
  const confirmedCount = orders.filter((o) => o.status === 'Confirmed').length;
  const processingCount = orders.filter((o) => o.status === 'Processing').length;
  const shippedCount = orders.filter((o) => o.status === 'Shipped').length;
  const deliveredCount = orders.filter((o) => o.status === 'Delivered').length;
  const cancelledCount = orders.filter((o) => o.status === 'Cancelled').length;
  const paidCount = activeOrders.filter((o) => o.paymentStatus === 'Paid').length;

  const cityAgg = new Map<string, { count: number; revenue: number }>();
  for (const o of orders) {
    const city = o.city || 'Other';
    const prev = cityAgg.get(city) || { count: 0, revenue: 0 };
    prev.count += 1;
    if (o.status !== 'Cancelled') {
      prev.revenue += o.total;
    }
    cityAgg.set(city, prev);
  }
  const cityBreakdown: CityBreakdownEntry[] = Array.from(cityAgg.entries())
    .map(([city, stats]) => ({ city, count: stats.count, revenue: stats.revenue }))
    .sort((a, b) => b.revenue - a.revenue || b.count - a.count);

  const byCity: [string, number][] = cityBreakdown
    .filter((entry) => entry.revenue > 0)
    .map((entry) => [entry.city, entry.revenue]);

  const prodAgg = new Map<string, ProductMetrics>();
  for (const o of activeOrders) {
    const isPaid = o.paymentStatus === 'Paid';
    for (const item of o.items) {
      const key = (item.sku || item.title).trim().toLowerCase();
      const prev = prodAgg.get(key);
      if (prev) {
        prev.unitsSold += item.quantity;
        if (isPaid) prev.paidUnits += item.quantity;
        prev.revenue += item.quantity * item.unitPrice;
      } else {
        prodAgg.set(key, {
          sku: item.sku,
          title: item.title,
          image: item.image,
          unitsSold: item.quantity,
          paidUnits: isPaid ? item.quantity : 0,
          revenue: item.quantity * item.unitPrice,
        });
      }
    }
  }
  const byProduct = Array.from(prodAgg.values()).sort(
    (a, b) => b.revenue - a.revenue
  );

  const platformCounts: Record<SocialPlatform, number> = {
    TikTok: 0,
    Instagram: 0,
    WhatsApp: 0,
    Facebook: 0,
  };
  const platformRevenue: Record<SocialPlatform, number> = {
    TikTok: 0,
    Instagram: 0,
    WhatsApp: 0,
    Facebook: 0,
  };

  for (const o of orders) {
    const plat: SocialPlatform = o.platform || 'WhatsApp';
    platformCounts[plat] += 1;
    if (o.status !== 'Cancelled') {
      platformRevenue[plat] += o.total;
    }
  }

  const byPlatform = PLATFORMS_ORDER.map((platform) => ({
    platform,
    count: platformCounts[platform],
    revenue: platformRevenue[platform],
  })).sort((a, b) => b.revenue - a.revenue);

  return {
    totalOrders: orders.length,
    activeOrdersCount: activeOrders.length,
    pendingCount,
    confirmedCount,
    processingCount,
    shippedCount,
    deliveredCount,
    cancelledCount,
    paidCount,
    totalRevenue,
    totalItemRevenue,
    totalShippingFees,
    totalUnitsSold,
    aov: activeOrders.length > 0 ? Math.round(totalRevenue / activeOrders.length) : 0,
    collectionRate:
      activeOrders.length > 0 ? Math.round((paidCount / activeOrders.length) * 100) : 0,
    byCity,
    cityBreakdown,
    byPlatform,
    platformCounts,
    byProduct,
  };
}
