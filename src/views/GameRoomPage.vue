<template>
  <div class="game-room-page">
    <div class="board">
      <div class="board-top">
        <button type="button" class="player-btn" @click="showAvatarSelector = true" title="Alterar avatar">
          <img :src="getAvatarPath(userAvatar)" :alt="user_name" class="player-avatar" />
          <span class="player-meta">
            <span class="player-label">você</span>
            <span class="player-name">{{ user_name }}</span>
          </span>
        </button>
        <div class="room-meta">
          <span class="room-name">{{ room_name }}</span>
          <span class="room-id">#{{ room_id }}</span>
        </div>
      </div>

      <div v-if="loadingTheme || !cardsGenerated" class="setup">
        <span class="setup-dot"></span>
        {{ loadingTheme ? 'carregando tema' : 'montando cartela' }}
      </div>

      <div v-else class="board-body">
        <aside class="rail">
          <p class="rail-title">sorteados</p>
          <div class="rail-list">
            <p v-if="drawnNumbers.length === 0" class="rail-empty">aguardando</p>
            <div
              v-for="(num, i) in drawnNumbers"
              :key="num"
              class="rail-item"
              :class="{ hot: i === drawnNumbers.length - 1 }"
            >
              {{ getDrawnNumberDisplay(num) }}
            </div>
          </div>
        </aside>

        <main class="stage">
          <div class="stage-bar">
            <div v-if="drawnNumbers.length === 0 && !isWinner && !bingoClaimed" class="stage-actions">
              <template v-if="!hasPendingChanges">
                <button type="button" class="btn-text" @click="shuffleCardLocal">trocar cartela</button>
              </template>
              <template v-else>
                <span class="hint">nova?</span>
                <button type="button" class="btn-text" @click="shuffleCardLocal">outra</button>
                <button type="button" class="btn-fill" @click="confirmCardChange">ok</button>
                <button type="button" class="btn-text" @click="cancelCardChange">cancelar</button>
              </template>
            </div>
            <div class="zoom desktop-only">
              <button type="button" class="btn-icon" @click="cardZoom = Math.max(70, cardZoom - 10)">−</button>
              <span>{{ cardZoom }}</span>
              <button type="button" class="btn-icon" @click="cardZoom = Math.min(110, cardZoom + 10)">+</button>
            </div>
          </div>

          <div class="card-frame">
            <div
              class="bingo-card"
              :style="cardScaleStyle"
            >
              <div class="bingo-grid">
                <button
                  v-for="(cell, cellIndex) in flatCard"
                  :key="cellIndex"
                  type="button"
                  class="bingo-cell"
                  :class="{ marked: isMarked(cell.number, 0) }"
                  :style="{ background: (cell && cell.color) ? cell.color : '#d9cce8' }"
                  @click="toggleMark(cell.number, 0)"
                >
                  <img
                    v-if="cell && cell.image"
                    :src="cell.image"
                    :alt="cell.word || ''"
                    class="cell-image"
                  />
                  <span v-if="cell && cell.word" class="cell-word">{{ cell.word }}</span>
                </button>
              </div>
            </div>
          </div>

        </main>

        <div class="bingo-dock">
          <button
            type="button"
            class="btn-bingo"
            :class="{ won: isWinner }"
            :disabled="bingoClaimed || isWinner || gameHasWinner"
            @click="claimBingo"
          >
            {{ bingoClaimed ? 'bingo reivindicado' : isWinner ? 'você ganhou' : gameHasWinner ? 'jogo encerrado' : 'bingo!' }}
          </button>
        </div>
      </div>
    </div>

    <div v-if="showResultModal" class="modal-overlay" @click="closeResultModal">
      <div class="modal" @click.stop>
        <p class="modal-tag">{{ bingoResult.is_valid ? 'válido' : 'inválido' }}</p>
        <p class="modal-title">{{ bingoResult.is_valid ? 'Bingo confirmado' : 'Bingo não valeu' }}</p>
        <p class="modal-copy" v-if="bingoResult.is_valid">Parabéns, deu certo.</p>
        <p class="modal-copy" v-else>
          <template v-if="!bingoClaimed">Restam {{ 3 - invalidBingoCount }} tentativas.</template>
          <template v-else>Sem mais tentativas.</template>
        </p>
        <button type="button" class="btn-fill" @click="closeResultModal">fechar</button>
      </div>
    </div>

    <div v-if="showAvatarSelector" class="modal-overlay" @click="showAvatarSelector = false">
      <div class="modal avatar-modal" @click.stop>
        <AvatarSelector
          :current-avatar="userAvatar"
          @select="handleAvatarSelect"
          @close="showAvatarSelector = false"
        />
      </div>
    </div>

    <div v-if="loading" class="loading-overlay">
      <span class="setup-dot"></span>
    </div>
  </div>
</template>

<script>
import AvatarSelector from '../components/AvatarSelector.vue';

