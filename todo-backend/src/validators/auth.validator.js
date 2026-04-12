const authValidator = {
  register: {
    email: {
      type: 'string',
      required: true,
      format: 'email'
    },
    password: {
      type: 'string',
      required: true,
      minLength: 6,
      maxLength: 128
    },
    name: {
      type: 'string',
      required: true,
      minLength: 1,
      maxLength: 100
    }
  },

  login: {
    email: {
      type: 'string',
      required: true,
      format: 'email'
    },
    password: {
      type: 'string',
      required: true
    }
  },

  googleAuth: {
    id: {
      type: 'string',
      required: true
    },
    email: {
      type: 'string',
      required: true,
      format: 'email'
    },
    name: {
      type: 'string',
      required: true,
      minLength: 1,
      maxLength: 100
    },
    avatar: {
      type: 'string',
      required: false
    }
  }
};

const isValidEmail = (email) => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

const validateAuth = (data, type = 'login') => {
  const schema = authValidator[type];
  const errors = [];

  Object.keys(schema).forEach(field => {
    const rules = schema[field];
    const value = data[field];

    if (rules.required && (value === undefined || value === null || value === '')) {
      errors.push(`${field} is required`);
      return;
    }

    if (value === undefined && !rules.required) {
      return;
    }

    if (rules.type && typeof value !== rules.type) {
      errors.push(`${field} must be of type ${rules.type}`);
      return;
    }

    if (typeof value === 'string') {
      if (rules.minLength && value.length < rules.minLength) {
        errors.push(`${field} must be at least ${rules.minLength} characters long`);
      }
      if (rules.maxLength && value.length > rules.maxLength) {
        errors.push(`${field} must not exceed ${rules.maxLength} characters`);
      }
      if (rules.format === 'email' && !isValidEmail(value)) {
        errors.push(`${field} must be a valid email address`);
      }
    }
  });

  return errors;
};

module.exports = {
  validateAuth,
  authValidator,
  isValidEmail
};
