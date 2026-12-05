import React, { useState } from 'react';

interface PasswordGateProps {
  onUnlock: () => void;
}

const PASSWORD = 'RememberWhenPeopleInTheir20sWereAdults';

export const PasswordGate: React.FC<PasswordGateProps> = ({ onUnlock }) => {
  const [value, setValue] = useState('');
  const [error, setError] = useState('');

  const submit = (e?: React.FormEvent) => {
    e?.preventDefault();
    if (value === PASSWORD) {
      setError('');
      onUnlock();
      return;
    }
    setError('Neteisingas slaptažodis');
  };

  return (
    <div
      style={{
        position: 'relative',
        zIndex: 30,
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '24px',
      }}
    >
      <form
        onSubmit={submit}
        className="krillion-box"
        style={{
          width: '100%',
          maxWidth: '460px',
          padding: '24px',
          display: 'flex',
          flexDirection: 'column',
          gap: '14px',
        }}
      >
        <div>
          <p
            className="font-mono"
            style={{ margin: '0 0 8px', color: 'var(--cyan)', fontSize: '11px', letterSpacing: '0.16em' }}
          >
            PRIVATE ACCESS
          </p>
          <h2 className="krillion-title" style={{ margin: 0, fontSize: '32px', lineHeight: 1.1 }}>
            MAKRO
          </h2>
          <p style={{ margin: '10px 0 0', color: 'var(--text-muted)', fontSize: '13px', lineHeight: 1.5 }}>
            Įvesk slaptažodį pirmam prisijungimui.
          </p>
        </div>

        <input
          type="password"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          placeholder="Slaptažodis"
          autoFocus
          className="font-mono"
          style={{
            width: '100%',
            padding: '13px 14px',
            background: '#071320',
            border: `1px solid ${error ? 'var(--pink)' : 'rgba(56, 217, 245, 0.45)'}`,
            color: '#fff',
            fontSize: '14px',
            outline: 'none',
          }}
        />

        {error && (
          <div className="font-mono" style={{ color: 'var(--pink)', fontSize: '12px' }}>
            {error}
          </div>
        )}

        <button
          type="submit"
          className="krillion-btn"
          style={{ padding: '13px 16px', fontSize: '12px', fontWeight: 700, letterSpacing: '0.14em' }}
        >
          ĮEITI
        </button>
      </form>
    </div>
  );
};
