import { validationResult } from 'express-validator';

/**
 * Validates request schema and returns formatted 400 response on validation failure.
 */
export function validate(req, res, next) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    const formatted = errors.array().map((err) => ({
      field: err.path || err.param,
      message: err.msg,
      value: err.value,
    }));

    return res.status(400).json({
      success: false,
      message: formatted[0].message,
      errors: formatted,
    });
  }
  next();
}
