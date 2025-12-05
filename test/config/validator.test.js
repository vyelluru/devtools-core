'use strict';

const { validateConfig } = require('../../src/config/validator');

const validConfig = {
  schemaVersion: '2',
  project: { name: 'my-service', team: 'platform' },
  auth: { provider: 'okta', clientId: 'abc123', scopes: ['read'] },
};

describe('validateConfig()', () => {
  it('returns valid=true for a well-formed config', () => {
    expect(validateConfig(validConfig).valid).toBe(true);
  });

  it('fails when schemaVersion is missing', () => {
    const { schemaVersion, ...rest } = validConfig;
    expect(validateConfig(rest).valid).toBe(false);
  });

  it('fails when schemaVersion is an old value', () => {
    expect(validateConfig({ ...validConfig, schemaVersion: '1' }).valid).toBe(false);
  });

  it('fails when auth.provider is not an allowed value', () => {
    const result = validateConfig({ ...validConfig, auth: { ...validConfig.auth, provider: 'github' } });
    expect(result.valid).toBe(false);
  });

  it('fails when project.name is empty', () => {
    expect(validateConfig({ ...validConfig, project: { ...validConfig.project, name: '' } }).valid).toBe(false);
  });

  it('allows optional api block with valid fields', () => {
    const result = validateConfig({ ...validConfig, api: { baseUrl: 'https://api.company.internal', timeout: 3000 } });
    expect(result.valid).toBe(true);
  });
});
