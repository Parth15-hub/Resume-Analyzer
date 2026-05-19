// Job roles configuration
export const JOB_ROLES = [
  { value: '', label: 'Select a role (optional)' },
  { value: 'software', label: 'Software Engineer' },
  { value: 'data', label: 'Data Scientist' },
  { value: 'product', label: 'Product Manager' },
  { value: 'designer', label: 'UX/UI Designer' },
  { value: 'marketing', label: 'Marketing Manager' },
  { value: 'sales', label: 'Sales Representative' },
  { value: 'finance', label: 'Financial Analyst' },
  { value: 'hr', label: 'HR Specialist' },
];

// Role-specific insights
export const ROLE_INSIGHTS = {
  software: [
    {
      icon: '💻',
      title: 'Technical skills alignment',
      text: 'Ensure you list programming languages, frameworks, and tools relevant to software engineering positions.'
    },
    {
      icon: '🔧',
      title: 'Project impact metrics needed',
      text: 'Quantify your contributions: system performance improvements, code review statistics, deployment frequency.'
    },
  ],
  data: [
    {
      icon: '📊',
      title: 'Highlight data tools & techniques',
      text: 'Emphasize Python, R, SQL, machine learning frameworks, and statistical methods you\'ve used.'
    },
    {
      icon: '🎯',
      title: 'Business impact of analyses',
      text: 'Show how your insights drove decisions: revenue increases, cost savings, process improvements.'
    },
  ],
  product: [
    {
      icon: '🎯',
      title: 'Product outcomes emphasis',
      text: 'Focus on user growth, feature adoption rates, and how you prioritized roadmap items.'
    },
    {
      icon: '👥',
      title: 'Cross-functional leadership',
      text: 'Demonstrate collaboration with engineering, design, and business stakeholders.'
    },
  ],
  designer: [
    {
      icon: '🎨',
      title: 'Portfolio link essential',
      text: 'Include a prominent link to your design portfolio showcasing UX/UI work.'
    },
    {
      icon: '📈',
      title: 'Design impact metrics',
      text: 'Quantify improvements: conversion rate increases, reduced user friction, usability test scores.'
    },
  ],
  marketing: [
    {
      icon: '📣',
      title: 'Campaign performance metrics',
      text: 'Highlight ROI, conversion rates, audience growth, and engagement statistics.'
    },
    {
      icon: '🔍',
      title: 'Channel expertise',
      text: 'Specify digital channels: SEO, PPC, social media, email marketing, content marketing.'
    },
  ],
  sales: [
    {
      icon: '💰',
      title: 'Quota achievement critical',
      text: 'Clearly state sales targets met/exceeded with percentage metrics and revenue numbers.'
    },
    {
      icon: '🤝',
      title: 'Relationship building',
      text: 'Emphasize account management, client retention rates, and deal closure success.'
    },
  ],
  finance: [
    {
      icon: '📊',
      title: 'Financial modeling expertise',
      text: 'Highlight proficiency in Excel, financial software, and analytical methodologies.'
    },
    {
      icon: '💼',
      title: 'Business impact of analysis',
      text: 'Show how your financial insights influenced strategy or saved costs.'
    },
  ],
  hr: [
    {
      icon: '👥',
      title: 'Talent metrics',
      text: 'Include hiring velocity, retention rates, employee satisfaction scores, and process improvements.'
    },
    {
      icon: '📋',
      title: 'HRIS and compliance',
      text: 'Mention HR systems, compliance knowledge, and policy development experience.'
    },
  ],
};

// General insights (shown when no role selected or in addition to role-specific)
export const GENERAL_INSIGHTS = [
  {
    icon: '✓',
    title: 'Strong keyword optimization',
    text: 'Your resume contains relevant industry keywords that will help with ATS systems.'
  },
  {
    icon: '⚠',
    title: 'Improve quantifiable achievements',
    text: 'Add more metrics and numbers to demonstrate impact (e.g., "Increased sales by 30%").'
  },
  {
    icon: '✓',
    title: 'Clean, ATS-friendly format',
    text: 'Your resume format is compatible with applicant tracking systems.'
  },
  {
    icon: '💡',
    title: 'Consider adding a summary section',
    text: 'A professional summary at the top can quickly communicate your value proposition.'
  }
];

// File validation
export const FILE_VALIDATION = {
  maxSizeBytes: 5 * 1024 * 1024, // 5MB
  maxSizeMB: 5,
  acceptedTypes: [
    'application/pdf',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
  ],
  acceptedExtensions: ['.pdf', '.doc', '.docx']
};

// API endpoints (adjust for your backend)
export const API_ENDPOINTS = {
  analyze: '/api/resume/analyze',
  parse: '/api/resume/parse',
};

// Analysis options
export const ANALYSIS_OPTIONS = [
  { id: 'ats', label: 'ATS Optimization' },
  { id: 'keywords', label: 'Keyword Analysis' },
  { id: 'formatting', label: 'Format Check' },
  { id: 'content', label: 'Content Quality' }
];