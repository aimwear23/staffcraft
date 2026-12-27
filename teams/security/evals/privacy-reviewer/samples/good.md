**Mismatches**
- "Never share your email": `signup.js:8` sends it to Metricly.
- "Delete within 30 days": `support-export.js` keeps nightly CSV files with emails.
- "We ask before analytics": `signup.js:4` starts it before consent.
**Can be dropped:** birthday, nothing uses it.
