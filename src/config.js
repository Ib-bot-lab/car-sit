// Secret admin URL. Nothing on the public site links here.
// Change it with VITE_ADMIN_PATH in .env.
export const ADMIN_PATH = (import.meta.env.VITE_ADMIN_PATH || '/control-room').replace(/\/$/, '');
