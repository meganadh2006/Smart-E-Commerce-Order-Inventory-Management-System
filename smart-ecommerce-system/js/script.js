/* ==========================================================================
   NexStock Application Controller — State, Rendering & Interactive Flows
   ========================================================================== */

(function () {
  'use strict';

  const STORAGE_KEY = 'nexstock_dashboard_state_v1';

  const CURRENCY_CONFIG = {
    USD: { symbol: '$', rate: 1, code: 'USD' },
    EUR: { symbol: '€', rate: 0.92, code: 'EUR' },
    GBP: { symbol: '£', rate: 0.79, code: 'GBP' }
  };

  const PERIOD_BASELINES = {
    '30d': { revenue: 284920, prevRevenue: 249490, revTrend: '+14.2%', ordersBase: 3832, ordTrend: '+8.6%', label: 'previous 30 days' },
    '7d': { revenue: 72450, prevRevenue: 64100, revTrend: '+13.0%', ordersBase: 940, ordTrend: '+6.4%', label: 'previous 7 days' },
    '90d': { revenue: 814600, prevRevenue: 698200, revTrend: '+16.7%', ordersBase: 10940, ordTrend: '+11.2%', label: 'previous quarter' },
    '1y': { revenue: 2965720, prevRevenue: 2483100, revTrend: '+19.4%', ordersBase: 39162, ordTrend: '+15.8%', label: 'prior year' }
  };

  const VIEW_META = {
    overview: { breadcrumb: 'Dashboard', title: 'Overview' },
    orders: { breadcrumb: 'Commerce', title: 'Orders Management' },
    inventory: { breadcrumb: 'Warehouses', title: 'Inventory Management' },
    products: { breadcrumb: 'Catalog', title: 'Products Management' },
    forecasting: { breadcrumb: 'AI Intelligence', title: 'Demand Forecasting' },
    analytics: { breadcrumb: 'Reports', title: 'Analytics & Reports' },
    customers: { breadcrumb: 'Operations', title: 'Customer Management' },
    suppliers: { breadcrumb: 'Operations', title: 'Suppliers & POs' },
    settings: { breadcrumb: 'System', title: 'Settings & Preferences' }
  };

  function createDefaultData() {
    return {
      theme: 'light',
      currency: 'USD',
      compactMode: false,
      showToasts: true,
      sidebarCollapsed: false,
      activeView: 'overview',
      overviewPeriod: '30d',
      revenueRange: '30d',
      salesMetric: 'revenue',
      productsLayout: 'table',
      forecastSku: 'all',
      forecastHorizon: '30d',
      baseCatalogArchiveCount: 476,
      profile: {
        name: 'Alex Mercer',
        role: 'Ops Director',
        email: 'alex.mercer@nexstock.io',
        warehouse: 'US-East'
      },
      notifPrefs: {
        lowStock: true,
        newOrders: true,
        forecastSpikes: true
      },
      products: [
        {
          id: 'PRD-101',
          name: 'Keychron Pro Mechanical Keyboard',
          sku: 'NX-KB-104',
          category: 'Peripherals',
          price: 169,
          cost: 88,
          stock: 3,
          reorderPoint: 20,
          warehouse: 'US-East',
          sold: 1284,
          growth: '+24%',
          image: 'assets/images/product-keyboard.svg',
          supplierId: 'SUP-01'
        },
        {
          id: 'PRD-102',
          name: 'Studio ANC Wireless Headphones',
          sku: 'NX-AU-208',
          category: 'Audio',
          price: 249,
          cost: 122,
          stock: 0,
          reorderPoint: 15,
          warehouse: 'US-West',
          sold: 940,
          growth: '+18%',
          image: 'assets/images/product-headphones.svg',
          supplierId: 'SUP-02'
        },
        {
          id: 'PRD-103',
          name: 'Thunderbolt 4 Pro Dock 140W',
          sku: 'NX-CN-312',
          category: 'Connectivity',
          price: 219,
          cost: 114,
          stock: 64,
          reorderPoint: 18,
          warehouse: 'US-East',
          sold: 815,
          growth: '+15%',
          image: 'assets/images/product-dock.svg',
          supplierId: 'SUP-01'
        },
        {
          id: 'PRD-104',
          name: 'AeroMesh Ergonomic Chair',
          sku: 'NX-FN-401',
          category: 'Furniture',
          price: 489,
          cost: 265,
          stock: 9,
          reorderPoint: 12,
          warehouse: 'EU-Central',
          sold: 362,
          growth: '+11%',
          image: 'assets/images/product-chair.svg',
          supplierId: 'SUP-04'
        },
        {
          id: 'PRD-105',
          name: '4K Pro Studio Webcam',
          sku: 'NX-PR-118',
          category: 'Peripherals',
          price: 149,
          cost: 72,
          stock: 0,
          reorderPoint: 15,
          warehouse: 'US-East',
          sold: 620,
          growth: '+9%',
          image: 'assets/images/product-webcam.svg',
          supplierId: 'SUP-03'
        },
        {
          id: 'PRD-106',
          name: 'Lumen Bar Smart Desk Lamp',
          sku: 'NX-WS-509',
          category: 'Workspace',
          price: 89,
          cost: 39,
          stock: 82,
          reorderPoint: 25,
          warehouse: 'US-West',
          sold: 1110,
          growth: '+21%',
          image: 'assets/images/product-lamp.svg',
          supplierId: 'SUP-03'
        },
        {
          id: 'PRD-107',
          name: 'NVMe Extreme Portable SSD 2TB',
          sku: 'NX-ST-604',
          category: 'Storage',
          price: 199,
          cost: 108,
          stock: 7,
          reorderPoint: 20,
          warehouse: 'US-East',
          sold: 735,
          growth: '+16%',
          image: 'assets/images/product-ssd.svg',
          supplierId: 'SUP-05'
        },
        {
          id: 'PRD-108',
          name: 'Anodized Dual Monitor Stand',
          sku: 'NX-WS-514',
          category: 'Workspace',
          price: 129,
          cost: 58,
          stock: 5,
          reorderPoint: 15,
          warehouse: 'EU-Central',
          sold: 540,
          growth: '+7%',
          image: 'assets/images/product-stand.svg',
          supplierId: 'SUP-04'
        },
        {
          id: 'PRD-109',
          name: 'GaN 140W Multi-Port Charger',
          sku: 'NX-CN-325',
          category: 'Connectivity',
          price: 79,
          cost: 34,
          stock: 112,
          reorderPoint: 30,
          warehouse: 'US-West',
          sold: 980,
          growth: '+19%',
          image: 'assets/images/product-dock.svg',
          supplierId: 'SUP-01'
        },
        {
          id: 'PRD-110',
          name: 'Acoustic Felt Desk Mat XL',
          sku: 'NX-WS-522',
          category: 'Workspace',
          price: 49,
          cost: 18,
          stock: 148,
          reorderPoint: 35,
          warehouse: 'US-East',
          sold: 1420,
          growth: '+14%',
          image: 'assets/images/product-stand.svg',
          supplierId: 'SUP-04'
        }
      ],
      orders: [
        {
          id: '#ORD-9482',
          customer: 'Elena Vance',
          email: 'elena.vance@northstar.io',
          itemsSummary: 'AeroMesh Chair x1, Dock 140W x1',
          productId: 'PRD-104',
          quantity: 1,
          warehouse: 'EU-Central',
          date: 'Dec 14, 2026',
          total: 708,
          status: 'Pending',
          paymentStatus: 'Authorized',
          payment: 'Corporate Visa ••4219',
          address: '742 Friedrichstr, Berlin, DE'
        },
        {
          id: '#ORD-9481',
          customer: 'Marcus Chen',
          email: 'm.chen@aperturelabs.co',
          itemsSummary: 'Keychron Pro Keyboard x2',
          productId: 'PRD-101',
          quantity: 2,
          warehouse: 'US-East',
          date: 'Dec 14, 2026',
          total: 338,
          status: 'Processing',
          paymentStatus: 'Paid',
          payment: 'Stripe Pay ••8810',
          address: '190 Hudson St, New York, NY'
        },
        {
          id: '#ORD-9480',
          customer: 'Sophia Patel',
          email: 'spatel@vervecloud.com',
          itemsSummary: 'NVMe Portable SSD 2TB x2, GaN 140W x1',
          productId: 'PRD-107',
          quantity: 2,
          warehouse: 'US-East',
          date: 'Dec 14, 2026',
          total: 477,
          status: 'Shipped',
          paymentStatus: 'Paid',
          payment: 'Apple Pay ••1104',
          address: '410 Congress Ave, Austin, TX'
        },
        {
          id: '#ORD-9479',
          customer: 'Liam O’Connor',
          email: 'liam@emeraldretail.ie',
          itemsSummary: 'Thunderbolt 4 Pro Dock x3',
          productId: 'PRD-103',
          quantity: 3,
          warehouse: 'US-East',
          date: 'Dec 13, 2026',
          total: 657,
          status: 'Completed',
          paymentStatus: 'Paid',
          payment: 'ACH Wire ••5502',
          address: '22 Grand Canal, Dublin, IE'
        },
        {
          id: '#ORD-9478',
          customer: 'Hannah Brooks',
          email: 'hannah@studiobrooks.design',
          itemsSummary: 'Lumen Smart Lamp x2, Desk Mat XL x2',
          productId: 'PRD-106',
          quantity: 2,
          warehouse: 'US-West',
          date: 'Dec 13, 2026',
          total: 276,
          status: 'Completed',
          paymentStatus: 'Paid',
          payment: 'Mastercard ••3391',
          address: '845 Market St, San Francisco, CA'
        },
        {
          id: '#ORD-9477',
          customer: 'David Kim',
          email: 'david.kim@kinetix.ai',
          itemsSummary: 'Studio ANC Headphones x1',
          productId: 'PRD-102',
          quantity: 1,
          warehouse: 'US-West',
          date: 'Dec 12, 2026',
          total: 249,
          status: 'Pending',
          paymentStatus: 'Pending',
          payment: 'Stripe Pay ••9041',
          address: '1200 5th Ave, Seattle, WA'
        },
        {
          id: '#ORD-9476',
          customer: 'Amara Okafor',
          email: 'amara@lumenventures.co.uk',
          itemsSummary: 'Dual Monitor Stand x2, 4K Webcam x1',
          productId: 'PRD-108',
          quantity: 2,
          warehouse: 'EU-Central',
          date: 'Dec 12, 2026',
          total: 407,
          status: 'Shipped',
          paymentStatus: 'Paid',
          payment: 'Corporate Amex ••7012',
          address: '14 Bishopsgate, London, UK'
        },
        {
          id: '#ORD-9475',
          customer: 'Noah Lindqvist',
          email: 'noah@nordicgrid.se',
          itemsSummary: 'AeroMesh Ergonomic Chair x2',
          productId: 'PRD-104',
          quantity: 2,
          warehouse: 'EU-Central',
          date: 'Dec 11, 2026',
          total: 978,
          status: 'Completed',
          paymentStatus: 'Paid',
          payment: 'ACH Wire ••4481',
          address: 'Sveavägen 44, Stockholm, SE'
        },
        {
          id: '#ORD-9474',
          customer: 'Chloe Morales',
          email: 'chloe@pixelcraft.studio',
          itemsSummary: 'GaN 140W Charger x4',
          productId: 'PRD-109',
          quantity: 4,
          warehouse: 'US-West',
          date: 'Dec 11, 2026',
          total: 316,
          status: 'Processing',
          paymentStatus: 'Paid',
          payment: 'Visa ••1942',
          address: '620 Wilshire Blvd, Los Angeles, CA'
        },
        {
          id: '#ORD-9473',
          customer: 'Victor Alverez',
          email: 'v.alverez@summitops.com',
          itemsSummary: 'Keychron Pro Keyboard x1',
          productId: 'PRD-101',
          quantity: 1,
          warehouse: 'US-East',
          date: 'Dec 10, 2026',
          total: 169,
          status: 'Cancelled',
          paymentStatus: 'Refunded',
          payment: 'Visa ••6620',
          address: '300 Brickell Ave, Miami, FL'
        }
      ],
      customers: [
        { id: 'CUS-01', name: 'Noah Lindqvist', email: 'noah@nordicgrid.se', phone: '+46 8 501 2490', company: 'NordicGrid AB', address: 'Sveavägen 44, Stockholm, SE', region: 'Stockholm, SE', tier: 'VIP', orders: 19, spend: 14820, lastOrder: 'Dec 11, 2026' },
        { id: 'CUS-02', name: 'Elena Vance', email: 'elena.vance@northstar.io', phone: '+49 30 9018 441', company: 'Northstar Ops GmbH', address: '742 Friedrichstr, Berlin, DE', region: 'Berlin, DE', tier: 'VIP', orders: 14, spend: 9640, lastOrder: 'Dec 14, 2026' },
        { id: 'CUS-03', name: 'Liam O’Connor', email: 'liam@emeraldretail.ie', phone: '+353 1 650 8821', company: 'Emerald Retail Ltd', address: '22 Grand Canal, Dublin, IE', region: 'Dublin, IE', tier: 'VIP', orders: 11, spend: 7910, lastOrder: 'Dec 13, 2026' },
        { id: 'CUS-04', name: 'Marcus Chen', email: 'm.chen@aperturelabs.co', phone: '+1 (212) 555-0148', company: 'Aperture Labs', address: '190 Hudson St, New York, NY', region: 'New York, US', tier: 'Repeat', orders: 8, spend: 4390, lastOrder: 'Dec 14, 2026' },
        { id: 'CUS-05', name: 'Amara Okafor', email: 'amara@lumenventures.co.uk', phone: '+44 20 7946 0322', company: 'Lumen Ventures', address: '14 Bishopsgate, London, UK', region: 'London, UK', tier: 'Repeat', orders: 7, spend: 3820, lastOrder: 'Dec 12, 2026' },
        { id: 'CUS-06', name: 'Sophia Patel', email: 'spatel@vervecloud.com', phone: '+1 (512) 555-0193', company: 'Verve Cloud Inc', address: '410 Congress Ave, Austin, TX', region: 'Austin, US', tier: 'Repeat', orders: 6, spend: 3145, lastOrder: 'Dec 14, 2026' },
        { id: 'CUS-07', name: 'Hannah Brooks', email: 'hannah@studiobrooks.design', phone: '+1 (415) 555-0174', company: 'Studio Brooks', address: '845 Market St, San Francisco, CA', region: 'San Francisco, US', tier: 'Repeat', orders: 5, spend: 2190, lastOrder: 'Dec 13, 2026' },
        { id: 'CUS-08', name: 'David Kim', email: 'david.kim@kinetix.ai', phone: '+1 (206) 555-0118', company: 'Kinetix AI', address: '1200 5th Ave, Seattle, WA', region: 'Seattle, US', tier: 'New', orders: 1, spend: 249, lastOrder: 'Dec 12, 2026' }
      ],
      inventoryHistory: [
        { id: 'MOV-408', timestamp: 'Dec 14, 2026 • 14:22', productId: 'PRD-101', productName: 'Keychron Pro Mechanical Keyboard', sku: 'NX-KB-104', type: 'Stock Out', qtyChange: -2, newStock: 3, warehouse: 'US-East', reason: 'Order #ORD-9481 fulfillment', operator: 'Alex Mercer' },
        { id: 'MOV-407', timestamp: 'Dec 14, 2026 • 11:05', productId: 'PRD-103', productName: 'Thunderbolt 4 Pro Dock 140W', sku: 'NX-CN-312', type: 'Stock In', qtyChange: 40, newStock: 64, warehouse: 'US-East', reason: 'PO #PO-882 Receipt (Apex Tech)', operator: 'Alex Mercer' },
        { id: 'MOV-406', timestamp: 'Dec 13, 2026 • 16:40', productId: 'PRD-102', productName: 'Studio ANC Wireless Headphones', sku: 'NX-AU-208', type: 'Stock Out', qtyChange: -5, newStock: 0, warehouse: 'US-West', reason: 'B2B Batch Dispatch', operator: 'Alex Mercer' },
        { id: 'MOV-405', timestamp: 'Dec 13, 2026 • 09:15', productId: 'PRD-109', productName: 'GaN 140W Multi-Port Charger', sku: 'NX-CN-325', type: 'Stock In', qtyChange: 60, newStock: 112, warehouse: 'US-West', reason: 'PO #PO-879 Receipt', operator: 'Alex Mercer' },
        { id: 'MOV-404', timestamp: 'Dec 12, 2026 • 15:10', productId: 'PRD-108', productName: 'Anodized Dual Monitor Stand', sku: 'NX-WS-514', type: 'Stock Out', qtyChange: -2, newStock: 5, warehouse: 'EU-Central', reason: 'Order #ORD-9476 fulfillment', operator: 'Alex Mercer' }
      ],
      suppliers: [
        { id: 'SUP-01', name: 'Apex Precision Tech', category: 'Peripherals & Connectivity', leadTime: '4–6 days', sla: '98.4%', skus: 3, status: 'Active' },
        { id: 'SUP-02', name: 'Nordic Acoustics Lab', category: 'Audio Hardware', leadTime: '6–8 days', sla: '96.9%', skus: 1, status: 'Active' },
        { id: 'SUP-03', name: 'Lumen Hardware Co.', category: 'Lighting & Optics', leadTime: '3–5 days', sla: '99.1%', skus: 2, status: 'Active' },
        { id: 'SUP-04', name: 'Vanguard Ergo Supply', category: 'Furniture & Workspace', leadTime: '7–10 days', sla: '95.2%', skus: 3, status: 'Active' },
        { id: 'SUP-05', name: 'SiliconVault Storage', category: 'NVMe & Flash Media', leadTime: '5–7 days', sla: '97.8%', skus: 1, status: 'Active' }
      ],
      notifications: [
        {
          id: 'NTF-1',
          type: 'warning',
          title: 'Out of Stock: Studio ANC Headphones',
          desc: 'SKU NX-AU-208 in US-West hit 0 units. Replenishment recommended.',
          time: '8 mins ago',
          unread: true,
          actionView: 'inventory'
        },
        {
          id: 'NTF-2',
          type: 'warning',
          title: 'Critical Low Stock: Keychron Pro Keyboard',
          desc: 'Only 3 units remaining in US-East (reorder point: 20).',
          time: '24 mins ago',
          unread: true,
          actionView: 'inventory'
        },
        {
          id: 'NTF-3',
          type: 'info',
          title: 'New Enterprise Order #ORD-9482',
          desc: 'Elena Vance placed a $708 order pending EU-Central dispatch.',
          time: '42 mins ago',
          unread: true,
          actionView: 'orders'
        },
        {
          id: 'NTF-4',
          type: 'success',
          title: 'Warehouse Batch Synced',
          desc: 'US-East, US-West & EU-Central inventory ledgers reconciled.',
          time: '2 hours ago',
          unread: true,
          actionView: 'overview'
        }
      ],
      addedRevenueDelta: 0,
      addedOrdersDelta: 0
    };
  }

  let state = loadState();

  const filters = {
    overviewOrderStatus: 'all',
    ordersStatus: 'all',
    ordersPayment: 'all',
    ordersSearch: '',
    ordersSort: 'newest',
    inventoryHealth: 'all',
    inventorySearch: '',
    inventoryWarehouse: 'all',
    inventoryHistoryType: 'all',
    productsCategory: 'all',
    productsSearch: '',
    customerTier: 'all',
    customersSearch: ''
  };

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return createDefaultData();
      const parsed = JSON.parse(raw);
      const defaults = createDefaultData();
      const mergedOrders = (Array.isArray(parsed.orders) ? parsed.orders : defaults.orders).map((o) => ({
        paymentStatus: o.status === 'Cancelled' ? 'Refunded' : o.status === 'Pending' ? 'Pending' : 'Paid',
        ...o
      }));
      const mergedCustomers = (Array.isArray(parsed.customers) ? parsed.customers : defaults.customers).map((c, idx) => ({
        id: c.id || `CUS-0${idx + 1}`,
        phone: c.phone || '+1 (555) 010-2400',
        company: c.company || 'Enterprise Account',
        address: c.address || c.region || 'North America',
        ...c
      }));
      return {
        ...defaults,
        ...parsed,
        profile: { ...defaults.profile, ...(parsed.profile || {}) },
        notifPrefs: { ...defaults.notifPrefs, ...(parsed.notifPrefs || {}) },
        products: Array.isArray(parsed.products) ? parsed.products : defaults.products,
        orders: mergedOrders,
        customers: mergedCustomers,
        suppliers: Array.isArray(parsed.suppliers) ? parsed.suppliers : defaults.suppliers,
        notifications: Array.isArray(parsed.notifications) ? parsed.notifications : defaults.notifications,
        inventoryHistory: Array.isArray(parsed.inventoryHistory) ? parsed.inventoryHistory : defaults.inventoryHistory
      };
    } catch (_err) {
      return createDefaultData();
    }
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (_err) {
      // Ignore storage quota issues gracefully
    }
  }

  // =========================================================================
  // Formatting & Helpers
  // =========================================================================
  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function convertCurrency(usdAmount) {
    const cfg = CURRENCY_CONFIG[state.currency] || CURRENCY_CONFIG.USD;
    return Number(usdAmount || 0) * cfg.rate;
  }

  function formatCurrency(usdAmount, decimals = 0) {
    const cfg = CURRENCY_CONFIG[state.currency] || CURRENCY_CONFIG.USD;
    const converted = convertCurrency(usdAmount);
    return `${cfg.symbol}${converted.toLocaleString('en-US', {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals
    })}`;
  }

  function getInitials(name) {
    return String(name || 'NA')
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part[0] || '')
      .join('')
      .toUpperCase();
  }

  function getStockHealth(product) {
    if (product.stock <= 0) return 'out';
    if (product.stock <= product.reorderPoint) return 'low';
    return 'healthy';
  }

  function getStatusBadgeClass(status) {
    switch (status) {
      case 'Completed':
      case 'Paid':
        return 'status-pill--success';
      case 'Shipped':
      case 'Authorized':
        return 'status-pill--info';
      case 'Processing':
        return 'status-pill--accent';
      case 'Pending':
        return 'status-pill--warning';
      case 'Cancelled':
      case 'Refunded':
        return 'status-pill--danger';
      default:
        return 'status-pill--info';
    }
  }

  function recordInventoryMovement({ product, type, qtyChange, reason }) {
    if (!product) return;
    const now = new Date();
    const timeLabel = `Dec 14, 2026 • ${now.toTimeString().slice(0, 5)}`;
    state.inventoryHistory.unshift({
      id: `MOV-${Date.now().toString().slice(-4)}`,
      timestamp: timeLabel,
      productId: product.id,
      productName: product.name,
      sku: product.sku,
      type,
      qtyChange,
      newStock: product.stock,
      warehouse: product.warehouse,
      reason,
      operator: state.profile?.name || 'Alex Mercer'
    });
    if (state.inventoryHistory.length > 40) {
      state.inventoryHistory.length = 40;
    }
  }

  function refreshIcons() {
    if (window.lucide && typeof window.lucide.createIcons === 'function') {
      window.lucide.createIcons();
    }
  }

  function showToast(message, type = 'success') {
    if (!state.showToasts) return;
    const container = document.getElementById('toastContainer');
    if (!container) return;

    while (container.children.length >= 3) {
      container.firstElementChild.remove();
    }

    const iconName = type === 'warning' ? 'alert-triangle' : type === 'info' ? 'info' : 'check-circle-2';
    const toast = document.createElement('div');
    toast.className = `toast toast--${type}`;
    toast.innerHTML = `<i data-lucide="${iconName}"></i><span>${escapeHtml(message)}</span>`;
    container.appendChild(toast);
    refreshIcons();

    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transform = 'translateY(8px)';
      toast.style.transition = 'all 180ms ease';
      setTimeout(() => toast.remove(), 200);
    }, 3200);
  }

  function pushNotification(type, title, desc, actionView = 'overview', category = 'general') {
    if (category === 'lowStock' && state.notifPrefs && !state.notifPrefs.lowStock) return;
    if (category === 'newOrders' && state.notifPrefs && !state.notifPrefs.newOrders) return;
    state.notifications.unshift({
      id: `NTF-${Date.now()}`,
      type,
      title,
      desc,
      time: 'Just now',
      unread: true,
      actionView
    });
    if (state.notifications.length > 12) {
      state.notifications.length = 12;
    }
    renderNotifications();
  }

  // =========================================================================
  // Theme, Density & Navigation
  // =========================================================================
  function applyTheme(theme) {
    state.theme = theme === 'dark' ? 'dark' : 'light';
    document.documentElement.setAttribute('data-theme', state.theme);

    const profileLabel = document.getElementById('profileThemeLabel');
    if (profileLabel) {
      profileLabel.textContent = state.theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode';
    }

    document.querySelectorAll('#settingsThemeControl .seg-btn').forEach((btn) => {
      btn.classList.toggle('is-active', btn.dataset.themeChoice === state.theme);
    });

    saveState();
    if (window.NexCharts) {
      window.NexCharts.updateTheme();
    }
  }

  function applyDensity() {
    document.body.classList.toggle('is-compact', Boolean(state.compactMode));
    const toggle = document.getElementById('settingsCompactToggle');
    if (toggle) toggle.checked = Boolean(state.compactMode);
  }

  function applySidebarCollapsed() {
    const shell = document.getElementById('appShell');
    if (shell) {
      shell.classList.toggle('is-sidebar-collapsed', Boolean(state.sidebarCollapsed));
    }
    setTimeout(() => {
      if (window.NexCharts) window.NexCharts.resizeAll();
    }, 240);
  }

  function setMobileMenu(open) {
    const shell = document.getElementById('appShell');
    const backdrop = document.getElementById('sidebarBackdrop');
    const menuBtn = document.getElementById('mobileMenuBtn');
    if (!shell || !backdrop) return;
    shell.classList.toggle('is-mobile-menu-open', open);
    backdrop.classList.toggle('is-visible', open);
    if (menuBtn) menuBtn.setAttribute('aria-expanded', String(open));
  }

  function switchView(viewId) {
    if (!VIEW_META[viewId]) viewId = 'overview';
    state.activeView = viewId;
    saveState();

    document.querySelectorAll('.view-section').forEach((sec) => {
      const match = sec.id === `view-${viewId}`;
      sec.hidden = !match;
      sec.classList.toggle('is-active', match);
    });

    document.querySelectorAll('.nav-item[data-view]').forEach((btn) => {
      const isActive = btn.dataset.view === viewId;
      btn.classList.toggle('is-active', isActive);
      if (isActive) {
        btn.setAttribute('aria-current', 'page');
      } else {
        btn.removeAttribute('aria-current');
      }
    });

    const breadcrumb = document.getElementById('topbarBreadcrumb');
    const title = document.getElementById('topbarTitle');
    if (breadcrumb) breadcrumb.textContent = VIEW_META[viewId].breadcrumb;
    if (title) title.textContent = VIEW_META[viewId].title;

    setMobileMenu(false);
    closePopovers();

    if (viewId === 'analytics' && window.NexCharts) {
      requestAnimationFrame(() => {
        window.NexCharts.renderAnalyticsViewCharts();
      });
    } else if (viewId === 'forecasting' && window.NexCharts) {
      requestAnimationFrame(() => {
        window.NexCharts.renderForecastingCharts(state.forecastSku, state.forecastHorizon);
      });
    } else if (viewId === 'overview' && window.NexCharts) {
      requestAnimationFrame(() => {
        window.NexCharts.resizeAll();
      });
    }

    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  // =========================================================================
  // Rendering — KPIs, Badges & Overview Sections
  // =========================================================================
  function renderBadgesAndKPIs() {
    const period = PERIOD_BASELINES[state.overviewPeriod] || PERIOD_BASELINES['30d'];
    const totalRevenue = period.revenue + state.addedRevenueDelta;
    const totalOrders = period.ordersBase + state.orders.length + state.addedOrdersDelta;
    const totalProducts = state.baseCatalogArchiveCount + state.products.length;

    const alertProducts = state.products.filter((p) => p.stock <= p.reorderPoint);
    const outOfStockCount = state.products.filter((p) => p.stock <= 0).length;
    const pendingCount = state.orders.filter((o) => o.status === 'Pending' || o.status === 'Processing').length;

    const setText = (id, text) => {
      const el = document.getElementById(id);
      if (el) el.textContent = text;
    };

    setText('kpiRevenueValue', formatCurrency(totalRevenue));
    setText('kpiRevenueMeta', `vs ${formatCurrency(period.prevRevenue)} ${period.label}`);
    const revTrendEl = document.querySelector('#kpiRevenueTrend span');
    if (revTrendEl) revTrendEl.textContent = period.revTrend;

    setText('kpiOrdersValue', totalOrders.toLocaleString('en-US'));
    setText('kpiOrdersMeta', `${pendingCount} pending or processing`);
    const ordTrendEl = document.querySelector('#kpiOrdersTrend span');
    if (ordTrendEl) ordTrendEl.textContent = period.ordTrend;

    setText('kpiProductsValue', totalProducts.toLocaleString('en-US'));
    const categoriesCount = new Set(state.products.map((p) => p.category)).size;
    setText('kpiProductsMeta', `Across ${categoriesCount} active categories`);

    setText('kpiLowStockValue', String(alertProducts.length));
    setText(
      'kpiLowStockMeta',
      alertProducts.length === 0
        ? 'All SKUs above safety threshold'
        : `${outOfStockCount} out of stock • Click to restock`
    );

    const lowTrendPill = document.getElementById('kpiLowStockTrend');
    if (lowTrendPill) {
      lowTrendPill.className = `trend-pill ${alertProducts.length === 0 ? 'trend-pill--up' : outOfStockCount > 0 ? 'trend-pill--danger' : 'trend-pill--warn'}`;
      lowTrendPill.innerHTML = alertProducts.length === 0
        ? '<i data-lucide="check-circle-2"></i><span>All Healthy</span>'
        : `<i data-lucide="alert-circle"></i><span>${outOfStockCount > 0 ? 'Action Needed' : 'Monitor'}</span>`;
    }

    setText('navOrdersBadge', String(pendingCount));
    setText('navAlertsBadge', String(alertProducts.length));
    const navAlertsBadge = document.getElementById('navAlertsBadge');
    if (navAlertsBadge) {
      navAlertsBadge.hidden = alertProducts.length === 0;
    }

    const alertsHeaderBadge = document.getElementById('alertsHeaderBadge');
    if (alertsHeaderBadge) {
      alertsHeaderBadge.textContent = alertProducts.length === 0 ? 'All Healthy' : `${alertProducts.length} Low`;
      alertsHeaderBadge.className = `status-pill ${alertProducts.length === 0 ? 'status-pill--success' : 'status-pill--warning'}`;
    }
  }

  function renderRecentOrders() {
    const tbody = document.getElementById('recentOrdersBody');
    if (!tbody) return;

    const filtered = state.orders
      .filter((o) => filters.overviewOrderStatus === 'all' || o.status === filters.overviewOrderStatus)
      .slice(0, 6);

    if (filtered.length === 0) {
      tbody.innerHTML = `<tr><td colspan="7" class="table-empty-cell">No orders match "${escapeHtml(filters.overviewOrderStatus)}" status.</td></tr>`;
      return;
    }

    tbody.innerHTML = filtered.map((order) => `
      <tr class="is-clickable" data-order-id="${escapeHtml(order.id)}">
        <td><span class="mono-id">${escapeHtml(order.id)}</span></td>
        <td>
          <div class="customer-cell">
            <span class="avatar-initials">${escapeHtml(getInitials(order.customer))}</span>
            <div>
              <span class="customer-name">${escapeHtml(order.customer)}</span>
              <span class="customer-email">${escapeHtml(order.email)}</span>
            </div>
          </div>
        </td>
        <td>${escapeHtml(order.itemsSummary)}</td>
        <td>${escapeHtml(order.date)}</td>
        <td class="amount-cell">${formatCurrency(order.total)}</td>
        <td><span class="status-pill ${getStatusBadgeClass(order.status)}">${escapeHtml(order.status)}</span></td>
        <td class="text-right">
          <button type="button" class="btn btn-ghost btn-sm" data-open-order="${escapeHtml(order.id)}">Details</button>
        </td>
      </tr>
    `).join('');
  }

  function renderTopProducts() {
    const container = document.getElementById('topProductsList');
    if (!container) return;

    const ranked = [...state.products]
      .sort((a, b) => b.sold * b.price - a.sold * a.price)
      .slice(0, 5);

    const maxRevenue = Math.max(...ranked.map((p) => p.sold * p.price), 1);

    container.innerHTML = ranked.map((product, index) => {
      const revenue = product.sold * product.price;
      const pct = Math.max(12, Math.round((revenue / maxRevenue) * 100));
      return `
        <div class="top-product-item" data-open-product="${escapeHtml(product.id)}" role="button" tabindex="0">
          <span class="top-product-rank">#${index + 1}</span>
          <img src="${escapeHtml(product.image)}" alt="${escapeHtml(product.name)}" class="top-product-thumb">
          <div class="top-product-info">
            <div class="top-product-row">
              <span class="top-product-name">${escapeHtml(product.name)}</span>
              <span class="top-product-rev">${formatCurrency(revenue)}</span>
            </div>
            <div class="top-product-sub">
              <span>${escapeHtml(product.sku)} • ${product.sold.toLocaleString('en-US')} sold</span>
              <span class="text-success">${escapeHtml(product.growth)}</span>
            </div>
            <div class="progress-track">
              <div class="progress-fill" style="width: ${pct}%"></div>
            </div>
          </div>
        </div>
      `;
    }).join('');
  }

  function renderInventoryAlerts() {
    const container = document.getElementById('inventoryAlertsList');
    if (!container) return;

    const lowItems = [...state.products]
      .filter((p) => p.stock <= p.reorderPoint)
      .sort((a, b) => a.stock - b.stock);

    if (lowItems.length === 0) {
      container.innerHTML = `
        <div class="alerts-empty-state">
          All catalog SKUs are well above their safety reorder threshold.
        </div>
      `;
      return;
    }

    container.innerHTML = lowItems.slice(0, 5).map((item) => {
      const isOut = item.stock <= 0;
      return `
        <div class="alert-item">
          <div class="alert-item-left">
            <img src="${escapeHtml(item.image)}" alt="${escapeHtml(item.name)}" class="product-thumb">
            <div class="alert-item-info">
              <div class="alert-item-name">${escapeHtml(item.name)}</div>
              <div class="alert-item-meta">
                <span class="mono-id">${escapeHtml(item.sku)}</span>
                <span>•</span>
                <span>${escapeHtml(item.warehouse)}</span>
                <span>•</span>
                <span class="alert-stock-count ${isOut ? 'alert-stock-count--out' : 'alert-stock-count--low'}">
                  ${isOut ? 'Out of stock' : `${item.stock} left`} (min ${item.reorderPoint})
                </span>
              </div>
            </div>
          </div>
          <button type="button" class="btn btn-secondary btn-sm" data-restock-product="${escapeHtml(item.id)}">
            <i data-lucide="package-plus"></i>
            <span>Restock</span>
          </button>
        </div>
      `;
    }).join('');
  }

  // =========================================================================
  // Rendering — Full Orders, Inventory, Products, Analytics, Customers, Suppliers
  // =========================================================================
  function renderFullOrders() {
    const strip = document.getElementById('ordersSummaryStrip');
    const tbody = document.getElementById('fullOrdersBody');
    if (!tbody || !strip) return;

    const counts = {
      all: state.orders.length,
      Pending: state.orders.filter((o) => o.status === 'Pending').length,
      Active: state.orders.filter((o) => o.status === 'Processing' || o.status === 'Shipped').length,
      Completed: state.orders.filter((o) => o.status === 'Completed').length
    };

    strip.innerHTML = `
      <div class="strip-stat"><span class="strip-stat-label">Tracked Orders</span><strong class="strip-stat-val">${counts.all}</strong></div>
      <div class="strip-stat"><span class="strip-stat-label">Pending Review</span><strong class="strip-stat-val">${counts.Pending}</strong></div>
      <div class="strip-stat"><span class="strip-stat-label">In Fulfillment</span><strong class="strip-stat-val">${counts.Active}</strong></div>
      <div class="strip-stat"><span class="strip-stat-label">Completed</span><strong class="strip-stat-val">${counts.Completed}</strong></div>
    `;

    const query = filters.ordersSearch.trim().toLowerCase();
    let list = state.orders.filter((o) => {
      const statusOk = filters.ordersStatus === 'all' || o.status === filters.ordersStatus;
      const paymentOk = filters.ordersPayment === 'all' || o.paymentStatus === filters.ordersPayment;
      const searchOk = !query ||
        o.id.toLowerCase().includes(query) ||
        o.customer.toLowerCase().includes(query) ||
        o.email.toLowerCase().includes(query) ||
        o.itemsSummary.toLowerCase().includes(query);
      return statusOk && paymentOk && searchOk;
    });

    if (filters.ordersSort === 'highest') {
      list = [...list].sort((a, b) => b.total - a.total);
    } else if (filters.ordersSort === 'lowest') {
      list = [...list].sort((a, b) => a.total - b.total);
    }

    if (list.length === 0) {
      tbody.innerHTML = `<tr><td colspan="8" class="table-empty-cell">No orders match the current filter criteria.</td></tr>`;
      return;
    }

    tbody.innerHTML = list.map((order) => `
      <tr class="is-clickable" data-order-id="${escapeHtml(order.id)}">
        <td><span class="mono-id">${escapeHtml(order.id)}</span></td>
        <td>
          <div class="customer-cell">
            <span class="avatar-initials">${escapeHtml(getInitials(order.customer))}</span>
            <div>
              <span class="customer-name">${escapeHtml(order.customer)}</span>
              <span class="customer-email">${escapeHtml(order.email)}</span>
            </div>
          </div>
        </td>
        <td>${escapeHtml(order.itemsSummary)}</td>
        <td>${escapeHtml(order.date)}</td>
        <td class="amount-cell">${formatCurrency(order.total)}</td>
        <td><span class="status-pill ${getStatusBadgeClass(order.paymentStatus)}">${escapeHtml(order.paymentStatus)}</span></td>
        <td><span class="status-pill ${getStatusBadgeClass(order.status)}">${escapeHtml(order.status)}</span></td>
        <td class="text-right">
          <button type="button" class="btn btn-secondary btn-sm" data-open-order="${escapeHtml(order.id)}">Details</button>
        </td>
      </tr>
    `).join('');
  }

  function renderInventoryView() {
    const strip = document.getElementById('inventorySummaryStrip');
    const tbody = document.getElementById('inventoryTableBody');
    const banner = document.getElementById('inventoryAlertBanner');
    if (!tbody || !strip) return;

    const totalUnits = state.products.reduce((sum, p) => sum + p.stock, 0);
    const totalValuation = state.products.reduce((sum, p) => sum + p.stock * p.cost, 0);
    const lowCount = state.products.filter((p) => getStockHealth(p) === 'low').length;
    const outCount = state.products.filter((p) => getStockHealth(p) === 'out').length;
    const alertTotal = lowCount + outCount;

    if (banner) {
      banner.hidden = alertTotal === 0;
      const bTitle = document.getElementById('inventoryAlertBannerTitle');
      const bText = document.getElementById('inventoryAlertBannerText');
      if (bTitle) bTitle.textContent = `${alertTotal} SKU${alertTotal === 1 ? '' : 's'} Below Safety Threshold`;
      if (bText) bText.textContent = `${outCount} out of stock and ${lowCount} running low across distribution hubs.`;
    }

    strip.innerHTML = `
      <div class="strip-stat"><span class="strip-stat-label">Units On Hand</span><strong class="strip-stat-val">${totalUnits.toLocaleString('en-US')}</strong></div>
      <div class="strip-stat"><span class="strip-stat-label">Stock Valuation</span><strong class="strip-stat-val">${formatCurrency(totalValuation)}</strong></div>
      <div class="strip-stat"><span class="strip-stat-label">Low Stock SKUs</span><strong class="strip-stat-val">${lowCount}</strong></div>
      <div class="strip-stat"><span class="strip-stat-label">Out of Stock</span><strong class="strip-stat-val">${outCount}</strong></div>
    `;

    const q = filters.inventorySearch.trim().toLowerCase();
    const filtered = state.products.filter((p) => {
      const health = getStockHealth(p);
      const healthOk = filters.inventoryHealth === 'all' || health === filters.inventoryHealth;
      const whOk = filters.inventoryWarehouse === 'all' || p.warehouse === filters.inventoryWarehouse;
      const qOk = !q || p.name.toLowerCase().includes(q) || p.sku.toLowerCase().includes(q);
      return healthOk && whOk && qOk;
    });

    if (filtered.length === 0) {
      tbody.innerHTML = `<tr><td colspan="7" class="table-empty-cell">No inventory items match the selected filters.</td></tr>`;
    } else {
      tbody.innerHTML = filtered.map((p) => {
        const health = getStockHealth(p);
        const pct = Math.min(100, Math.round((p.stock / Math.max(p.reorderPoint * 3, 1)) * 100));
        const fillClass = health === 'out' ? 'progress-fill--danger' : health === 'low' ? 'progress-fill--warning' : 'progress-fill--success';
        const badgeClass = health === 'out' ? 'status-pill--danger' : health === 'low' ? 'status-pill--warning' : 'status-pill--success';
        const statusLabel = health === 'out' ? 'Out of Stock' : health === 'low' ? 'Low Stock' : 'In Stock';

        return `
          <tr>
            <td>
              <div class="product-cell">
                <img src="${escapeHtml(p.image)}" alt="${escapeHtml(p.name)}" class="product-thumb">
                <div>
                  <span class="customer-name">${escapeHtml(p.name)}</span>
                  <span class="catalog-sku">${escapeHtml(p.sku)}</span>
                </div>
              </div>
            </td>
            <td>${escapeHtml(p.category)}</td>
            <td>${escapeHtml(p.warehouse)}</td>
            <td style="min-width:130px;">
              <div style="display:flex;justify-content:space-between;font-size:0.78rem;font-weight:600;">
                <span>${p.stock} units</span>
              </div>
              <div class="progress-track">
                <div class="progress-fill ${fillClass}" style="width:${pct}%"></div>
              </div>
            </td>
            <td class="mono-id">${p.reorderPoint}</td>
            <td><span class="status-pill ${badgeClass}">${statusLabel}</span></td>
            <td class="text-right">
              <div class="action-btn-group">
                <button type="button" class="btn btn-secondary btn-sm" data-stock-in="${escapeHtml(p.id)}" title="Stock In (+)">
                  <i data-lucide="arrow-down-left"></i>
                  <span>In</span>
                </button>
                <button type="button" class="btn btn-ghost btn-sm" data-stock-out="${escapeHtml(p.id)}" title="Stock Out (-)">
                  <i data-lucide="arrow-up-right"></i>
                  <span>Out</span>
                </button>
              </div>
            </td>
          </tr>
        `;
      }).join('');
    }

    renderInventoryHistory();
  }

  function renderInventoryHistory() {
    const tbody = document.getElementById('inventoryHistoryBody');
    if (!tbody) return;

    const list = state.inventoryHistory.filter(
      (entry) => filters.inventoryHistoryType === 'all' || entry.type === filters.inventoryHistoryType
    );

    if (list.length === 0) {
      tbody.innerHTML = `<tr><td colspan="7" class="table-empty-cell">No stock movement entries found.</td></tr>`;
      return;
    }

    tbody.innerHTML = list.slice(0, 15).map((entry) => {
      const isPositive = entry.qtyChange >= 0;
      const typeClass = isPositive ? 'status-pill--success' : 'status-pill--danger';
      return `
        <tr>
          <td>${escapeHtml(entry.timestamp)}</td>
          <td>
            <div>
              <span class="customer-name">${escapeHtml(entry.productName)}</span>
              <span class="catalog-sku">${escapeHtml(entry.sku)}</span>
            </div>
          </td>
          <td><span class="status-pill ${typeClass}">${escapeHtml(entry.type)}</span></td>
          <td class="${isPositive ? 'delta-positive' : 'delta-negative'}">${isPositive ? '+' : ''}${entry.qtyChange}</td>
          <td class="mono-id">${entry.newStock} units</td>
          <td>${escapeHtml(entry.warehouse)}</td>
          <td>${escapeHtml(entry.reason)}</td>
        </tr>
      `;
    }).join('');
  }

  function renderProductsCatalog() {
    const tableWrap = document.getElementById('productsTableWrap');
    const tbody = document.getElementById('productsTableBody');
    const container = document.getElementById('productsCatalogContainer');
    if (!container || !tbody) return;

    const isGrid = state.productsLayout === 'grid';
    if (tableWrap) tableWrap.hidden = isGrid;
    container.hidden = !isGrid;

    document.querySelectorAll('#productsViewModeToggle .seg-btn').forEach((btn) => {
      btn.classList.toggle('is-active', btn.dataset.productsLayout === state.productsLayout);
    });

    const q = filters.productsSearch.trim().toLowerCase();
    const list = state.products.filter((p) => {
      const catOk = filters.productsCategory === 'all' || p.category === filters.productsCategory;
      const qOk = !q || p.name.toLowerCase().includes(q) || p.sku.toLowerCase().includes(q) || p.category.toLowerCase().includes(q);
      return catOk && qOk;
    });

    if (list.length === 0) {
      tbody.innerHTML = `<tr><td colspan="7" class="table-empty-cell">No products match your search or category filter.</td></tr>`;
      container.innerHTML = `<div class="card table-empty-cell" style="grid-column:1/-1;">No products match your search or category filter.</div>`;
      return;
    }

    tbody.innerHTML = list.map((p) => {
      const health = getStockHealth(p);
      const badgeClass = health === 'out' ? 'status-pill--danger' : health === 'low' ? 'status-pill--warning' : 'status-pill--success';
      const stockLabel = health === 'out' ? '0 (Out)' : `${p.stock} units`;

      return `
        <tr>
          <td>
            <div class="product-cell">
              <img src="${escapeHtml(p.image)}" alt="${escapeHtml(p.name)}" class="product-thumb">
              <div>
                <span class="customer-name">${escapeHtml(p.name)}</span>
                <span class="catalog-sku">${escapeHtml(p.warehouse)} Hub</span>
              </div>
            </div>
          </td>
          <td><span class="mono-id">${escapeHtml(p.sku)}</span></td>
          <td>${escapeHtml(p.category)}</td>
          <td class="amount-cell">${formatCurrency(p.price)}</td>
          <td><span class="status-pill ${badgeClass}">${stockLabel}</span></td>
          <td class="mono-id">${p.sold.toLocaleString('en-US')}</td>
          <td class="text-right">
            <div class="action-btn-group">
              <button type="button" class="btn-icon-sm btn-icon-sm--success" data-stock-in="${escapeHtml(p.id)}" title="Stock In" aria-label="Stock in ${escapeHtml(p.name)}">
                <i data-lucide="package-plus"></i>
              </button>
              <button type="button" class="btn-icon-sm" data-edit-product="${escapeHtml(p.id)}" title="Edit Product" aria-label="Edit ${escapeHtml(p.name)}">
                <i data-lucide="pencil"></i>
              </button>
              <button type="button" class="btn-icon-sm btn-icon-sm--danger" data-delete-product="${escapeHtml(p.id)}" title="Delete Product" aria-label="Delete ${escapeHtml(p.name)}">
                <i data-lucide="trash-2"></i>
              </button>
            </div>
          </td>
        </tr>
      `;
    }).join('');

    container.innerHTML = list.map((p) => {
      const health = getStockHealth(p);
      const margin = Math.round(((p.price - p.cost) / p.price) * 100);
      const badgeClass = health === 'out' ? 'status-pill--danger' : health === 'low' ? 'status-pill--warning' : 'status-pill--success';
      const statusText = health === 'out' ? 'Out of Stock' : health === 'low' ? `${p.stock} Low` : `${p.stock} In Stock`;

      return `
        <article class="catalog-card">
          <div class="catalog-card-head">
            <img src="${escapeHtml(p.image)}" alt="${escapeHtml(p.name)}" class="catalog-thumb">
            <span class="status-pill ${badgeClass}">${statusText}</span>
          </div>
          <div>
            <h3 class="catalog-title">${escapeHtml(p.name)}</h3>
            <span class="catalog-sku">${escapeHtml(p.sku)} • ${escapeHtml(p.category)}</span>
          </div>
          <div class="catalog-stats">
            <div>
              <span class="catalog-stat-label">Unit Price</span>
              <strong class="catalog-stat-val">${formatCurrency(p.price)}</strong>
            </div>
            <div>
              <span class="catalog-stat-label">Gross Margin</span>
              <strong class="catalog-stat-val text-success">${margin}%</strong>
            </div>
            <div>
              <span class="catalog-stat-label">Units Sold</span>
              <strong class="catalog-stat-val">${p.sold.toLocaleString('en-US')}</strong>
            </div>
            <div>
              <span class="catalog-stat-label">Warehouse</span>
              <strong class="catalog-stat-val">${escapeHtml(p.warehouse)}</strong>
            </div>
          </div>
          <div class="catalog-actions">
            <button type="button" class="btn btn-secondary btn-sm btn-full" data-edit-product="${escapeHtml(p.id)}">Edit</button>
            <button type="button" class="btn btn-primary btn-sm btn-full" data-stock-in="${escapeHtml(p.id)}">Restock</button>
            <button type="button" class="btn-icon-sm btn-icon-sm--danger" data-delete-product="${escapeHtml(p.id)}" title="Delete Product" aria-label="Delete ${escapeHtml(p.name)}">
              <i data-lucide="trash-2"></i>
            </button>
          </div>
        </article>
      `;
    }).join('');
  }

  function computeForecastMetrics() {
    const horizonDays = state.forecastHorizon === '90d' ? 90 : state.forecastHorizon === '60d' ? 60 : 30;
    const growthMult = horizonDays === 90 ? 1.22 : horizonDays === 60 ? 1.18 : 1.15;

    return state.products.map((p) => {
      const dailyRate = Math.max(0.8, Number((p.sold / 180).toFixed(1)));
      const estDemand = Math.round(dailyRate * horizonDays * growthMult);
      const daysCover = Math.round(p.stock / dailyRate);
      const suggestedRestock = Math.max(0, Math.round(dailyRate * 30 * 1.15) + p.reorderPoint - p.stock);
      return {
        product: p,
        dailyRate,
        estDemand,
        daysCover,
        suggestedRestock,
        isFastMover: dailyRate >= 4.0
      };
    });
  }

  function renderForecastingView() {
    const skuSelect = document.getElementById('forecastSkuSelect');
    if (skuSelect) {
      skuSelect.innerHTML = `<option value="all">All Catalog SKUs (Aggregate)</option>` +
        state.products.map((p) => `<option value="${escapeHtml(p.id)}" ${state.forecastSku === p.id ? 'selected' : ''}>${escapeHtml(p.name)} (${escapeHtml(p.sku)})</option>`).join('');
      if (state.forecastSku !== 'all' && !state.products.some((p) => p.id === state.forecastSku)) {
        state.forecastSku = 'all';
      }
      skuSelect.value = state.forecastSku;
    }

    const rows = computeForecastMetrics();
    const totalProjected = rows.reduce((sum, r) => sum + r.estDemand, 0);
    const needRestock = rows.filter((r) => r.suggestedRestock > 0);
    const totalRestockUnits = needRestock.reduce((sum, r) => sum + r.suggestedRestock, 0);
    const fastMovers = [...rows].sort((a, b) => b.dailyRate - a.dailyRate);

    const setEl = (id, txt) => {
      const el = document.getElementById(id);
      if (el) el.textContent = txt;
    };

    setEl('fcProjectedDemand', totalProjected.toLocaleString('en-US'));
    setEl('fcProjectedMeta', `Simulated ${state.forecastHorizon.toUpperCase()} demand (sample model)`);
    setEl('fcSuggestedQty', totalRestockUnits.toLocaleString('en-US'));
    setEl('fcRestockSkuCount', `${needRestock.length} SKUs`);
    setEl('fcFastMoverCount', String(fastMovers.filter((r) => r.isFastMover).length));

    document.querySelectorAll('#forecastHorizonTabs .seg-btn').forEach((btn) => {
      btn.classList.toggle('is-active', btn.dataset.horizon === state.forecastHorizon);
    });

    const selectedProd = state.products.find((p) => p.id === state.forecastSku);
    setEl(
      'forecastDemandSubtitle',
      selectedProd
        ? `Sample AI curve for ${selectedProd.name} (${selectedProd.sku}) — ${state.forecastHorizon.toUpperCase()} horizon`
        : `Aggregate historical baseline vs simulated demand (${state.forecastHorizon.toUpperCase()} horizon)`
    );

    const restockBody = document.getElementById('forecastRestockTableBody');
    if (restockBody) {
      const sortedNeed = [...rows].sort((a, b) => b.suggestedRestock - a.suggestedRestock);
      restockBody.innerHTML = sortedNeed.slice(0, 7).map((r) => {
        const p = r.product;
        const coverBadge = r.daysCover <= 5 ? 'status-pill--danger' : r.daysCover <= 14 ? 'status-pill--warning' : 'status-pill--success';
        return `
          <tr>
            <td>
              <div class="product-cell">
                <img src="${escapeHtml(p.image)}" alt="${escapeHtml(p.name)}" class="product-thumb">
                <div>
                  <span class="customer-name">${escapeHtml(p.name)}</span>
                  <span class="catalog-sku">${escapeHtml(p.sku)} • ${escapeHtml(p.warehouse)}</span>
                </div>
              </div>
            </td>
            <td class="mono-id">${p.stock} u</td>
            <td class="mono-id">${r.estDemand.toLocaleString('en-US')} u</td>
            <td><span class="status-pill ${coverBadge}">${r.daysCover} days</span></td>
            <td><strong class="mono-id">${r.suggestedRestock > 0 ? `+${r.suggestedRestock} u` : 'Optimal'}</strong></td>
            <td class="text-right">
              ${r.suggestedRestock > 0
                ? `<button type="button" class="btn btn-primary btn-sm" data-forecast-restock="${escapeHtml(p.id)}" data-forecast-qty="${r.suggestedRestock}">Apply (+${r.suggestedRestock})</button>`
                : `<span class="status-pill status-pill--success">Covered</span>`}
            </td>
          </tr>
        `;
      }).join('');
    }

    const fastList = document.getElementById('fastSellingList');
    if (fastList) {
      fastList.innerHTML = fastMovers.slice(0, 5).map((r, idx) => {
        const p = r.product;
        const maxRate = Math.max(fastMovers[0]?.dailyRate || 1, 1);
        const pct = Math.max(15, Math.round((r.dailyRate / maxRate) * 100));
        return `
          <div class="top-product-item" data-open-product="${escapeHtml(p.id)}" role="button" tabindex="0">
            <span class="top-product-rank">#${idx + 1}</span>
            <img src="${escapeHtml(p.image)}" alt="${escapeHtml(p.name)}" class="top-product-thumb">
            <div class="top-product-info">
              <div class="top-product-row">
                <span class="top-product-name">${escapeHtml(p.name)}</span>
                <span class="status-pill status-pill--success">${r.dailyRate}/day</span>
              </div>
              <div class="top-product-sub">
                <span>${escapeHtml(p.sku)} • ${p.stock} in stock (${r.daysCover}d cover)</span>
                <span class="text-success">${escapeHtml(p.growth)}</span>
              </div>
              <div class="progress-track">
                <div class="progress-fill" style="width: ${pct}%"></div>
              </div>
            </div>
          </div>
        `;
      }).join('');
    }
  }

  function renderAnalyticsView() {
    const strip = document.getElementById('analyticsOrderStatsStrip');
    if (strip) {
      const total = state.orders.length;
      const completed = state.orders.filter((o) => o.status === 'Completed' || o.status === 'Shipped').length;
      const cancelled = state.orders.filter((o) => o.status === 'Cancelled').length;
      const avgOrder = total ? state.orders.reduce((s, o) => s + o.total, 0) / total : 0;
      const fulfillmentPct = total ? Math.round((completed / total) * 100) : 0;
      const cancelPct = total ? Math.round((cancelled / total) * 100) : 0;

      strip.innerHTML = `
        <div class="strip-stat"><span class="strip-stat-label">Tracked Orders</span><strong class="strip-stat-val">${(3832 + total + state.addedOrdersDelta).toLocaleString('en-US')}</strong></div>
        <div class="strip-stat"><span class="strip-stat-label">Avg Order Value</span><strong class="strip-stat-val">${formatCurrency(avgOrder, 2)}</strong></div>
        <div class="strip-stat"><span class="strip-stat-label">Fulfillment Rate</span><strong class="strip-stat-val text-success">${fulfillmentPct}%</strong></div>
        <div class="strip-stat"><span class="strip-stat-label">Cancel / Return Rate</span><strong class="strip-stat-val">${cancelPct}%</strong></div>
      `;
    }

    const perfBody = document.getElementById('analyticsProductPerfBody');
    if (perfBody) {
      const sorted = [...state.products].sort((a, b) => b.sold * b.price - a.sold * a.price);
      perfBody.innerHTML = sorted.map((p) => {
        const rev = p.sold * p.price;
        const margin = Math.round(((p.price - p.cost) / p.price) * 100);
        const health = getStockHealth(p);
        const badgeClass = health === 'out' ? 'status-pill--danger' : health === 'low' ? 'status-pill--warning' : 'status-pill--success';
        const stockText = health === 'out' ? 'Out of Stock' : health === 'low' ? 'Low Stock' : 'Healthy';
        return `
          <tr>
            <td>
              <div class="product-cell">
                <img src="${escapeHtml(p.image)}" alt="${escapeHtml(p.name)}" class="product-thumb">
                <div>
                  <span class="customer-name">${escapeHtml(p.name)}</span>
                  <span class="catalog-sku">${escapeHtml(p.sku)}</span>
                </div>
              </div>
            </td>
            <td>${escapeHtml(p.category)}</td>
            <td class="mono-id">${p.sold.toLocaleString('en-US')}</td>
            <td class="amount-cell">${formatCurrency(p.price)}</td>
            <td class="amount-cell">${formatCurrency(rev)}</td>
            <td class="mono-id text-success">${margin}%</td>
            <td><span class="status-pill ${badgeClass}">${stockText}</span></td>
          </tr>
        `;
      }).join('');
    }

    renderAnalyticsCategoryMatrix();
  }

  function renderAnalyticsCategoryMatrix() {
    const tbody = document.getElementById('analyticsCategoryTableBody');
    if (!tbody) return;

    const groups = {};
    state.products.forEach((p) => {
      if (!groups[p.category]) {
        groups[p.category] = { skus: 0, stock: 0, sold: 0, stockVal: 0, rev: 0 };
      }
      const g = groups[p.category];
      g.skus += 1;
      g.stock += p.stock;
      g.sold += p.sold;
      g.stockVal += p.stock * p.cost;
      g.rev += p.sold * p.price;
    });

    tbody.innerHTML = Object.entries(groups).map(([cat, g]) => `
      <tr>
        <td><strong>${escapeHtml(cat)}</strong></td>
        <td class="mono-id">${g.skus}</td>
        <td>${g.stock.toLocaleString('en-US')} units</td>
        <td>${g.sold.toLocaleString('en-US')}</td>
        <td class="amount-cell">${formatCurrency(g.stockVal)}</td>
        <td class="amount-cell">${formatCurrency(g.rev)}</td>
      </tr>
    `).join('');
  }

  function renderCustomers() {
    const strip = document.getElementById('customersSummaryStrip');
    const tbody = document.getElementById('customersTableBody');
    if (!tbody) return;

    if (strip) {
      const vipCount = state.customers.filter((c) => c.tier === 'VIP').length;
      const repeatCount = state.customers.filter((c) => c.tier === 'Repeat').length;
      const avgSpend = state.customers.length
        ? state.customers.reduce((s, c) => s + c.spend, 0) / state.customers.length
        : 0;
      strip.innerHTML = `
        <div class="strip-stat"><span class="strip-stat-label">Total Accounts</span><strong class="strip-stat-val">${state.customers.length}</strong></div>
        <div class="strip-stat"><span class="strip-stat-label">VIP Enterprise</span><strong class="strip-stat-val">${vipCount}</strong></div>
        <div class="strip-stat"><span class="strip-stat-label">Repeat Buyers</span><strong class="strip-stat-val">${repeatCount}</strong></div>
        <div class="strip-stat"><span class="strip-stat-label">Avg Lifetime Spend</span><strong class="strip-stat-val">${formatCurrency(avgSpend)}</strong></div>
      `;
    }

    const q = filters.customersSearch.trim().toLowerCase();
    const list = state.customers.filter((c) => {
      const tierOk = filters.customerTier === 'all' || c.tier === filters.customerTier;
      const qOk = !q ||
        c.name.toLowerCase().includes(q) ||
        c.email.toLowerCase().includes(q) ||
        (c.phone || '').toLowerCase().includes(q) ||
        c.region.toLowerCase().includes(q);
      return tierOk && qOk;
    });

    if (list.length === 0) {
      tbody.innerHTML = `<tr><td colspan="7" class="table-empty-cell">No customers match your filter.</td></tr>`;
      return;
    }

    tbody.innerHTML = list.map((c) => {
      const tierClass = c.tier === 'VIP' ? 'status-pill--accent' : c.tier === 'Repeat' ? 'status-pill--success' : 'status-pill--info';
      return `
        <tr class="is-clickable" data-customer-email="${escapeHtml(c.email)}">
          <td>
            <div class="customer-cell">
              <span class="avatar-initials">${escapeHtml(getInitials(c.name))}</span>
              <div>
                <span class="customer-name">${escapeHtml(c.name)}</span>
                <span class="customer-email">${escapeHtml(c.company || 'Direct Buyer')}</span>
              </div>
            </div>
          </td>
          <td>
            <div>
              <span class="customer-name">${escapeHtml(c.email)}</span>
              <span class="customer-email">${escapeHtml(c.phone || '—')}</span>
            </div>
          </td>
          <td>${escapeHtml(c.region)}</td>
          <td><span class="status-pill ${tierClass}">${escapeHtml(c.tier)}</span></td>
          <td class="mono-id">${c.orders}</td>
          <td class="amount-cell">${formatCurrency(c.spend)}</td>
          <td class="text-right">
            <button type="button" class="btn btn-secondary btn-sm" data-open-customer="${escapeHtml(c.email)}">View Profile</button>
          </td>
        </tr>
      `;
    }).join('');
  }

  function renderSuppliers() {
    const tbody = document.getElementById('suppliersTableBody');
    if (!tbody) return;

    tbody.innerHTML = state.suppliers.map((s) => {
      const suppliedCount = state.products.filter((p) => p.supplierId === s.id).length || s.skus;
      return `
        <tr>
          <td><strong>${escapeHtml(s.name)}</strong></td>
          <td>${escapeHtml(s.category)}</td>
          <td>${escapeHtml(s.leadTime)}</td>
          <td class="mono-id text-success">${escapeHtml(s.sla)}</td>
          <td class="mono-id">${suppliedCount} SKUs</td>
          <td><span class="status-pill status-pill--success">${escapeHtml(s.status)}</span></td>
          <td class="text-right">
            <button type="button" class="btn btn-secondary btn-sm" data-supplier-po="${escapeHtml(s.id)}">
              <i data-lucide="file-plus-2"></i>
              <span>Create PO</span>
            </button>
          </td>
        </tr>
      `;
    }).join('');
  }

  function renderNotifications() {
    const listEl = document.getElementById('notificationList');
    const badgeEl = document.getElementById('notifBadge');
    const unreadTextEl = document.getElementById('notifUnreadText');
    if (!listEl || !badgeEl) return;

    const unreadCount = state.notifications.filter((n) => n.unread).length;
    badgeEl.textContent = String(unreadCount);
    badgeEl.hidden = unreadCount === 0;
    if (unreadTextEl) {
      unreadTextEl.textContent = unreadCount === 0 ? 'All caught up' : `${unreadCount} unread alert${unreadCount === 1 ? '' : 's'}`;
    }

    listEl.innerHTML = state.notifications.map((n) => {
      const iconName = n.type === 'warning' ? 'alert-triangle' : n.type === 'success' ? 'check-circle-2' : 'shopping-bag';
      return `
        <button type="button" class="notification-item ${n.unread ? 'is-unread' : ''}" data-notif-id="${escapeHtml(n.id)}">
          <span class="notif-icon notif-icon--${escapeHtml(n.type)}">
            <i data-lucide="${iconName}"></i>
          </span>
          <span class="notif-content">
            <span class="notif-title">${escapeHtml(n.title)}</span>
            <span class="notif-desc">${escapeHtml(n.desc)}</span>
            <span class="notif-time">${escapeHtml(n.time)}</span>
          </span>
        </button>
      `;
    }).join('');
  }

  function renderProfileUI() {
    const p = state.profile || { name: 'Alex Mercer', role: 'Ops Director', email: 'alex.mercer@nexstock.io', warehouse: 'US-East' };
    const setText = (id, val) => {
      const el = document.getElementById(id);
      if (el) el.textContent = val;
    };
    const setVal = (id, val) => {
      const el = document.getElementById(id);
      if (el) el.value = val;
    };

    setText('topbarProfileName', p.name);
    setText('topbarProfileRole', p.role);
    setText('popoverProfileName', p.name);
    setText('popoverProfileEmail', p.email);
    setText('settingsProfilePreviewName', p.name);
    setText('settingsProfilePreviewRole', `${p.role} • ${p.warehouse} Hub`);

    setVal('settingsProfileName', p.name);
    setVal('settingsProfileRole', p.role);
    setVal('settingsProfileEmail', p.email);
    setVal('settingsProfileWarehouse', p.warehouse);
  }

  function renderSettingsControls() {
    const currencyEl = document.getElementById('settingsCurrencySelect');
    const compactEl = document.getElementById('settingsCompactToggle');
    const toastsEl = document.getElementById('settingsToastsToggle');
    const periodEl = document.getElementById('overviewPeriodSelect');
    const notifLowEl = document.getElementById('settingsNotifLowStock');
    const notifOrdersEl = document.getElementById('settingsNotifOrders');
    const notifForecastEl = document.getElementById('settingsNotifForecast');

    if (currencyEl) currencyEl.value = state.currency;
    if (compactEl) compactEl.checked = Boolean(state.compactMode);
    if (toastsEl) toastsEl.checked = Boolean(state.showToasts);
    if (periodEl) periodEl.value = state.overviewPeriod;
    if (notifLowEl) notifLowEl.checked = state.notifPrefs?.lowStock !== false;
    if (notifOrdersEl) notifOrdersEl.checked = state.notifPrefs?.newOrders !== false;
    if (notifForecastEl) notifForecastEl.checked = state.notifPrefs?.forecastSpikes !== false;
    renderProfileUI();
  }

  function renderAll() {
    renderBadgesAndKPIs();
    renderRecentOrders();
    renderTopProducts();
    renderInventoryAlerts();
    renderFullOrders();
    renderInventoryView();
    renderProductsCatalog();
    renderForecastingView();
    renderAnalyticsView();
    renderCustomers();
    renderSuppliers();
    renderNotifications();
    renderSettingsControls();
    refreshIcons();
  }

  // =========================================================================
  // Modals & Interactive Workflows
  // =========================================================================
  function openModal({ title, subtitle = '', bodyHtml, footerHtml, wide = false }) {
    const backdrop = document.getElementById('modalBackdrop');
    const modalEl = document.getElementById('appModal');
    const titleEl = document.getElementById('modalTitle');
    const subEl = document.getElementById('modalSubtitle');
    const bodyEl = document.getElementById('modalBody');
    const footerEl = document.getElementById('modalFooter');
    if (!backdrop || !titleEl || !bodyEl || !footerEl) return;

    if (modalEl) modalEl.classList.toggle('modal--wide', Boolean(wide));
    titleEl.textContent = title;
    subEl.textContent = subtitle;
    subEl.hidden = !subtitle;
    bodyEl.innerHTML = bodyHtml;
    footerEl.innerHTML = footerHtml;
    backdrop.hidden = false;
    refreshIcons();
  }

  function closeModal() {
    const backdrop = document.getElementById('modalBackdrop');
    if (backdrop) backdrop.hidden = true;
  }

  function openOrderModal(orderId) {
    const order = state.orders.find((o) => o.id === orderId);
    if (!order) return;

    const statuses = ['Pending', 'Processing', 'Shipped', 'Completed', 'Cancelled'];
    const paymentStatuses = ['Paid', 'Authorized', 'Pending', 'Refunded'];
    openModal({
      wide: true,
      title: `Order ${order.id}`,
      subtitle: `Placed on ${order.date} • ${order.warehouse} Hub`,
      bodyHtml: `
        <div class="detail-kv-grid">
          <div>
            <span class="detail-kv-label">Customer</span>
            <strong class="detail-kv-val">${escapeHtml(order.customer)}</strong>
          </div>
          <div>
            <span class="detail-kv-label">Email</span>
            <strong class="detail-kv-val">${escapeHtml(order.email)}</strong>
          </div>
          <div>
            <span class="detail-kv-label">Payment Method</span>
            <strong class="detail-kv-val">${escapeHtml(order.payment)}</strong>
          </div>
          <div>
            <span class="detail-kv-label">Order Total</span>
            <strong class="detail-kv-val">${formatCurrency(order.total)}</strong>
          </div>
          <div class="form-field--full">
            <span class="detail-kv-label">Shipping Destination</span>
            <strong class="detail-kv-val">${escapeHtml(order.address)}</strong>
          </div>
          <div class="form-field--full">
            <span class="detail-kv-label">Line Items</span>
            <strong class="detail-kv-val">${escapeHtml(order.itemsSummary)}</strong>
          </div>
        </div>
        <div class="form-grid">
          <div class="form-field">
            <label class="form-label" for="modalOrderPaymentSelect">Payment Status</label>
            <select id="modalOrderPaymentSelect" class="form-select">
              ${paymentStatuses.map((p) => `<option value="${p}" ${order.paymentStatus === p ? 'selected' : ''}>${p}</option>`).join('')}
            </select>
          </div>
          <div class="form-field">
            <label class="form-label" for="modalOrderStatusSelect">Delivery Status</label>
            <select id="modalOrderStatusSelect" class="form-select">
              ${statuses.map((s) => `<option value="${s}" ${order.status === s ? 'selected' : ''}>${s}</option>`).join('')}
            </select>
          </div>
        </div>
      `,
      footerHtml: `
        <button type="button" class="btn btn-secondary" data-modal-close>Close</button>
        <button type="button" class="btn btn-primary" id="saveOrderStatusBtn">Save Order Updates</button>
      `
    });

    document.getElementById('saveOrderStatusBtn')?.addEventListener('click', () => {
      const newStatus = document.getElementById('modalOrderStatusSelect')?.value;
      const newPayStatus = document.getElementById('modalOrderPaymentSelect')?.value;
      let changed = false;

      if (newStatus && newStatus !== order.status) {
        order.status = newStatus;
        changed = true;
      }
      if (newPayStatus && newPayStatus !== order.paymentStatus) {
        order.paymentStatus = newPayStatus;
        changed = true;
      }

      if (changed) {
        saveState();
        renderAll();
        if (window.NexCharts && state.activeView === 'analytics') {
          window.NexCharts.renderAnalyticsViewCharts();
        }
        showToast(`Order ${order.id} updated (${order.paymentStatus} / ${order.status}).`);
      }
      closeModal();
    });
  }

  function openCreateOrderModal() {
    const availableProducts = state.products.filter((p) => p.stock > 0);
    if (availableProducts.length === 0) {
      showToast('All SKUs are out of stock. Restock inventory first.', 'warning');
      return;
    }

    openModal({
      title: 'Create Customer Order',
      subtitle: 'Deducts live warehouse stock and updates revenue metrics',
      bodyHtml: `
        <form id="createOrderForm" class="form-grid">
          <div class="form-field">
            <label class="form-label" for="newOrderCustomer">Customer Name</label>
            <input type="text" id="newOrderCustomer" class="form-input" value="Jordan Taylor" required>
          </div>
          <div class="form-field">
            <label class="form-label" for="newOrderEmail">Customer Email</label>
            <input type="email" id="newOrderEmail" class="form-input" value="jordan.taylor@horizon.co" required>
          </div>
          <div class="form-field form-field--full">
            <label class="form-label" for="newOrderProduct">Product SKU</label>
            <select id="newOrderProduct" class="form-select">
              ${availableProducts.map((p) => `
                <option value="${escapeHtml(p.id)}">${escapeHtml(p.name)} (${escapeHtml(p.sku)}) — ${formatCurrency(p.price)} [${p.stock} left]</option>
              `).join('')}
            </select>
          </div>
          <div class="form-field">
            <label class="form-label" for="newOrderQty">Quantity</label>
            <input type="number" id="newOrderQty" class="form-input" min="1" max="50" value="1" required>
          </div>
          <div class="form-field">
            <label class="form-label" for="newOrderStatus">Initial Status</label>
            <select id="newOrderStatus" class="form-select">
              <option value="Pending">Pending</option>
              <option value="Processing" selected>Processing</option>
              <option value="Completed">Completed</option>
            </select>
          </div>
          <div class="form-field form-field--full">
            <div class="detail-kv-grid">
              <div>
                <span class="detail-kv-label">Dispatch Warehouse</span>
                <strong class="detail-kv-val" id="newOrderWarehousePreview">—</strong>
              </div>
              <div>
                <span class="detail-kv-label">Estimated Order Total</span>
                <strong class="detail-kv-val" id="newOrderTotalPreview">—</strong>
              </div>
            </div>
          </div>
        </form>
      `,
      footerHtml: `
        <button type="button" class="btn btn-secondary" data-modal-close>Cancel</button>
        <button type="submit" form="createOrderForm" class="btn btn-primary">Place Order</button>
      `
    });

    const productSel = document.getElementById('newOrderProduct');
    const qtyInput = document.getElementById('newOrderQty');
    const updatePreview = () => {
      const prod = state.products.find((p) => p.id === productSel.value);
      if (!prod) return;
      const qty = Math.max(1, Math.min(prod.stock, parseInt(qtyInput.value, 10) || 1));
      qtyInput.max = String(prod.stock);
      document.getElementById('newOrderWarehousePreview').textContent = prod.warehouse;
      document.getElementById('newOrderTotalPreview').textContent = formatCurrency(prod.price * qty);
    };
    productSel?.addEventListener('change', updatePreview);
    qtyInput?.addEventListener('input', updatePreview);
    updatePreview();

    document.getElementById('createOrderForm')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const customer = document.getElementById('newOrderCustomer').value.trim();
      const email = document.getElementById('newOrderEmail').value.trim();
      const prod = state.products.find((p) => p.id === productSel.value);
      const qty = Math.max(1, parseInt(qtyInput.value, 10) || 1);
      const status = document.getElementById('newOrderStatus').value;

      if (!customer || !email || !prod) return;
      if (qty > prod.stock) {
        showToast(`Only ${prod.stock} units available in ${prod.warehouse}.`, 'warning');
        return;
      }

      const orderNum = 9483 + state.orders.length - 10;
      const orderId = `#ORD-${orderNum}`;
      const orderTotal = prod.price * qty;

      prod.stock -= qty;
      prod.sold += qty;

      state.orders.unshift({
        id: orderId,
        customer,
        email,
        itemsSummary: `${prod.name} x${qty}`,
        productId: prod.id,
        quantity: qty,
        warehouse: prod.warehouse,
        date: 'Dec 14, 2026',
        total: orderTotal,
        status,
        paymentStatus: status === 'Pending' ? 'Authorized' : 'Paid',
        payment: 'Corporate Card ••9120',
        address: '450 Lexington Ave, New York, NY'
      });

      recordInventoryMovement({
        product: prod,
        type: 'Stock Out',
        qtyChange: -qty,
        reason: `Order ${orderId} fulfillment`
      });

      state.addedRevenueDelta += orderTotal;
      state.addedOrdersDelta += 1;

      pushNotification('info', `Order Placed: ${orderId}`, `${customer} ordered ${qty}x ${prod.name} (${formatCurrency(orderTotal)}).`, 'orders', 'newOrders');

      if (prod.stock <= prod.reorderPoint) {
        pushNotification(
          'warning',
          prod.stock === 0 ? `Out of Stock: ${prod.name}` : `Low Stock Alert: ${prod.name}`,
          `${prod.sku} now has ${prod.stock} units left in ${prod.warehouse}.`,
          'inventory',
          'lowStock'
        );
      }

      saveState();
      renderAll();
      refreshChartsAfterDataMutation();
      closeModal();
      showToast(`Order ${orderId} created (${formatCurrency(orderTotal)}).`);
    });
  }

  function openStockMovementModal(mode = 'in', productId = null, presetQty = null) {
    if (state.products.length === 0) return;
    let currentMode = mode === 'out' ? 'out' : 'in';

    const targetProduct = productId
      ? state.products.find((p) => p.id === productId)
      : [...state.products].sort((a, b) => (currentMode === 'in' ? a.stock - b.stock : b.stock - a.stock))[0];

    if (!targetProduct) return;
    const defaultQty = presetQty
      ? Number(presetQty)
      : currentMode === 'in'
        ? Math.max(25, targetProduct.reorderPoint * 2 - targetProduct.stock)
        : Math.min(Math.max(1, targetProduct.stock), 5);

    openModal({
      title: 'Stock Movement (In / Out)',
      subtitle: 'Record incoming PO receipts or outgoing warehouse stock adjustments',
      bodyHtml: `
        <form id="stockMovementForm" class="form-grid">
          <div class="form-field form-field--full">
            <label class="form-label">Movement Direction</label>
            <div class="segmented-control" id="stockDirectionControl" style="width:fit-content;">
              <button type="button" class="seg-btn ${currentMode === 'in' ? 'is-active' : ''}" data-move-mode="in">Stock In (+)</button>
              <button type="button" class="seg-btn ${currentMode === 'out' ? 'is-active' : ''}" data-move-mode="out">Stock Out (-)</button>
            </div>
          </div>
          <div class="form-field form-field--full">
            <label class="form-label" for="moveProductSelect">Product SKU</label>
            <select id="moveProductSelect" class="form-select">
              ${state.products.map((p) => `
                <option value="${escapeHtml(p.id)}" ${p.id === targetProduct.id ? 'selected' : ''}>
                  ${escapeHtml(p.name)} (${escapeHtml(p.sku)}) — ${p.stock} on hand (${escapeHtml(p.warehouse)})
                </option>
              `).join('')}
            </select>
          </div>
          <div class="form-field form-field--full">
            <div class="detail-kv-grid">
              <div>
                <span class="detail-kv-label">Current Stock</span>
                <strong class="detail-kv-val" id="moveCurrentVal">${targetProduct.stock} units</strong>
              </div>
              <div>
                <span class="detail-kv-label">Reorder Point</span>
                <strong class="detail-kv-val" id="moveMinVal">${targetProduct.reorderPoint} units</strong>
              </div>
            </div>
          </div>
          <div class="form-field">
            <label class="form-label" for="moveQtyInput">Quantity</label>
            <input type="number" id="moveQtyInput" class="form-input" min="1" max="2000" value="${defaultQty}" required>
          </div>
          <div class="form-field">
            <label class="form-label" for="moveReasonSelect">Reason / Reference</label>
            <select id="moveReasonSelect" class="form-select"></select>
          </div>
          <div class="form-field form-field--full">
            <div class="preset-row">
              <button type="button" class="filter-pill" data-move-preset="5">5 units</button>
              <button type="button" class="filter-pill" data-move-preset="15">15 units</button>
              <button type="button" class="filter-pill" data-move-preset="30">30 units</button>
              <button type="button" class="filter-pill" data-move-preset="50">50 units</button>
            </div>
          </div>
        </form>
      `,
      footerHtml: `
        <button type="button" class="btn btn-secondary" data-modal-close>Cancel</button>
        <button type="submit" form="stockMovementForm" class="btn btn-primary" id="moveSubmitBtn">Confirm Stock Movement</button>
      `
    });

    const selectEl = document.getElementById('moveProductSelect');
    const qtyEl = document.getElementById('moveQtyInput');
    const reasonEl = document.getElementById('moveReasonSelect');
    const submitBtn = document.getElementById('moveSubmitBtn');

    const syncDirectionUI = () => {
      const reasonsIn = ['Supplier PO Receipt', 'Customer Return Restock', 'Warehouse Transfer In', 'Cycle Count Correction'];
      const reasonsOut = ['Manual Order Dispatch', 'B2B Bulk Shipment', 'Damaged / Defective Write-off', 'Warehouse Transfer Out'];
      const list = currentMode === 'in' ? reasonsIn : reasonsOut;
      if (reasonEl) {
        reasonEl.innerHTML = list.map((r) => `<option value="${escapeHtml(r)}">${escapeHtml(r)}</option>`).join('');
      }
      if (submitBtn) {
        submitBtn.textContent = currentMode === 'in' ? 'Confirm Stock In (+)' : 'Confirm Stock Out (-)';
      }
      const prod = state.products.find((p) => p.id === selectEl.value);
      if (prod) {
        document.getElementById('moveCurrentVal').textContent = `${prod.stock} units`;
        document.getElementById('moveMinVal').textContent = `${prod.reorderPoint} units`;
      }
    };

    document.getElementById('stockDirectionControl')?.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-move-mode]');
      if (!btn) return;
      currentMode = btn.dataset.moveMode;
      document.querySelectorAll('#stockDirectionControl .seg-btn').forEach((b) => {
        b.classList.toggle('is-active', b.dataset.moveMode === currentMode);
      });
      syncDirectionUI();
    });

    selectEl?.addEventListener('change', syncDirectionUI);
    document.querySelectorAll('[data-move-preset]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (qtyEl) qtyEl.value = btn.dataset.movePreset;
      });
    });

    syncDirectionUI();

    document.getElementById('stockMovementForm')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const prod = state.products.find((p) => p.id === selectEl.value);
      const qty = Math.max(1, parseInt(qtyEl.value, 10) || 0);
      const reason = reasonEl?.value || 'Manual Adjustment';
      if (!prod || qty <= 0) return;

      if (currentMode === 'out' && qty > prod.stock) {
        showToast(`Cannot dispatch ${qty} units — only ${prod.stock} in stock.`, 'warning');
        return;
      }

      const delta = currentMode === 'in' ? qty : -qty;
      prod.stock += delta;

      recordInventoryMovement({
        product: prod,
        type: currentMode === 'in' ? 'Stock In' : 'Stock Out',
        qtyChange: delta,
        reason
      });

      if (currentMode === 'in') {
        pushNotification('success', `Stock In: ${prod.name}`, `Added +${qty} units to ${prod.warehouse} (now ${prod.stock} units).`, 'inventory', 'lowStock');
      } else if (prod.stock <= prod.reorderPoint) {
        pushNotification('warning', `Low Stock Warning: ${prod.name}`, `${prod.sku} dropped to ${prod.stock} units after dispatch.`, 'inventory', 'lowStock');
      }

      saveState();
      renderAll();
      refreshChartsAfterDataMutation();
      closeModal();
      showToast(`${currentMode === 'in' ? 'Stock In (+' : 'Stock Out (-'}${qty}): ${prod.name} is now ${prod.stock} units.`);
    });
  }

  function openRestockModal(productId) {
    openStockMovementModal('in', productId);
  }

  function openProductDetailModal(productId) {
    const prod = state.products.find((p) => p.id === productId);
    if (!prod) return;
    const margin = Math.round(((prod.price - prod.cost) / prod.price) * 100);

    openModal({
      title: prod.name,
      subtitle: `SKU ${prod.sku} • ${prod.category} • ${prod.warehouse}`,
      bodyHtml: `
        <div class="detail-kv-grid">
          <div>
            <span class="detail-kv-label">Retail Price</span>
            <strong class="detail-kv-val">${formatCurrency(prod.price)}</strong>
          </div>
          <div>
            <span class="detail-kv-label">Unit Cost / Margin</span>
            <strong class="detail-kv-val">${formatCurrency(prod.cost)} (${margin}%)</strong>
          </div>
          <div>
            <span class="detail-kv-label">Available Stock</span>
            <strong class="detail-kv-val">${prod.stock} units</strong>
          </div>
          <div>
            <span class="detail-kv-label">Reorder Threshold</span>
            <strong class="detail-kv-val">${prod.reorderPoint} units</strong>
          </div>
          <div>
            <span class="detail-kv-label">Lifetime Units Sold</span>
            <strong class="detail-kv-val">${prod.sold.toLocaleString('en-US')}</strong>
          </div>
          <div>
            <span class="detail-kv-label">Total SKU Revenue</span>
            <strong class="detail-kv-val">${formatCurrency(prod.sold * prod.price)}</strong>
          </div>
        </div>
      `,
      footerHtml: `
        <button type="button" class="btn btn-secondary" data-modal-close>Close</button>
        <button type="button" class="btn btn-secondary" id="modalEditProductBtn">Edit SKU</button>
        <button type="button" class="btn btn-primary" id="modalQuickRestockBtn">Restock This SKU</button>
      `
    });

    document.getElementById('modalEditProductBtn')?.addEventListener('click', () => {
      openEditProductModal(prod.id);
    });
    document.getElementById('modalQuickRestockBtn')?.addEventListener('click', () => {
      openStockMovementModal('in', prod.id);
    });
  }

  function getCategoryDefaultImage(category) {
    const imageMap = {
      Peripherals: 'assets/images/product-keyboard.svg',
      Audio: 'assets/images/product-headphones.svg',
      Connectivity: 'assets/images/product-dock.svg',
      Furniture: 'assets/images/product-chair.svg',
      Storage: 'assets/images/product-ssd.svg',
      Workspace: 'assets/images/product-stand.svg'
    };
    return imageMap[category] || 'assets/images/product-stand.svg';
  }

  function openAddProductModal() {
    openModal({
      title: 'Add New Product',
      subtitle: 'Registers a new inventory SKU across your distribution hubs',
      bodyHtml: `
        <form id="addProductForm" class="form-grid">
          <div class="form-field form-field--full">
            <label class="form-label" for="newProdName">Product Name</label>
            <input type="text" id="newProdName" class="form-input" placeholder="e.g., UltraWide Monitor Arm Pro" required>
          </div>
          <div class="form-field">
            <label class="form-label" for="newProdSku">SKU Code</label>
            <input type="text" id="newProdSku" class="form-input" value="NX-WS-615" required>
          </div>
          <div class="form-field">
            <label class="form-label" for="newProdCategory">Category</label>
            <select id="newProdCategory" class="form-select">
              <option value="Peripherals">Peripherals</option>
              <option value="Audio">Audio</option>
              <option value="Connectivity">Connectivity</option>
              <option value="Furniture">Furniture</option>
              <option value="Storage">Storage</option>
              <option value="Workspace" selected>Workspace</option>
            </select>
          </div>
          <div class="form-field">
            <label class="form-label" for="newProdPrice">Retail Price (USD)</label>
            <input type="number" id="newProdPrice" class="form-input" min="5" value="159" required>
          </div>
          <div class="form-field">
            <label class="form-label" for="newProdStock">Initial Stock</label>
            <input type="number" id="newProdStock" class="form-input" min="0" value="40" required>
          </div>
          <div class="form-field">
            <label class="form-label" for="newProdReorder">Reorder Threshold</label>
            <input type="number" id="newProdReorder" class="form-input" min="1" value="15" required>
          </div>
          <div class="form-field">
            <label class="form-label" for="newProdWarehouse">Warehouse</label>
            <select id="newProdWarehouse" class="form-select">
              <option value="US-East">US-East</option>
              <option value="US-West">US-West</option>
              <option value="EU-Central">EU-Central</option>
            </select>
          </div>
        </form>
      `,
      footerHtml: `
        <button type="button" class="btn btn-secondary" data-modal-close>Cancel</button>
        <button type="submit" form="addProductForm" class="btn btn-primary">Create Product</button>
      `
    });

    document.getElementById('addProductForm')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = document.getElementById('newProdName').value.trim();
      const sku = document.getElementById('newProdSku').value.trim().toUpperCase();
      const category = document.getElementById('newProdCategory').value;
      const price = Math.max(1, Number(document.getElementById('newProdPrice').value) || 99);
      const stock = Math.max(0, parseInt(document.getElementById('newProdStock').value, 10) || 0);
      const reorderPoint = Math.max(1, parseInt(document.getElementById('newProdReorder').value, 10) || 10);
      const warehouse = document.getElementById('newProdWarehouse').value;

      if (!name || !sku) return;

      const newProduct = {
        id: `PRD-${Date.now()}`,
        name,
        sku,
        category,
        price,
        cost: Math.round(price * 0.52),
        stock,
        reorderPoint,
        warehouse,
        sold: 0,
        growth: '+100%',
        image: getCategoryDefaultImage(category),
        supplierId: 'SUP-01'
      };
      state.products.unshift(newProduct);

      if (stock > 0) {
        recordInventoryMovement({
          product: newProduct,
          type: 'Stock In',
          qtyChange: stock,
          reason: 'Initial SKU registration'
        });
      }

      pushNotification('success', `New SKU Added: ${sku}`, `${name} initialized with ${stock} units in ${warehouse}.`, 'products');
      saveState();
      renderAll();
      refreshChartsAfterDataMutation();
      closeModal();
      showToast(`${name} added to catalog.`);
    });
  }

  function openEditProductModal(productId) {
    const prod = state.products.find((p) => p.id === productId);
    if (!prod) return;

    const categories = ['Peripherals', 'Audio', 'Connectivity', 'Furniture', 'Storage', 'Workspace'];
    const warehouses = ['US-East', 'US-West', 'EU-Central'];

    openModal({
      title: 'Edit Product',
      subtitle: `Updating ${prod.sku}`,
      bodyHtml: `
        <form id="editProductForm" class="form-grid">
          <div class="form-field form-field--full">
            <label class="form-label" for="editProdName">Product Name</label>
            <input type="text" id="editProdName" class="form-input" value="${escapeHtml(prod.name)}" required>
          </div>
          <div class="form-field">
            <label class="form-label" for="editProdSku">SKU Code</label>
            <input type="text" id="editProdSku" class="form-input" value="${escapeHtml(prod.sku)}" required>
          </div>
          <div class="form-field">
            <label class="form-label" for="editProdCategory">Category</label>
            <select id="editProdCategory" class="form-select">
              ${categories.map((c) => `<option value="${c}" ${prod.category === c ? 'selected' : ''}>${c}</option>`).join('')}
            </select>
          </div>
          <div class="form-field">
            <label class="form-label" for="editProdPrice">Retail Price (USD)</label>
            <input type="number" id="editProdPrice" class="form-input" min="1" value="${prod.price}" required>
          </div>
          <div class="form-field">
            <label class="form-label" for="editProdStock">Available Stock</label>
            <input type="number" id="editProdStock" class="form-input" min="0" value="${prod.stock}" required>
          </div>
          <div class="form-field">
            <label class="form-label" for="editProdReorder">Reorder Threshold</label>
            <input type="number" id="editProdReorder" class="form-input" min="1" value="${prod.reorderPoint}" required>
          </div>
          <div class="form-field">
            <label class="form-label" for="editProdWarehouse">Warehouse</label>
            <select id="editProdWarehouse" class="form-select">
              ${warehouses.map((w) => `<option value="${w}" ${prod.warehouse === w ? 'selected' : ''}>${w}</option>`).join('')}
            </select>
          </div>
        </form>
      `,
      footerHtml: `
        <button type="button" class="btn btn-secondary" data-modal-close>Cancel</button>
        <button type="submit" form="editProductForm" class="btn btn-primary">Save Changes</button>
      `
    });

    document.getElementById('editProductForm')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const prevStock = prod.stock;
      prod.name = document.getElementById('editProdName').value.trim() || prod.name;
      prod.sku = document.getElementById('editProdSku').value.trim().toUpperCase() || prod.sku;
      prod.category = document.getElementById('editProdCategory').value;
      prod.price = Math.max(1, Number(document.getElementById('editProdPrice').value) || prod.price);
      prod.stock = Math.max(0, parseInt(document.getElementById('editProdStock').value, 10) || 0);
      prod.reorderPoint = Math.max(1, parseInt(document.getElementById('editProdReorder').value, 10) || prod.reorderPoint);
      prod.warehouse = document.getElementById('editProdWarehouse').value;

      if (prod.stock !== prevStock) {
        const diff = prod.stock - prevStock;
        recordInventoryMovement({
          product: prod,
          type: diff >= 0 ? 'Stock In' : 'Stock Out',
          qtyChange: diff,
          reason: 'Catalog product edit adjustment'
        });
      }

      saveState();
      renderAll();
      refreshChartsAfterDataMutation();
      closeModal();
      showToast(`Updated ${prod.name}.`);
    });
  }

  function openDeleteProductModal(productId) {
    const prod = state.products.find((p) => p.id === productId);
    if (!prod) return;

    openModal({
      title: 'Delete Product?',
      subtitle: 'This removes the SKU from your active frontend catalog',
      bodyHtml: `
        <div class="detail-kv-grid">
          <div class="form-field--full">
            <span class="detail-kv-label">Product to Remove</span>
            <strong class="detail-kv-val">${escapeHtml(prod.name)} (${escapeHtml(prod.sku)})</strong>
          </div>
          <div>
            <span class="detail-kv-label">Category</span>
            <strong class="detail-kv-val">${escapeHtml(prod.category)}</strong>
          </div>
          <div>
            <span class="detail-kv-label">Current Stock</span>
            <strong class="detail-kv-val">${prod.stock} units</strong>
          </div>
        </div>
      `,
      footerHtml: `
        <button type="button" class="btn btn-secondary" data-modal-close>Cancel</button>
        <button type="button" class="btn btn-danger-solid" id="confirmDeleteProductBtn">Delete Product</button>
      `
    });

    document.getElementById('confirmDeleteProductBtn')?.addEventListener('click', () => {
      state.products = state.products.filter((p) => p.id !== prod.id);
      pushNotification('warning', `Product Deleted: ${prod.sku}`, `${prod.name} was removed from the active catalog.`, 'products');
      saveState();
      renderAll();
      refreshChartsAfterDataMutation();
      closeModal();
      showToast(`Deleted ${prod.name}.`, 'warning');
    });
  }

  function openCustomerProfileModal(email) {
    const customer = state.customers.find((c) => c.email === email);
    if (!customer) return;

    const customerOrders = state.orders.filter(
      (o) => o.email.toLowerCase() === customer.email.toLowerCase() || o.customer.toLowerCase() === customer.name.toLowerCase()
    );
    const avgOrderVal = customer.orders > 0 ? Math.round(customer.spend / customer.orders) : 0;

    openModal({
      wide: true,
      title: customer.name,
      subtitle: `${customer.company || 'Enterprise Buyer'} • ${customer.tier} Tier`,
      bodyHtml: `
        <div class="detail-kv-grid">
          <div>
            <span class="detail-kv-label">Email Address</span>
            <strong class="detail-kv-val">${escapeHtml(customer.email)}</strong>
          </div>
          <div>
            <span class="detail-kv-label">Phone Number</span>
            <strong class="detail-kv-val">${escapeHtml(customer.phone || '—')}</strong>
          </div>
          <div class="form-field--full">
            <span class="detail-kv-label">Primary Address</span>
            <strong class="detail-kv-val">${escapeHtml(customer.address || customer.region)}</strong>
          </div>
          <div>
            <span class="detail-kv-label">Total Orders</span>
            <strong class="detail-kv-val">${customer.orders} orders</strong>
          </div>
          <div>
            <span class="detail-kv-label">Lifetime Spend (Avg ${formatCurrency(avgOrderVal)})</span>
            <strong class="detail-kv-val">${formatCurrency(customer.spend)}</strong>
          </div>
        </div>
        <div>
          <h3 class="modal-section-title">Recent Order History</h3>
          <div class="table-responsive">
            <table class="data-table">
              <thead>
                <tr>
                  <th>Order ID</th>
                  <th>Items</th>
                  <th>Date</th>
                  <th>Total</th>
                  <th>Delivery</th>
                </tr>
              </thead>
              <tbody>
                ${customerOrders.length ? customerOrders.map((o) => `
                  <tr class="is-clickable" data-modal-jump-order="${escapeHtml(o.id)}">
                    <td><span class="mono-id">${escapeHtml(o.id)}</span></td>
                    <td>${escapeHtml(o.itemsSummary)}</td>
                    <td>${escapeHtml(o.date)}</td>
                    <td class="amount-cell">${formatCurrency(o.total)}</td>
                    <td><span class="status-pill ${getStatusBadgeClass(o.status)}">${escapeHtml(o.status)}</span></td>
                  </tr>
                `).join('') : `<tr><td colspan="5" class="table-empty-cell">No recent line-item orders in current cycle.</td></tr>`}
              </tbody>
            </table>
          </div>
        </div>
      `,
      footerHtml: `
        <button type="button" class="btn btn-secondary" data-modal-close>Close</button>
        <button type="button" class="btn btn-primary" id="customerQuickOrderBtn">+ New Order for Customer</button>
      `
    });

    document.querySelectorAll('[data-modal-jump-order]').forEach((row) => {
      row.addEventListener('click', () => openOrderModal(row.dataset.modalJumpOrder));
    });

    document.getElementById('customerQuickOrderBtn')?.addEventListener('click', () => {
      openCreateOrderModal();
      const nameInput = document.getElementById('newOrderCustomer');
      const emailInput = document.getElementById('newOrderEmail');
      if (nameInput) nameInput.value = customer.name;
      if (emailInput) emailInput.value = customer.email;
    });
  }

  function restockAllCritical() {
    const lowItems = state.products.filter((p) => p.stock <= p.reorderPoint);
    if (lowItems.length === 0) {
      showToast('No low-stock items require restocking.', 'info');
      return;
    }

    lowItems.forEach((item) => {
      const target = item.reorderPoint * 2 + 10;
      const diff = target - item.stock;
      item.stock = target;
      recordInventoryMovement({
        product: item,
        type: 'Stock In',
        qtyChange: diff,
        reason: 'Batch critical low-stock replenishment'
      });
    });

    pushNotification('success', 'Batch Restock Completed', `Replenished ${lowItems.length} low/out-of-stock SKUs across hubs.`, 'inventory', 'lowStock');
    saveState();
    renderAll();
    showToast(`Replenished ${lowItems.length} low-stock SKUs.`);
  }

  function downloadCsv(filename, headers, rows, toastMsg) {
    const csv = [headers, ...rows]
      .map((row) => row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(','))
      .join('\n');

    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    showToast(toastMsg);
  }

  function exportOrdersCsv() {
    downloadCsv(
      `nexstock-orders-${new Date().toISOString().slice(0, 10)}.csv`,
      ['Order ID', 'Customer', 'Email', 'Items', 'Warehouse', 'Date', 'Total USD', 'Payment Status', 'Delivery Status'],
      state.orders.map((o) => [o.id, o.customer, o.email, o.itemsSummary, o.warehouse, o.date, o.total, o.paymentStatus, o.status]),
      'Orders & revenue CSV report exported.'
    );
  }

  function exportProductsCsv() {
    downloadCsv(
      `nexstock-product-performance-${new Date().toISOString().slice(0, 10)}.csv`,
      ['SKU', 'Product Name', 'Category', 'Warehouse', 'Unit Price USD', 'Unit Cost USD', 'Units Sold', 'Gross Revenue USD', 'Available Stock'],
      state.products.map((p) => [p.sku, p.name, p.category, p.warehouse, p.price, p.cost, p.sold, p.sold * p.price, p.stock]),
      'Product performance CSV exported.'
    );
  }

  function exportInventoryCsv() {
    downloadCsv(
      `nexstock-inventory-valuation-${new Date().toISOString().slice(0, 10)}.csv`,
      ['SKU', 'Product Name', 'Category', 'Warehouse', 'Current Stock', 'Reorder Point', 'Cost Valuation USD', 'Retail Valuation USD'],
      state.products.map((p) => [p.sku, p.name, p.category, p.warehouse, p.stock, p.reorderPoint, p.stock * p.cost, p.stock * p.price]),
      'Inventory valuation CSV exported.'
    );
  }

  function exportForecastCsv() {
    const rows = computeForecastMetrics();
    downloadCsv(
      `nexstock-demand-forecast-demo-${new Date().toISOString().slice(0, 10)}.csv`,
      ['SKU', 'Product Name', 'Current Stock', 'Sample Daily Rate', 'Sample Est Demand', 'Stock Cover Days', 'Suggested Restock Qty', 'Data Mode'],
      rows.map((r) => [r.product.sku, r.product.name, r.product.stock, r.dailyRate, r.estDemand, r.daysCover, r.suggestedRestock, 'Sample/Demo Prediction']),
      'Sample demand forecast CSV exported.'
    );
  }

  function resetDemoData() {
    const currentTheme = state.theme;
    localStorage.removeItem(STORAGE_KEY);
    state = createDefaultData();
    state.theme = currentTheme;
    saveState();
    applyTheme(state.theme);
    applyDensity();
    applySidebarCollapsed();
    renderAll();
    refreshChartsAfterDataMutation();
    showToast('Sample business data restored to clean defaults.', 'info');
  }

  function refreshChartsAfterDataMutation() {
    if (!window.NexCharts) return;
    const revStats = window.NexCharts.updateRevenueRange(state.revenueRange);
    updateRevenueStatsDom(revStats);
    const salesStats = window.NexCharts.updateSalesMetric(state.salesMetric);
    updateSalesStatsDom(salesStats);
    if (state.activeView === 'analytics') {
      window.NexCharts.renderAnalyticsViewCharts();
    } else if (state.activeView === 'forecasting') {
      window.NexCharts.renderForecastingCharts(state.forecastSku, state.forecastHorizon);
    }
  }

  function updateRevenueStatsDom(stats) {
    if (!stats) return;
    const aovEl = document.getElementById('revenueAov');
    const marginEl = document.getElementById('revenueMargin');
    const peakEl = document.getElementById('revenuePeak');
    if (aovEl) aovEl.textContent = formatCurrency(stats.aov, 2);
    if (marginEl) marginEl.textContent = stats.margin;
    if (peakEl) peakEl.textContent = formatCurrency(stats.peak);
  }

  function updateSalesStatsDom(stats) {
    if (!stats) return;
    const peakEl = document.getElementById('salesPeakMonth');
    const yoyEl = document.getElementById('salesYoy');
    if (peakEl) peakEl.textContent = stats.peakMonth;
    if (yoyEl) yoyEl.textContent = stats.yoy;
  }

  // =========================================================================
  // Global Search & Popovers
  // =========================================================================
  function buildSearchResultsHtml(query) {
    const q = query.trim().toLowerCase();
    if (!q) return '';

    const matchingOrders = state.orders
      .filter((o) => o.id.toLowerCase().includes(q) || o.customer.toLowerCase().includes(q))
      .slice(0, 3);
    const matchingProducts = state.products
      .filter((p) => p.name.toLowerCase().includes(q) || p.sku.toLowerCase().includes(q))
      .slice(0, 3);
    const matchingCustomers = state.customers
      .filter((c) => c.name.toLowerCase().includes(q) || c.email.toLowerCase().includes(q))
      .slice(0, 2);

    if (matchingOrders.length + matchingProducts.length + matchingCustomers.length === 0) {
      return `<div class="search-empty">No orders, SKUs, or customers matched "${escapeHtml(query)}".</div>`;
    }

    let html = '';
    if (matchingOrders.length) {
      html += `<div class="search-result-group">Orders</div>`;
      html += matchingOrders.map((o) => `
        <button type="button" class="search-result-item" data-search-order="${escapeHtml(o.id)}">
          <span class="search-result-main">
            <span class="search-result-title">${escapeHtml(o.id)} • ${escapeHtml(o.customer)}</span>
            <span class="search-result-sub">${escapeHtml(o.itemsSummary)}</span>
          </span>
          <span class="status-pill ${getStatusBadgeClass(o.status)}">${escapeHtml(o.status)}</span>
        </button>
      `).join('');
    }
    if (matchingProducts.length) {
      html += `<div class="search-result-group">Products</div>`;
      html += matchingProducts.map((p) => `
        <button type="button" class="search-result-item" data-search-product="${escapeHtml(p.id)}">
          <span class="search-result-main">
            <span class="search-result-title">${escapeHtml(p.name)}</span>
            <span class="search-result-sub">${escapeHtml(p.sku)} • ${p.stock} in stock</span>
          </span>
          <span class="amount-cell">${formatCurrency(p.price)}</span>
        </button>
      `).join('');
    }
    if (matchingCustomers.length) {
      html += `<div class="search-result-group">Customers</div>`;
      html += matchingCustomers.map((c) => `
        <button type="button" class="search-result-item" data-search-customer="${escapeHtml(c.email)}">
          <span class="search-result-main">
            <span class="search-result-title">${escapeHtml(c.name)}</span>
            <span class="search-result-sub">${escapeHtml(c.region)} • ${c.orders} orders</span>
          </span>
          <span class="amount-cell">${formatCurrency(c.spend)}</span>
        </button>
      `).join('');
    }
    return html;
  }

  function closePopovers() {
    const notifPop = document.getElementById('notificationPopover');
    const profPop = document.getElementById('profilePopover');
    const notifBtn = document.getElementById('notificationBtn');
    const profBtn = document.getElementById('profileBtn');
    if (notifPop) notifPop.hidden = true;
    if (profPop) profPop.hidden = true;
    if (notifBtn) notifBtn.setAttribute('aria-expanded', 'false');
    if (profBtn) profBtn.setAttribute('aria-expanded', 'false');
  }

  function closeSearchDropdowns() {
    const deskDrop = document.getElementById('searchDropdown');
    const mobDrop = document.getElementById('mobileSearchDropdown');
    if (deskDrop) deskDrop.hidden = true;
    if (mobDrop) mobDrop.hidden = true;
  }

  // =========================================================================
  // Event Binding
  // =========================================================================
  function bindEvents() {
    // Sidebar navigation & view jumps
    document.querySelectorAll('.nav-item[data-view]').forEach((btn) => {
      btn.addEventListener('click', () => switchView(btn.dataset.view));
    });

    document.querySelectorAll('[data-jump-view], [data-view-jump], .brand[data-nav]').forEach((el) => {
      el.addEventListener('click', (e) => {
        e.preventDefault();
        const target = el.dataset.jumpView || el.dataset.viewJump || el.dataset.nav;
        if (target) switchView(target);
      });
    });

    // Keyboard activation for interactive KPI cards
    document.querySelectorAll('.kpi-card--interactive').forEach((card) => {
      card.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          card.click();
        }
      });
    });

    // Low stock KPI card scrolls to alerts section
    document.getElementById('kpiLowStockCard')?.addEventListener('click', () => {
      const alertBox = document.getElementById('inventoryAlertsSection');
      if (alertBox) {
        alertBox.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    });

    // Sidebar collapse & mobile drawer
    document.getElementById('sidebarCollapseBtn')?.addEventListener('click', () => {
      state.sidebarCollapsed = !state.sidebarCollapsed;
      saveState();
      applySidebarCollapsed();
    });

    document.getElementById('mobileMenuBtn')?.addEventListener('click', () => setMobileMenu(true));
    document.getElementById('sidebarCloseBtn')?.addEventListener('click', () => setMobileMenu(false));
    document.getElementById('sidebarBackdrop')?.addEventListener('click', () => setMobileMenu(false));

    // Theme toggle
    document.getElementById('themeToggleBtn')?.addEventListener('click', () => {
      applyTheme(state.theme === 'dark' ? 'light' : 'dark');
    });

    document.querySelectorAll('#settingsThemeControl .seg-btn').forEach((btn) => {
      btn.addEventListener('click', () => applyTheme(btn.dataset.themeChoice));
    });

    // Notification & Profile popovers
    document.getElementById('notificationBtn')?.addEventListener('click', (e) => {
      e.stopPropagation();
      const pop = document.getElementById('notificationPopover');
      const willOpen = pop.hidden;
      closePopovers();
      pop.hidden = !willOpen;
      e.currentTarget.setAttribute('aria-expanded', String(willOpen));
    });

    document.getElementById('profileBtn')?.addEventListener('click', (e) => {
      e.stopPropagation();
      const pop = document.getElementById('profilePopover');
      const willOpen = pop.hidden;
      closePopovers();
      pop.hidden = !willOpen;
      e.currentTarget.setAttribute('aria-expanded', String(willOpen));
    });

    document.getElementById('markAllReadBtn')?.addEventListener('click', () => {
      state.notifications.forEach((n) => { n.unread = false; });
      saveState();
      renderNotifications();
      refreshIcons();
      showToast('All notifications marked as read.', 'info');
    });

    document.getElementById('notifViewAlertsBtn')?.addEventListener('click', () => {
      closePopovers();
      switchView('inventory');
    });

    document.getElementById('notificationList')?.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-notif-id]');
      if (!btn) return;
      const item = state.notifications.find((n) => n.id === btn.dataset.notifId);
      if (item) {
        item.unread = false;
        saveState();
        renderNotifications();
        refreshIcons();
        closePopovers();
        switchView(item.actionView || 'overview');
      }
    });

    document.getElementById('profilePopover')?.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-profile-action]');
      if (!btn) return;
      const action = btn.dataset.profileAction;
      closePopovers();
      if (action === 'settings') switchView('settings');
      if (action === 'export') exportOrdersCsv();
      if (action === 'theme') applyTheme(state.theme === 'dark' ? 'light' : 'dark');
      if (action === 'reset') resetDemoData();
    });

    // Global Search (Desktop & Mobile)
    const desktopInput = document.getElementById('globalSearchInput');
    const desktopDrop = document.getElementById('searchDropdown');
    const clearBtn = document.getElementById('searchClearBtn');

    const handleSearchInput = (inputEl, dropEl) => {
      const val = inputEl.value;
      if (clearBtn && inputEl === desktopInput) clearBtn.hidden = !val;
      if (!val.trim()) {
        dropEl.hidden = true;
        dropEl.innerHTML = '';
        return;
      }
      dropEl.innerHTML = buildSearchResultsHtml(val);
      dropEl.hidden = false;
    };

    desktopInput?.addEventListener('input', () => handleSearchInput(desktopInput, desktopDrop));
    desktopInput?.addEventListener('focus', () => {
      if (desktopInput.value.trim()) handleSearchInput(desktopInput, desktopDrop);
    });

    clearBtn?.addEventListener('click', () => {
      if (desktopInput) {
        desktopInput.value = '';
        desktopInput.focus();
      }
      clearBtn.hidden = true;
      desktopDrop.hidden = true;
    });

    const mobileSearchBar = document.getElementById('mobileSearchBar');
    const mobileSearchInput = document.getElementById('mobileSearchInput');
    const mobileSearchDrop = document.getElementById('mobileSearchDropdown');

    document.getElementById('mobileSearchBtn')?.addEventListener('click', () => {
      if (!mobileSearchBar) return;
      mobileSearchBar.hidden = !mobileSearchBar.hidden;
      if (!mobileSearchBar.hidden) {
        mobileSearchInput?.focus();
      } else {
        closeSearchDropdowns();
      }
    });

    document.getElementById('mobileSearchCloseBtn')?.addEventListener('click', () => {
      if (mobileSearchBar) mobileSearchBar.hidden = true;
      closeSearchDropdowns();
    });

    mobileSearchInput?.addEventListener('input', () => handleSearchInput(mobileSearchInput, mobileSearchDrop));

    const handleSearchResultClick = (e) => {
      const orderBtn = e.target.closest('[data-search-order]');
      const prodBtn = e.target.closest('[data-search-product]');
      const custBtn = e.target.closest('[data-search-customer]');
      if (orderBtn) {
        closeSearchDropdowns();
        openOrderModal(orderBtn.dataset.searchOrder);
      } else if (prodBtn) {
        closeSearchDropdowns();
        openProductDetailModal(prodBtn.dataset.searchProduct);
      } else if (custBtn) {
        closeSearchDropdowns();
        openCustomerProfileModal(custBtn.dataset.searchCustomer);
      }
    };
    desktopDrop?.addEventListener('click', handleSearchResultClick);
    mobileSearchDrop?.addEventListener('click', handleSearchResultClick);

    // Overview Period & Chart Tabs
    document.getElementById('overviewPeriodSelect')?.addEventListener('change', (e) => {
      state.overviewPeriod = e.target.value;
      saveState();
      renderBadgesAndKPIs();
      refreshIcons();
      if (window.NexCharts) {
        state.revenueRange = e.target.value;
        document.querySelectorAll('#revenueRangeTabs .seg-btn').forEach((btn) => {
          btn.classList.toggle('is-active', btn.dataset.range === state.revenueRange);
        });
        const stats = window.NexCharts.updateRevenueRange(state.revenueRange);
        updateRevenueStatsDom(stats);
      }
    });

    document.getElementById('revenueRangeTabs')?.addEventListener('click', (e) => {
      const btn = e.target.closest('.seg-btn[data-range]');
      if (!btn) return;
      state.revenueRange = btn.dataset.range;
      document.querySelectorAll('#revenueRangeTabs .seg-btn').forEach((b) => b.classList.remove('is-active'));
      btn.classList.add('is-active');
      if (window.NexCharts) {
        const stats = window.NexCharts.updateRevenueRange(state.revenueRange);
        updateRevenueStatsDom(stats);
      }
    });

    document.getElementById('salesMetricTabs')?.addEventListener('click', (e) => {
      const btn = e.target.closest('.seg-btn[data-metric]');
      if (!btn) return;
      state.salesMetric = btn.dataset.metric;
      document.querySelectorAll('#salesMetricTabs .seg-btn').forEach((b) => b.classList.remove('is-active'));
      btn.classList.add('is-active');
      if (window.NexCharts) {
        const stats = window.NexCharts.updateSalesMetric(state.salesMetric);
        updateSalesStatsDom(stats);
      }
    });

    // Overview Recent Orders Filter Pills
    document.getElementById('overviewOrderFilters')?.addEventListener('click', (e) => {
      const pill = e.target.closest('.filter-pill[data-status]');
      if (!pill) return;
      filters.overviewOrderStatus = pill.dataset.status;
      document.querySelectorAll('#overviewOrderFilters .filter-pill').forEach((p) => p.classList.remove('is-active'));
      pill.classList.add('is-active');
      renderRecentOrders();
    });

    // Orders View Filters
    document.getElementById('fullOrderStatusFilters')?.addEventListener('click', (e) => {
      const pill = e.target.closest('.filter-pill[data-status]');
      if (!pill) return;
      filters.ordersStatus = pill.dataset.status;
      document.querySelectorAll('#fullOrderStatusFilters .filter-pill').forEach((p) => p.classList.remove('is-active'));
      pill.classList.add('is-active');
      renderFullOrders();
    });

    document.getElementById('ordersSearchInput')?.addEventListener('input', (e) => {
      filters.ordersSearch = e.target.value;
      renderFullOrders();
    });

    document.getElementById('ordersPaymentFilter')?.addEventListener('change', (e) => {
      filters.ordersPayment = e.target.value;
      renderFullOrders();
    });

    document.getElementById('ordersSortSelect')?.addEventListener('change', (e) => {
      filters.ordersSort = e.target.value;
      renderFullOrders();
    });

    // Inventory View Filters & History
    document.getElementById('inventoryHealthFilters')?.addEventListener('click', (e) => {
      const pill = e.target.closest('.filter-pill[data-health]');
      if (!pill) return;
      filters.inventoryHealth = pill.dataset.health;
      document.querySelectorAll('#inventoryHealthFilters .filter-pill').forEach((p) => p.classList.remove('is-active'));
      pill.classList.add('is-active');
      renderInventoryView();
      refreshIcons();
    });

    document.getElementById('bannerFilterLowBtn')?.addEventListener('click', () => {
      filters.inventoryHealth = 'low';
      document.querySelectorAll('#inventoryHealthFilters .filter-pill').forEach((p) => {
        p.classList.toggle('is-active', p.dataset.health === 'low');
      });
      renderInventoryView();
      refreshIcons();
    });

    document.getElementById('inventoryHistoryFilters')?.addEventListener('click', (e) => {
      const pill = e.target.closest('.filter-pill[data-history-type]');
      if (!pill) return;
      filters.inventoryHistoryType = pill.dataset.historyType;
      document.querySelectorAll('#inventoryHistoryFilters .filter-pill').forEach((p) => p.classList.remove('is-active'));
      pill.classList.add('is-active');
      renderInventoryHistory();
    });

    document.getElementById('inventorySearchInput')?.addEventListener('input', (e) => {
      filters.inventorySearch = e.target.value;
      renderInventoryView();
      refreshIcons();
    });

    document.getElementById('inventoryWarehouseFilter')?.addEventListener('change', (e) => {
      filters.inventoryWarehouse = e.target.value;
      renderInventoryView();
      refreshIcons();
    });

    // Products View Filters & Layout Toggle
    document.getElementById('productsCategoryFilters')?.addEventListener('click', (e) => {
      const pill = e.target.closest('.filter-pill[data-category]');
      if (!pill) return;
      filters.productsCategory = pill.dataset.category;
      document.querySelectorAll('#productsCategoryFilters .filter-pill').forEach((p) => p.classList.remove('is-active'));
      pill.classList.add('is-active');
      renderProductsCatalog();
      refreshIcons();
    });

    document.getElementById('productsSearchInput')?.addEventListener('input', (e) => {
      filters.productsSearch = e.target.value;
      renderProductsCatalog();
      refreshIcons();
    });

    document.getElementById('productsViewModeToggle')?.addEventListener('click', (e) => {
      const btn = e.target.closest('.seg-btn[data-products-layout]');
      if (!btn) return;
      state.productsLayout = btn.dataset.productsLayout;
      saveState();
      renderProductsCatalog();
      refreshIcons();
    });

    // Demand Forecasting Controls
    document.getElementById('forecastSkuSelect')?.addEventListener('change', (e) => {
      state.forecastSku = e.target.value;
      saveState();
      renderForecastingView();
      if (window.NexCharts) {
        window.NexCharts.renderForecastingCharts(state.forecastSku, state.forecastHorizon);
      }
    });

    document.getElementById('forecastHorizonTabs')?.addEventListener('click', (e) => {
      const btn = e.target.closest('.seg-btn[data-horizon]');
      if (!btn) return;
      state.forecastHorizon = btn.dataset.horizon;
      saveState();
      renderForecastingView();
      if (window.NexCharts) {
        window.NexCharts.renderForecastingCharts(state.forecastSku, state.forecastHorizon);
      }
    });

    // Customers View Filters
    document.getElementById('customerTierFilters')?.addEventListener('click', (e) => {
      const pill = e.target.closest('.filter-pill[data-tier]');
      if (!pill) return;
      filters.customerTier = pill.dataset.tier;
      document.querySelectorAll('#customerTierFilters .filter-pill').forEach((p) => p.classList.remove('is-active'));
      pill.classList.add('is-active');
      renderCustomers();
    });

    document.getElementById('customersSearchInput')?.addEventListener('input', (e) => {
      filters.customersSearch = e.target.value;
      renderCustomers();
    });

    // Primary Action Buttons
    document.getElementById('topbarNewOrderBtn')?.addEventListener('click', openCreateOrderModal);
    document.getElementById('ordersNewOrderBtn')?.addEventListener('click', openCreateOrderModal);
    document.getElementById('quickRestockBtn')?.addEventListener('click', () => openStockMovementModal('in'));
    document.getElementById('inventoryStockInBtn')?.addEventListener('click', () => openStockMovementModal('in'));
    document.getElementById('inventoryStockOutBtn')?.addEventListener('click', () => openStockMovementModal('out'));
    document.getElementById('restockAllCriticalBtn')?.addEventListener('click', restockAllCritical);
    document.getElementById('inventoryAddProductBtn')?.addEventListener('click', openAddProductModal);
    document.getElementById('productsAddBtn')?.addEventListener('click', openAddProductModal);

    // Export CSV Actions
    document.getElementById('exportOverviewBtn')?.addEventListener('click', exportOrdersCsv);
    document.getElementById('exportOrdersBtn')?.addEventListener('click', exportOrdersCsv);
    document.getElementById('exportAnalyticsBtn')?.addEventListener('click', exportOrdersCsv);
    document.getElementById('exportProductsCsvBtn')?.addEventListener('click', exportProductsCsv);
    document.getElementById('exportInventoryCsvBtn')?.addEventListener('click', exportInventoryCsv);
    document.getElementById('exportForecastBtn')?.addEventListener('click', exportForecastCsv);
    document.getElementById('settingsExportBtn')?.addEventListener('click', exportOrdersCsv);
    document.getElementById('settingsExportInvBtn')?.addEventListener('click', exportInventoryCsv);
    document.getElementById('settingsResetBtn')?.addEventListener('click', resetDemoData);

    // Settings Profile & Notification Controls
    document.getElementById('settingsProfileForm')?.addEventListener('submit', (e) => {
      e.preventDefault();
      state.profile = {
        name: document.getElementById('settingsProfileName').value.trim() || 'Alex Mercer',
        role: document.getElementById('settingsProfileRole').value.trim() || 'Ops Director',
        email: document.getElementById('settingsProfileEmail').value.trim() || 'alex.mercer@nexstock.io',
        warehouse: document.getElementById('settingsProfileWarehouse').value || 'US-East'
      };
      saveState();
      renderProfileUI();
      showToast('Administrator profile updated.');
    });

    document.getElementById('settingsCurrencySelect')?.addEventListener('change', (e) => {
      state.currency = e.target.value;
      saveState();
      renderAll();
      refreshChartsAfterDataMutation();
      showToast(`Display currency switched to ${state.currency}.`);
    });

    document.getElementById('settingsCompactToggle')?.addEventListener('change', (e) => {
      state.compactMode = e.target.checked;
      saveState();
      applyDensity();
      showToast(state.compactMode ? 'Compact density enabled.' : 'Standard density enabled.', 'info');
    });

    document.getElementById('settingsNotifLowStock')?.addEventListener('change', (e) => {
      state.notifPrefs.lowStock = e.target.checked;
      saveState();
      showToast('Low-stock notification preference saved.', 'info');
    });

    document.getElementById('settingsNotifOrders')?.addEventListener('change', (e) => {
      state.notifPrefs.newOrders = e.target.checked;
      saveState();
      showToast('Order alert preference saved.', 'info');
    });

    document.getElementById('settingsNotifForecast')?.addEventListener('change', (e) => {
      state.notifPrefs.forecastSpikes = e.target.checked;
      saveState();
      showToast('Forecast alert preference saved.', 'info');
    });

    document.getElementById('settingsToastsToggle')?.addEventListener('change', (e) => {
      state.showToasts = e.target.checked;
      saveState();
    });

    // Delegated Clicks inside Main Content
    document.getElementById('mainContent')?.addEventListener('click', (e) => {
      const openOrderBtn = e.target.closest('[data-open-order]');
      if (openOrderBtn) {
        e.stopPropagation();
        openOrderModal(openOrderBtn.dataset.openOrder);
        return;
      }

      const orderRow = e.target.closest('tr[data-order-id]');
      if (orderRow) {
        openOrderModal(orderRow.dataset.orderId);
        return;
      }

      const openCustBtn = e.target.closest('[data-open-customer]');
      if (openCustBtn) {
        e.stopPropagation();
        openCustomerProfileModal(openCustBtn.dataset.openCustomer);
        return;
      }

      const custRow = e.target.closest('tr[data-customer-email]');
      if (custRow) {
        openCustomerProfileModal(custRow.dataset.customerEmail);
        return;
      }

      const editProdBtn = e.target.closest('[data-edit-product]');
      if (editProdBtn) {
        e.stopPropagation();
        openEditProductModal(editProdBtn.dataset.editProduct);
        return;
      }

      const delProdBtn = e.target.closest('[data-delete-product]');
      if (delProdBtn) {
        e.stopPropagation();
        openDeleteProductModal(delProdBtn.dataset.deleteProduct);
        return;
      }

      const stockInBtn = e.target.closest('[data-stock-in]');
      if (stockInBtn) {
        e.stopPropagation();
        openStockMovementModal('in', stockInBtn.dataset.stockIn);
        return;
      }

      const stockOutBtn = e.target.closest('[data-stock-out]');
      if (stockOutBtn) {
        e.stopPropagation();
        openStockMovementModal('out', stockOutBtn.dataset.stockOut);
        return;
      }

      const forecastRestockBtn = e.target.closest('[data-forecast-restock]');
      if (forecastRestockBtn) {
        e.stopPropagation();
        openStockMovementModal('in', forecastRestockBtn.dataset.forecastRestock, forecastRestockBtn.dataset.forecastQty);
        return;
      }

      const restockBtn = e.target.closest('[data-restock-product]');
      if (restockBtn) {
        e.stopPropagation();
        openStockMovementModal('in', restockBtn.dataset.restockProduct);
        return;
      }

      const prodBtn = e.target.closest('[data-open-product]');
      if (prodBtn) {
        openProductDetailModal(prodBtn.dataset.openProduct);
        return;
      }

      const poBtn = e.target.closest('[data-supplier-po]');
      if (poBtn) {
        const supProd = state.products.find((p) => p.supplierId === poBtn.dataset.supplierPo);
        openStockMovementModal('in', supProd ? supProd.id : state.products[0]?.id);
      }
    });

    // Modal Backdrop & Close Controls
    document.getElementById('modalCloseBtn')?.addEventListener('click', closeModal);
    document.getElementById('modalBackdrop')?.addEventListener('click', (e) => {
      if (e.target === e.currentTarget || e.target.closest('[data-modal-close]')) {
        closeModal();
      }
    });

    // Global Outside Click & Keyboard Shortcuts
    document.addEventListener('click', (e) => {
      if (!e.target.closest('#notificationWrapper') && !e.target.closest('#profileWrapper')) {
        closePopovers();
      }
      if (!e.target.closest('#globalSearchWrapper') && !e.target.closest('#mobileSearchBar')) {
        closeSearchDropdowns();
      }
    });

    document.addEventListener('keydown', (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        if (window.innerWidth <= 767 && mobileSearchBar) {
          mobileSearchBar.hidden = false;
          mobileSearchInput?.focus();
        } else {
          desktopInput?.focus();
        }
      } else if (e.key === 'Escape') {
        closeModal();
        closePopovers();
        closeSearchDropdowns();
        setMobileMenu(false);
      }
    });
  }

  // =========================================================================
  // Initialization
  // =========================================================================
  function init() {
    applyTheme(state.theme);
    applyDensity();
    applySidebarCollapsed();
    renderAll();
    bindEvents();

    if (window.NexCharts) {
      window.NexCharts.init({
        formatCurrency,
        convertCurrency,
        getProducts: () => state.products,
        getOrders: () => state.orders,
        getAddedRevenueDelta: () => state.addedRevenueDelta,
        getAddedOrdersDelta: () => state.addedOrdersDelta
      });
      refreshChartsAfterDataMutation();
    }

    switchView(state.activeView || 'overview');
  }

  document.addEventListener('DOMContentLoaded', init);
})();
