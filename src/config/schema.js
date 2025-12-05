'use strict';

const CONFIG_SCHEMA_VERSION = '2';

function buildSchema(overrides = {}) {
  return {
    $schema: 'http://json-schema.org/draft-07/schema#',
    type: 'object',
    required: ['schemaVersion', 'project', 'auth'],
    properties: {
      schemaVersion: {
        type: 'string',
        enum: [CONFIG_SCHEMA_VERSION],
        description: 'Must match current CONFIG_SCHEMA_VERSION.',
      },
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
      api: {
        type: 'object',
        properties: {
          baseUrl: { type: 'string', format: 'uri' },
          timeout: { type: 'integer', minimum: 100, maximum: 30000, default: 5000 },
          retries: { type: 'integer', minimum: 0, maximum: 5, default: 2 },
        },
        additionalProperties: false,
      },
    },
    additionalProperties: false,
    ...overrides,
  };
}

module.exports = { CONFIG_SCHEMA_VERSION, buildSchema };
