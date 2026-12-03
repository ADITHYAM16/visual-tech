export const fmtDate = (d) => new Date(d).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });

export const progressColor = (p) => p >= 80 ? '#20A77A' : p >= 50 ? '#6554E8' : p >= 30 ? '#F4A340' : '#E45B65';
