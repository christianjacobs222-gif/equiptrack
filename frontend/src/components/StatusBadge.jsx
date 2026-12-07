const labels = {
  CHECKED_OUT: 'Checked out',
  DECOMMISSIONED: 'Decommissioned',
  CONFIRMED: 'Confirmed',
  FULFILLED: 'Fulfilled',
  CANCELLED: 'Cancelled',
  EXPIRED: 'Expired',
  ACTIVE: 'Active',
  OVERDUE: 'Overdue',
  RETURNED: 'Returned',
  AVAILABLE: 'Available',
  RESERVED: 'Reserved',
  MAINTENANCE: 'Maintenance',
  ADMIN: 'Admin',
  USER: 'Standard',
};

export default function StatusBadge({ status }) {
  if (!status) return null;
  return <span className={`status-badge status-${status.toLowerCase()}`}>{labels[status] || status}</span>;
}

