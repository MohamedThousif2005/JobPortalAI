import { format, formatDistanceToNow, formatRelative } from 'date-fns';

export const formatters = {
  date: (date, formatStr = 'MMM d, yyyy') => {
    if (!date) return 'N/A';
    return format(new Date(date), formatStr);
  },

  dateTime: (date, formatStr = 'MMM d, yyyy HH:mm') => {
    if (!date) return 'N/A';
    return format(new Date(date), formatStr);
  },

  timeAgo: (date) => {
    if (!date) return 'N/A';
    return formatDistanceToNow(new Date(date), { addSuffix: true });
  },

  relativeDate: (date) => {
    if (!date) return 'N/A';
    return formatRelative(new Date(date), new Date());
  },

  currency: (amount, currency = 'USD') => {
    if (!amount) return 'N/A';
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currency
    }).format(amount);
  },

  number: (num, decimals = 0) => {
    if (!num) return '0';
    return num.toLocaleString('en-US', {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals
    });
  },

  percentage: (value, decimals = 0) => {
    if (!value) return '0%';
    return value.toFixed(decimals) + '%';
  },

  truncate: (text, length = 100, suffix = '...') => {
    if (!text) return '';
    if (text.length <= length) return text;
    return text.substring(0, length) + suffix;
  },

  capitalize: (text) => {
    if (!text) return '';
    return text.charAt(0).toUpperCase() + text.slice(1).toLowerCase();
  },

  titleCase: (text) => {
    if (!text) return '';
    return text.replace(/\w\S*/g, (word) => {
      return word.charAt(0).toUpperCase() + word.slice(1).toLowerCase();
    });
  },

  snakeToTitle: (text) => {
    if (!text) return '';
    return text
      .toLowerCase()
      .replace(/_/g, ' ')
      .replace(/\b\w/g, char => char.toUpperCase());
  },

  fileSize: (bytes) => {
    if (!bytes) return '0 B';
    const sizes = ['B', 'KB', 'MB', 'GB', 'TB'];
    const i = Math.floor(Math.log(bytes) / Math.log(1024));
    const size = bytes / Math.pow(1024, i);
    return size.toFixed(1) + ' ' + sizes[i];
  },

  slugify: (text) => {
    if (!text) return '';
    return text
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '');
  },

  pluralize: (count, singular, plural) => {
    if (count === 1) return singular;
    return plural || singular + 's';
  },

  getInitials: (name) => {
    if (!name) return '';
    return name
      .split(' ')
      .map(part => part[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  },

  formatJobLocation: (location) => {
    if (!location) return 'Remote';
    return location;
  },

  formatSalary: (min, max, currency = 'USD') => {
    if (!min && !max) return 'Not specified';
    if (min && !max) return formatters.currency(min, currency) + ' - Competitive';
    if (!min && max) return 'Up to ' + formatters.currency(max, currency);
    return formatters.currency(min, currency) + ' - ' + formatters.currency(max, currency);
  }
};

export default formatters;