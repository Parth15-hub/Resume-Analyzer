// src/components/ResultsCard.jsx
import React, { useEffect, useMemo, useState } from "react";
import { ROLE_INSIGHTS, GENERAL_INSIGHTS } from "../utils/constants";
import { animateScore, getScoreColor, getScoreGrade } from "../utils/helpers";

/**
 * ResultsCard
 * - Works with Flask backend responses from:
 *   1) /parse  (role-based match)
 *   2) /match-jd (JD match endpoint)
 *
 * Props expected:
 * - isAnalyzing: boolean
 * - results: object | null (backend JSON)
 * - jobRole: string
 * - onReset: function
 * - error: string | null
 * - progressStep: "idle" | "uploading" | "extracting" | "ats" | "matching" | "done"
 */

const ResultsCard = ({
  isAnalyzing,
  results,
  jobRole,
  onReset,
  error,
  progressStep = "idle",
}) => {
  const [displayScore, setDisplayScore] = useState(0);

  // ---------- Map backend JSON -> UI-friendly shape ----------
  const mapped = useMemo(() => {
    if (!results) return null;

    // Support multiple backends/fields (you iterated a lot, so we keep it robust)
    const filename = results.filename || results.fileName || "Resume.pdf";
    const analyzedAt = results.analyzedAt || new Date().toISOString();

    // Role-based match fields
    const matchPct =
      results.match_percentage ??
      results.matchPercentage ??
      results.weighted_score ?? // sometimes you used weighted as overall
      results.weightedScore ??
      0;

    // Weighted match
    const weightedScoreVal =
      results.weighted_score ??
      results.weightedScore ??
      (typeof matchPct === "number" ? matchPct : 0);

    // ATS
    const atsScore =
      results.ats_score ??
      results?.ats_checks?.ats_score ??
      results?.ats?.ats_score ??
      results.atsScore ??
      0;

    const atsChecks =
      results.ats_checks ??
      results?.ats_checks?.ats_checks ??
      results?.ats?.ats_checks ??
      results.atsChecks ??
      {};

    const sectionsFound =
      results.sections_found ??
      results?.ats_checks?.sections_found ??
      results?.ats?.sections_found ??
      results.sectionsFound ??
      {};

    // Skills
    const extractedSkills = results.skills_extracted || results.skillsExtracted || [];
    const skillsCount =
      results.skills_count ?? results.skillsCount ?? extractedSkills.length ?? 0;

    // Matched/missing (role based)
    const matchedSkills =
      results.matched_skills ??
      results.matchedSkills ??
      results.matched_skills_weighted ??
      results.matchedSkillsWeighted ??
      [];

    const missingSkills =
      results.missing_skills ??
      results.missingSkills ??
      results.missing_skills_weighted ??
      results.missingSkillsWeighted ??
      [];

    // JD matching fields (from /match-jd)
    const jdMatchPercentage =
      results.jd_match_percentage ?? results.jdMatchPercentage;

    const jdMatched = results.jd_matched ?? results.jdMatched ?? [];
    const jdMissing = results.jd_missing ?? results.jdMissing ?? [];
    const jdKeywords = results.jd_keywords ?? results.jdKeywords ?? [];

    // Recommendations
    const recommendations = results.recommendations || results.recos || [];

    // Create fallback "content/keywords" scores if backend doesn't send them
    const keywordsScore = Math.max(
      0,
      Math.min(100, skillsCount ? skillsCount * 10 : 0)
    );
    const contentScore = Math.max(
      0,
      Math.min(100, Math.round((results.chars_extracted ?? 0) / 30))
    );

    // Overall score (what big score should show)
    // Prefer weighted_score if exists; else match percentage; else JD match if that exists
    const overallScore =
      typeof results.overall_score === "number"
        ? Math.round(results.overall_score)
        : typeof results.overallScore === "number"
        ? Math.round(results.overallScore)
        : typeof weightedScoreVal === "number"
        ? Math.round(weightedScoreVal)
        : typeof matchPct === "number"
        ? Math.round(matchPct)
        : typeof jdMatchPercentage === "number"
        ? Math.round(jdMatchPercentage)
        : 0;

    // Job title / role label
    const targetRoleLabel =
      results.job_title || results.jobTitle || results.job_role || results.jobRole || jobRole || "general";

    return {
      meta: {
        filename,
        analyzedAt,
        targetRoleLabel,
      },
      overallScore,
      stats: {
        atsScore: Math.round(atsScore || 0),
        matchPct: Math.round(matchPct || 0),
        weightedScore: Math.round(weightedScoreVal || 0),
        keywordsScore,
        contentScore,
      },
      skills: {
        extracted: extractedSkills,
        matched: matchedSkills,
        missing: missingSkills,
        count: skillsCount,
      },
      ats: {
        score: Math.round(atsScore || 0),
        checks: atsChecks || {},
        sectionsFound: sectionsFound || {},
      },
      jd: {
        jdMatchPercentage:
          typeof jdMatchPercentage === "number" ? Math.round(jdMatchPercentage) : null,
        matched: jdMatched || [],
        missing: jdMissing || [],
        keywords: jdKeywords || [],
      },
      recommendations: recommendations || [],
      preview: results.preview || "",
      raw: results,
    };
  }, [results, jobRole]);

  // ---------- Animate overall score ----------
  useEffect(() => {
    if (mapped) {
      const cleanup = animateScore(setDisplayScore, mapped.overallScore);
      return cleanup;
    }
  }, [mapped]);

  // ---------- Progress UI ----------
  const steps = [
    { id: "uploading", label: "Upload" },
    { id: "extracting", label: "Extract" },
    { id: "ats", label: "ATS" },
    { id: "matching", label: "Match" },
    { id: "done", label: "Done" },
  ];

  const stepIndex = (id) => steps.findIndex((s) => s.id === id);
  const activeIndex = stepIndex(progressStep);

  // ---------- Insights / Recommendations ----------
  const getInsights = () => {
    if (!mapped) return [];

    // If backend has recommendations: show them as premium insight cards
    if (mapped.recommendations && mapped.recommendations.length > 0) {
      return mapped.recommendations.map((text, i) => ({
        icon: i === 0 ? "✨" : "💡",
        title: "Recommendation",
        text,
      }));
    }

    // fallback to old constants
    let insights = [...GENERAL_INSIGHTS];
    if (jobRole && ROLE_INSIGHTS[jobRole]) {
      insights = [...ROLE_INSIGHTS[jobRole], ...insights];
    }
    return insights;
  };

  return (
    <div style={styles.glassCard}>
      {/* Header */}
      <div style={styles.header}>
        <h2 style={styles.cardTitle}>Analysis Results</h2>

        {mapped && (
          <button style={styles.resetBtn} onClick={onReset}>
            Analyze Another
          </button>
        )}
      </div>

      {/* Error box */}
      {error && !isAnalyzing && (
        <div style={styles.errorBox}>
          <div style={styles.errorTitle}>❌ Analysis Failed</div>
          <div style={styles.errorText}>{error}</div>
          <div style={styles.errorHint}>
            Tip: Ensure backend is running on <strong>http://127.0.0.1:5000</strong> and you are uploading a PDF.
          </div>
        </div>
      )}

      {/* Progress Tracker (when analyzing) */}
      {isAnalyzing && (
        <div style={styles.progressWrap}>
          {steps.map((s) => {
            const idx = stepIndex(s.id);
            const isActive = activeIndex >= 0 && idx <= activeIndex;
            return (
              <div key={s.id} style={styles.progressItem}>
                <div style={{ ...styles.dot, ...(isActive ? styles.dotActive : {}) }} />
                <div
                  style={{
                    ...styles.progressLabel,
                    ...(isActive ? styles.labelActive : {}),
                  }}
                >
                  {s.label}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Loading */}
      {isAnalyzing && (
        <div style={styles.loading}>
          <div style={styles.spinner} />
          <p style={styles.loadingText}>Analyzing your resume…</p>
          <p style={styles.loadingSubtext}>
            Uploading PDF → extracting text → ATS checks → matching role/JD → building recommendations
          </p>
        </div>
      )}

      {/* Results */}
      {mapped && !isAnalyzing && (
        <div style={styles.resultsContainer}>
          {/* Premium top row: Overall + ATS + Match */}
          <div style={styles.topGrid}>
            <div style={styles.scoreCard}>
              <div
                style={{
                  ...styles.scoreNumber,
                  color: getScoreColor(displayScore),
                }}
              >
                {displayScore}
              </div>
              <div style={styles.scoreLabel}>Overall Score</div>
              <div style={styles.scoreGrade}>{getScoreGrade(mapped.overallScore)}</div>
              <div style={styles.scoreHint}>
                Based on ATS + skill match + missing skills + role alignment
              </div>
            </div>

            {/* JD Card (only if JD endpoint/fields exist) */}
            {mapped.jd.jdMatchPercentage !== null ? (
              <div style={styles.jdCard}>
                <div style={styles.jdHeader}>
                  <div style={styles.jdTitle}>JD Match</div>
                  <div style={styles.jdChip}>Day 9+</div>
                </div>
                <div style={styles.jdScore}>{mapped.jd.jdMatchPercentage}%</div>

                <div style={styles.jdMiniRow}>
                  <MiniMetric
                    label="Matched"
                    value={mapped.jd.matched.length}
                    tone="good"
                  />
                  <MiniMetric
                    label="Missing"
                    value={mapped.jd.missing.length}
                    tone="bad"
                  />
                  <MiniMetric
                    label="JD Keywords"
                    value={mapped.jd.keywords.length}
                    tone="neutral"
                  />
                </div>

                {mapped.jd.missing.length > 0 && (
                  <div style={styles.jdChipsWrap}>
                    {mapped.jd.missing.slice(0, 10).map((k) => (
                      <span key={k} style={styles.chipBad}>
                        {k}
                      </span>
                    ))}
                  </div>
                )}

                {mapped.jd.missing.length === 0 && (
                  <div style={styles.jdGreat}>
                    ✅ Great! Your resume already matches most JD keywords.
                  </div>
                )}
              </div>
            ) : (
              <div style={styles.altCard}>
                <div style={styles.altTitle}>Job Description Match</div>
                <div style={styles.altText}>
                  Paste a JD and use the JD endpoint to get a JD match %. (Optional)
                </div>
              </div>
            )}
          </div>

          {/* Stats Grid */}
          <div style={styles.statsGrid}>
            <StatCard
              label="ATS Score"
              value={mapped.stats.atsScore}
              subtitle="Readability + Sections"
              tone="good"
            />
            <StatCard
              label="Role Match"
              value={`${mapped.stats.matchPct}%`}
              subtitle="Matched vs Required"
              tone="neutral"
            />
            <StatCard
              label="Skills Found"
              value={mapped.skills.count}
              subtitle="Extracted from resume"
              tone="good"
            />
            <StatCard
              label="Target Role"
              value={mapped.meta.targetRoleLabel}
              subtitle="Selected / backend default"
              tone="neutral"
              isText
            />
          </div>

          {/* Skills grid */}
          <div style={styles.skillsGrid}>
            <SkillBox
              title="✅ Matched Skills"
              items={mapped.skills.matched}
              emptyText="No matched skills found for this role."
              variant="good"
            />
            <SkillBox
              title="❌ Missing Skills"
              items={mapped.skills.missing}
              emptyText="Great! No missing skills for this role."
              variant="bad"
            />
          </div>

          {/* ATS details */}
          <div style={styles.sectionCard}>
            <div style={styles.sectionHeader}>
              <h3 style={styles.sectionTitle}>ATS Checklist</h3>
              <span style={styles.sectionChip}>
                Score: {mapped.ats.score}/100
              </span>
            </div>

            <div style={styles.atsGrid}>
              <KeyValue
                label="Contact Info"
                value={formatBool(mapped.ats.checks?.has_contact_info)}
              />
              <KeyValue
                label="Email"
                value={formatBool(mapped.ats.checks?.has_email)}
              />
              <KeyValue
                label="Phone"
                value={formatBool(mapped.ats.checks?.has_phone)}
              />
              <KeyValue
                label="Links"
                value={formatBool(mapped.ats.checks?.has_links)}
              />
              <KeyValue
                label="Bullet Points"
                value={formatBool(mapped.ats.checks?.has_bullets)}
              />
              <KeyValue
                label="Too Long"
                value={formatBool(mapped.ats.checks?.too_long)}
              />
            </div>

            <div style={styles.sectionsFoundWrap}>
              <div style={styles.subTitle}>Sections found</div>
              <div style={styles.chipsWrap}>
                {Object.keys(mapped.ats.sectionsFound || {}).length === 0 ? (
                  <span style={styles.chipNeutral}>No section detector data</span>
                ) : (
                  Object.entries(mapped.ats.sectionsFound).map(([k, v]) => (
                    <span key={k} style={v ? styles.chipGood : styles.chipNeutral}>
                      {prettyKey(k)}
                    </span>
                  ))
                )}
              </div>
            </div>
          </div>

          {/* Recommendations / Insights */}
          <h3 style={styles.insightsTitle}>Key Insights</h3>
          {getInsights().map((insight, index) => (
            <div
              key={index}
              style={{
                ...styles.insightItem,
                animationDelay: `${index * 0.06}s`,
              }}
            >
              <div style={styles.insightTitle}>
                <span style={styles.insightIcon}>{insight.icon}</span>
                {insight.title}
              </div>
              <p style={styles.insightText}>{insight.text}</p>
            </div>
          ))}

          {/* Metadata */}
          <div style={styles.metadataCard}>
            <div style={styles.metaRow}>
              <span style={styles.metaKey}>File</span>
              <span style={styles.metaVal}>{mapped.meta.filename}</span>
            </div>
            <div style={styles.metaRow}>
              <span style={styles.metaKey}>Analyzed</span>
              <span style={styles.metaVal}>
                {new Date(mapped.meta.analyzedAt).toLocaleString()}
              </span>
            </div>
            <div style={styles.metaRow}>
              <span style={styles.metaKey}>Backend</span>
              <span style={styles.metaVal}>Flask • JSON</span>
            </div>
          </div>
        </div>
      )}

      {/* Empty state */}
      {!isAnalyzing && !mapped && !error && (
        <div style={styles.noResults}>
          <div style={styles.noResultsIcon}>📊</div>
          <p style={styles.noResultsText}>
            Upload a resume and click “Analyze Resume” to see results.
          </p>
          <p style={styles.noResultsHint}>
            Tip: Use a text-based PDF (not scanned image) for best extraction.
          </p>
        </div>
      )}
    </div>
  );
};

/* ---------------------------------------------
   Helper UI components inside the same file
---------------------------------------------- */

function StatCard({ label, value, subtitle, tone = "neutral", isText = false }) {
  const toneStyle =
    tone === "good"
      ? styles.statGood
      : tone === "bad"
      ? styles.statBad
      : styles.statNeutral;

  return (
    <div style={{ ...styles.statCard, ...toneStyle }}>
      <div style={styles.statLabel}>{label}</div>
      <div style={{ ...styles.statValue, ...(isText ? styles.statTextValue : {}) }}>
        {value}
      </div>
      {subtitle ? <div style={styles.statSub}>{subtitle}</div> : null}
    </div>
  );
}

function SkillBox({ title, items, emptyText, variant = "neutral" }) {
  const chipStyle =
    variant === "good" ? styles.chipGood : variant === "bad" ? styles.chipBad : styles.chipNeutral;

  return (
    <div style={styles.skillBox}>
      <div style={styles.skillTitle}>{title}</div>
      {(!items || items.length === 0) ? (
        <div style={styles.skillEmpty}>{emptyText}</div>
      ) : (
        <div style={styles.chipsWrap}>
          {items.slice(0, 30).map((s) => (
            <span key={s} style={chipStyle}>
              {s}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}

function MiniMetric({ label, value, tone = "neutral" }) {
  const box =
    tone === "good"
      ? styles.miniGood
      : tone === "bad"
      ? styles.miniBad
      : styles.miniNeutral;

  return (
    <div style={{ ...styles.miniMetric, ...box }}>
      <div style={styles.miniVal}>{value}</div>
      <div style={styles.miniLab}>{label}</div>
    </div>
  );
}

function KeyValue({ label, value }) {
  return (
    <div style={styles.kv}>
      <div style={styles.kvKey}>{label}</div>
      <div style={styles.kvVal}>{value}</div>
    </div>
  );
}

/* ---------------------------------------------
   Small utils
---------------------------------------------- */

function formatBool(x) {
  if (x === true) return "✅ Yes";
  if (x === false) return "❌ No";
  if (x === null || x === undefined) return "—";
  return String(x);
}

function prettyKey(k) {
  return k
    .replace(/_/g, " ")
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

/* ---------------------------------------------
   Premium styles (glass + neon)
---------------------------------------------- */

const styles = {
  glassCard: {
    background: "rgba(255, 255, 255, 0.05)",
    border: "1px solid rgba(255, 255, 255, 0.10)",
    borderRadius: "24px",
    padding: "40px",
    backdropFilter: "blur(20px)",
    WebkitBackdropFilter: "blur(20px)",
    boxShadow: "0 20px 70px rgba(0,0,0,0.45)",
    transition: "all 0.35s ease",
    position: "relative",
    overflow: "hidden",
  },

  header: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "18px",
    gap: "12px",
    flexWrap: "wrap",
  },

  cardTitle: {
    fontFamily: "'DM Serif Display', Georgia, serif",
    fontSize: "1.9rem",
    margin: 0,
    background: "linear-gradient(90deg, var(--electric), var(--accent-pink))",
    WebkitBackgroundClip: "text",
    WebkitTextFillColor: "transparent",
  },

  resetBtn: {
    padding: "10px 16px",
    borderRadius: "12px",
    border: "1px solid rgba(255,255,255,0.18)",
    background: "rgba(255,255,255,0.03)",
    color: "var(--electric)",
    fontWeight: 600,
    cursor: "pointer",
    transition: "all 0.25s ease",
  },

  /* Error */
  errorBox: {
    padding: "14px",
    borderRadius: "14px",
    border: "1px solid rgba(255, 107, 157, 0.45)",
    background: "rgba(255, 107, 157, 0.09)",
    marginTop: "6px",
    marginBottom: "18px",
  },
  errorTitle: {
    color: "var(--accent-pink)",
    fontWeight: 800,
    marginBottom: "6px",
  },
  errorText: {
    color: "var(--soft-white)",
    opacity: 0.92,
    fontSize: "0.95rem",
    lineHeight: 1.5,
  },
  errorHint: {
    marginTop: "10px",
    color: "var(--muted-text)",
    fontSize: "0.88rem",
  },

  /* Progress */
  progressWrap: {
    display: "flex",
    gap: "12px",
    justifyContent: "space-between",
    marginTop: "12px",
    marginBottom: "18px",
    padding: "12px 14px",
    borderRadius: "14px",
    border: "1px solid rgba(255,255,255,0.10)",
    background: "rgba(255,255,255,0.03)",
  },
  progressItem: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
    flex: 1,
    justifyContent: "center",
  },
  dot: {
    width: "10px",
    height: "10px",
    borderRadius: "50%",
    background: "rgba(255,255,255,0.20)",
  },
  dotActive: {
    background: "var(--electric)",
    boxShadow: "0 0 16px rgba(0,255,204,0.55)",
  },
  progressLabel: {
    fontSize: "0.85rem",
    color: "rgba(255,255,255,0.45)",
    fontWeight: 600,
  },
  labelActive: {
    color: "var(--soft-white)",
  },

  /* Loading */
  loading: {
    textAlign: "center",
    padding: "30px 10px",
  },
  spinner: {
    width: "52px",
    height: "52px",
    borderRadius: "50%",
    border: "3px solid rgba(0, 255, 204, 0.15)",
    borderTop: "3px solid var(--electric)",
    margin: "0 auto 18px",
    animation: "spin 1s linear infinite",
  },
  loadingText: {
    color: "var(--soft-white)",
    fontSize: "1.08rem",
    margin: "0 0 8px 0",
    fontWeight: 700,
  },
  loadingSubtext: {
    color: "var(--muted-text)",
    fontSize: "0.9rem",
    margin: 0,
    lineHeight: 1.5,
  },

  resultsContainer: {
    animation: "fadeIn 0.5s ease-out",
    marginTop: "10px",
  },

  /* Top grid */
  topGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))",
    gap: "18px",
    marginBottom: "18px",
  },

  scoreCard: {
    borderRadius: "18px",
    padding: "28px",
    textAlign: "center",
    background:
      "linear-gradient(135deg, rgba(0,255,204,0.12), rgba(255,107,157,0.10))",
    border: "1px solid rgba(0,255,204,0.25)",
    boxShadow: "0 18px 60px rgba(0,0,0,0.35)",
  },
  scoreNumber: {
    fontFamily: "'DM Serif Display', Georgia, serif",
    fontSize: "4.6rem",
    fontWeight: 800,
    lineHeight: 1,
    marginBottom: "10px",
    textShadow: "0 0 22px rgba(0,255,204,0.25)",
  },
  scoreLabel: {
    textTransform: "uppercase",
    letterSpacing: "2px",
    fontSize: "0.95rem",
    color: "rgba(255,255,255,0.55)",
    marginBottom: "8px",
  },
  scoreGrade: {
    color: "var(--electric)",
    fontWeight: 700,
    marginBottom: "10px",
  },
  scoreHint: {
    color: "var(--muted-text)",
    fontSize: "0.88rem",
    lineHeight: 1.45,
  },

  jdCard: {
    borderRadius: "18px",
    padding: "22px",
    background: "rgba(255, 215, 0, 0.08)",
    border: "1px solid rgba(255, 215, 0, 0.28)",
    boxShadow: "0 18px 60px rgba(0,0,0,0.28)",
  },
  jdHeader: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: "10px",
    marginBottom: "14px",
  },
  jdTitle: {
    fontSize: "1.2rem",
    fontWeight: 800,
    color: "rgba(255, 215, 0, 0.95)",
  },
  jdChip: {
    padding: "6px 10px",
    borderRadius: "999px",
    fontSize: "0.78rem",
    fontWeight: 800,
    color: "rgba(255, 215, 0, 0.95)",
    border: "1px solid rgba(255, 215, 0, 0.35)",
    background: "rgba(255, 215, 0, 0.10)",
  },
  jdScore: {
    fontFamily: "'DM Serif Display', Georgia, serif",
    fontSize: "3.2rem",
    fontWeight: 900,
    color: "rgba(255, 215, 0, 0.95)",
    lineHeight: 1,
    marginBottom: "14px",
    textShadow: "0 0 18px rgba(255,215,0,0.20)",
  },
  jdMiniRow: {
    display: "grid",
    gridTemplateColumns: "repeat(3, minmax(0, 1fr))",
    gap: "10px",
    marginBottom: "12px",
  },
  jdChipsWrap: {
    display: "flex",
    flexWrap: "wrap",
    gap: "10px",
    marginTop: "8px",
  },
  jdGreat: {
    marginTop: "10px",
    color: "var(--muted-text)",
    fontSize: "0.9rem",
    lineHeight: 1.45,
  },

  altCard: {
    borderRadius: "18px",
    padding: "22px",
    background: "rgba(255,255,255,0.03)",
    border: "1px solid rgba(255,255,255,0.10)",
  },
  altTitle: {
    fontWeight: 800,
    color: "var(--soft-white)",
    marginBottom: "8px",
  },
  altText: {
    color: "var(--muted-text)",
    fontSize: "0.92rem",
    lineHeight: 1.5,
  },

  /* Mini metric */
  miniMetric: {
    borderRadius: "12px",
    padding: "10px",
    textAlign: "center",
    border: "1px solid rgba(255,255,255,0.10)",
    background: "rgba(255,255,255,0.03)",
  },
  miniVal: {
    fontWeight: 900,
    fontSize: "1.2rem",
    color: "var(--soft-white)",
    marginBottom: "2px",
  },
  miniLab: {
    fontSize: "0.75rem",
    color: "rgba(255,255,255,0.55)",
    fontWeight: 700,
    textTransform: "uppercase",
    letterSpacing: "1px",
  },
  miniGood: {
    borderColor: "rgba(0,255,204,0.20)",
    background: "rgba(0,255,204,0.06)",
  },
  miniBad: {
    borderColor: "rgba(255,107,157,0.20)",
    background: "rgba(255,107,157,0.06)",
  },
  miniNeutral: {
    borderColor: "rgba(255,255,255,0.10)",
    background: "rgba(255,255,255,0.03)",
  },

  /* Stats grid */
  statsGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(170px, 1fr))",
    gap: "14px",
    marginBottom: "18px",
  },
  statCard: {
    borderRadius: "16px",
    padding: "16px",
    border: "1px solid rgba(255,255,255,0.10)",
    background: "rgba(255,255,255,0.03)",
    boxShadow: "0 12px 40px rgba(0,0,0,0.25)",
  },
  statLabel: {
    fontSize: "0.8rem",
    color: "rgba(255,255,255,0.55)",
    fontWeight: 800,
    textTransform: "uppercase",
    letterSpacing: "1.5px",
    marginBottom: "10px",
  },
  statValue: {
    fontFamily: "'DM Serif Display', Georgia, serif",
    fontSize: "2rem",
    fontWeight: 900,
    color: "var(--soft-white)",
    marginBottom: "6px",
    lineHeight: 1.1,
  },
  statTextValue: {
    fontFamily: "'Outfit', sans-serif",
    fontSize: "1.1rem",
    fontWeight: 800,
  },
  statSub: {
    fontSize: "0.85rem",
    color: "var(--muted-text)",
    lineHeight: 1.4,
  },
  statGood: {
    borderColor: "rgba(0,255,204,0.18)",
  },
  statBad: {
    borderColor: "rgba(255,107,157,0.18)",
  },
  statNeutral: {
    borderColor: "rgba(255,255,255,0.10)",
  },

  /* Skill boxes */
  skillsGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))",
    gap: "14px",
    marginBottom: "18px",
  },
  skillBox: {
    borderRadius: "16px",
    padding: "16px",
    border: "1px solid rgba(255,255,255,0.10)",
    background: "rgba(255,255,255,0.03)",
    boxShadow: "0 12px 40px rgba(0,0,0,0.25)",
  },
  skillTitle: {
    fontWeight: 900,
    marginBottom: "10px",
    color: "var(--soft-white)",
    fontSize: "1rem",
  },
  skillEmpty: {
    color: "var(--muted-text)",
    fontSize: "0.92rem",
    lineHeight: 1.5,
  },

  /* Chips */
  chipsWrap: {
    display: "flex",
    flexWrap: "wrap",
    gap: "10px",
  },
  chipGood: {
    padding: "8px 10px",
    borderRadius: "999px",
    border: "1px solid rgba(0, 255, 204, 0.35)",
    background: "rgba(0, 255, 204, 0.08)",
    color: "var(--electric)",
    fontSize: "0.85rem",
    fontWeight: 800,
  },
  chipBad: {
    padding: "8px 10px",
    borderRadius: "999px",
    border: "1px solid rgba(255, 107, 157, 0.35)",
    background: "rgba(255, 107, 157, 0.08)",
    color: "var(--accent-pink)",
    fontSize: "0.85rem",
    fontWeight: 800,
  },
  chipNeutral: {
    padding: "8px 10px",
    borderRadius: "999px",
    border: "1px solid rgba(255,255,255,0.18)",
    background: "rgba(255,255,255,0.03)",
    color: "rgba(255,255,255,0.70)",
    fontSize: "0.85rem",
    fontWeight: 800,
  },

  /* ATS section card */
  sectionCard: {
    borderRadius: "18px",
    padding: "18px",
    border: "1px solid rgba(255,255,255,0.10)",
    background: "rgba(255,255,255,0.03)",
    boxShadow: "0 12px 40px rgba(0,0,0,0.25)",
    marginBottom: "18px",
  },
  sectionHeader: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: "10px",
    marginBottom: "14px",
    flexWrap: "wrap",
  },
  sectionTitle: {
    margin: 0,
    color: "var(--soft-white)",
    fontWeight: 900,
    fontSize: "1.2rem",
  },
  sectionChip: {
    padding: "7px 10px",
    borderRadius: "999px",
    border: "1px solid rgba(0,255,204,0.25)",
    background: "rgba(0,255,204,0.07)",
    color: "var(--electric)",
    fontSize: "0.85rem",
    fontWeight: 900,
  },

  atsGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(170px, 1fr))",
    gap: "10px",
    marginBottom: "12px",
  },

  kv: {
    borderRadius: "14px",
    padding: "12px",
    border: "1px solid rgba(255,255,255,0.10)",
    background: "rgba(255,255,255,0.02)",
  },
  kvKey: {
    fontSize: "0.8rem",
    color: "rgba(255,255,255,0.55)",
    fontWeight: 900,
    textTransform: "uppercase",
    letterSpacing: "1px",
    marginBottom: "6px",
  },
  kvVal: {
    color: "var(--soft-white)",
    fontWeight: 800,
  },

  sectionsFoundWrap: {
    marginTop: "10px",
  },
  subTitle: {
    color: "rgba(255,255,255,0.75)",
    fontWeight: 900,
    marginBottom: "8px",
  },

  /* Insights */
  insightsTitle: {
    margin: "10px 0 12px",
    color: "var(--soft-white)",
    fontWeight: 900,
    fontSize: "1.25rem",
  },
  insightItem: {
    borderRadius: "14px",
    padding: "16px",
    border: "1px solid rgba(255,255,255,0.10)",
    background: "rgba(255,255,255,0.03)",
    boxShadow: "0 12px 40px rgba(0,0,0,0.20)",
    marginBottom: "12px",
    animation: "slideInLeft 0.45s ease-out backwards",
  },
  insightTitle: {
    fontWeight: 900,
    marginBottom: "8px",
    color: "var(--electric)",
    display: "flex",
    alignItems: "center",
    gap: "10px",
  },
  insightIcon: {
    fontSize: "1.1rem",
  },
  insightText: {
    color: "var(--muted-text)",
    margin: 0,
    lineHeight: 1.6,
    fontSize: "0.95rem",
  },

  /* Metadata */
  metadataCard: {
    marginTop: "16px",
    padding: "16px",
    borderRadius: "16px",
    border: "1px solid rgba(255,255,255,0.10)",
    background: "rgba(255,255,255,0.02)",
  },
  metaRow: {
    display: "flex",
    justifyContent: "space-between",
    gap: "12px",
    padding: "8px 0",
    borderBottom: "1px solid rgba(255,255,255,0.06)",
  },
  metaKey: {
    color: "rgba(255,255,255,0.55)",
    fontWeight: 900,
    fontSize: "0.85rem",
  },
  metaVal: {
    color: "var(--soft-white)",
    fontWeight: 800,
    fontSize: "0.9rem",
    textAlign: "right",
  },

  /* Empty state */
  noResults: {
    textAlign: "center",
    padding: "56px 20px",
  },
  noResultsIcon: {
    fontSize: "4rem",
    opacity: 0.55,
    marginBottom: "16px",
  },
  noResultsText: {
    color: "var(--muted-text)",
    fontSize: "1.1rem",
    margin: 0,
    fontWeight: 700,
  },
  noResultsHint: {
    color: "rgba(255,255,255,0.45)",
    fontSize: "0.9rem",
    marginTop: "10px",
    lineHeight: 1.5,
  },
};

export default ResultsCard;

/**
 * NOTE ABOUT ANIMATIONS:
 * Your project likely already injects keyframes in global.css.
 * If not, add these to global.css:
 *
 * @keyframes spin { from {transform:rotate(0)} to {transform:rotate(360deg)} }
 * @keyframes fadeIn { from {opacity:0} to {opacity:1} }
 * @keyframes slideInLeft { from {opacity:0; transform:translateX(-10px)} to {opacity:1; transform:translateX(0)} }
 */
