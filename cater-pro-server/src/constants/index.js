export const ROLES = Object.freeze({
  CUSTOMER: 'customer',
  MANAGER: 'manager',
  ADMIN: 'admin',
});

export const ROLE_VALUES = Object.freeze(Object.values(ROLES));

export const BOOKING_STATUS = Object.freeze({
  PENDING: 'pending',
  CONFIRMED: 'confirmed',
  REJECTED: 'rejected',
  CANCELLED: 'cancelled',
  PREPARATION: 'preparation',
  IN_PROGRESS: 'in_progress',
  COMPLETED: 'completed',
});

export const BOOKING_STATUS_VALUES = Object.freeze(Object.values(BOOKING_STATUS));

export const PAYMENT_STATUS = Object.freeze({
  PENDING: 'pending',
  PAID: 'paid',
  FAILED: 'failed',
  REFUNDED: 'refunded',
});

export const PAYMENT_STATUS_VALUES = Object.freeze(Object.values(PAYMENT_STATUS));

export const TRANSACTION_STATUS = PAYMENT_STATUS;
export const TRANSACTION_STATUS_VALUES = PAYMENT_STATUS_VALUES;

export const PACKAGE_SORT = Object.freeze({
  PRICE_ASC: 'price_asc',
  PRICE_DESC: 'price_desc',
});

export const PACKAGE_SORT_VALUES = Object.freeze(Object.values(PACKAGE_SORT));

export const PAGINATION = Object.freeze({
  DEFAULT_PAGE: 1,
  PACKAGE_LIMIT: 12,
  DEFAULT_LIMIT: 10,
  MAX_LIMIT: 50,
});
