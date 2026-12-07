import { useEffect, useState } from 'react';
import { pictureUrl } from '../api/client';

// Shows the stored profile picture, or initials when there is none (or it fails to load)
export default function Avatar({ employee, src, size = 40, className = '' }) {
  const [failed, setFailed] = useState(false);
  const url = src || pictureUrl(employee?.profile_picture);
  const initials = `${employee?.first_name?.[0] || ''}${employee?.last_name?.[0] || ''}`.toUpperCase() || '?';
  const name = `${employee?.first_name || ''} ${employee?.last_name || ''}`.trim();

  useEffect(() => setFailed(false), [url]);

  if (!url || failed) {
    return (
      <span
        className={`avatar-placeholder ${className}`}
        style={{ width: size, height: size, fontSize: size * 0.38 }}
        role="img"
        aria-label={name ? `No photo for ${name}` : 'No photo'}
      >
        {initials}
      </span>
    );
  }

  return (
    <img
      src={url}
      alt={name ? `Photo of ${name}` : 'Profile photo'}
      width={size}
      height={size}
      className={`avatar ${className}`}
      onError={() => setFailed(true)}
    />
  );
}
