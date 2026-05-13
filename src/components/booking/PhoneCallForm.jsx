import { useState } from 'react';

function detectTimezone() {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone;
  } catch {
    return 'UTC';
  }
}

const inputClass =
  'w-full font-sans text-sm text-frosted bg-transparent rounded-sm px-4 py-3 outline-none transition-colors duration-150 placeholder:text-cadet/40';
const inputStyle = { border: '1px solid rgba(224,234,238,0.18)', background: 'rgba(224,234,238,0.03)' };
const inputFocusStyle = { borderColor: 'rgba(224,234,238,0.45)' };

function FocusInput({ id, label, ...inputProps }) {
  const [focused, setFocused] = useState(false);
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="font-sans text-xs text-cadet/70 tracking-wide">
        {label}
      </label>
      <input
        id={id}
        className={inputClass}
        style={focused ? { ...inputStyle, ...inputFocusStyle } : inputStyle}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        {...inputProps}
      />
    </div>
  );
}

export function PhoneCallForm() {
  const [fields, setFields] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    preferredTime: '',
    timezone: detectTimezone(),
  });
  const [status, setStatus] = useState('idle'); // idle | submitting | success | error
  const [errorMsg, setErrorMsg] = useState('');

  function set(key, value) {
    setFields((prev) => ({ ...prev, [key]: value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setStatus('submitting');
    setErrorMsg('');

    try {
      const res = await fetch('/api/create-lead', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(fields),
      });

      const data = await res.json().catch(() => ({}));

      // DUPLICATE_DATA means lead already exists in Zoho — treat as success
      const isDuplicate = data?.data?.[0]?.code === 'DUPLICATE_DATA';
      if (!res.ok && !isDuplicate) {
        throw new Error(data.error || 'Submission failed');
      }

      setStatus('success');
    } catch (err) {
      setErrorMsg(err.message || 'Something went wrong. Please try again.');
      setStatus('error');
    }
  }

  if (status === 'success') {
    return (
      <div className="w-full rounded-sm border border-cadet/15 overflow-hidden">
        <div className="px-8 py-10 text-center">
          <div
            className="w-10 h-10 rounded-full flex items-center justify-center mx-auto mb-5"
            style={{ border: '1px solid rgba(224,234,238,0.25)', background: 'rgba(224,234,238,0.06)' }}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="20 6 9 17 4 12" />
            </svg>
          </div>
          <h3 className="font-monument text-frosted text-base mb-2" style={{ fontWeight: 400 }}>
            We'll be in touch shortly.
          </h3>
          <p className="font-sans text-sm text-cadet/80 leading-relaxed max-w-[320px] mx-auto">
            Your details have been received. An adviser will call you at your preferred time.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full rounded-sm border border-cadet/15 overflow-hidden">
      {/* Header */}
      <div
        className="px-8 py-6 border-b border-cadet/10"
        style={{ background: 'rgba(157,180,192,0.04)' }}
      >
        <p className="label-eyebrow text-cadet/78 mb-3">Phone call request</p>
        <h3
          className="font-monument text-frosted text-base leading-snug mb-2"
          style={{ fontWeight: 400 }}
        >
          Leave your details and we'll call you.
        </h3>
        <p className="font-sans text-cadet/78 text-sm leading-relaxed">
          Enter your number and preferred time — an adviser will call you directly.
        </p>
      </div>

      {/* Form */}
      <form onSubmit={handleSubmit} noValidate>
        <div className="px-8 py-6 border-b border-cadet/10">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
            <FocusInput
              id="firstName"
              label="First name"
              type="text"
              placeholder="Jane"
              value={fields.firstName}
              onChange={(e) => set('firstName', e.target.value)}
            />
            <FocusInput
              id="lastName"
              label="Last name *"
              type="text"
              placeholder="Smith"
              required
              value={fields.lastName}
              onChange={(e) => set('lastName', e.target.value)}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
            <FocusInput
              id="email"
              label="Email address *"
              type="email"
              placeholder="jane@example.com"
              required
              value={fields.email}
              onChange={(e) => set('email', e.target.value)}
            />
            <FocusInput
              id="phone"
              label="Phone number *"
              type="tel"
              placeholder="+44 7700 900000"
              required
              value={fields.phone}
              onChange={(e) => set('phone', e.target.value)}
            />
          </div>

          {/* Preferred time */}
          <div className="flex flex-col gap-1.5 mb-4">
            <span className="font-sans text-xs text-cadet/70 tracking-wide">
              Preferred call time
            </span>
            <div className="flex gap-3">
              {['Morning', 'Afternoon'].map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => set('preferredTime', t)}
                  className={`flex-1 font-sans text-sm py-3 rounded-sm border transition-all duration-150 ${
                    fields.preferredTime === t
                      ? 'border-cadet/55 bg-cadet/8 text-frosted'
                      : 'border-cadet/15 text-cadet/70 hover:border-cadet/35'
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>

          {/* Timezone (auto-detected, read-only display) */}
          <div className="flex flex-col gap-1.5">
            <span className="font-sans text-xs text-cadet/70 tracking-wide">
              Your timezone (auto-detected)
            </span>
            <p
              className="font-sans text-sm text-cadet/80 px-4 py-3 rounded-sm"
              style={{ border: '1px solid rgba(224,234,238,0.10)', background: 'rgba(224,234,238,0.02)' }}
            >
              {fields.timezone}
            </p>
          </div>
        </div>

        {/* Submit */}
        <div className="px-8 py-6">
          {status === 'error' && (
            <p className="font-sans text-sm text-red-400/90 mb-4">{errorMsg}</p>
          )}
          <button
            type="submit"
            disabled={status === 'submitting'}
            className="flex items-center gap-2.5 font-sans text-sm px-7 py-3.5 rounded-sm border border-cadet/50 text-cadet hover:bg-cadet hover:text-night hover:border-cadet active:scale-[0.98] transition-all duration-150 disabled:opacity-40 disabled:cursor-not-allowed"
          >
            {status === 'submitting' ? (
              <>
                <span className="w-3.5 h-3.5 rounded-full border border-cadet/60 border-t-transparent animate-spin" />
                Sending…
              </>
            ) : (
              <>
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M22 16.92v3a2 2 0 01-2.18 2 19.79 19.79 0 01-8.63-3.07A19.5 19.5 0 013.07 9.81 19.79 19.79 0 01.01 1.18 2 2 0 012 0h3a2 2 0 012 1.72c.127.96.361 1.903.7 2.81a2 2 0 01-.45 2.11L6.09 7.91a16 16 0 006 6l1.27-1.27a2 2 0 012.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0122 16.92z" />
                </svg>
                Request a call
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}

export default PhoneCallForm;
