/**
 * Validation Middleware
 * Validates request body using Joi schemas
 */

const validate = (schema) => {
    return (req, res, next) => {
        const { error, value } = schema.validate(req.body, {
            abortEarly: false, // Return all errors, not just the first
            stripUnknown: true, // Remove unknown fields
        });

        if (error) {
            return res.status(400).json({
                success: false,
                error: 'Validation error',
                details: error.details.map(d => ({
                    field: d.path.join('.'),
                    message: d.message,
                })),
            });
        }

        // Replace req.body with validated value
        req.body = value;
        next();
    };
};

module.exports = validate;
