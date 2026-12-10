import { useEffect, useRef, useState } from 'react';
import { Link, Route, Routes, useLocation, useNavigate } from 'react-router-dom';

const API_BASE = '/api/v1';
const EMPTY_PROFILE = { name: '', email: '', bio: '', timezone: 'Asia/Kolkata' };

async function apiRequest(path, options = {}) {
  const response = await fetch(`${API_BASE}${path}`, {
    credentials: 'include',
    ...options,
    headers: {
      ...(options.body instanceof FormData ? {} : { 'Content-Type': 'application/json' }),
      ...options.headers,
    },
  });

  const payload = response.status === 204 ? null : await response.json().catch(() => null);
  if (!response.ok) {
    throw new Error(payload?.message || payload?.error || `Request failed (${response.status})`);
  }
  return payload?.data ?? payload?.user ?? payload;
}

function Home() {
  return (
    <main className="shell">
      <nav className="nav"><Link className="brand" to="/">◈ DevFlow</Link><span className="nav-note">Team workspace</span></nav>
      <section className="hero">
        <p className="eyebrow">COLLABORATE · PLAN · DELIVER</p>
        <h1>Make teamwork<br /><span>flow naturally.</span></h1>
        <p className="intro">A shared workspace for projects, tasks and teams. Built collaboratively by our student engineering team.</p>
        <div className="actions"><a className="primary" href="https://github.com/rajan9test/DevFlow-Collaborative-Project-Management-Platform/issues">Explore student issues</a><Link className="secondary" to="/settings/profile">Open profile settings</Link></div>
      </section>
      <section className="cards"><article><b>01 / PLAN</b><h2>Organize projects</h2><p>Bring work, people and priorities into one place.</p></article><article><b>02 / TRACK</b><h2>Move work forward</h2><p>Break projects into actionable tasks and milestones.</p></article><article><b>03 / LEARN</b><h2>Build together</h2><p>Practice real GitHub collaboration through student-owned issues.</p></article></section>
      <footer>DevFlow · Collaborative Project Management Platform</footer>
    </main>
  );
}

