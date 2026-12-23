export const DRAWER_WIDTH = 264;
export const DRAWER_WIDTH_COLLAPSED = 76;
export const NAVBAR_HEIGHT = 68;

export const ROLES = {
  OWNER: 'owner',
  MANAGER: 'manager',
  CASHIER: 'cashier',
};

export const STOCK_STATUS = {
  IN_STOCK: 'in_stock',
  LOW_STOCK: 'low_stock',
  OUT_OF_STOCK: 'out_of_stock',
};

export const PRODUCT_CATEGORIES = [
  'Groceries',
  'Dairy',
  'Beverages',
  'Snacks',
  'Personal Care',
  'Household',
  'Frozen Foods',
  'Bakery',
  'Fruits & Vegetables',
  'Meat & Poultry',
  'Baby Products',
  'Stationery',
  'Electronics',
  'Clothing',
  'Other',
];

export const GST_RATES = [0, 5, 12, 18, 28];

export const UNITS = [
  'pcs',
  'kg',
  'g',
  'L',
  'ml',
  'dozen',
  'pack',
  'box',
  'bottle',
  'can',
  'bag',
  'roll',
  'meter',
  'pair',
];

export const INDIAN_STATES = [
  'Andhra Pradesh', 'Arunachal Pradesh', 'Assam', 'Bihar', 'Chhattisgarh',
  'Goa', 'Gujarat', 'Haryana', 'Himachal Pradesh', 'Jharkhand',
  'Karnataka', 'Kerala', 'Madhya Pradesh', 'Maharashtra', 'Manipur',
  'Meghalaya', 'Mizoram', 'Nagaland', 'Odisha', 'Punjab',
  'Rajasthan', 'Sikkim', 'Tamil Nadu', 'Telangana', 'Tripura',
  'Uttar Pradesh', 'Uttarakhand', 'West Bengal',
  'Andaman & Nicobar Islands', 'Chandigarh', 'Dadra & Nagar Haveli and Daman & Diu',
  'Delhi', 'Jammu & Kashmir', 'Ladakh', 'Lakshadweep', 'Puducherry',
];

export const AI_MENU = [
  { title: 'Home', path: '/ai/dashboard', icon: 'Home', desc: 'Your business overview at a glance' },
  { title: 'My Sales', path: '/ai/numerical-analysis', icon: 'ReceiptLong', desc: 'Typical order sizes & unusual sales' },
  { title: 'Categories', path: '/ai/category-analysis', icon: 'Category', desc: 'Best and slower product categories' },
  { title: 'Coming Demand', path: '/ai/demand-forecast', icon: 'TrendingUp', desc: 'Products expected to sell more or less' },
  { title: 'Stock Alerts', path: '/ai/stock-risk', icon: 'Inventory2', desc: 'Order now, order soon, or enough stock' },
  { title: 'Product Groups', path: '/ai/segmentation', icon: 'Workspaces', desc: 'Products with similar sales patterns' },
  { title: 'Bought Together', path: '/ai/recommendations', icon: 'ShoppingBag', desc: 'Items customers often buy together' },
  { title: 'How Reliable', path: '/ai/model-comparison', icon: 'VerifiedUser', desc: 'How dependable your insights are' },
];

export const SIDEBAR_MENU = [
  { title: 'Dashboard', path: '/', icon: 'Dashboard', ownerOnly: true, group: 'Overview' },
  { title: 'Billing (POS)', path: '/billing', icon: 'PointOfSale', workerAllowed: true, group: 'Counter & Sales' },
  { title: 'Bill History', path: '/bills', icon: 'Receipt', workerAllowed: true, group: 'Counter & Sales' },
  { title: 'Sales', path: '/sales', icon: 'TrendingUp', ownerOnly: true, group: 'Counter & Sales' },
  { title: 'Inventory', path: '/inventory', icon: 'Inventory2', ownerOnly: true, group: 'Stock & Vendors' },
  { title: 'Purchase Orders', path: '/purchase-orders', icon: 'ShoppingCart', ownerOnly: true, group: 'Stock & Vendors' },
  { title: 'Suppliers', path: '/suppliers', icon: 'LocalShipping', ownerOnly: true, group: 'Stock & Vendors' },
  { title: 'Sticker Print', path: '/stickers', icon: 'QrCode2', ownerOnly: true, group: 'Stock & Vendors' },
  { title: 'Coupons', path: '/coupons', icon: 'LocalOffer', ownerOnly: true, group: 'Growth & Insights' },
  { title: 'Reports', path: '/reports', icon: 'Assessment', ownerOnly: true, group: 'Growth & Insights' },
  { title: 'AI Analytics', path: '/ai/dashboard', icon: 'Psychology', ownerOnly: true, isAiSection: true, group: 'Growth & Insights' },
  { title: 'Settings', path: '/settings', icon: 'Settings', ownerOnly: true, group: 'System' },
];
