/**
 * ============================================
 * JWT UTILITIES - THE "DIGITAL ID CARD" SYSTEM
 * ============================================
 *
 * JWT = JSON Web Token. Think of it as a digital ID card that proves "you are who you say you are".
 *
 * WHY DO WE NEED JWT?
 * - HTTP is stateless (each request is independent)
 * - We need to know "who is making this request" without asking for password every time
 * - JWT lets users stay logged in across browser sessions
 *
 * HOW JWT WORKS:
 * 1. User logs in with email/password
 * 2. Server creates a JWT token containing user info
 * 3. Token is sent to browser and stored (localStorage/cookies)
 * 4. For every future request, browser sends token in "Authorization" header
 * 5. Server verifies token and knows which user is making the request
 *
 * JWT FORMAT: header.payload.signature
 * - header: Algorithm used (HS256)
 * - payload: User data (id, email, expires)
 * - signature: Digital signature proving token hasn't been tampered with
 *
 * SECURITY NOTES:
 * - JWT_SECRET must be kept absolutely secret (like a master key)
 * - Tokens expire (we set 7 days) so they can't be used forever
 * - If token is stolen, attacker has access until it expires
 */

/**
 * IMPORT JWT LIBRARY
 *
 * This is the npm package that does the actual JWT work.
 * We just call its functions - it handles the complex crypto.
 */
const jwt = require('jsonwebtoken');

/**
 * JWT SECRET KEY - THE MASTER KEY
 *
 * This is like the secret key that locks/unlocks our tokens.
 * Anyone with this key can create or verify JWT tokens.
 *
 * WHY FROM ENVIRONMENT VARIABLE?
 * - Security: Not hardcoded in source code
 * - Different keys for dev/staging/production
 * - Can change key to invalidate all existing tokens (emergency)
 *
 * SECURITY: Must be long, random, and secret!
 */
const JWT_SECRET = process.env.JWT_SECRET || 'your-super-secret-jwt-key-change-in-production';

/**
 * TOKEN EXPIRATION TIME
 *
 * How long should tokens work before they expire?
 * - Too short: Users have to login frequently (annoying)
 * - Too long: Stolen tokens are dangerous for longer
 *
 * '7d' = 7 days (common balance)
 * Can be changed per environment (dev vs prod)
 */
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '7d';

/**
 * GENERATE TOKEN - Create a new JWT for a user
 *
 * This is called after successful login or registration.
 * It creates a "digital ID card" that the user can use for future requests.
 *
 * WHAT GOES IN THE PAYLOAD?
 * - id: Primary key (most important for database lookups)
 * - email: For display and some business logic
 * - username: For display and friend lookups
 *
 * WHAT WE DON'T INCLUDE:
 * - Password: Never put sensitive data in JWT!
 * - avatarUrl: Can change, and JWT shouldn't contain mutable data
 * - createdAt: Not needed for authentication
 *
 * WHY MINIMAL PAYLOAD?
 * - JWT size: Smaller tokens are faster to send
 * - Security: Less data exposed if token is intercepted
 * - Immutability: JWT data shouldn't change during token lifetime
 */
const generateToken = (user) => {
    /**
     * CREATE PAYLOAD - The "user data" part of the JWT
     *
     * This becomes the "claims" - statements about who this user is.
     * Standard claims include: sub (subject), email, name, etc.
     */
    const payload = {
        id: user.id,           // Primary identifier for database queries
        email: user.email,     // User's email address
        username: user.username, // User's display name
    };

    /**
     * SIGN THE TOKEN - Create the actual JWT string
     *
     * jwt.sign() does the crypto magic:
     * 1. Creates header: {"alg": "HS256", "typ": "JWT"}
     * 2. Encodes payload as base64
     * 3. Creates signature using JWT_SECRET
     * 4. Returns "header.payload.signature"
     *
     * RESULT EXAMPLE: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6MTIzLCJlbWFpbCI6InVzZXJAZXhhbXBsZS5jb20iLCJ1c2VybmFtZSI6InVzZXIxMjMifQ.SIGNATURE"
     */
    return jwt.sign(payload, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN });
};

/**
 * Verify and decode a JWT token
 */
const verifyToken = (token) => {
    try {
        return jwt.verify(token, JWT_SECRET);
    } catch (error) {
        return null;
    }
};

/**
 * Extract token from Authorization header
 */
const extractToken = (authHeader) => {
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return null;
    }
    return authHeader.substring(7);
};

module.exports = {
    generateToken,
    verifyToken,
    extractToken,
    JWT_SECRET,
};

