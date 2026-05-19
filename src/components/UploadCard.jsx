import React, { useRef, useState } from 'react';
import { JOB_ROLES, ANALYSIS_OPTIONS } from '../utils/constants';
import { validateFile, formatFileSize } from '../utils/helpers';
import ErrorMessage from './ErrorMessage';

const UploadCard = ({
  file,
  setFile,
  jobRole,
  setJobRole,
  analysisOptions,
  setAnalysisOptions,
  onAnalyze,
  isAnalyzing,
  error,
  setError
}) => {
  const [dragActive, setDragActive] = useState(false);
  const fileInputRef = useRef(null);

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (isAnalyzing) return; // ✅ prevent drag while analyzing

    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (isAnalyzing) return; // ✅ prevent drop while analyzing

    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFile(e.dataTransfer.files[0]);
    }
  };

  const handleChange = (e) => {
    e.preventDefault();
    if (isAnalyzing) return; // ✅ prevent change while analyzing

    if (e.target.files && e.target.files[0]) {
      handleFile(e.target.files[0]);
    }
  };

  const handleFile = (selectedFile) => {
    const validation = validateFile(selectedFile);

    if (!validation.valid) {
      setError(validation.error);   // 🔥 ADD IT HERE
      return;
    }

    setError(null);  // clear previous error
    setFile(selectedFile);
  };

  const toggleOption = (option) => {
    if (isAnalyzing) return; // ✅ prevent toggling while analyzing
    setAnalysisOptions(prev => ({
      ...prev,
      [option]: !prev[option]
    }));
  };

  return (
    <div style={styles.glassCard}>
      <h2 style={styles.cardTitle}>Upload Resume</h2>

      <div
        style={{
          ...styles.uploadArea,
          ...(dragActive ? styles.uploadAreaActive : {}),
          ...(isAnalyzing ? styles.uploadAreaDisabled : {})
        }}
        onClick={() => {
          if (!isAnalyzing) fileInputRef.current?.click();
        }}
        onDragEnter={handleDrag}
        onDragLeave={handleDrag}
        onDragOver={handleDrag}
        onDrop={handleDrop}
      >
        <div style={styles.uploadIcon}>📄</div>
        <div style={styles.uploadText}>
          <h3 style={styles.uploadTextTitle}>
            {isAnalyzing ? 'Analyzing... Please wait' : 'Drop your resume here'}
          </h3>
          <p style={styles.uploadTextSubtitle}>
            or click to browse (PDF, DOC, DOCX • Max {formatFileSize(5 * 1024 * 1024)})
          </p>
        </div>

        <input
          ref={fileInputRef}
          type="file"
          style={styles.fileInput}
          accept=".pdf,.doc,.docx"
          onChange={handleChange}
          disabled={isAnalyzing}
        />
      </div>

      {error && <ErrorMessage message={error} onClose={() => setError(null)} />}

      {file && !error && (
        <div style={styles.fileInfo}>
          <div style={styles.fileInfoContent}>
            <div>
              <p style={styles.fileInfoText}>
                <span>✓</span>
                <span>{file.name}</span>
              </p>
              <p style={styles.fileSize}>{formatFileSize(file.size)}</p>
            </div>

            <button
              style={{
                ...styles.removeBtn,
                ...(isAnalyzing ? styles.removeBtnDisabled : {})
              }}
              onClick={() => {
                if (!isAnalyzing) setFile(null);
              }}
              disabled={isAnalyzing}
              aria-label="Remove file"
              title={isAnalyzing ? "Can't remove while analyzing" : "Remove file"}
            >
              ✕
            </button>
          </div>
        </div>
      )}

      <div style={styles.analysisOptions}>
        <div style={styles.optionGroup}>
          <label htmlFor="jobRole" style={styles.label}>Target Job Role</label>
          <select
            id="jobRole"
            style={{
              ...styles.select,
              ...(isAnalyzing ? styles.selectDisabled : {})
            }}
            value={jobRole}
            onChange={(e) => setJobRole(e.target.value)}
            disabled={isAnalyzing}
          >
            {JOB_ROLES.map(role => (
              <option key={role.value} value={role.value}>
                {role.label}
              </option>
            ))}
          </select>
        </div>

        <div style={styles.optionGroup}>
          <label style={styles.label}>Analysis Focus</label>
          <div style={styles.checkboxGroup}>
            {ANALYSIS_OPTIONS.map(option => (
              <div
                key={option.id}
                style={{
                  ...styles.checkboxItem,
                  ...(isAnalyzing ? styles.checkboxItemDisabled : {})
                }}
              >
                <input
                  type="checkbox"
                  id={option.id}
                  checked={analysisOptions[option.id]}
                  onChange={() => toggleOption(option.id)}
                  style={styles.checkbox}
                  disabled={isAnalyzing}
                />
                <label
                  htmlFor={option.id}
                  style={styles.checkboxLabel}
                >
                  {option.label}
                </label>
              </div>
            ))}
          </div>
        </div>
      </div>

      <button
        style={{
          ...styles.btnPrimary,
          ...((!file || isAnalyzing) ? styles.btnDisabled : {})
        }}
        onClick={onAnalyze}
        disabled={!file || isAnalyzing}
      >
        <span>{isAnalyzing ? 'Analyzing...' : 'Analyze Resume'}</span>
      </button>
    </div>
  );
};

