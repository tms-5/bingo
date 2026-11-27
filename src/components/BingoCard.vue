<template>
  <div 
    class="bingo-card" 
    :class="[
      'items-' + items,
      { 'christmas-frame': isSpecialChristmasTheme }
    ]"
  >
    <!-- Moldura Artística de Natal (apenas para natal-do-caos e confra-et) -->
    <template v-if="isSpecialChristmasTheme">
      <!-- Defs com gradientes para bolas e fitas de natal -->
      <svg width="0" height="0" style="position: absolute; width: 0; height: 0; pointer-events: none;">
        <defs>
          <radialGradient id="goldBall" cx="35%" cy="35%" r="65%">
            <stop offset="0%" stop-color="#fff8db"/>
            <stop offset="35%" stop-color="#ffd700"/>
            <stop offset="75%" stop-color="#c59b27"/>
            <stop offset="100%" stop-color="#7a5500"/>
          </radialGradient>
          <radialGradient id="redBall" cx="35%" cy="35%" r="65%">
            <stop offset="0%" stop-color="#ff8585"/>
            <stop offset="35%" stop-color="#d32f2f"/>
            <stop offset="75%" stop-color="#9a0007"/>
            <stop offset="100%" stop-color="#550000"/>
          </radialGradient>
        </defs>
      </svg>

      <!-- Canto Superior Esquerdo -->
      <svg class="corner-decor top-left" viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg">
        <!-- Ramos de pinheiro camadas 1, 2 e 3 -->
        <path d="M0 0 L55 14 L30 26 L68 34 L42 46 L70 60 L38 56 L20 85 L10 58 L0 100 Z" fill="#133e21"/>
        <path d="M6 0 L44 10 L26 22 L56 26 L34 36 L58 48 L28 46 L16 70 L8 50 Z" fill="#1e6034"/>
        <path d="M14 0 L36 6 L20 15 L46 19 L30 27 L48 36 L22 36 L12 52 L5 36 Z" fill="#388e3c"/>
        <!-- Bengala Doce de Natal (Candy Cane) -->
        <path d="M30 65 L48 28 C52 20 62 20 66 26 C70 32 66 40 58 42 L52 44" stroke="#ffffff" stroke-width="6" stroke-linecap="round"/>
        <path d="M30 65 L48 28 C52 20 62 20 66 26 C70 32 66 40 58 42 L52 44" stroke="#d32f2f" stroke-width="6" stroke-dasharray="6 6" stroke-linecap="round"/>
        <!-- Bola Dourada de Natal pendurada -->
        <line x1="56" y1="0" x2="56" y2="44" stroke="#d4af37" stroke-width="1.5"/>
        <circle cx="56" cy="56" r="12" fill="url(#goldBall)"/>
        <circle cx="52" cy="52" r="3.5" fill="#fff" opacity="0.7"/>
        <polygon points="56,42 54,44 58,44" fill="#b8860b"/>
        <!-- Bola Vermelha de Natal menor pendurada -->
        <line x1="80" y1="0" x2="80" y2="28" stroke="#d4af37" stroke-width="1.2"/>
        <circle cx="80" cy="38" r="9" fill="url(#redBall)"/>
        <circle cx="77" cy="35" r="2.5" fill="#fff" opacity="0.6"/>
        <!-- Grande Laço de Fita Vermelha de Natal com pontas -->
        <path d="M22 22 C10 10 2 28 20 34 C2 42 10 58 22 46 C28 60 42 54 32 40 C50 44 54 26 36 26 C42 10 30 6 22 22 Z" fill="#c62828" stroke="#8e0000" stroke-width="1.2"/>
        <path d="M18 34 Q20 62 10 80 Q26 68 26 42 Z" fill="#b71c1c" stroke="#8e0000" stroke-width="0.8"/>
        <path d="M32 34 Q42 62 52 74 Q38 64 30 42 Z" fill="#b71c1c" stroke="#8e0000" stroke-width="0.8"/>
        <circle cx="26" cy="34" r="6" fill="#d32f2f" stroke="#ffd700" stroke-width="1.2"/>
        <!-- Bagas vermelhas de azevinho com brilho -->
        <circle cx="72" cy="24" r="4.5" fill="#d32f2f"/>
        <circle cx="71" cy="23" r="1.2" fill="#fff" opacity="0.8"/>
        <circle cx="80" cy="28" r="4" fill="#b71c1c"/>
        <circle cx="72" cy="34" r="4" fill="#ff1744"/>
        <!-- Estrelas douradas cintilantes -->
        <polygon points="95,12 97,19 104,21 98,25 100,32 94,27 88,32 90,25 84,21 91,19" fill="#ffd700"/>
        <polygon points="40,82 41,86 45,87 42,90 43,94 40,91 37,94 38,90 35,87 39,86" fill="#ffd700"/>
        <polygon points="106,44 107,47 110,48 108,50 109,53 106,51 104,53 105,50 103,48 105,47" fill="#ffe082"/>
      </svg>

      <!-- Canto Superior Direito -->
      <svg class="corner-decor top-right" viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg">
        <g transform="scale(-1, 1) translate(-120, 0)">
          <path d="M0 0 L55 14 L30 26 L68 34 L42 46 L70 60 L38 56 L20 85 L10 58 L0 100 Z" fill="#133e21"/>
          <path d="M6 0 L44 10 L26 22 L56 26 L34 36 L58 48 L28 46 L16 70 L8 50 Z" fill="#1e6034"/>
          <path d="M14 0 L36 6 L20 15 L46 19 L30 27 L48 36 L22 36 L12 52 L5 36 Z" fill="#388e3c"/>
          <path d="M30 65 L48 28 C52 20 62 20 66 26 C70 32 66 40 58 42 L52 44" stroke="#ffffff" stroke-width="6" stroke-linecap="round"/>
          <path d="M30 65 L48 28 C52 20 62 20 66 26 C70 32 66 40 58 42 L52 44" stroke="#d32f2f" stroke-width="6" stroke-dasharray="6 6" stroke-linecap="round"/>
          <line x1="56" y1="0" x2="56" y2="44" stroke="#d4af37" stroke-width="1.5"/>
          <circle cx="56" cy="56" r="12" fill="url(#goldBall)"/>
          <circle cx="52" cy="52" r="3.5" fill="#fff" opacity="0.7"/>
          <polygon points="56,42 54,44 58,44" fill="#b8860b"/>
          <line x1="80" y1="0" x2="80" y2="28" stroke="#d4af37" stroke-width="1.2"/>
          <circle cx="80" cy="38" r="9" fill="url(#redBall)"/>
          <circle cx="77" cy="35" r="2.5" fill="#fff" opacity="0.6"/>
          <path d="M22 22 C10 10 2 28 20 34 C2 42 10 58 22 46 C28 60 42 54 32 40 C50 44 54 26 36 26 C42 10 30 6 22 22 Z" fill="#c62828" stroke="#8e0000" stroke-width="1.2"/>
          <path d="M18 34 Q20 62 10 80 Q26 68 26 42 Z" fill="#b71c1c" stroke="#8e0000" stroke-width="0.8"/>
          <path d="M32 34 Q42 62 52 74 Q38 64 30 42 Z" fill="#b71c1c" stroke="#8e0000" stroke-width="0.8"/>
          <circle cx="26" cy="34" r="6" fill="#d32f2f" stroke="#ffd700" stroke-width="1.2"/>
          <circle cx="72" cy="24" r="4.5" fill="#d32f2f"/>
          <circle cx="71" cy="23" r="1.2" fill="#fff" opacity="0.8"/>
          <circle cx="80" cy="28" r="4" fill="#b71c1c"/>
          <circle cx="72" cy="34" r="4" fill="#ff1744"/>
          <polygon points="95,12 97,19 104,21 98,25 100,32 94,27 88,32 90,25 84,21 91,19" fill="#ffd700"/>
          <polygon points="40,82 41,86 45,87 42,90 43,94 40,91 37,94 38,90 35,87 39,86" fill="#ffd700"/>
          <polygon points="106,44 107,47 110,48 108,50 109,53 106,51 104,53 105,50 103,48 105,47" fill="#ffe082"/>
        </g>
      </svg>

      <!-- Canto Inferior Esquerdo -->
      <svg class="corner-decor bottom-left" viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg">
        <g transform="scale(1, -1) translate(0, -120)">
          <path d="M0 0 L55 14 L30 26 L68 34 L42 46 L70 60 L38 56 L20 85 L10 58 L0 100 Z" fill="#133e21"/>
          <path d="M6 0 L44 10 L26 22 L56 26 L34 36 L58 48 L28 46 L16 70 L8 50 Z" fill="#1e6034"/>
          <path d="M14 0 L36 6 L20 15 L46 19 L30 27 L48 36 L22 36 L12 52 L5 36 Z" fill="#388e3c"/>
          <line x1="56" y1="0" x2="56" y2="44" stroke="#d4af37" stroke-width="1.5"/>
          <circle cx="56" cy="56" r="12" fill="url(#goldBall)"/>
          <circle cx="52" cy="52" r="3.5" fill="#fff" opacity="0.7"/>
          <polygon points="56,42 54,44 58,44" fill="#b8860b"/>
          <path d="M22 22 C10 10 2 28 20 34 C2 42 10 58 22 46 C28 60 42 54 32 40 C50 44 54 26 36 26 C42 10 30 6 22 22 Z" fill="#c62828" stroke="#8e0000" stroke-width="1.2"/>
          <path d="M18 34 Q20 62 10 80 Q26 68 26 42 Z" fill="#b71c1c" stroke="#8e0000" stroke-width="0.8"/>
          <path d="M32 34 Q42 62 52 74 Q38 64 30 42 Z" fill="#b71c1c" stroke="#8e0000" stroke-width="0.8"/>
          <circle cx="26" cy="34" r="6" fill="#d32f2f" stroke="#ffd700" stroke-width="1.2"/>
          <circle cx="72" cy="24" r="4.5" fill="#d32f2f"/>
          <circle cx="80" cy="28" r="4" fill="#b71c1c"/>
          <polygon points="95,12 97,19 104,21 98,25 100,32 94,27 88,32 90,25 84,21 91,19" fill="#ffd700"/>
          <polygon points="40,82 41,86 45,87 42,90 43,94 40,91 37,94 38,90 35,87 39,86" fill="#ffd700"/>
        </g>
      </svg>

      <!-- Canto Inferior Direito -->
      <svg class="corner-decor bottom-right" viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg">
        <g transform="scale(-1, -1) translate(-120, -120)">
          <path d="M0 0 L55 14 L30 26 L68 34 L42 46 L70 60 L38 56 L20 85 L10 58 L0 100 Z" fill="#133e21"/>
          <path d="M6 0 L44 10 L26 22 L56 26 L34 36 L58 48 L28 46 L16 70 L8 50 Z" fill="#1e6034"/>
          <path d="M14 0 L36 6 L20 15 L46 19 L30 27 L48 36 L22 36 L12 52 L5 36 Z" fill="#388e3c"/>
          <line x1="56" y1="0" x2="56" y2="44" stroke="#d4af37" stroke-width="1.5"/>
          <circle cx="56" cy="56" r="12" fill="url(#goldBall)"/>
          <circle cx="52" cy="52" r="3.5" fill="#fff" opacity="0.7"/>
          <polygon points="56,42 54,44 58,44" fill="#b8860b"/>
          <path d="M22 22 C10 10 2 28 20 34 C2 42 10 58 22 46 C28 60 42 54 32 40 C50 44 54 26 36 26 C42 10 30 6 22 22 Z" fill="#c62828" stroke="#8e0000" stroke-width="1.2"/>
          <path d="M18 34 Q20 62 10 80 Q26 68 26 42 Z" fill="#b71c1c" stroke="#8e0000" stroke-width="0.8"/>
          <path d="M32 34 Q42 62 52 74 Q38 64 30 42 Z" fill="#b71c1c" stroke="#8e0000" stroke-width="0.8"/>
          <circle cx="26" cy="34" r="6" fill="#d32f2f" stroke="#ffd700" stroke-width="1.2"/>
          <circle cx="72" cy="24" r="4.5" fill="#d32f2f"/>
          <circle cx="80" cy="28" r="4" fill="#b71c1c"/>
          <polygon points="95,12 97,19 104,21 98,25 100,32 94,27 88,32 90,25 84,21 91,19" fill="#ffd700"/>
          <polygon points="40,82 41,86 45,87 42,90 43,94 40,91 37,94 38,90 35,87 39,86" fill="#ffd700"/>
        </g>
      </svg>

      <!-- Decorações Laterais (Bordas Esquerda e Direita) -->
      <svg class="side-decor left" viewBox="0 0 35 120" fill="none" xmlns="http://www.w3.org/2000/svg">
        <line x1="10" y1="0" x2="10" y2="45" stroke="#d4af37" stroke-width="1"/>
        <circle cx="10" cy="55" r="8" fill="url(#redBall)"/>
        <circle cx="8" cy="53" r="2.2" fill="#fff" opacity="0.7"/>
        <path d="M6 75 L16 80 L8 88 Z" fill="#1b4d2e"/>
        <circle cx="14" cy="85" r="3" fill="#d32f2f"/>
        <polygon points="12,100 13.5,104 18,105 14,108 15.5,112 12,109 8.5,112 10,108 6,105 10.5,104" fill="#ffd700"/>
      </svg>

      <svg class="side-decor right" viewBox="0 0 35 120" fill="none" xmlns="http://www.w3.org/2000/svg">
        <g transform="scale(-1, 1) translate(-35, 0)">
          <line x1="10" y1="0" x2="10" y2="45" stroke="#d4af37" stroke-width="1"/>
          <circle cx="10" cy="55" r="8" fill="url(#goldBall)"/>
          <circle cx="8" cy="53" r="2.2" fill="#fff" opacity="0.7"/>
          <path d="M6 75 L16 80 L8 88 Z" fill="#1b4d2e"/>
          <circle cx="14" cy="85" r="3" fill="#d32f2f"/>
          <polygon points="12,100 13.5,104 18,105 14,108 15.5,112 12,109 8.5,112 10,108 6,105 10.5,104" fill="#ffd700"/>
        </g>
      </svg>

      <!-- Decoração Central Inferior -->
      <svg class="bottom-center-decor" viewBox="0 0 160 36" fill="none" xmlns="http://www.w3.org/2000/svg">
        <!-- Ramos de pinheiro simétricos -->
        <path d="M80 18 Q50 6 25 18 Q45 28 80 20 Z" fill="#1e6034"/>
        <path d="M80 18 Q110 6 135 18 Q115 28 80 20 Z" fill="#1e6034"/>
        <!-- Bengala doce cruzada -->
        <path d="M68 28 L92 8" stroke="#ffffff" stroke-width="4" stroke-linecap="round"/>
        <path d="M68 28 L92 8" stroke="#d32f2f" stroke-width="4" stroke-dasharray="4 4" stroke-linecap="round"/>
        <path d="M92 28 L68 8" stroke="#ffffff" stroke-width="4" stroke-linecap="round"/>
        <path d="M92 28 L68 8" stroke="#d32f2f" stroke-width="4" stroke-dasharray="4 4" stroke-linecap="round"/>
        <!-- Laço central e azevinho -->
        <circle cx="80" cy="18" r="4.5" fill="#d32f2f" stroke="#ffd700" stroke-width="1"/>
        <circle cx="74" cy="15" r="3" fill="#b71c1c"/>
        <circle cx="86" cy="15" r="3" fill="#b71c1c"/>
        <polygon points="80,2 81.5,5 85,5.5 82,7.5 83,11 80,9 77,11 78,7.5 75,5.5 78.5,5" fill="#ffd700"/>
      </svg>
    </template>

    <!-- Cabeçalho especial: Apenas a logo centralizada (sem círculo, sem BINGO, sem nome) -->
    <div v-if="isSpecialChristmasTheme" class="christmas-frame-header">
      <img 
        v-if="themeLogo" 
        :src="themeLogo" 
        class="christmas-frame-logo-clean" 
        :alt="themeName" 
      />
    </div>
    <h1 v-else class="standard-bingo-title">BINGO</h1>

    <div class="bingo-grid" :style="gridStyle">
      <div 
        v-for="(word, index) in words" 
        :key="index" 
        class="bingo-cell" 
        :style="{ backgroundColor: word.color }"
      >
        <img 
          v-if="!isNumberTheme && word.image" 
          :src="word.image" 
          :alt="word.word" 
          class="bingo-card-image"
        />
        <p 
          class="bingo-card-text"
          :class="{ 'number-large': isNumberTheme }"
        >
          {{ word.word }}
        </p>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  props: {
    words: {
      type: Array,
      required: true,
    },
    items: {
      type: Number,
      required: true,
    },
    theme: {
      type: String,
      default: '',
    },
  },
  computed: {
    isNumberTheme() {
      return this.theme === 'numbers';
    },
    isSpecialChristmasTheme() {
      return this.theme === 'natal-do-caos' || this.theme === 'confra-et';
    },
    themeLogo() {
      if (this.theme === 'natal-do-caos') return '/natal-do-caos/logo-natal-do-caos.png';
      if (this.theme === 'confra-et') return '/confra-et/logo-confra-et.png';
      return null;
    },
    themeName() {
      if (this.theme === 'natal-do-caos') return 'Natal do Caos';
      if (this.theme === 'confra-et') return 'Confra ET';
      return '';
    },
    itemsPerLine() {
      if (this.items === 12) return 4;
      if (this.items === 20) return 5;
      return Math.round(Math.sqrt(this.items)) || 4;
    },
    itemsPerColumn() {
      return Math.ceil(this.items / this.itemsPerLine) || 4;
    },
    gridStyle() {
      return {
        '--items-per-line': this.itemsPerLine,
        '--items-per-column': this.itemsPerColumn,
      };
    },
  },
};
</script>

