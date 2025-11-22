'use strict';

const Ajv = require('ajv');
const addFormats = require('ajv-formats');
const { buildSchema } = require('./schema');

const ajv = new Ajv({ allErrors: true });
addFormats(ajv);

function validateConfig(config) {
  const schema = buildSchema();
  const validate = ajv.compile(schema);
  const valid = validate(config);
  if (valid) return { valid: true, errors: [] };
  const errors = (validate.errors || []).map((e) => {
    const field = e.instancePath || e.schemaPath;
    return `${field}: ${e.message}`;
  });
  return { valid: false, errors };
}

function assertValidConfig(config) {
  const result = validateConfig(config);
  if (!result.valid) {
    const msg = ['Config validation failed:']
      .concat(result.errors.map((e) => `  - ${e}`))
      .join('\n');
    throw new Error(msg);
  }
}

module.exports = { validateConfig, assertValidConfig };
