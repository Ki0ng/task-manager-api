/**
 * Task Validation Schema
 */
const taskValidator = {
  create: {
    title: {
      type: 'string',
      required: true,
      minLength: 1,
      maxLength: 255
    },
    description: {
      type: 'string',
      required: false,
      maxLength: 1000
    },
    priority: {
      type: 'string',
      required: true,
      enum: ['low', 'medium', 'high']
    },
    deadline: {
      type: 'string',
      required: false,
      format: 'date-time'
    },
    groupId: {
      type: 'string',
      required: false
    }
  },

  update: {
    title: {
      type: 'string',
      required: false,
      minLength: 1,
      maxLength: 255
    },
    description: {
      type: 'string',
      required: false,
      maxLength: 1000
    },
    status: {
      type: 'string',
      required: false,
      enum: ['todo', 'doing', 'done']
    },
    priority: {
      type: 'string',
      required: false,
      enum: ['low', 'medium', 'high']
    },
    deadline: {
      type: 'string',
      required: false,
      format: 'date-time'
    },
    groupId: {
      type: 'string',
      required: false
    }
  }
};

/**
 * Validate task data
 */
const validateTask = (data, type = 'create') => {
  const schema = taskValidator[type];
  const errors = [];

  Object.keys(schema).forEach(field => {
    const rules = schema[field];
    const value = data[field];

    // Required validation
    if (rules.required && (value === undefined || value === null || value === '')) {
      errors.push(`${field} is required`);
      return;
    }

    // Skip validation if field is not provided and not required
    if (value === undefined && !rules.required) {
      return;
    }

    // Type validation
    if (rules.type && typeof value !== rules.type) {
      errors.push(`${field} must be of type ${rules.type}`);
      return;
    }

    // String validations
    if (typeof value === 'string') {
      if (rules.minLength && value.length < rules.minLength) {
        errors.push(`${field} must be at least ${rules.minLength} characters long`);
      }
      if (rules.maxLength && value.length > rules.maxLength) {
        errors.push(`${field} must not exceed ${rules.maxLength} characters`);
      }
    }

    // Enum validation
    if (rules.enum && !rules.enum.includes(value)) {
      errors.push(`${field} must be one of: ${rules.enum.join(', ')}`);
    }
  });

  return errors;
};

module.exports = {
  validateTask,
  taskValidator
};