<style scoped>
.bingo-card {
  background: white;
  border: 2px solid #000;
  border-radius: 8px;
  padding: 18px;
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
  page-break-inside: avoid;
  position: relative;
  box-sizing: border-box;
}

/* Moldura natalina artística - apenas para natal-do-caos e confra-et */
.bingo-card.christmas-frame {
  background: #fffdf7;
  border: 4px solid #8b0000;
  box-shadow: 0 0 0 2px #d4af37, 0 6px 16px rgba(139, 0, 0, 0.2);
  border-radius: 12px;
  padding: 20px 16px 16px;
  overflow: hidden;
}

.bingo-card.christmas-frame::before {
  content: '';
  position: absolute;
  top: 4px;
  left: 4px;
  right: 4px;
  bottom: 4px;
  border: 1.5px solid #d4af37;
  border-radius: 8px;
  pointer-events: none;
  z-index: 1;
}

/* Decorações dos 4 cantos e bordas de Natal */
.corner-decor {
  position: absolute;
  width: 68px;
  height: 68px;
  pointer-events: none;
  z-index: 3;
}
.corner-decor.top-left { top: -2px; left: -2px; }
.corner-decor.top-right { top: -2px; right: -2px; }
.corner-decor.bottom-left { bottom: -2px; left: -2px; }
.corner-decor.bottom-right { bottom: -2px; right: -2px; }