export default {
  name: 'GameRoomPage',
  components: {
    AvatarSelector,
  },
  data() {
    return {
      room_id: null,
      room_name: '',
      user_id: null,
      user_name: '',
      userAvatar: Math.floor(Math.random() * 33) + 1,
      theme: null,
      card_size: 16,
      themeData: [], // Dados do tema (JSON)
      card: [], // Uma única cartela
      originalCard: null, // Para backup durante a troca
      hasPendingChanges: false, // Se está em modo de edição
      cardsGenerated: false,
      loadingTheme: false,
      drawnNumbers: [],
      markedNumbers: { 0: [] }, // Apenas uma cartela (índice 0)
      bingoClaimed: false,
      isWinner: false,
      gameHasWinner: false, // Já existe vencedor na sala (desabilita botão Bingo para todos)
      bingoClaims: [],
      showResultModal: false,
      bingoResult: null,
      invalidBingoCount: 0,
      showAvatarSelector: false,
      loading: false,
      pollInterval: null,
      cardZoom: 100,
      isNarrow: typeof window !== 'undefined' ? window.innerWidth < 768 : true,
    };
  },
  computed: {
    cardCols() {
      if (!this.card || !this.card.length || !this.card[0]) return 4;
      return this.card[0].length;
    },
    flatCard() {
      if (!this.card || !this.card.length) return [];
      return this.card.flat();
    },
    cardScaleStyle() {
      if (this.isNarrow) return {};
      return { transform: `scale(${this.cardZoom / 100})` };
    },
  },
  async mounted() {
    this._onResize = () => {
      this.isNarrow = window.innerWidth < 768;
    };
    window.addEventListener('resize', this._onResize);
    this._onResize();
    // Verifica sessão usando SessionManager
    const { SessionManager } = await import('../utils/session.js');
    const verification = await SessionManager.verifyUserSession();
    
    if (!verification.valid) {
      // Sessão inválida, limpa e redireciona
      SessionManager.clearUserSession();
      alert(verification.reason || 'Sessão expirada. Por favor, faça login novamente.');
      this.$router.push('/join-room');
      return;
    }

    const sessionData = verification.session;
    this.room_id = this.$route.params.room_id || sessionData.room_id;
    this.user_id = sessionData.user_id;
    this.user_name = sessionData.user_name;
    this.room_name = verification.room?.room_name || sessionData.room_name;
    this.userAvatar = verification.user?.avatar || sessionData.avatar || Math.floor(Math.random() * 33) + 1;
    
    // Se o avatar for o padrão (1), gera um novo aleatório no cliente e salva
    if (this.userAvatar === 1) {
      this.userAvatar = Math.floor(Math.random() * 33) + 1;
      this.handleAvatarSelect(this.userAvatar);
    }

    // Atualiza sessão com dados mais recentes
    SessionManager.saveUserSession({
      ...sessionData,
      room_name: this.room_name,
      avatar: this.userAvatar,
    });

    // Aguarda carregar dados da sala primeiro para ter theme e card_size
    await this.loadRoomData();

    // Garante que temos theme e card_size (usa valores padrão se necessário)
    if (!this.theme) {
      const { themes } = await import('../config/themes.js');
      console.warn('Theme não disponível, usando padrão:', themes[0].id);
      this.theme = themes[0].id;
    }
    if (!this.card_size) {
      console.warn('card_size não disponível, usando padrão: 16');
      this.card_size = 16;
    }

    // Verifica se o usuário já tem cartela no banco e carrega avatar
    const user = await this.getUserFromServer();
    if (user && user.avatar) {
      // Só atualiza se o avatar do servidor não for o padrão (1)
      if (user.avatar !== 1) {
        this.userAvatar = user.avatar;
      }
      // Atualiza localStorage
      const session = JSON.parse(localStorage.getItem('user_session'));
      if (session) {
        session.avatar = user.avatar;
        localStorage.setItem('user_session', JSON.stringify(session));
      }
    }
    if (user && user.cards && user.cards.length > 0 && user.cards[0] && user.cards[0].length > 0) {
      // Usuário já tem cartela no servidor, carrega ela
      // Verifica se a cartela tem image e color, se não, precisa recarregar do tema
      const needsReload = user.cards[0].some(row =>
        row.some(cell => !cell.image || !cell.color)
      );

      if (needsReload) {
        console.log('Cartela do servidor sem image/color, recarregando do tema...');
        await this.loadTheme();
        // Recarrega os dados do tema para cada célula
        this.card = user.cards[0].map(row =>
          row.map(cell => {
            if (cell && cell.number && this.themeData) {
              // Busca pelo campo number do JSON
              const themeItem = this.themeData.find(t => t.number === cell.number);
              if (themeItem) {
                return {
                  number: cell.number,
                  word: themeItem.word || cell.word,
                  color: themeItem.color || cell.color || '#f0f0f0',
                  image: themeItem.image || cell.image || '',
                };
              }
            }
            return cell;
          })
        );
        // Salva a cartela atualizada
        this.saveCard();
      } else {
        this.card = user.cards[0];
        // Verifica se realmente tem todos os dados
        const hasAllData = this.card.every(row =>
          row.every(cell => cell && cell.image && cell.color && cell.word)
        );
        if (!hasAllData) {
          console.log('Cartela do servidor não tem todos os dados, recarregando do tema...');
          await this.loadTheme();
          this.card = this.card.map(row =>
            row.map(cell => {
              if (cell && cell.number && this.themeData) {
                // Busca pelo campo number do JSON
                const themeItem = this.themeData.find(t => t.number === cell.number);
                if (themeItem) {
                  return {
                    number: cell.number,
                    word: themeItem.word || cell.word,
                    color: themeItem.color || cell.color || '#f0f0f0',
                    image: themeItem.image || cell.image || '',
                  };
                }
              }
              return cell;
            })
          );
          this.saveCard();
        }
      }

      // Garante que o tema está carregado para exibir números sorteados
      if (!this.themeData || this.themeData.length === 0) {
        await this.loadTheme();
      }
        
        // Salva o estado inicial como original
        this.originalCard = JSON.parse(JSON.stringify(this.card));

      this.cardsGenerated = true;
      this.loadingTheme = false;
      // Tenta recuperar números marcados do localStorage (usando room_id)
      const savedMarked = localStorage.getItem(`marked_${this.room_id}_${this.user_name}`);
      
      // Se o jogo não tem números sorteados (foi reiniciado), começa limpo
      if (this.drawnNumbers.length === 0) {
        this.markedNumbers = { 0: [] };
      } else if (savedMarked) {
        try {
          this.markedNumbers = JSON.parse(savedMarked);
        } catch (e) {
          this.markedNumbers = { 0: [] };
        }
      } else {
        this.markedNumbers = { 0: [] };
      }
    } else {
      // Tenta recuperar cartela salva do localStorage usando room_id como identificador
      const savedCard = localStorage.getItem(`card_${this.room_id}_${this.user_name}`);
      if (savedCard) {
        try {
          const cardData = JSON.parse(savedCard);
          if (cardData.card && Array.isArray(cardData.card) && cardData.card.length > 0) {
            // Verifica se precisa recarregar dados do tema
            const needsReload = cardData.card.some(row =>
              row.some(cell => !cell.image || !cell.color)
            );

            if (needsReload) {
              console.log('Cartela do localStorage sem image/color, recarregando do tema...');
              await this.loadTheme();
              // Recarrega os dados do tema para cada célula
              this.card = cardData.card.map(row =>
                row.map(cell => {
                  if (cell.number && this.themeData) {
                    // Busca pelo campo number do JSON
                    const themeItem = this.themeData.find(t => t.number === cell.number);
                    if (themeItem) {
                      return {
                        ...cell,
                        image: themeItem.image,
                        color: themeItem.color,
                        word: themeItem.word,
                      };
                    }
                  }
                  return cell;
                })
              );
            } else {
              this.card = cardData.card;
            }

            // Garante que o tema está carregado para exibir números sorteados
            if (!this.themeData || this.themeData.length === 0) {
              await this.loadTheme();
            }
            
            // Salva o estado inicial como original
            this.originalCard = JSON.parse(JSON.stringify(this.card));

            this.markedNumbers = cardData.markedNumbers || { 0: [] };
            this.cardsGenerated = true;
            this.loadingTheme = false;
          } else {
            throw new Error('Cartela inválida');
          }
        } catch (e) {
          console.error('Erro ao carregar cartela salva:', e);
          // Se houver erro, gera nova cartela
          await this.generateNewCard();
        }
      } else {
        // Gera cartela automaticamente se não existir
        await this.generateNewCard();
      }
    }

    // Inicia polling para atualizar números sorteados e resultados
    this.startPolling();
  },
  beforeUnmount() {
    if (this._onResize) window.removeEventListener('resize', this._onResize);
    if (this.pollInterval) clearInterval(this.pollInterval);
  },
  methods: {
    async loadRoomData() {
      try {
        if (!this.room_id) {
          console.error('room_id não disponível');
          return;
        }

        // Passa user_id para filtrar dados e verificar se ainda está na sala
        const response = await fetch(`/api/get-room?room_id=${this.room_id}&user_id=${this.user_id}`);

        if (response.status === 404) {
          const data = await response.json().catch(() => ({}));
          
          if (this.pollInterval) {
            clearInterval(this.pollInterval);
            this.pollInterval = null;
          }
          const { SessionManager } = await import('../utils/session.js');
          SessionManager.clearUserSession();
          
          if (data.user_kicked) {
            alert('Você foi removido da sala pelo host.');
          } else {
            alert('Sala não encontrada ou foi encerrada.');
          }
          
          this.$router.push('/join-room');
          return;
        }

        if (!response.ok) {
          throw new Error(`Erro ao buscar sala: ${response.status}`);
        }

        const data = await response.json();

        if (!data.room) {
          throw new Error('Sala não encontrada na resposta');
        }

        this.gameHasWinner = !!data.room.winner;
        
        const allDrawnNumbers = data.room.drawn_numbers || [];
        
        // Se o jogo começou (tem números sorteados) e o usuário tem trocas pendentes, reverte
        if (allDrawnNumbers.length > 0 && this.hasPendingChanges) {
          this.cancelCardChange();
        }

        this.drawnNumbers = allDrawnNumbers.slice(allDrawnNumbers.length - 2).reverse();
        this.bingoClaims = data.room.bingo_claims || [];

        // Atualiza theme e card_size (usa valores padrão se não existirem)
        if (!this.theme && !data.room.theme) {
          const { themes } = await import('../config/themes.js');
          this.theme = themes[0].id;
        } else {
          this.theme = data.room.theme || this.theme;
        }
        this.card_size = data.room.card_size || this.card_size || 16;

        // Detecta reinício de jogo: tinha números antes e agora zerou
        // (Movido para depois da atualização do tema para garantir que generateNewCard funcione)
        if (this.drawnNumbers.length > 0 && allDrawnNumbers.length === 0) {
          this.markedNumbers = { 0: [] };
          this.saveCard();
          this.invalidBingoCount = 0;
          this.showResultModal = false;
          this.bingoResult = null;
          // Gera nova cartela automaticamente ao reiniciar o jogo
          await this.generateNewCard();
          this.hasPendingChanges = false;
        }

        // Atualiza room_name se estiver na resposta
        if (data.room.room_name) {
          this.room_name = data.room.room_name;
        }

        // Verifica se o usuário já ganhou
        if (data.users) {
          const user = data.users.find(u => u.user_id === this.user_id);
          if (user) {
            this.isWinner = user.is_winner;
            this.bingoClaimed = user.has_bingo;
            
            // Evita flicker (race condition): só atualiza se o valor novo for maior ou se o jogo reiniciou
            const newCount = user.invalid_bingo_count || 0;
            if (newCount >= this.invalidBingoCount || allDrawnNumbers.length === 0) {
              this.invalidBingoCount = newCount;
            }
          }
        }
      } catch (error) {
        console.error('Erro ao carregar dados da sala:', error);
        throw error; // Propaga o erro para o chamador
      }
    },
    async getUserFromServer() {
      try {
        const response = await fetch(`/api/get-room?room_id=${this.room_id}`);
        const data = await response.json();
        if (data.users) {
          return data.users.find(u => u.user_id === this.user_id);
        }
      } catch (error) {
        console.error('Erro ao buscar usuário:', error);
      }
      return null;
    },
    async loadTheme() {
      // Se já está carregando ou já tem dados, não faz nada
      if (this.loadingTheme) {
        // Aguarda o carregamento atual terminar
        while (this.loadingTheme) {
          await new Promise(resolve => setTimeout(resolve, 100));
        }
        return;
      }

      if (this.themeData.length > 0) {
        return; // Já tem dados carregados
      }

      this.loadingTheme = true;
      try {
        // Carrega o JSON do tema
        // Busca o path do tema usando a configuração
        const { getThemePath } = await import('../config/themes.js');
        const themePath = getThemePath(this.theme);
        console.log('Carregando tema:', themePath);

        const response = await fetch(themePath);
        if (!response.ok) {
          throw new Error(`Erro ao carregar tema: ${response.status} ${response.statusText}`);
        }

        const data = await response.json();
        console.log('Tema carregado:', data?.length, 'itens');

        if (!data || !Array.isArray(data) || data.length === 0) {
          throw new Error('Tema vazio ou formato inválido');
        }

        this.themeData = data;
      } catch (error) {
        console.error('Erro ao carregar tema:', error);
        this.themeData = []; // Limpa dados inválidos
        this.loadingTheme = false;
        throw error; // Propaga o erro
      } finally {
        this.loadingTheme = false;
      }
    },
    async generateNewCard() {
      try {
        if (!this.theme || !this.card_size) {
          console.error('Theme ou card_size não disponíveis:', {
            theme: this.theme,
            card_size: this.card_size,
            room_id: this.room_id
          });

          // Tenta carregar novamente os dados da sala
          await this.loadRoomData();

          if (!this.theme || !this.card_size) {
            throw new Error('Theme ou card_size não disponíveis após recarregar dados da sala');
          }
        }

        // Carrega o tema
        await this.loadTheme();

        // Verifica se o tema foi carregado corretamente
        if (!this.themeData || this.themeData.length === 0) {
          throw new Error('Tema não carregado ou vazio após tentativa de carregamento');
        }

        // Gera a cartela
        this.generateCard();
      } catch (error) {
        console.error('Erro ao gerar nova cartela:', error);
        this.loadingTheme = false;
        this.cardsGenerated = false;
        alert(`Erro ao gerar cartela: ${error.message}. Tente recarregar a página.`);
      }
    },
    shuffleCardLocal() {
      if (!this.themeData || this.themeData.length === 0) return;

      // Se é a primeira vez que clica em trocar, salva o backup
      if (!this.hasPendingChanges) {
        this.originalCard = JSON.parse(JSON.stringify(this.card));
        this.hasPendingChanges = true;
      }

      try {
        const size = Math.sqrt(this.card_size);
        const rows = Math.floor(size);
        const cols = Math.ceil(this.card_size / rows);

        // Embaralha
        const shuffled = [...this.themeData].sort(() => Math.random() - 0.5);

        const newCard = [];
        let itemIndex = 0;

        for (let i = 0; i < rows; i++) {
          const row = [];
          for (let j = 0; j < cols && itemIndex < this.card_size; j++) {
            const item = shuffled[itemIndex % shuffled.length];
            const cellData = {
              number: item.number || itemIndex + 1,
              word: item.word || `Item ${itemIndex + 1}`,
              color: item.color || '#f0f0f0',
              image: item.image || '',
            };
            row.push(cellData);
            itemIndex++;
          }
          newCard.push(row);
        }

        this.card = newCard;
        // Limpa marcações visualmente enquanto troca
        this.markedNumbers = { 0: [] };
        
      } catch (error) {
        console.error('Erro ao embaralhar localmente:', error);
      }
    },
    confirmCardChange() {
      // Salva a nova cartela no backend e localStorage
      this.saveCard();
      // Atualiza o original para o novo confirmado
      this.originalCard = JSON.parse(JSON.stringify(this.card));
      this.hasPendingChanges = false;
    },
    cancelCardChange() {
      if (this.originalCard) {
        this.card = JSON.parse(JSON.stringify(this.originalCard));
        // Recupera as marcações salvas no localStorage se houver (embora antes do jogo começar não deva ter muitas)
        const savedMarked = localStorage.getItem(`marked_${this.room_id}_${this.user_name}`);
        this.markedNumbers = savedMarked ? JSON.parse(savedMarked) : { 0: [] };
      }
      this.hasPendingChanges = false;
    },
    generateCard() {
      if (!this.themeData || this.themeData.length === 0) {
        console.error('Tema não carregado');
        this.loadingTheme = false;
        return;
      }

      try {
        // Calcula dimensões da cartela (ex: 25 = 5x5, 16 = 4x4)
        const size = Math.sqrt(this.card_size);
        const rows = Math.floor(size);
        const cols = Math.ceil(this.card_size / rows);

        // Embaralha os dados do tema
        const shuffled = [...this.themeData].sort(() => Math.random() - 0.5);

        // Gera a cartela
        this.card = [];
        let itemIndex = 0;

        for (let i = 0; i < rows; i++) {
          const row = [];
          for (let j = 0; j < cols && itemIndex < this.card_size; j++) {
            const item = shuffled[itemIndex % shuffled.length];
            if (!item || !item.word || !item.color || !item.image) {
              console.error('Item do tema inválido:', item, 'no índice', itemIndex);
            }
            const cellData = {
              number: item.number || itemIndex + 1, // Usa o number do JSON, fallback para índice + 1
              word: item.word || `Item ${itemIndex + 1}`,
              color: item.color || '#f0f0f0',
              image: item.image || '',
            };

            // Valida que tem todos os dados
            if (!cellData.image || !cellData.color || !cellData.word) {
              console.warn('Célula gerada sem dados completos:', cellData, 'Item original:', item);
            }

            row.push(cellData);
            itemIndex++;
          }
          this.card.push(row);
        }

        console.log('Cartela gerada - primeira célula:', this.card[0]?.[0]); // Log para debug
        console.log('Tema carregado com', this.themeData.length, 'itens');
        console.log('Primeiro item do tema:', this.themeData[0]);

        // Verifica se todas as células têm image e color
        const allCellsHaveData = this.card.every(row =>
          row.every(cell => cell && cell.image && cell.color && cell.word)
        );
        console.log('Todas as células têm dados completos?', allCellsHaveData);

        // Define CSS variable para grid
        this.$nextTick(() => {
          const root = document.documentElement;
          root.style.setProperty('--cols', cols);
        });

        this.cardsGenerated = true;
        this.markedNumbers = { 0: [] };
        this.loadingTheme = false;

        // Define o original
        this.originalCard = JSON.parse(JSON.stringify(this.card));

        // Salva cartela
        this.saveCard();
      } catch (error) {
        console.error('Erro ao gerar cartela:', error);
        this.loadingTheme = false;
        alert('Erro ao gerar cartela. Tente recarregar a página.');
      }
    },
    isMarked(number, cardIndex) {
      if (!number) return false;
      const marked = this.markedNumbers[cardIndex] || [];
      return marked.includes(number);
    },
    toggleMark(number, cardIndex) {
      if (!number || this.bingoClaimed || this.isWinner) return;

      if (!this.markedNumbers[cardIndex]) {
        this.markedNumbers[cardIndex] = [];
      }

      const index = this.markedNumbers[cardIndex].indexOf(number);
      if (index > -1) {
        this.markedNumbers[cardIndex].splice(index, 1);
      } else {
        this.markedNumbers[cardIndex].push(number);
      }

      this.saveCard();
    },
    getCellColor(cell) {
      return cell.color || '#f0f0f0';
    },
    getDrawnNumberDisplay(number) {
      // Converte para número para garantir comparação correta
      const num = typeof number === 'string' ? parseInt(number, 10) : number;

      // Busca no tema pelo campo number
      if (this.themeData && this.themeData.length > 0) {
        const item = this.themeData.find(t => {
          const itemNum = typeof t.number === 'string' ? parseInt(t.number, 10) : t.number;
          return itemNum === num;
        });
        if (item && item.word) {
          return item.word; // Mostra apenas o nome do item
        }
      }

      // Fallback: busca na cartela
      if (this.card && this.card.length > 0) {
        for (const row of this.card) {
          for (const cell of row) {
            if (cell && cell.number) {
              const cellNum = typeof cell.number === 'string' ? parseInt(cell.number, 10) : cell.number;
              if (cellNum === num && cell.word) {
                return cell.word; // Mostra apenas o nome do item
              }
            }
          }
        }
      }

      // Último fallback: mostra apenas o número se não encontrar
      console.warn(`getDrawnNumberDisplay: Não encontrou item para número ${num}. ThemeData length: ${this.themeData?.length || 0}, Card: ${this.card ? 'existe' : 'não existe'}`);
      return `Número ${num}`;
    },
    async claimBingo() {
      if (this.bingoClaimed || this.isWinner) return;

      this.loading = true;

      try {
        const response = await fetch('/api/claim-bingo', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            room_id: this.room_id,
            user_id: this.user_id,
            cards: Array.isArray(this.card) && Array.isArray(this.card[0]) ? [this.card] : [this.card], // Garante formato correto: [[cartela]]
            markedNumbers: this.markedNumbers,
          }),
        });

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.error || 'Erro ao validar bingo');
        }

        this.bingoClaimed = data.is_blocked;
        this.invalidBingoCount = data.invalid_bingo_count || 0;
        this.bingoResult = data.claim;
        this.showResultModal = true;

        if (data.claim.is_valid) {
          this.isWinner = true;
        }

        // Atualiza lista de claims
        await this.loadRoomData();
      } catch (error) {
        alert(error.message);
      } finally {
        this.loading = false;
      }
    },
    closeResultModal() {
      this.showResultModal = false;
    },
    getAvatarPath(avatarNum) {
      return `/avatar/avatar-${avatarNum}.png`;
    },
    async handleAvatarSelect(avatarNum) {
      this.userAvatar = avatarNum;
      this.showAvatarSelector = false;

      // Atualiza no servidor
      try {
        const response = await fetch('/api/update-avatar', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            room_id: this.room_id,
            user_id: this.user_id,
            avatar: avatarNum,
          }),
        });

        if (!response.ok) {
          throw new Error('Erro ao atualizar avatar');
        }

          // Atualiza localStorage usando SessionManager
          const { SessionManager } = await import('../utils/session.js');
          const session = SessionManager.getUserSession();
          if (session) {
            SessionManager.saveUserSession({
              ...session,
              avatar: avatarNum,
            });
          }
      } catch (error) {
        console.error('Erro ao atualizar avatar:', error);
        alert('Erro ao atualizar avatar. Tente novamente.');
      }
    },
    saveCard() {
      // Salva usando nome da sala e nome do usuário como identificador
      localStorage.setItem(`card_${this.room_id}_${this.user_name}`, JSON.stringify({
        card: this.card,
        markedNumbers: this.markedNumbers,
      }));

      // Salva números marcados separadamente
      localStorage.setItem(`marked_${this.room_id}_${this.user_name}`, JSON.stringify(this.markedNumbers));

      // Salva no servidor também
      // this.card é um array de linhas: [[cell1, cell2], [cell3, cell4], ...]
      // cards deve ser um array de cartelas: [[[linha1], [linha2], ...]]
      // Então [this.card] cria o formato correto
      if (this.user_id && this.room_id && this.card && Array.isArray(this.card) && this.card.length > 0) {
        // Garante que não está salvando estrutura aninhada incorretamente
        const cardsToSave = Array.isArray(this.card[0]) ? [this.card] : [[this.card]];

        fetch('/api/save-cards', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            user_id: this.user_id,
            room_id: this.room_id,
            cards: cardsToSave,
          }),
        }).catch(err => console.error('Erro ao salvar cartela:', err));
      }
    },
    startPolling() {
      this.pollInterval = setInterval(() => {
        this.loadRoomData();
      }, 2000); // Atualiza a cada 2 segundos
    },
  },
};
</script>

