<template>
  <div class="ui-page">
    <h1 class="ui-title">Entrar na sala</h1>
    <p class="ui-sub">Use o ID e a senha que o host compartilhou.</p>

    <div class="ui-card">
      <div class="ui-field">
        <label class="ui-label" for="room_id">ID da sala</label>
        <input id="room_id" v-model="room_id" type="text" placeholder="Ex: ABC123" class="ui-input" />
      </div>

      <div class="ui-field">
        <label class="ui-label" for="password">Senha</label>
        <input id="password" v-model="password" type="password" placeholder="Senha da sala" class="ui-input" />
      </div>

      <div class="ui-field">
        <label class="ui-label" for="user_name">Seu nome</label>
        <input id="user_name" v-model="user_name" type="text" placeholder="Como quer aparecer" class="ui-input" />
      </div>

      <div class="ui-field">
        <label class="ui-label">Avatar</label>
        <button type="button" class="avatar-pick" @click="showAvatarSelector = true">
          <img :src="getAvatarPath(selectedAvatar)" :alt="`Avatar ${selectedAvatar}`" />
          <span>Trocar</span>
        </button>
      </div>

      <button
        type="button"
        class="ui-btn ui-btn-lilac"
        :disabled="loading || !room_id || !password || !user_name"
        @click="joinRoom"
      >
        {{ loading ? 'Entrando…' : 'Entrar' }}
      </button>

      <div v-if="error" class="ui-error">{{ error }}</div>
    </div>

    <div v-if="showAvatarSelector" class="modal-overlay" @click="showAvatarSelector = false">
      <div class="modal-content" @click.stop>
        <AvatarSelector
          :current-avatar="selectedAvatar"
          @select="handleAvatarSelect"
          @close="showAvatarSelector = false"
        />
      </div>
    </div>
  </div>
</template>

<script>
import AvatarSelector from '../components/AvatarSelector.vue';

export default {
  name: 'JoinRoomPage',
  components: { AvatarSelector },
  data() {
    return {
      room_id: '',
      password: '',
      user_name: '',
      selectedAvatar: 1,
      showAvatarSelector: false,
      loading: false,
      error: null,
    };
  },
  methods: {
    getAvatarPath(avatarNum) {
      return `/avatar/avatar-${avatarNum}.png`;
    },
    handleAvatarSelect(avatarNum) {
      this.selectedAvatar = avatarNum;
      this.showAvatarSelector = false;
    },
    async joinRoom() {
      this.loading = true;
      this.error = null;

      try {
        const response = await fetch('/api/join-room', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            room_id: this.room_id.toUpperCase(),
            password: this.password,
            user_name: this.user_name,
            avatar: this.selectedAvatar,
          }),
        });

        const data = await response.json();
        if (!response.ok) throw new Error(data.error || 'Erro ao entrar na sala');

        const { SessionManager } = await import('../utils/session.js');
        SessionManager.saveUserSession({
          user_id: data.user_id,
          room_id: data.room_id,
          user_name: data.user_name,
          room_name: data.room_name,
          avatar: data.avatar || this.selectedAvatar,
        });

        this.$router.push({
          name: 'GameRoom',
          params: { room_id: data.room_id },
        });
      } catch (error) {
        this.error = error.message;
      } finally {
        this.loading = false;
      }
    },
  },
  async mounted() {
    const { SessionManager } = await import('../utils/session.js');
    const verification = await SessionManager.verifyUserSession();

    if (verification.valid) {
      this.$router.push({
        name: 'GameRoom',
        params: { room_id: verification.session.room_id },
      });
      return;
    }

    const savedSession = SessionManager.getUserSession();
    if (savedSession) {
      this.room_id = savedSession.room_id || '';
      this.user_name = savedSession.user_name || '';
      if (savedSession.avatar) this.selectedAvatar = savedSession.avatar;
    }
  },
};
</script>

<style scoped>
.avatar-pick {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  padding: 6px 12px 6px 6px;
  background: var(--bg);
  border: 1px solid var(--line);
  color: var(--ink);
  cursor: pointer;
  font: inherit;
  font-size: 12px;
  font-weight: 600;
}

.avatar-pick:hover {
  border-color: var(--lilac);
}

.avatar-pick img {
  width: 36px;
  height: 36px;
  object-fit: cover;
  display: block;
}

.modal-overlay {
  position: fixed;
  inset: 0;
  background: rgba(22, 18, 31, 0.45);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
  padding: 16px;
}

.modal-content {
  background: var(--bg-elevated);
  border: 1px solid var(--line);
  padding: 12px;
  max-width: 520px;
  width: 100%;
}
</style>