.side-decor {
  position: absolute;
  top: 50%;
  transform: translateY(-50%);
  width: 28px;
  height: 90px;
  pointer-events: none;
  z-index: 3;
}
.side-decor.left { left: 2px; }
.side-decor.right { right: 2px; }

.bottom-center-decor {
  position: absolute;
  bottom: 1px;
  left: 50%;
  transform: translateX(-50%);
  width: 130px;
  height: 30px;
  pointer-events: none;
  z-index: 3;
}

/* Cabeçalho do Natal: Apenas a logo centralizada (sem círculo, sem BINGO) */
.christmas-frame-header {
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 12px;
  position: relative;
  z-index: 2;
  width: 100%;
}

.christmas-frame-logo-clean {
  display: block;
  max-height: 85px;
  max-width: 200px;
  width: auto;
  height: auto;
  object-fit: contain;
  margin: 0 auto;
  border-radius: 0 !important;
  border: none !important;
  background: transparent !important;
  box-shadow: none !important;
  filter: drop-shadow(0 4px 10px rgba(0, 0, 0, 0.3));
}

.standard-bingo-title {
  color: black;
  text-align: center;
  font-size: 2rem;
  margin: 0 0 15px 0;
  font-weight: 700;
}

/* Grid e células com alturas rigorosamente iguais */
.bingo-grid {
  display: grid;
  grid-template-columns: repeat(var(--items-per-line, 4), 1fr);
  grid-template-rows: repeat(var(--items-per-column, 4), 1fr);
  grid-auto-rows: 1fr;
  gap: 8px;
  width: 100%;
  position: relative;
  z-index: 2;
}

