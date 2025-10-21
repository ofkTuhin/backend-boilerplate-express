export const storeManagerRolePermissions = [
  { moduleName: 'Product', actions: ['create', 'read', 'update', 'delete'] },
  { moduleName: 'Category', actions: ['create', 'read', 'update', 'delete'] },
  { moduleName: 'Notification', actions: ['read', 'update'] },
  { moduleName: 'Requisition', actions: ['create', 'read', 'update', 'approve', 'reject'] },

  { moduleName: 'Vendor', actions: ['read'] },

  { moduleName: 'Order', actions: ['read', 'update'] },
  {
    moduleName: 'Menu',
    actions: ['dashboard', 'requisitions', 'products', 'orders'],
  },
  {
    moduleName: 'Dashboard',
    actions: [
      'all_products_card',
      'out_of_stock_card',
      'low_stock_card',
      'requisition_request_card',
      'recent_activities',
      'recent_requisitions',
      'recent_requisitions_sort_filter',
    ],
  },
]

export const storeHOPRolePermissions = [
  { moduleName: 'Product', actions: ['create', 'read', 'update', 'delete'] },
  { moduleName: 'Category', actions: ['create', 'read', 'update', 'delete'] },
  { moduleName: 'Notification', actions: ['read', 'update'] },
  { moduleName: 'Requisition', actions: ['create', 'read', 'update', 'approve', 'reject'] },
  { moduleName: 'Vendor', actions: ['create', 'read'] },

  { moduleName: 'Order', actions: ['read', 'update'] },
  {
    moduleName: 'Menu',
    actions: ['dashboard', 'requisitions', 'products', 'orders'],
  },

  {
    moduleName: 'Dashboard',
    actions: [
      'pending_review_requisitions_card',
      'forwarded_to_vendor_card',
      'hop_approved_requisitions_card',
      'hop_rejected_requisitions_card',
      'recent_requisitions',
      'recent_requisitions_sort_filter',
    ],
  },
]

export const storeStaffRolePermissions = [
  { moduleName: 'Product', actions: ['create', 'read', 'update', 'delete'] },
  { moduleName: 'Category', actions: ['create', 'read', 'update', 'delete'] },
  { moduleName: 'Notification', actions: ['read', 'update'] },
  { moduleName: 'Requisition', actions: ['create', 'read', 'update', 'approve', 'reject'] },
  { moduleName: 'Vendor', actions: ['create', 'read'] },

  { moduleName: 'Order', actions: ['read', 'update'] },
  {
    moduleName: 'Menu',
    actions: ['dashboard', 'requisitions', 'products', 'orders'],
  },
  {
    moduleName: 'Dashboard',
    actions: [
      'all_products_card',
      'out_of_stock_card',
      'low_stock_card',
      'requisition_request_card',
      'recent_activities',
      'stock_overview',
      'stock_overview_sort_filter',
    ],
  },
]

export const vendorRolePermissions = [
  { moduleName: 'Order', actions: ['read', 'update'] },
  { moduleName: 'Product', actions: ['read'] },

  { moduleName: 'Menu', actions: ['dashboard', 'orders', 'products'] },
  {
    moduleName: 'Dashboard',
    actions: [
      'recent_requisitions',
      'recent_requisitions_sort_filter',
      'product_sales_chart',
      'top_categories_sold_chart',
      'overall_metrics_period_filter',
      'total_orders_card',
      'new_orders_card',
      'completed_orders_card',
      'canceled_orders_card',
    ],
  },
]

export const categoriesToCreate = ['Uncategorized']

// Super Admin (user & role)
// module  permissions
// Company Admin (role)
// store_admin (role)

// product untit