const styles = {
  glassCard: {
    background: 'var(--glass)',
    border: '1px solid var(--glass-border)',
    borderRadius: '24px',
    padding: '40px',
    backdropFilter: 'blur(20px)',
    WebkitBackdropFilter: 'blur(20px)',
    transition: 'all 0.3s ease',
  },
  cardTitle: {
    fontFamily: "'DM Serif Display', Georgia, serif",
    fontSize: '1.8rem',
    marginBottom: '24px',
    color: 'var(--electric)',
  },
  uploadArea: {
    border: '2px dashed var(--glass-border)',
    borderRadius: '16px',
    padding: '60px 20px',
    textAlign: 'center',
    transition: 'all 0.3s ease',
    cursor: 'pointer',
    position: 'relative',
    overflow: 'hidden',
    background: 'transparent',
  },
  uploadAreaActive: {
    borderColor: 'var(--electric)',
    background: 'rgba(0, 255, 204, 0.05)',
  },
  uploadAreaDisabled: {
    opacity: 0.7,
    cursor: 'not-allowed',
  },
  uploadIcon: {
    fontSize: '4rem',
    marginBottom: '20px',
  },
  uploadText: {
    position: 'relative',
    zIndex: 1,
  },
  uploadTextTitle: {
    fontSize: '1.3rem',
    marginBottom: '8px',
    color: 'var(--soft-white)',
    fontWeight: 500,
  },
  uploadTextSubtitle: {
    color: 'var(--muted-text)',
    fontSize: '0.95rem',
  },
  fileInput: {
    display: 'none',
  },
  fileInfo: {
    marginTop: '20px',
    padding: '16px',
    background: 'rgba(0, 255, 204, 0.1)',
    borderRadius: '12px',
    border: '1px solid var(--electric)',
    animation: 'slideIn 0.3s ease-out',
  },
  fileInfoContent: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: '16px',
  },
  fileInfoText: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    color: 'var(--electric)',
    fontWeight: 500,
    margin: '0 0 4px 0',
  },
  fileSize: {
    color: 'var(--muted-text)',
    fontSize: '0.85rem',
    margin: 0,
  },
  removeBtn: {
    background: 'transparent',
    border: 'none',
    color: 'var(--electric)',
    fontSize: '1.2rem',
    cursor: 'pointer',
    padding: '4px 8px',
    borderRadius: '4px',
    transition: 'all 0.2s ease',
  },
  removeBtnDisabled: {
    opacity: 0.5,
    cursor: 'not-allowed',
  },
  analysisOptions: {
    margin: '30px 0',
  },
  optionGroup: {
    marginBottom: '20px',
  },
  label: {
    display: 'block',
    marginBottom: '8px',
    color: 'var(--soft-white)',
    fontWeight: 500,
    fontSize: '0.95rem',
  },
  select: {
    width: '100%',
    padding: '14px 16px',
    background: 'rgba(255, 255, 255, 0.05)',
    border: '1px solid var(--glass-border)',
    borderRadius: '10px',
    color: 'var(--soft-white)',
    fontSize: '1rem',
    cursor: 'pointer',
    transition: 'all 0.3s ease',
  },
  selectDisabled: {
    opacity: 0.7,
    cursor: 'not-allowed',
  },
  checkboxGroup: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: '12px',
    marginTop: '16px',
  },
  checkboxItem: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    padding: '10px 16px',
    background: 'rgba(255, 255, 255, 0.03)',
    border: '1px solid var(--glass-border)',
    borderRadius: '8px',
    transition: 'all 0.3s ease',
  },
  checkboxItemDisabled: {
    opacity: 0.7,
  },
  checkbox: {
    width: '18px',
    height: '18px',
    cursor: 'pointer',
    accentColor: 'var(--electric)',
  },
  checkboxLabel: {
    margin: 0,
    cursor: 'pointer',
    fontSize: '0.9rem',
    color: 'var(--soft-white)',
  },
  btnPrimary: {
    padding: '16px 40px',
    border: 'none',
    borderRadius: '12px',
    fontSize: '1rem',
    fontWeight: 600,
    cursor: 'pointer',
    transition: 'all 0.3s ease',
    position: 'relative',
    overflow: 'hidden',
    background: 'linear-gradient(135deg, var(--electric), var(--accent-pink))',
    color: 'var(--midnight)',
    width: '100%',
    marginTop: '24px',
  },
  btnDisabled: {
    opacity: 0.5,
    cursor: 'not-allowed',
  },
};

export default UploadCard;
