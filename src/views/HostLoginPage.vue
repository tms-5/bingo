<template>
  <div class="ui-page">
    <h1 class="ui-title">Entrar como host</h1>
    <p class="ui-sub">ID da sala e senha de administrador.</p>

    <div class="ui-card">
      <div class="ui-field">
        <label class="ui-label" for="room_id">ID da sala</label>
        <input id="room_id" v-model="room_id" type="text" placeholder="Ex: ABC123" class="ui-input" />
      </div>

      <div class="ui-field">
        <label class="ui-label" for="password">Senha do host</label>
        <input id="password" v-model="password" type="password" placeholder="Senha de admin" class="ui-input" />
      </div>

      <button
        type="button"
        class="ui-btn ui-btn-lilac"
        :disabled="loading || !room_id || !password"
        @click="loginAsHost"
      >
        {{ loading ? 'Entrando…' : 'Entrar' }}
      </button>

      <div v-if="error" class="ui-error">{{ error }}</div>
    </div>
  </div>
</template>

<script>
export default {
  name: 'HostLoginPage',
  data() {
    return {
      room_id: '',
      password: '',
      loading: false,
      error: null,
    };
  },
  methods: {
    async loginAsHost() {
      this.loading = true;
      this.error = null;

      try {
        const verifyResponse = await fetch('/api/verify-host', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            room_id: this.room_id.toUpperCase(),
            password: this.password,
          }),
        });

        const contentType = verifyResponse.headers.get('content-type');
        if (!contentType || !contentType.includes('application/json')) {
          await verifyResponse.text();
          throw new Error('Erro ao conectar com o servidor. Verifique se a API está rodando.');
        }

        const verifyData = await verifyResponse.json();
        if (!verifyResponse.ok) throw new Error(verifyData.error || 'Senha incorreta');

        const response = await fetch(`/api/get-room?room_id=${this.room_id.toUpperCase()}`);
        if (!response.ok) {
          const errorData = await response.json().catch(() => ({ error: 'Erro ao buscar sala' }));
          throw new Error(errorData.error || 'Erro ao buscar sala');
        }

        const data = await response.json();

        const { SessionManager } = await import('../utils/session.js');
        SessionManager.saveHostSession({
          room_id: data.room.room_id,
          room_name: data.room.room_name,
          password: this.password,
          theme: data.room.theme,
          card_size: data.room.card_size,
        });

        this.$router.push({
          name: 'HostRoom',
          params: { room_id: data.room.room_id },
        });
      } catch (error) {
        console.error('Erro no login:', error);
        this.error = error.message || 'Erro ao entrar como host. Verifique o ID da sala e a senha.';
      } finally {
        this.loading = false;
      }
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
      return;
    }

    const savedSession = SessionManager.getHostSession();
    if (savedSession) {
      this.room_id = savedSession.room_id || '';
    }
  },
};
</script>
