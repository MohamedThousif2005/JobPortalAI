export const validators = {
  email: (value) => {
    const emailRegex = /^[A-Za-z0-9+_.-]+@(.+)$/;
    return emailRegex.test(value);
  },

  phone: (value) => {
    const phoneRegex = /^\+?[0-9]{10,15}$/;
    return phoneRegex.test(value);
  },

  password: (value) => {
    if (value.length < 8) return false;
    const hasDigit = /\d/.test(value);
    const hasLower = /[a-z]/.test(value);
    const hasUpper = /[A-Z]/.test(value);
    return hasDigit && hasLower && hasUpper;
  },

  url: (value) => {
    if (!value) return true;
    const urlRegex = /^(http|https):\/\/.*$/;
    return urlRegex.test(value);
  },

  required: (value) => {
    return value !== null && value !== undefined && value !== '';
  },

  minLength: (value, min) => {
    return value && value.length >= min;
  },

  maxLength: (value, max) => {
    return value && value.length <= max;
  },

  isNumber: (value) => {
    return !isNaN(value) && value !== '';
  },

  isPositive: (value) => {
    return value > 0;
  },

  isDate: (value) => {
    return value && !isNaN(Date.parse(value));
  },

  isFutureDate: (value) => {
    if (!value) return true;
    return new Date(value) > new Date();
  },

  isPastDate: (value) => {
    if (!value) return true;
    return new Date(value) < new Date();
  }
};

export const validateField = (rules, value) => {
  for (const rule of rules) {
    const { validator, message } = rule;
    if (!validator(value)) {
      return message;
    }
  }
  return null;
};

export const validateForm = (fields) => {
  const errors = {};
  let isValid = true;

  for (const [fieldName, fieldConfig] of Object.entries(fields)) {
    const { value, rules } = fieldConfig;
    const error = validateField(rules, value);
    if (error) {
      errors[fieldName] = error;
      isValid = false;
    }
  }

  return { isValid, errors };
};