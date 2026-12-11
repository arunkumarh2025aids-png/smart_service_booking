const ALLOWED_TRANSITIONS = {
  Pending: ['Confirmed', 'Accepted', 'Assigned', 'Cancelled', 'Rejected'],
  Confirmed: ['Accepted', 'Assigned', 'In Progress', 'Cancelled', 'Rejected'],
  Accepted: ['Assigned', 'In Progress', 'Completed', 'Cancelled'],
  Assigned: ['Accepted', 'In Progress', 'Completed', 'Cancelled', 'Rejected'],
  'In Progress': ['Completed', 'Cancelled'],
  Completed: [],
  Cancelled: [],
  Rejected: [],
};

const ACTIVE_SLOT_STATUSES = ['Pending', 'Confirmed', 'Accepted', 'Assigned', 'In Progress'];

/**
 * Validate whether transitioning a booking from currentStatus to nextStatus is permitted.
 */
const isValidStatusTransition = (currentStatus, nextStatus) => {
  if (currentStatus === nextStatus) {
    return true;
  }
  const allowed = ALLOWED_TRANSITIONS[currentStatus] || [];
  return allowed.includes(nextStatus);
};

/**
 * Check whether a user role is permitted to set a given booking status.
 */
const canRoleSetStatus = (role, nextStatus) => {
  if (role === 'admin') {
    return true;
  }
  if (role === 'provider') {
    return ['Accepted', 'In Progress', 'Completed', 'Rejected'].includes(nextStatus);
  }
  if (role === 'customer') {
    return nextStatus === 'Cancelled';
  }
  return false;
};

module.exports = {
  ALLOWED_TRANSITIONS,
  ACTIVE_SLOT_STATUSES,
  isValidStatusTransition,
  canRoleSetStatus,
};

