import test from 'node:test';
import assert from 'node:assert/strict';
import { validateAvatar, validateProfile } from './profileValidation.js';

test('accepts a valid profile', () => {
  assert.deepEqual(validateProfile({ name: 'Asha Patel', email: 'asha@example.com', bio: 'Hello' }), {});
});

test('requires a name and email', () => {
  assert.deepEqual(validateProfile({ name: ' ', email: '' }), {
    name: 'Name is required.',
    email: 'Email is required.',
  });
});

test('rejects malformed email and overlong fields', () => {
  const errors = validateProfile({ name: 'x'.repeat(81), email: 'not-an-email', bio: 'x'.repeat(241) });
  assert.equal(errors.name, 'Name must be 80 characters or fewer.');
  assert.equal(errors.email, 'Enter a valid email address.');
  assert.equal(errors.bio, 'Bio must be 240 characters or fewer.');
});

test('accepts supported avatar formats within the size limit', () => {
  assert.equal(validateAvatar({ type: 'image/png', size: 1024 }), '');
});

test('rejects unsupported avatar formats and oversized files', () => {
  assert.match(validateAvatar({ type: 'image/gif', size: 1024 }), /JPG, PNG, or WEBP/);
  assert.match(validateAvatar({ type: 'image/jpeg', size: 5 * 1024 * 1024 + 1 }), /5 MB/);
});
