import React, { useState } from 'react';
import UploadCard from './components/UploadCard';
import ResultsCard from './components/ResultsCard';
import { analyzeResume, matchWithJD } from './utils/api';
import './styles/global.css';

function App() {
  const [file, setFile] = useState(null);
  const [jobRole, setJobRole] = useState('');
  const [jdText, setJdText] = useState(''); // ✅ Day 9: JD input

  const [analysisOptions, setAnalysisOptions] = useState({
    ats: true,
    keywords: true,
    formatting: true,
    content: true
  });

  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [results, setResults] = useState(null);
  // App.jsx (only the state + handleAnalyze + pass props)

  const [error, setError] = useState(null);
  const [progressStep, setProgressStep] = useState("idle"); 
  // idle | uploading | extracting | ats | matching | done

  const handleAnalyze = async () => {
    if (!file) return;

    setIsAnalyzing(true);
    setResults(null);
    setError(null);
    setProgressStep("uploading");

    try {
      // 1) Uploading
      setProgressStep("extracting");
      const data = await analyzeResume(file, { jobRole, analysisOptions });

      // 2) Backend done
      setResults(data);
      setProgressStep("done");
    } catch (e) {
      setError(e?.message || "Something went wrong");
      setProgressStep("idle");
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleReset = () => {
    setFile(null);
    setJobRole('');
    setJdText('');
    setAnalysisOptions({
      ats: true,
      keywords: true,
      formatting: true,
      content: true
    });
    setResults(null);
    setError(null);
    setProgressStep("idle");
  };

  return (
    <div style={styles.wrapper}>
      <div style={styles.bgGradient}></div>
      <div style={styles.grain}></div>

      <div style={styles.container}>
        <header style={styles.header}>
          <h1 style={styles.title}>AI Resume Analyzer</h1>
          <p style={styles.subtitle}>
            Upload your resume, optionally paste a Job Description, and get ATS + skill match insights
          </p>
        </header>

        <div style={styles.mainGrid}>
          <UploadCard
            file={file}
            setFile={setFile}
            jobRole={jobRole}
            setJobRole={setJobRole}
            jdText={jdText}          
            setJdText={setJdText}     
            analysisOptions={analysisOptions}
            setAnalysisOptions={setAnalysisOptions}
            onAnalyze={handleAnalyze}
            isAnalyzing={isAnalyzing}
            error={error}
            setError={setError}
          />

          <ResultsCard
            isAnalyzing={isAnalyzing}
            results={results}
            jobRole={jobRole}
            onReset={handleReset}
            error={error}
            progressStep={progressStep}
          />
        </div>

        <footer style={styles.footer}>
          <p>AI Resume Analyzer • Frontend (React) + Backend (Flask) • Day 9: JD Matching</p>
        </footer>
      </div>
    </div>
  );
}

const styles = {
  wrapper: {
    fontFamily: "'Outfit', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
    background: 'var(--midnight)',
    color: 'var(--soft-white)',
    minHeight: '100vh',
    overflow: 'hidden',
    position: 'relative',
  },
  bgGradient: {
    position: 'fixed',
    top: 0,
    left: 0,
    width: '100%',
    height: '100%',
    zIndex: 0,
    opacity: 0.4,
    background: `
      radial-gradient(circle at 20% 30%, rgba(0, 255, 204, 0.15) 0%, transparent 50%),
      radial-gradient(circle at 80% 70%, rgba(255, 107, 157, 0.15) 0%, transparent 50%),
      radial-gradient(circle at 50% 50%, rgba(255, 215, 0, 0.1) 0%, transparent 50%)
    `,
    animation: 'gradientShift 15s ease infinite',
  },
  grain: {
    position: 'fixed',
    top: 0,
    left: 0,
    width: '100%',
    height: '100%',
    zIndex: 1,
    pointerEvents: 'none',
    opacity: 0.03,
    backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 400 400' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)'/%3E%3C/svg%3E")`,
  },
  container: {
    position: 'relative',
    zIndex: 2,
    maxWidth: '1400px',
    margin: '0 auto',
    padding: '40px 20px',
  },
  header: {
    textAlign: 'center',
    marginBottom: '60px',
  },
  title: {
    fontFamily: "'DM Serif Display', Georgia, serif",
    fontSize: 'clamp(3rem, 8vw, 5.5rem)',
    fontWeight: 400,
    marginBottom: '20px',
    background:
      'linear-gradient(135deg, var(--electric) 0%, var(--accent-pink) 50%, var(--accent-gold) 100%)',
    WebkitBackgroundClip: 'text',
    WebkitTextFillColor: 'transparent',
    backgroundClip: 'text',
    lineHeight: 1.1,
  },
  subtitle: {
    fontSize: 'clamp(1rem, 2vw, 1.25rem)',
    color: 'var(--muted-text)',
    fontWeight: 300,
    maxWidth: '700px',
    margin: '0 auto',
  },
  mainGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 500px), 1fr))',
    gap: '30px',
    marginBottom: '40px',
  },
  footer: {
    textAlign: 'center',
    padding: '40px 20px',
    color: 'var(--muted-text)',
    fontSize: '0.9rem',
  },
};

export default App;
