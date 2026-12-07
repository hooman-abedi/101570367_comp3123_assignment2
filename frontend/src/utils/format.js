const currency = new Intl.NumberFormat('en-CA', { style: 'currency', currency: 'CAD', maximumFractionDigits: 2 });

export const formatSalary = (n) => (n === null || n === undefined || n === '' ? '—' : currency.format(Number(n)));

// Dates are stored as UTC midnight; format in UTC so the day never shifts by timezone
export const formatDate = (d) => {
  if (!d) return '—';
  const date = new Date(d);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleDateString('en-CA', { year: 'numeric', month: 'short', day: 'numeric', timeZone: 'UTC' });
};

export const formatDateTime = (d) => {
  if (!d) return '—';
  const date = new Date(d);
  return Number.isNaN(date.getTime()) ? '—' : date.toLocaleString('en-CA', { dateStyle: 'medium', timeStyle: 'short' });
};

// For <input type="date"> values
export const toDateInput = (d) => {
  if (!d) return '';
  const date = new Date(d);
  return Number.isNaN(date.getTime()) ? '' : date.toISOString().slice(0, 10);
};

export const fullName = (e) => `${e?.first_name || ''} ${e?.last_name || ''}`.trim();
