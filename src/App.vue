<template>
  <NavbarVue class="no-print" />
  <div id="app" class="app-shell">
    <router-view />
  </div>
</template>

<script>
import './assets/style.css';
import NavbarVue from './components/navbar/NavbarVue.vue';

export default {
  name: 'App',
  components: {
    NavbarVue,
  },
};
</script>

<style>
@import url('https://fonts.googleapis.com/css2?family=IBM+Plex+Sans:wght@400;500;600;700&family=IBM+Plex+Mono:wght@500;600&display=swap');

:root {
  --bg: #f6f2fb;
  --bg-elevated: #ffffff;
  --bg-soft: #efe8f8;
  --ink: #16121f;
  --muted: #6b6280;
  --line: #ddd2ec;
  --lilac: #7b5ea7;
  --lilac-soft: #c9b0e8;
  --lilac-deep: #5a3f86;
  --danger: #a63d5c;
  --ok: #2f6b52;

  --background-color: var(--bg);
  --text-color: var(--ink);
  --text-secondary: var(--muted);
  --bingo-blue-200: var(--lilac);
  --navbar-bg: var(--bg-soft);
  --navbar-color: var(--ink);
  --hover-navbar: #e4daf3;
  --background-danger: #fce8ef;
  --text-danger: var(--danger);
  --background-success: #e6f4ec;
  --text-success: var(--ok);
  --background-warning: #f7efd8;
  --text-warning: #7a5b12;
}

body.dark-mode {
  --bg: #1f1829;
  --bg-elevated: #2a2138;
  --bg-soft: #241b30;
  --ink: #f4eefc;
  --muted: #b0a4c4;
  --line: #3d334f;
  --lilac: #c9b0e8;
  --lilac-soft: #8f74b8;
  --lilac-deep: #ddd0f2;
  --danger: #f0a0b4;
  --ok: #7dcea0;

  --background-color: var(--bg);
  --text-color: var(--ink);
  --text-secondary: var(--muted);
  --bingo-blue-200: var(--lilac);
  --navbar-bg: var(--bg-soft);
  --navbar-color: var(--ink);
  --hover-navbar: #342a45;
  --background-danger: #3a1f2a;
  --text-danger: var(--danger);
  --background-success: #1f3a2c;
  --text-success: var(--ok);
  --background-warning: #3a3018;
  --text-warning: #f0d78c;
}

html {
  height: 100%;
}

body {
  margin: 0;
  min-height: 100%;
  background: var(--bg);
  color: var(--ink);
  font-family: 'IBM Plex Sans', system-ui, sans-serif;
  font-size: 14px;
  line-height: 1.45;
  transition: background-color 0.2s, color 0.2s;
}

#app.app-shell,
.app-shell {
  margin: 0 auto;
  padding: 64px 12px 32px;
  text-align: left;
  box-sizing: border-box;
  min-height: 100vh;
}

@media (min-width: 768px) {
  .app-shell {
    padding: 72px 16px 40px;
  }
}

h1, h2, h3 {
  font-weight: 700;
  line-height: 1.2;
  color: var(--ink);
}

a {
  color: var(--lilac);
}

button {
  font-family: inherit;
}

/* ---- UI kit compartilhado ---- */
.ui-page {
  max-width: 440px;
  margin: 0 auto;
}

.ui-title {
  font-size: 1.35rem;
  margin: 0 0 6px;
}

.ui-sub {
  margin: 0 0 20px;
  color: var(--muted);
  font-size: 13px;
}

.ui-card {
  background: var(--bg-elevated);
  border: 1px solid var(--line);
  padding: 18px;
}

.ui-label {
  display: block;
  margin-bottom: 6px;
  font-size: 12px;
  font-weight: 600;
  color: var(--muted);
  letter-spacing: 0.02em;
}

.ui-input,
.ui-select {
  width: 100%;
  box-sizing: border-box;
  padding: 10px 12px;
  border: 1px solid var(--line);
  background: var(--bg);
  color: var(--ink);
  font: inherit;
  font-size: 14px;
  border-radius: 0;
}

.ui-input:focus,
.ui-select:focus {
  outline: 2px solid var(--lilac-soft);
  border-color: var(--lilac);
}

.ui-field {
  margin-bottom: 14px;
}

.ui-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  padding: 10px 14px;
  font: inherit;
  font-size: 12px;
  font-weight: 600;
  letter-spacing: 0.04em;
  text-transform: uppercase;
  text-decoration: none;
  border-radius: 0;
  cursor: pointer;
  border: 1px solid transparent;
  transition: background 0.15s, border-color 0.15s, color 0.15s;
}

.ui-btn:disabled {
  opacity: 0.45;
  cursor: not-allowed;
}

.ui-btn-primary {
  background: var(--lilac);
  color: #fff;
  border-color: var(--lilac);
  width: 100%;
}

.ui-btn-primary:hover:not(:disabled) {
  background: var(--lilac-deep);
  border-color: var(--lilac-deep);
}

body.dark-mode .ui-btn-primary {
  color: #1a1224;
}

body.dark-mode .ui-btn-primary:hover:not(:disabled) {
  background: var(--lilac-deep);
  border-color: var(--lilac-deep);
  color: #1a1224;
}

.ui-btn-ghost {
  background: transparent;
  color: var(--ink);
  border-color: var(--line);
}

.ui-btn-ghost:hover:not(:disabled) {
  border-color: var(--lilac);
  color: var(--lilac);
}

.ui-btn-lilac {
  background: var(--lilac);
  color: #fff;
  border-color: var(--lilac);
  width: 100%;
}

.ui-btn-lilac:hover:not(:disabled) {
  background: var(--lilac-deep);
  border-color: var(--lilac-deep);
}

.ui-btn-danger {
  background: transparent;
  color: var(--danger);
  border-color: #e8c4d0;
}

.ui-error {
  margin-top: 12px;
  padding: 10px 12px;
  background: var(--background-danger);
  color: var(--text-danger);
  font-size: 13px;
}

.ui-success {
  margin-top: 12px;
  padding: 10px 12px;
  background: var(--background-success);
  color: var(--text-success);
  font-size: 13px;
}

.c-blue-200 {
  color: var(--lilac) !important;
}

@media print {
  * {
    -webkit-print-color-adjust: exact !important;
    print-color-adjust: exact !important;
  }

  body {
    background: white !important;
    color: black !important;
  }

  .no-print {
    display: none !important;
  }

  .app-shell {
    max-width: 100% !important;
    padding: 0 !important;
    margin: 0 !important;
    min-height: auto !important;
  }
}
</style>
