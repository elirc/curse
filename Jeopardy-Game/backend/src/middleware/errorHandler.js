/**
 * Error Handler Middleware
 * Centralized error handling for the API
 */

const errorHandler = (err, req, res, next) => {
    console.error('Error:', err);

    // Prisma errors
    if (err.code) {
        switch (err.code) {
            case 'P2002':
                return res.status(409).json({
                    success: false,
                    error: 'A record with this value already exists',
                    details: err.meta?.target,
                });
            case 'P2025':
                return res.status(404).json({
                    success: false,
                    error: 'Record not found',
                });
            case 'P2003':
                return res.status(400).json({
                    success: false,
                    error: 'Foreign key constraint failed',
                });
        }
    }

    // Joi validation errors
    if (err.isJoi) {
        return res.status(400).json({
            success: false,
            error: 'Validation error',
            details: err.details.map(d => d.message),
        });
    }

    // Custom errors with status code
    if (err.statusCode) {
        return res.status(err.statusCode).json({
            success: false,
            error: err.message,
        });
    }

    // Default error response
    res.status(500).json({
        success: false,
        error: process.env.NODE_ENV === 'production'
            ? 'Internal server error'
            : err.message,
    });
};

module.exports = errorHandler;
