const Status = {
  Active: 'active',
  Inactive: 'inactive',
};

const userRoles = {
  ADMIN: 'admin',
  SELLER: 'seller',
  CUSTOMER: 'customer',
};

const Gender = {
  MALE: 'male',
  FEMALE: 'female',
  OTHER: 'other',
};

const OrderStatus = {
  PENDING: 'pending',
  CONFIRMED: 'confirmed',
  CANCELLED: 'cancelled',
  COMPLETED: 'delivered',
};

module.exports = {
  Status,
  userRoles,
  Gender,
  OrderStatus
};
