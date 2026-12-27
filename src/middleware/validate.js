const Song = require('../models/song.model');
const HttpError = require('../utils/httpError');

// Validates the body with the model's rules and replaces it with the cleaned fields.
function validate({ partial = false } = {}) {
  return (req, res, next) => {
    const body = req.body ?? {};
    if (typeof body !== 'object' || Array.isArray(body)) {
      return next(new HttpError(400, 'Body must be a JSON object'));
    }

    const { errors, fields } = Song.validate(body, { partial });
    if (errors.length > 0) return next(new HttpError(400, 'Validation failed', errors));

    req.body = fields;
    next();
  };
}

module.exports = validate;
