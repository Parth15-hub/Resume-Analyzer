import React from 'react';

const ErrorMessage = ({ message, onClose }) => {
  if (!message) return null;

  return (
    <div style={styles.container}>
      <div style={styles.content}>
        <span style={styles.icon}>⚠️</span>
        <p style={styles.message}>{message}</p>
      </div>
      {onClose && (
        <button style={styles.closeBtn} onClick={onClose} aria-label="Close error">
          ✕
        </button>
      )}
    </div>
  );
};

const styles = {
  container: {
    marginTop: '20px',
    padding: '16px 20px',
    background: 'rgba(255, 68, 68, 0.1)',
    border: '1px solid var(--accent-red)',
    borderRadius: '12px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: '12px',
    animation: 'slideIn 0.3s ease-out',
  },
  content: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    flex: 1,
  },
  icon: {
    fontSize: '1.5rem',
    flexShrink: 0,
  },
  message: {
    color: 'var(--accent-red)',
    fontSize: '0.95rem',
    margin: 0,
    lineHeight: 1.5,
  },
  closeBtn: {
    background: 'transparent',
    border: 'none',
    color: 'var(--accent-red)',
    fontSize: '1.2rem',
    cursor: 'pointer',
    padding: '4px 8px',
    borderRadius: '4px',
    transition: 'background 0.2s ease',
    flexShrink: 0,
  },
};

export default ErrorMessage;