.bingo-cell {
  aspect-ratio: 1 / 1;
  width: 100%;
  height: 100%;
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 8px;
  border: 1px solid #333;
  border-radius: 4px;
  background: white;
  min-height: 0;
  min-width: 0;
  overflow: hidden;
}

.bingo-card.christmas-frame .bingo-cell {
  border: 1px solid #c59b27;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.08);
}

.bingo-card-image {
  max-height: 52%;
  max-width: 82%;
  object-fit: contain;
  margin-bottom: 4px;
  flex-shrink: 0;
}

.bingo-card-image.number-only {
  display: none;
}

.bingo-card-text {
  font-size: 12px;
  color: #000;
  margin: 0;
  font-weight: 700;
  text-align: center;
  word-break: break-word;
  line-height: 1.15;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  max-width: 100%;
}

.bingo-card-text.number-large {
  font-size: 44px;
  font-weight: 900;
  margin: 0;
  line-height: 1;
  -webkit-line-clamp: 1;
}

/* Estilos de impressão - ajustados para caber em 1/4 da folha A4 (grade 2x2) */
@media print {
  .bingo-card {
    background: white !important;
    border: 1.5px solid #000 !important;
    border-radius: 4px !important;
    box-shadow: none !important;
    page-break-inside: avoid !important;
    break-inside: avoid !important;
    margin: 0 !important;
    padding: 6px 8px !important;
    box-sizing: border-box !important;
    display: flex !important;
    flex-direction: column !important;
    justify-content: space-between !important;
    height: 100% !important;
    max-height: 137mm !important;
    width: 100% !important;
    min-width: 0 !important;
    overflow: hidden !important;
    zoom: 1 !important;
    position: relative !important;
  }

  /* Moldura natalina na impressão */
  .bingo-card.christmas-frame {
    background: #fffdf7 !important;
    border: 2.5px solid #8b0000 !important;
    box-shadow: 0 0 0 1.5px #d4af37 !important;
    border-radius: 6px !important;
    padding: 4px 6px !important;
  }

  .bingo-card.christmas-frame::before {
    top: 2px !important;
    left: 2px !important;
    right: 2px !important;
    bottom: 2px !important;
    border: 1px solid #d4af37 !important;
    border-radius: 4px !important;
  }

  /* Cantos, laterais e base na impressão */
  .bingo-card.christmas-frame .corner-decor {
    width: 28px !important;
    height: 28px !important;
    position: absolute !important;
    z-index: 3 !important;
  }
  .corner-decor.top-left { top: -1px !important; left: -1px !important; }
  .corner-decor.top-right { top: -1px !important; right: -1px !important; }
  .corner-decor.bottom-left { bottom: -1px !important; left: -1px !important; }
  .corner-decor.bottom-right { bottom: -1px !important; right: -1px !important; }

  .bingo-card.christmas-frame .side-decor {
    width: 12px !important;
    height: 42px !important;
    position: absolute !important;
    z-index: 3 !important;
    top: 50% !important;
    transform: translateY(-50%) !important;
  }
  .side-decor.left { left: 0 !important; }
  .side-decor.right { right: 0 !important; }

  .bingo-card.christmas-frame .bottom-center-decor {
    width: 55px !important;
    height: 13px !important;
    position: absolute !important;
    bottom: 0 !important;
    left: 50% !important;
    transform: translateX(-50%) !important;
    z-index: 3 !important;
  }

  .standard-bingo-title {
    display: block !important;
    font-size: 1.1rem !important;
    margin: 0 0 3px 0 !important;
    text-align: center !important;
    line-height: 1.1 !important;
    color: black !important;
    font-weight: 700 !important;
  }

  /* Cabeçalho de Natal na impressão: Apenas logo centralizada */
  .christmas-frame-header {
    display: flex !important;
    align-items: center !important;
    justify-content: center !important;
    margin: 0 auto 3px auto !important;
    position: relative !important;
    z-index: 2 !important;
    width: 100% !important;
  }

  .christmas-frame-logo-clean {
    display: block !important;
    max-height: 100px !important;
    max-width: 145px !important;
    width: auto !important;
    height: auto !important;
    object-fit: contain !important;
    margin: 0 auto !important;
    border-radius: 0 !important;
    border: none !important;
    background: transparent !important;
    box-shadow: none !important;
    filter: drop-shadow(0 2px 4px rgba(0, 0, 0, 0.35)) !important;
  }

  /* Grid e células na impressão - RIGOROSAMENTE IGUAIS EM ALTURA E LARGURA */
  .bingo-grid {
    display: grid !important;
    grid-template-columns: repeat(var(--items-per-line, 4), 1fr) !important;
    grid-template-rows: repeat(var(--items-per-column, 4), 1fr) !important;
    grid-auto-rows: 1fr !important;
    gap: 4px !important;
    flex: 1 !important;
    min-height: 0 !important;
    width: 100% !important;
    position: relative !important;
    z-index: 2 !important;
  }

  .bingo-cell {
    -webkit-print-color-adjust: exact !important;
    print-color-adjust: exact !important;
    border: 1px solid #000 !important;
    border-radius: 2px !important;
    padding: 1px 2px !important;
    display: flex !important;
    flex-direction: column !important;
    align-items: center !important;
    justify-content: center !important;
    height: 100% !important;
    width: 100% !important;
    min-height: 0 !important;
    min-width: 0 !important;
    overflow: hidden !important;
    box-sizing: border-box !important;
    aspect-ratio: 1 / 1 !important;
  }

  .bingo-card.christmas-frame .bingo-cell {
    border: 0.8px solid #b8860b !important;
  }

  .bingo-card-image {
    -webkit-print-color-adjust: exact !important;
    print-color-adjust: exact !important;
    max-height: 48% !important;
    max-width: 85% !important;
    object-fit: contain !important;
    margin-bottom: 8px !important;
    flex-shrink: 0 !important;
  }

  .bingo-card-text {
    font-size: 8px !important;
    line-height: 1.05 !important;
    margin: 0 !important;
    font-weight: 700 !important;
    text-align: center !important;
    word-break: break-word !important;
    display: -webkit-box !important;
    -webkit-line-clamp: 2 !important;
    -webkit-box-orient: vertical !important;
    overflow: hidden !important;
    max-width: 100% !important;
  }

  /* Escalonamento proporcional por quantidade de itens */
  .bingo-card.items-9 .bingo-card-image {
    max-height: 52% !important;
  }
  .bingo-card.items-9 .bingo-card-text {
    font-size: 9.5px !important;
  }

  .bingo-card.items-12 .bingo-card-image,
  .bingo-card.items-16 .bingo-card-image {
    max-height: 65% !important;
  }
  .bingo-card.items-12 .bingo-card-text,
  .bingo-card.items-16 .bingo-card-text {
    font-size: 8px !important;
  }

  .bingo-card.items-20 .bingo-card-image,
  .bingo-card.items-25 .bingo-card-image {
    max-height: 44% !important;
  }
  .bingo-card.items-20 .bingo-card-text,
  .bingo-card.items-25 .bingo-card-text {
    font-size: 7px !important;
  }

  .bingo-card-text.number-large {
    font-size: 18px !important;
    line-height: 1 !important;
    -webkit-line-clamp: 1 !important;
  }
}
</style>
