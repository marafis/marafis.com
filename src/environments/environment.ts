export const environment = {
  production: false,
  // CMS access is retired from the browser. If publishing returns, it must be
  // authenticated server-side only — never with a client-shipped token.
  strapiApiUrl: 'https://cms.marafis.com/api',
  // Set to a form endpoint URL to submit enquiries directly. Empty string
  // means the contact form falls back to the visitor's mail client.
  contactEndpoint: '',
};