function ProfileSettings() {
  const [profile, setProfile] = useState(EMPTY_PROFILE);
  const [initialProfile, setInitialProfile] = useState(EMPTY_PROFILE);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [errors, setErrors] = useState({});
  const [notice, setNotice] = useState({ type: '', message: '' });
  const [avatarUrl, setAvatarUrl] = useState('');
  const fileRef = useRef(null);
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    let active = true;
    async function loadProfile() {
      setLoading(true);
      setNotice({ type: '', message: '' });
      try {
        const data = await apiRequest('/users/me');
        const next = {
          name: data?.name ?? '',
          email: data?.email ?? '',
          bio: data?.bio ?? '',
          timezone: data?.timezone ?? 'Asia/Kolkata',
        };
        if (active) {
          setProfile(next);
          setInitialProfile(next);
          setAvatarUrl(data?.avatarUrl ?? data?.avatar_url ?? '');
        }
      } catch (error) {
        if (active) setNotice({ type: 'error', message: `We couldn't load your profile. ${error.message}` });
      } finally {
        if (active) setLoading(false);
      }
    }
    loadProfile();
    return () => { active = false; };
  }, []);

  const changed = Object.keys(profile).some((key) => profile[key] !== initialProfile[key]);

  function validate() {
    const next = {};
    if (!profile.name.trim()) next.name = 'Name is required.';
    else if (profile.name.trim().length > 80) next.name = 'Name must be 80 characters or fewer.';
    if (!profile.email.trim()) next.email = 'Email is required.';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(profile.email)) next.email = 'Enter a valid email address.';
    if (profile.bio.length > 240) next.bio = 'Bio must be 240 characters or fewer.';
    setErrors(next);
    return Object.keys(next).length === 0;
  }

  function updateField(event) {
    const { name, value } = event.target;
    setProfile((current) => ({ ...current, [name]: value }));
    setErrors((current) => ({ ...current, [name]: '' }));
    setNotice({ type: '', message: '' });
  }

  async function saveProfile(event) {
    event.preventDefault();
    if (saving || !validate()) return;
    setSaving(true);
    setNotice({ type: '', message: '' });
    try {
      const saved = await apiRequest('/users/me', {
        method: 'PATCH',
        body: JSON.stringify({ name: profile.name.trim(), email: profile.email.trim(), bio: profile.bio.trim(), timezone: profile.timezone }),
      });
      const next = { ...profile, ...saved, name: saved?.name ?? profile.name.trim(), email: saved?.email ?? profile.email.trim() };
      setProfile(next);
      setInitialProfile(next);
      setNotice({ type: 'success', message: 'Your profile has been saved.' });
    } catch (error) {
      setNotice({ type: 'error', message: `Your changes couldn't be saved. ${error.message}` });
    } finally {
      setSaving(false);
    }
  }

  function cancelChanges() {
    setProfile(initialProfile);
    setErrors({});
    setNotice({ type: '', message: '' });
  }

  async function uploadAvatar(event) {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      setNotice({ type: 'error', message: 'Choose a JPG, PNG, or WEBP image.' });
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setNotice({ type: 'error', message: 'The image must be 5 MB or smaller.' });
      return;
    }
    setUploading(true);
    setNotice({ type: '', message: '' });
    try {
      const body = new FormData();
      body.append('avatar', file);
      const result = await apiRequest('/users/me/avatar', { method: 'POST', body });
      if (result?.avatarUrl || result?.avatar_url) setAvatarUrl(result.avatarUrl ?? result.avatar_url);
      setNotice({ type: 'success', message: 'Profile photo uploaded successfully.' });
    } catch (error) {
      setNotice({ type: 'error', message: `Photo upload failed. ${error.message}` });
    } finally {
      setUploading(false);
    }
  }

  return (
    <main className="settings-shell">
      <header className="settings-topbar">
        <Link className="brand" to="/">◈ DevFlow</Link>
        <div className="topbar-right"><span className="nav-note">Account workspace</span><Link className="back-link" to="/">Back to home</Link></div>
      </header>
      <div className="settings-layout">
        <aside className="settings-sidebar">
          <p className="sidebar-label">SETTINGS</p>
          <button className="side-link active" type="button"><span>◉</span> Profile</button>
          <button className="side-link" type="button" disabled title="Not included in this issue"><span>⚙</span> Preferences</button>
          <div className="sidebar-help"><strong>Profile settings</strong><p>Manage the personal information shown to your teammates.</p></div>
        </aside>
        <section className="settings-content">
          <div className="page-heading"><div><p className="eyebrow">YOUR ACCOUNT</p><h1>Profile settings</h1><p>Update your personal details and profile photo.</p></div><span className="status-pill"><i /> Account active</span></div>
          {notice.message && <div className={`notice ${notice.type}`} role={notice.type === 'error' ? 'alert' : 'status'}>{notice.message}</div>}
          <section className="panel avatar-panel">
            <div className="panel-title"><div><h2>Profile photo</h2><p>Choose a photo that teammates will recognize.</p></div></div>
            <div className="avatar-row">
              <div className="avatar-preview">{avatarUrl ? <img src={avatarUrl} alt="Your profile" /> : <span>{profile.name.trim().charAt(0).toUpperCase() || '?'}</span>}</div>
              <div className="avatar-actions"><button className="button secondary-button" type="button" onClick={() => fileRef.current?.click()} disabled={uploading || loading}>{uploading ? 'Uploading…' : 'Upload photo'}</button><p>JPG, PNG or WEBP. Maximum size 5 MB.</p><input ref={fileRef} className="visually-hidden" type="file" accept="image/jpeg,image/png,image/webp" onChange={uploadAvatar} aria-label="Choose profile photo" /></div>
            </div>
          </section>
          <form className="panel profile-form" onSubmit={saveProfile} noValidate>
            <div className="panel-title"><div><h2>Personal information</h2><p>Keep your account details up to date.</p></div></div>
            {loading ? <div className="loading-state"><span className="spinner" /> Loading your profile…</div> : (
              <>
                <div className="form-grid">
                  <label className="field"><span>Full name <b>*</b></span><input name="name" value={profile.name} onChange={updateField} placeholder="Your full name" autoComplete="name" aria-invalid={Boolean(errors.name)} aria-describedby={errors.name ? 'name-error' : undefined} />{errors.name && <small id="name-error" className="field-error">{errors.name}</small>}</label>
                  <label className="field"><span>Email address <b>*</b></span><input name="email" type="email" value={profile.email} onChange={updateField} placeholder="you@example.com" autoComplete="email" aria-invalid={Boolean(errors.email)} aria-describedby={errors.email ? 'email-error' : undefined} />{errors.email && <small id="email-error" className="field-error">{errors.email}</small>}</label>
                  <label className="field full-field"><span>About me</span><textarea name="bio" value={profile.bio} onChange={updateField} rows="4" maxLength="240" placeholder="A little about yourself…" aria-invalid={Boolean(errors.bio)} />{errors.bio && <small className="field-error">{errors.bio}</small>}<small className="field-hint">{profile.bio.length}/240 characters</small></label>
                  <label className="field full-field"><span>Time zone</span><select name="timezone" value={profile.timezone} onChange={updateField}><option value="Asia/Kolkata">India Standard Time (UTC+05:30)</option><option value="UTC">Coordinated Universal Time (UTC)</option><option value="America/New_York">Eastern Time</option><option value="Europe/London">London</option><option value="Asia/Singapore">Singapore</option></select></label>
                </div>
                <div className="form-footer"><span className="required-note">* Required fields</span><div className="form-actions"><button className="button secondary-button" type="button" onClick={cancelChanges} disabled={!changed || saving}>Cancel</button><button className="button primary-button" type="submit" disabled={!changed || saving}>{saving ? <><span className="button-spinner" /> Saving…</> : 'Save changes'}</button></div></div>
              </>
            )}
          </form>
          <section className="panel account-panel"><div><h2>Account status</h2><p>Your account is active and ready to use.</p></div><span className="status-pill"><i /> Active</span></section>
          <p className="security-note">For your security, sensitive actions such as changing your password or deleting your account are kept separate from profile editing.</p>
        </section>
      </div>
    </main>
  );
}

export default function App() {
  return <Routes><Route path="/" element={<Home />} /><Route path="/settings/profile" element={<ProfileSettings />} /><Route path="*" element={<Home />} /></Routes>;
}
