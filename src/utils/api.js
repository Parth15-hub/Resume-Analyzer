import { API_ENDPOINTS } from './constants';

const BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://127.0.0.1:5000";

/**
 * Utility: Build correct backend URL safely
 * - If endpoint is full URL -> use it
 * - If endpoint is "/parse" -> attach BASE_URL
 * - Otherwise fallback to BASE_URL + "/parse"
 */
function resolveEndpoint(endpoint, fallbackPath = "/parse") {
  if (!endpoint) return `${BASE_URL}${fallbackPath}`;

  // Full URL
  if (endpoint.startsWith("http://") || endpoint.startsWith("https://")) return endpoint;

  // Relative path like "/parse"
  if (endpoint.startsWith("/")) return `${BASE_URL}${endpoint}`;

  // Something else -> fallback
  return `${BASE_URL}${fallbackPath}`;
}

/**
 * ✅ REAL BACKEND: Analyze resume file (Flask)
 * Backend expects:
 *  - multipart/form-data key: "file"
 *  - optional key: "job_role"
 *
 * Returns backend JSON directly.
 */
export const analyzeResume = async (file, options = {}) => {
  try {
    if (!file) throw new Error("No file selected");

    const formData = new FormData();

    // ✅ IMPORTANT: Flask expects key "file"
    formData.append("file", file);

    // ✅ IMPORTANT: Flask expects "job_role"
    const jobRole = options?.jobRole || "";
    if (jobRole) formData.append("job_role", jobRole);

    /**
     * ✅ CRITICAL FIX:
     * Your backend is /parse.
     * If API_ENDPOINTS.analyze is wrong (like /analyze), it will cause 404.
     * So we force the endpoint to /parse unless constants already point to /parse.
     */
    const analyzeEndpoint =
      API_ENDPOINTS?.analyze === "/parse" || (API_ENDPOINTS?.analyze || "").includes("/parse")
        ? API_ENDPOINTS.analyze
        : "/parse";

    const url = resolveEndpoint(analyzeEndpoint, "/parse");

    const response = await fetch(url, {
      method: "POST",
      body: formData,
    });

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
      throw new Error(data?.error || `HTTP error! status: ${response.status}`);
    }

    return data;
  } catch (error) {
    console.error("Error analyzing resume:", error);
    throw error;
  }
};

export const mockAnalyzeResume = async (file, options = {}) => {
  await new Promise(resolve => setTimeout(resolve, 2500));

  return {
    success: true,
    data: {
      overallScore: Math.floor(Math.random() * 15) + 80,
      scores: {
        ats: Math.floor(Math.random() * 15) + 85,
        content: Math.floor(Math.random() * 20) + 70,
        keywords: Math.floor(Math.random() * 15) + 80,
        formatting: Math.floor(Math.random() * 10) + 85,
      },
      metadata: {
        fileName: file?.name || "resume.pdf",
        fileSize: file?.size || 0,
        analyzedAt: new Date().toISOString(),
        jobRole: options?.jobRole || "general",
      },
      insights: null,
    }
  };
};


export const parseResume = async (file) => {
  try {
    if (!file) throw new Error("No file selected");

    const formData = new FormData();
    formData.append("file", file);

    // Use constants only if they already point to /parse, otherwise force /parse
    const parseEndpoint =
      API_ENDPOINTS?.parse === "/parse" || (API_ENDPOINTS?.parse || "").includes("/parse")
        ? API_ENDPOINTS.parse
        : "/parse";

    const url = resolveEndpoint(parseEndpoint, "/parse");

    const response = await fetch(url, {
      method: "POST",
      body: formData,
    });

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
      throw new Error(data?.error || `HTTP error! status: ${response.status}`);
    }

    return data;
  } catch (error) {
    console.error("Error parsing resume:", error);
    throw error;
  }
};

export const matchWithJD = async (file, jdText) => {
  if (!file) throw new Error("No file selected");
  if (!jdText?.trim()) throw new Error("Please paste a Job Description");

  const formData = new FormData();
  formData.append("file", file);
  formData.append("jd_text", jdText);

  const response = await fetch(`${BASE_URL}/match-jd`, {
    method: "POST",
    body: formData,
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data?.error || `HTTP error ${response.status}`);
  return data;
};
