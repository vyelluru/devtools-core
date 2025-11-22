'use strict';

const CONFIG_SCHEMA_VERSION = '2';

function buildSchema(overrides = {}) {
  return {
    $schema: 'http://json-schema.org/draft-07/schema#',
    type: 'object',
    required: ['project', 'auth'],
    properties: {
      project: {
        type: 'object',
        required: ['name', 'team'],
        properties: {
          name: { type: 'string', minLength: 1 },
          team: { type: 'string', minLength: 1 },
          environment: {
            type: 'string',
            enum: ['development', 'staging', 'production'],
            default: 'development',
          },
        },
        additionalProperties: false,
      },
      auth: {
        type: 'object',
        required: ['provider'],
        properties: {
          provider: { type: 'string', enum: ['okta', 'internal'] },
          clientId: { type: 'string' },
          scopes: { type: 'array', items: { type: 'string' }, default: ['read'] },
        },
        additionalProperties: false,
      },
    },
    additionalProperties: false,
    ...overrides,
  };
}

module.exports = { CONFIG_SCHEMA_VERSION, buildSchema };
