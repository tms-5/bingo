<template>
  <div class="ui-page">
    <h1 class="ui-title">Criar sala</h1>
    <p class="ui-sub">Defina tema, cartela e senhas. O ID aparece depois.</p>

    <div class="ui-card">
      <div class="ui-field">
        <label class="ui-label" for="room_name">Nome da sala</label>
        <input id="room_name" v-model="room_name" type="text" placeholder="Ex: Bingo da firma" class="ui-input" />
      </div>

      <div class="ui-field">
        <label class="ui-label" for="password">Senha dos jogadores</label>
        <input id="password" v-model="password" type="password" placeholder="Senha para entrar" class="ui-input" />
      </div>

      <div class="ui-field">
        <label class="ui-label" for="password_admin">Senha do host</label>
        <input id="password_admin" v-model="password_admin" type="password" placeholder="Opcional" class="ui-input" />
        <p class="hint">Se vazio, usa a mesma dos jogadores.</p>
      </div>

      <div class="ui-field">
        <label class="ui-label" for="theme">Tema</label>
        <select id="theme" v-model="theme" class="ui-select">
          <option v-for="themeOption in themes" :key="themeOption.id" :value="themeOption.id">
            {{ themeOption.name }}
          </option>
        </select>
      </div>

      <div class="ui-field">
        <label class="ui-label" for="card_size">Números na cartela</label>
        <input id="card_size" v-model.number="card_size" type="number" min="12" max="25" class="ui-input" />
        <p class="hint">Ex: 16 (4×4), 25 (5×5).</p>
      </div>

      <button
        type="button"
        class="ui-btn ui-btn-lilac"
        :disabled="loading || !room_name || !password || !theme || !card_size"
        @click="createRoom"
      >
        {{ loading ? 'Criando…' : 'Criar sala' }}
      </button>

      <div v-if="error" class="ui-error">{{ error }}</div>

      <div v-if="roomCreated" class="ui-success created">
        <p><strong>Sala pronta</strong></p>
        <p class="id-line">ID: <code>{{ room_id }}</code></p>
        <div class="created-actions">
          <button type="button" class="ui-btn ui-btn-lilac" @click="goToHost">Ir para o host</button>
          <button type="button" class="ui-btn ui-btn-ghost" @click="copyRoomId">Copiar ID</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { themes } from '../config/themes.js';

export default {
  name: 'CreateRoomPage',
  data() {
    return {
      themes,
      room_name: '',
      password: '',
      password_admin: '',
      theme: themes[0].id,
      card_size: 16,
      loading: false,
      error: null,
      roomCreated: false,
      room_id: null,
    };
  },
  methods: {
    async createRoom() {
      this.loading = true;
      this.error = null;

      try {
        const response = await fetch('/api/create-room', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            room_name: this.room_name,
            password: this.password,
            password_admin: this.password_admin || this.password,
            theme: this.theme,
            card_size: this.card_size,
          }),
        });

        const data = await response.json();
        if (!response.ok) throw new Error(data.error || 'Erro ao criar sala');

        this.room_id = data.room_id;
        this.roomCreated = true;

        const { SessionManager } = await import('../utils/session.js');
        SessionManager.saveHostSession({
          room_id: data.room_id,
          room_name: data.room_name,
          password: this.password_admin || this.password,
          theme: this.theme,
          card_size: this.card_size,
        });
      } catch (error) {
        this.error = error.message;
      } finally {
        this.loading = false;
      }
    },
    goToHost() {
      this.$router.push({
        name: 'HostRoom',
        params: { room_id: this.room_id },
      });
    },
    copyRoomId() {
      navigator.clipboard.writeText(this.room_id);
      alert('ID da sala copiado!');
    },
  },
  async mounted() {
    const { SessionManager } = await import('../utils/session.js');
    const verification = await SessionManager.verifyHostSession();
    if (verification.valid) {
      this.$router.push({
        name: 'HostRoom',
        params: { room_id: verification.session.room_id },
      });
    }
  },
};
</script>

<style scoped>
.hint {
  margin: 6px 0 0;
  font-size: 11px;
  color: var(--muted);
}

.created {
  margin-top: 14px;
}

.id-line {
  margin: 6px 0 12px;
}

.id-line code {
  font-family: 'IBM Plex Mono', monospace;
  color: var(--lilac-deep);
  font-weight: 600;
}

.created-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.created-actions .ui-btn {
  width: auto;
}
</style>
