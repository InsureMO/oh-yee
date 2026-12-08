declare global {
  interface Window {
    __yee_x_version__: string;
  }
}

export const version = "0.8.1";

if (typeof window !== 'undefined') {
  window.__yee_x_version__ = version;
}