<style scoped>
.game-room-page {
  max-width: 920px;
  margin: 0 auto;
  color: var(--ink);
  padding-bottom: 88px; /* espaço pro dock sticky no mobile */
}

.board {
  border: 1px solid var(--line);
  background: var(--bg-elevated);
}

.board-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding: 10px 12px;
  border-bottom: 1px solid var(--line);
  background: var(--bg-soft);
}

.player-btn {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 3px 10px 3px 3px;
  background: var(--bg-elevated);
  border: 1px solid var(--line);
  color: var(--ink);
  cursor: pointer;
  font: inherit;
  font-size: 12px;
}

.player-btn:hover { border-color: var(--lilac); }

.player-avatar {
  width: 28px;
  height: 28px;
  object-fit: cover;
  display: block;
}

.player-meta {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  line-height: 1.15;
}

.player-label {
  font-size: 9px;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--lilac);
  font-weight: 600;
}

.player-name {
  font-size: 12px;
  font-weight: 600;
  max-width: 120px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.room-meta {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  min-width: 0;
}

.room-name {
  font-size: 13px;
  font-weight: 600;
  max-width: 160px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.room-id {
  font-family: 'IBM Plex Mono', monospace;
  font-size: 11px;
  color: var(--lilac);
}

.setup {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 48px 16px;
  color: var(--muted);
  font-size: 13px;
}

.setup-dot {
  width: 12px;
  height: 12px;
  border: 1.5px solid var(--line);
  border-top-color: var(--lilac);
  border-radius: 50%;
  animation: spin 0.7s linear infinite;
  display: inline-block;
}

/* ===== mobile-first: cartela em destaque ===== */
.board-body {
  display: flex;
  flex-direction: column;
}

.rail {
  order: 1;
  display: flex;
  flex-direction: row;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
  padding: 10px 12px;
  border-bottom: 1px solid var(--line);
  background: var(--bg);
}

.rail-title {
  margin: 0;
  font-size: 10px;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: var(--muted);
  font-weight: 600;
  flex-shrink: 0;
}

.rail-list {
  display: flex;
  flex-direction: row;
  flex-wrap: wrap;
  gap: 6px;
  flex: 1;
  min-width: 0;
}

.rail-empty {
  margin: 0;
  color: var(--muted);
  font-size: 12px;
}

.rail-item {
  font-family: 'IBM Plex Mono', monospace;
  font-size: 12px;
  font-weight: 600;
  padding: 6px 10px;
  background: var(--bg-elevated);
  border: 1px solid var(--line);
  color: var(--ink);
  max-width: 100%;
  word-break: break-word;
}

.rail-item.hot {
  border-color: var(--lilac);
  background: var(--bg-soft);
  color: var(--lilac-deep);
}

.stage {
  order: 2;
  padding: 8px;
  display: flex;
  flex-direction: column;
  gap: 8px;
  min-width: 0;
  max-width: 100%;
  overflow: hidden;
  background: var(--bg-elevated);
}

.stage-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  flex-wrap: wrap;
}

.stage-actions {
  display: flex;
  align-items: center;
  gap: 6px;
  flex-wrap: wrap;
}

.hint { font-size: 12px; color: var(--muted); }

.desktop-only { display: none; }

.btn-text,
.btn-fill,
.btn-icon {
  font: inherit;
  border-radius: 0;
  cursor: pointer;
}

.btn-text {
  padding: 8px 12px;
  font-size: 11px;
  font-weight: 600;
  letter-spacing: 0.03em;
  text-transform: uppercase;
  background: transparent;
  border: 1px solid var(--line);
  color: var(--ink);
}

.btn-text:hover {
  border-color: var(--lilac);
  color: var(--lilac);
}

.btn-fill {
  padding: 8px 12px;
  font-size: 11px;
  font-weight: 600;
  letter-spacing: 0.03em;
  text-transform: uppercase;
  background: var(--lilac);
  border: 1px solid var(--lilac);
  color: #fff;
}

.btn-fill:hover {
  background: var(--lilac-deep);
  border-color: var(--lilac-deep);
}

.zoom {
  align-items: center;
  gap: 4px;
  margin-left: auto;
  font-family: 'IBM Plex Mono', monospace;
  font-size: 11px;
  color: var(--muted);
}

.btn-icon {
  width: 28px;
  height: 28px;
  padding: 0;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  background: var(--bg);
  border: 1px solid var(--line);
  color: var(--ink);
  font-size: 14px;
}

.btn-icon:hover {
  border-color: var(--lilac);
  color: var(--lilac);
}

.card-frame {
  width: 100%;
  max-width: 100%;
  overflow: hidden;
  padding: 0;
}

.bingo-card {
  width: 100%;
  max-width: 100%;
  transform-origin: top center;
  background: var(--bg);
  padding: 6px;
  border: 1px solid var(--line);
  box-sizing: border-box;
  overflow: hidden;
}

.bingo-grid {
  display: grid;
  /* mobile: 2 colunas */
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 8px;
  width: 100%;
}

.bingo-cell {
  aspect-ratio: 1 / 1;
  width: 100%;
  height: auto !important; /* sobrescreve CSS global antigo */
  min-width: 0 !important;
  max-width: 100%;
  min-height: 0;
  display: flex !important;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 2px;
  padding: 3px !important;
  margin: 0 !important;
  border: 1px solid rgba(22, 18, 31, 0.1) !important;
  border-radius: 10px !important;
  cursor: pointer;
  font-family: inherit;
  font-size: inherit;
  font-weight: inherit;
  line-height: 1.1;
  background-image: none !important;
  box-shadow: none;
  overflow: hidden;
  box-sizing: border-box;
  transition: transform 0.1s, box-shadow 0.1s;
  -webkit-tap-highlight-color: transparent;
  touch-action: manipulation;
}

.bingo-cell:active {
  transform: scale(0.96);
}

.bingo-cell:hover {
  border-color: var(--lilac) !important;
  box-shadow: 0 2px 8px rgba(123, 94, 167, 0.15);
}

.bingo-cell.marked {
  filter: grayscale(0.8) brightness(0.65);
  box-shadow: inset 0 0 0 2px var(--ink);
  position: relative;
  opacity: 0.2;
}

.cell-image {
  width: auto;
  max-width: 48%;
  max-height: 48%;
  height: auto;
  object-fit: contain;
  display: block;
  flex-shrink: 1;
}

.cell-word {
  font-size: clamp(10px, 3.2vw, 14px);
  font-weight: 700;
  color: #fff;
  text-shadow: 0 1px 2px rgba(0, 0, 0, 0.75);
  text-align: center;
  line-height: 1.15;
  word-break: break-word;
  overflow: hidden;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  max-width: 100%;
  padding: 0 2px;
}

/* tablet: 3 colunas */
@media (min-width: 600px) {
  .bingo-grid {
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 8px;
  }

  .cell-word {
    font-size: clamp(9px, 2.2vw, 12px);
  }
}

/* desktop / telas maiores: 4 colunas */
@media (min-width: 900px) {
  .bingo-grid {
    grid-template-columns: repeat(4, minmax(0, 1fr));
    gap: 8px;
  }

  .cell-word {
    font-size: clamp(9px, 1.4vw, 12px);
  }
}

.results {
  border-top: 1px solid var(--line);
  padding-top: 10px;
}

.results ul {
  list-style: none;
  margin: 8px 0 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.results li {
  display: grid;
  grid-template-columns: 20px 1fr auto;
  gap: 8px;
  align-items: center;
  padding: 8px 10px;
  background: var(--bg);
  border: 1px solid var(--line);
  font-size: 12px;
}

.results li b {
  font-family: 'IBM Plex Mono', monospace;
  color: var(--muted);
}

.results li em {
  font-style: normal;
  font-size: 10px;
  text-transform: uppercase;
  letter-spacing: 0.04em;
  color: var(--muted);
}

.results li.valid em { color: var(--lilac-deep); }
.results li.invalid em { color: var(--muted); }
.results li.mine {
  border-color: var(--lilac);
  background: var(--bg-soft);
}

.bingo-dock {
  order: 3;
  position: fixed;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 50;
  padding: 10px 12px calc(10px + env(safe-area-inset-bottom));
  background: linear-gradient(to top, var(--bg) 60%, transparent);
  pointer-events: none;
}

.bingo-dock .btn-bingo {
  pointer-events: auto;
  width: 100%;
  max-width: 920px;
  margin: 0 auto;
  display: block;
  padding: 14px 16px;
  border: 1px solid var(--lilac);
  background: var(--lilac);
  color: #fff;
  font: inherit;
  font-size: 14px;
  font-weight: 700;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  cursor: pointer;
  box-shadow: 0 8px 24px rgba(90, 63, 134, 0.28);
}

.btn-bingo:hover:not(:disabled) {
  background: var(--lilac-deep);
  border-color: var(--lilac-deep);
}

.btn-bingo.won {
  background: var(--ink);
  border-color: var(--ink);
}

.btn-bingo:disabled {
  opacity: 0.45;
  cursor: not-allowed;
  box-shadow: none;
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

.modal {
  background: var(--bg-elevated);
  border: 1px solid var(--line);
  padding: 20px 16px;
  width: 100%;
  max-width: 340px;
  color: var(--ink);
}

.modal-tag {
  margin: 0 0 4px;
  font-size: 10px;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: var(--lilac);
  font-weight: 600;
}

.modal-title {
  margin: 0 0 8px;
  font-size: 16px;
  font-weight: 700;
}

.modal-copy {
  margin: 0 0 14px;
  font-size: 13px;
  color: var(--muted);
}

.avatar-modal {
  max-width: 520px;
  padding: 12px;
}

.loading-overlay {
  position: fixed;
  inset: 0;
  background: rgba(246, 242, 251, 0.7);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 999;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

/* desktop: rail lateral + zoom */
@media (min-width: 768px) {
  .game-room-page {
    padding-bottom: 24px;
  }

  .board-body {
    display: grid;
    grid-template-columns: 160px 1fr;
    grid-template-rows: 1fr auto;
  }

  .rail {
    order: unset;
    grid-column: 1;
    grid-row: 1 / -1;
    flex-direction: column;
    align-items: stretch;
    border-bottom: none;
    border-right: 1px solid var(--line);
    padding: 12px;
  }

  .rail-list {
    flex-direction: column;
    flex: 1;
  }

  .stage {
    order: unset;
    grid-column: 2;
    grid-row: 1;
    padding: 14px;
  }

  .desktop-only {
    display: inline-flex;
  }

  .card-frame {
    display: flex;
    justify-content: center;
  }

  .bingo-card {
    width: min(100%, 520px);
  }

  .bingo-dock {
    order: unset;
    position: static;
    grid-column: 2;
    grid-row: 2;
    padding: 0 14px 14px;
    background: transparent;
    pointer-events: auto;
  }

  .bingo-dock .btn-bingo {
    max-width: 280px;
    margin: 0 auto;
    box-shadow: none;
  }
}
</style>
