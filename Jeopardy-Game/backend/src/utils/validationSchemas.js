/**
 * Validation Schemas
 * Joi schemas for request validation
 */

const Joi = require('joi');

/**
 * Game creation/update schema
 */
const gameSchema = Joi.object({
    title: Joi.string().min(1).max(255).required(),
    description: Joi.string().max(1000).allow('', null),
    isActive: Joi.boolean(),
    isPublic: Joi.boolean(),
    categories: Joi.array().items(
        Joi.object({
            name: Joi.string().min(1).max(100).required(),
            questions: Joi.array().items(
                Joi.object({
                    clueText: Joi.string().min(1).max(1000).required(),
                    answer: Joi.string().min(1).max(500).required(),
                    pointValue: Joi.number().integer().positive().required(),
                    isDailyDouble: Joi.boolean(),
                })
            ),
        })
    ),
});

/**
 * Category creation schema
 */
const categorySchema = Joi.object({
    name: Joi.string().min(1).max(100).required(),
    displayOrder: Joi.number().integer().min(0),
});

/**
 * Question creation schema
 */
const questionSchema = Joi.object({
    clueText: Joi.string().min(1).max(1000).required(),
    answer: Joi.string().min(1).max(500).required(),
    pointValue: Joi.number().integer().positive().required(),
    isDailyDouble: Joi.boolean(),
});

/**
 * Session creation schema
 */
const sessionSchema = Joi.object({
    gameId: Joi.string().required(),
});

/**
 * Player creation schema
 */
const playerSchema = Joi.object({
    name: Joi.string().min(1).max(50).required(),
});

/**
 * Answer submission schema
 */
const answerSchema = Joi.object({
    playerId: Joi.string().required(),
    questionId: Joi.string().required(),
    isCorrect: Joi.boolean().required(),
    response: Joi.string().max(500).allow('', null),
});

/**
 * Auth schemas
 */
const registerSchema = Joi.object({
    email: Joi.string().email().required(),
    username: Joi.string().min(3).max(30).pattern(/^[a-zA-Z0-9_]+$/).required(),
    password: Joi.string().min(6).max(100).required(),
});

const loginSchema = Joi.object({
    emailOrUsername: Joi.string().required(),
    password: Joi.string().required(),
});

module.exports = {
    gameSchema,
    categorySchema,
    questionSchema,
    sessionSchema,
    playerSchema,
    answerSchema,
    registerSchema,
    loginSchema,
};
