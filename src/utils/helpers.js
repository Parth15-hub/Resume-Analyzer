import { FILE_VALIDATION } from './constants';

/**
 * Validate uploaded file
 * @param {File} file - File to validate
 * @returns {Object} { valid: boolean, error: string | null }
 */
export const validateFile = (file) => {
  if (!file) {
    return { valid: false, error: 'No file selected' };
  }

  // Check file type
  if (!FILE_VALIDATION.acceptedTypes.includes(file.type)) {
    return {
      valid: false,
      error: 'Invalid file type. Please upload a PDF or Word document (.pdf, .doc, .docx)'
    };
  }

  // Check file size
  if (file.size > FILE_VALIDATION.maxSizeBytes) {
    return {
      valid: false,
      error: `File size exceeds ${FILE_VALIDATION.maxSizeMB}MB limit. Please upload a smaller file.`
    };
  }

  return { valid: true, error: null };
};

/**
 * Format file size for display
 * @param {number} bytes - File size in bytes
 * @returns {string} Formatted size (e.g., "2.5 MB")
 */
export const formatFileSize = (bytes) => {
  if (bytes === 0) return '0 Bytes';

  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));

  return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + ' ' + sizes[i];
};

/**
 * Animate score counting
 * @param {Function} setScore - State setter function
 * @param {number} target - Target score
 * @param {number} duration - Animation duration in ms
 */
export const animateScore = (setScore, target, duration = 1000) => {
  let current = 0;
  const increment = Math.ceil(target / 50);
  const stepTime = duration / (target / increment);

  const timer = setInterval(() => {
    current += increment;
    if (current >= target) {
      current = target;
      clearInterval(timer);
    }
    setScore(current);
  }, stepTime);

  return () => clearInterval(timer);
};

/**
 * Get score color based on value
 * @param {number} score - Score value
 * @returns {string} Color code
 */
export const getScoreColor = (score) => {
  if (score >= 90) return '#00ffcc'; // Excellent - Electric cyan
  if (score >= 75) return '#ffd700'; // Good - Gold
  if (score >= 60) return '#ff6b9d'; // Fair - Pink
  return '#ff4444'; // Poor - Red
};

/**
 * Get score grade label
 * @param {number} score - Score value
 * @returns {string} Grade label
 */
export const getScoreGrade = (score) => {
  if (score >= 90) return 'Excellent';
  if (score >= 80) return 'Very Good';
  if (score >= 70) return 'Good';
  if (score >= 60) return 'Fair';
  return 'Needs Improvement';
};