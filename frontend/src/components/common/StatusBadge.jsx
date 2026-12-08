export default function StatusBadge({ status }) {
  const map = {
    PUBLISHED: { label: 'Published', cls: 'badge-success' },
    DRAFT: { label: 'Draft', cls: 'badge-neutral' },
    CLOSED: { label: 'Closed', cls: 'badge-warning' },
    CANCELLED: { label: 'Cancelled', cls: 'badge-danger' },
    TAKEN_DOWN: { label: 'Taken Down', cls: 'badge-danger' },
    CONFIRMED: { label: 'Confirmed', cls: 'badge-success' },
    ACTIVE: { label: 'Active', cls: 'badge-success' },
    INACTIVE: { label: 'Inactive', cls: 'badge-danger' },
  };
  const info = map[status] || { label: status, cls: 'badge-neutral' };
  return <span className={`badge ${info.cls}`}>{info.label}</span>;
}
