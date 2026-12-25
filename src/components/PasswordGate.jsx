import { useState } from 'react';
import logo from '../assets/logo.png';
import heroImage from '../assets/hero-court.jpg';

// SHA-256 of the lower-cased access password. Only the hash is kept here,
// so the password itself is not readable in the code.
const PASSWORD_HASH = '0055276560b3d28ba387eba431cb1257dccbb3dd9d36cbc679d4506f909485fe';
const STORAGE_KEY = 'sfl-unlocked-v2';

async function sha256(text) {
  const bytes = new TextEncoder().encode(text);
  const digest = await crypto.subtle.digest('SHA-256', bytes);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

export function isUnlocked() {
  try {
    return sessionStorage.getItem(STORAGE_KEY) === 'true';
  } catch {
    return false;
  }
}

export default function PasswordGate({ onUnlock }) {
  const [value, setValue] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    let hash = '';
    try {
      hash = await sha256(value.trim().toLowerCase());
    } catch {
      hash = '';
    }
    if (hash === PASSWORD_HASH) {
      try {
        sessionStorage.setItem(STORAGE_KEY, 'true');
      } catch {
        /* ignore storage failures, still unlock for this session */
      }
      setError('');
      onUnlock();
    } else {
      setError('Incorrect password. Please try again.');
      setValue('');
    }
  };

  return (
    <div className="gate-shell">
      <div className="gate-bg" style={{ '--hero-image': `url(${heroImage})` }} />
      <div className="gate-card">
        <img src={logo} alt="" className="gate-crest" />
        <h1 className="gate-title">Sports at LUMS</h1>
        <p className="gate-subtitle">Enter the access password to continue</p>
        <form className="gate-form" onSubmit={handleSubmit}>
          <input
            type="password"
            className="gate-input"
            placeholder="Password"
            value={value}
            onChange={(e) => setValue(e.target.value)}
            autoFocus
            autoComplete="off"
          />
          <p className="gate-error">{error}</p>
          <button type="submit" className="gate-submit">
            Unlock
          </button>
        </form>
      </div>
    </div>
  );
}
