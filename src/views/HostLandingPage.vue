<template>
  <div class="ui-page">
    <h1 class="ui-title">Host</h1>
    <p class="ui-sub">Crie uma sala ou volte a uma existente.</p>

    <div class="options">
      <router-link to="/create-room" class="option">
        <span class="option-kicker">nova</span>
        <strong>Criar sala</strong>
        <span class="option-hint">tema, cartela e senhas</span>
      </router-link>

      <router-link
        v-if="hasHostSession"
        :to="`/host-room/${hostSession.room_id}`"
        class="option"
      >
        <span class="option-kicker">continuar</span>
        <strong>Voltar à sala</strong>
        <span class="option-hint">#{{ hostSession.room_id }}</span>
      </router-link>

      <router-link v-else to="/host-login" class="option">
        <span class="option-kicker">existente</span>
        <strong>Entrar como host</strong>
        <span class="option-hint">ID + senha de admin</span>
      </router-link>
    </div>
  </div>
</template>

<script>
import { SessionManager } from '../utils/session.js';

export default {
  name: 'HostLandingPage',
  data() {
    return { hostSession: null };
  },
  computed: {
    hasHostSession() {
      return !!(this.hostSession && this.hostSession.room_id);
    },
  },
  mounted() {
    this.hostSession = SessionManager.getHostSession();
  },
};
</script>

<style scoped>
.options {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.option {
  display: flex;
  flex-direction: column;
  gap: 4px;
  padding: 14px;
  background: var(--bg-elevated);
  border: 1px solid var(--line);
  text-decoration: none;
  color: var(--ink);
}

.option:hover {
  border-color: var(--lilac);
}

.option-kicker {
  font-size: 10px;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: var(--lilac);
  font-weight: 600;
}

.option strong {
  font-size: 14px;
}

.option-hint {
  font-size: 12px;
  color: var(--muted);
}
</style>
