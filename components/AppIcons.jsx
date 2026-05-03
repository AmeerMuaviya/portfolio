import React from "react";

const base = {
  width: 18,
  height: 18,
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: "1.8",
  strokeLinecap: "round",
  strokeLinejoin: "round",
  "aria-hidden": "true",
};

export const BracesIcon = () => (
  <svg {...base}>
    <path d="M8 4c-2.2 0-3 1.3-3 3v2c0 1.7-1 2.6-2 3 1 .4 2 1.3 2 3v2c0 1.7.8 3 3 3" />
    <path d="M16 4c2.2 0 3 1.3 3 3v2c0 1.7 1 2.6 2 3-1 .4-2 1.3-2 3v2c0 1.7-.8 3-3 3" />
  </svg>
);

export const UserIcon = () => (
  <svg {...base}>
    <circle cx="12" cy="8" r="4" />
    <path d="M4 20c1.8-3.2 4.5-5 8-5s6.2 1.8 8 5" />
  </svg>
);

export const BriefcaseIcon = () => (
  <svg {...base}>
    <rect x="3" y="7" width="18" height="12" rx="2" />
    <path d="M9 7V5a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" />
    <path d="M3 12h18" />
  </svg>
);

export const GraduationIcon = () => (
  <svg {...base}>
    <path d="m2 9 10-5 10 5-10 5-10-5z" />
    <path d="M6 11v4c0 1.7 2.7 3 6 3s6-1.3 6-3v-4" />
  </svg>
);

export const CodeIcon = () => (
  <svg {...base}>
    <path d="m9 18-6-6 6-6" />
    <path d="m15 6 6 6-6 6" />
  </svg>
);

export const ServicesIcon = () => (
  <svg {...base}>
    <circle cx="12" cy="12" r="3" />
    <path d="M19.4 15a1 1 0 0 0 .2 1.1l.1.1a1 1 0 1 1-1.4 1.4l-.1-.1a1 1 0 0 0-1.1-.2 1 1 0 0 0-.6.9V19a1 1 0 1 1-2 0v-.1a1 1 0 0 0-.6-.9 1 1 0 0 0-1.1.2l-.1.1a1 1 0 1 1-1.4-1.4l.1-.1a1 1 0 0 0 .2-1.1 1 1 0 0 0-.9-.6H5a1 1 0 1 1 0-2h.1a1 1 0 0 0 .9-.6 1 1 0 0 0-.2-1.1l-.1-.1a1 1 0 1 1 1.4-1.4l.1.1a1 1 0 0 0 1.1.2 1 1 0 0 0 .6-.9V5a1 1 0 1 1 2 0v.1a1 1 0 0 0 .6.9 1 1 0 0 0 1.1-.2l.1-.1a1 1 0 1 1 1.4 1.4l-.1.1a1 1 0 0 0-.2 1.1 1 1 0 0 0 .9.6H19a1 1 0 1 1 0 2h-.1a1 1 0 0 0-.9.6" />
  </svg>
);

export const FolderIcon = () => (
  <svg {...base}>
    <path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
  </svg>
);

export const ContactIcon = () => (
  <svg {...base}>
    <path d="M4 5h16a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2z" />
    <path d="m22 7-10 7L2 7" />
  </svg>
);

export const SparklesIcon = () => (
  <svg {...base}>
    <path d="m12 3 1.6 3.9L18 8.5l-3.9 1.6L12 14l-1.6-3.9L6.5 8.5l3.9-1.6z" />
    <path d="m5 16 .8 2 .8.8-2 .8-.8 2-.8-2-2-.8 2-.8z" />
    <path d="m20 14 .6 1.5 1.5.6-1.5.6-.6 1.5-.6-1.5-1.5-.6 1.5-.6z" />
  </svg>
);
