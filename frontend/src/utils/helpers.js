export const formatDate = (date, options = {}) => {
  if (!date) return 'TBD';
  return new Date(date).toLocaleDateString('en-IN', {
    day: 'numeric', month: 'short', year: 'numeric',
    ...options,
  });
};

export const formatFee = (fee) => {
  if (!fee || fee === 0) return 'FREE';
  return `₹${fee.toLocaleString('en-IN')}`;
};

export const formatNumber = (n) => {
  if (!n) return '0';
  return n.toLocaleString('en-IN');
};

export const getInitials = (name = '') =>
  name.split(' ').map((w) => w[0]).join('').slice(0, 2).toUpperCase();

export const truncate = (str = '', max = 120) =>
  str.length > max ? str.slice(0, max) + '...' : str;

export const getCategoryColor = (category) => {
  const map = {
    Technology: { bg: '#dbeafe', text: '#1d4ed8' },
    Coding: { bg: '#ede9fe', text: '#6d28d9' },
    'Data Science': { bg: '#fce7f3', text: '#be185d' },
    'Arts & Culture': { bg: '#fef3c7', text: '#b45309' },
    Sports: { bg: '#dcfce7', text: '#15803d' },
    Management: { bg: '#e0f2fe', text: '#0369a1' },
    Design: { bg: '#fdf4ff', text: '#86198f' },
    Robotics: { bg: '#fff7ed', text: '#c2410c' },
    Finance: { bg: '#f0fdf4', text: '#166534' },
    Other: { bg: '#f1f5f9', text: '#475569' },
  };
  return map[category] || map.Other;
};

export const getEventTypeColor = (type) => {
  const map = {
    Technical: { bg: '#dbeafe', text: '#1d4ed8' },
    Cultural: { bg: '#fef3c7', text: '#b45309' },
    Sports: { bg: '#dcfce7', text: '#15803d' },
    Hackathon: { bg: '#ede9fe', text: '#6d28d9' },
    Competition: { bg: '#fee2e2', text: '#b91c1c' },
    Workshop: { bg: '#e0f2fe', text: '#0369a1' },
    Seminar: { bg: '#f0fdf4', text: '#166534' },
    Other: { bg: '#f1f5f9', text: '#475569' },
  };
  return map[type] || map.Other;
};

export const getPosterGradient = (id = '') => {
  const gradients = [
    'linear-gradient(135deg, #1a237e, #7c3aed)',
    'linear-gradient(135deg, #0d47a1, #00acc1)',
    'linear-gradient(135deg, #4a148c, #e91e63)',
    'linear-gradient(135deg, #1b5e20, #43a047)',
    'linear-gradient(135deg, #bf360c, #ff7043)',
    'linear-gradient(135deg, #006064, #00bcd4)',
    'linear-gradient(135deg, #880e4f, #e91e63)',
    'linear-gradient(135deg, #33691e, #8bc34a)',
  ];
  const idx = id.charCodeAt(id.length - 1) % gradients.length;
  return gradients[idx];
};

export const CATEGORIES = [
  'Technology', 'Coding', 'Data Science', 'Arts & Culture',
  'Sports', 'Management', 'Design', 'Robotics', 'Finance', 'Other',
];

export const EVENT_TYPES = [
  'Technical', 'Cultural', 'Sports', 'Hackathon',
  'Competition', 'Workshop', 'Seminar', 'Other',
];
