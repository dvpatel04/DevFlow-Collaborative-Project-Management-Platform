export function validateProfile(profile) {
  const errors = {};
  if (!profile.name.trim()) errors.name = 'Name is required.';
  else if (profile.name.trim().length > 80) errors.name = 'Name must be 80 characters or fewer.';
  if (!profile.email.trim()) errors.email = 'Email is required.';
  else if (!/^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/.test(profile.email.trim())) errors.email = 'Enter a valid email address.';
  if ((profile.bio ?? '').length > 240) errors.bio = 'Bio must be 240 characters or fewer.';
  return errors;
}

export function validateAvatar(file) {
  if (!file) return 'Choose an image to upload.';
  if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) return 'Choose a JPG, PNG, or WEBP image.';
  if (file.size > 5 * 1024 * 1024) return 'The image must be 5 MB or smaller.';
  return '';
}
