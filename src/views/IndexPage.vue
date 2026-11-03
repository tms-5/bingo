<template>
  <div class="home">
    <section class="hero">
      <p class="eyebrow">bingo online</p>
      <h1 class="brand">
        b<span class="accent">!</span>ng<span class="accent">0</span>
      </h1>
      <p class="lede">
        Cartelas temáticas, sorteio ao vivo e validação de bingo — feito pra jogar no celular.
      </p>
      <div class="actions">
        <router-link to="/join-room" class="ui-btn ui-btn-lilac home-btn">entrar na sala</router-link>
        <router-link to="/host" class="ui-btn ui-btn-ghost home-btn">sou o host</router-link>
      </div>
    </section>

    <section class="panel">
      <div class="panel-head">
        <span>como roda</span>
        <span class="mono">4 passos</span>
      </div>
      <ol class="flow">
        <li>
          <b>01</b>
          <strong>cria a sala</strong>
          <p>tema, tamanho da cartela e senhas</p>
        </li>
        <li>
          <b>02</b>
          <strong>pessoal entra</strong>
          <p>com o id da sala e o próprio nome</p>
        </li>
        <li>
          <b>03</b>
          <strong>host sorteia</strong>
          <p>itens do tema aparecem pra todo mundo</p>
        </li>
        <li>
          <b>04</b>
          <strong>alguém faz bingo</strong>
          <p>o sistema valida linha, coluna ou diagonal</p>
        </li>
      </ol>
    </section>

    <section class="split">
      <article>
        <h2>jogador</h2>
        <ul>
          <li>cartela gerada no tema da sala</li>
          <li>marca as células no celular</li>
          <li>reivindica bingo com um toque</li>
        </ul>
        <router-link to="/join-room" class="link">entrar →</router-link>
      </article>
      <article>
        <h2>host</h2>
        <ul>
          <li>tela grande pra projetor</li>
          <li>controle de jogadores e sala</li>
          <li>histórico dos sorteados</li>
        </ul>
        <router-link to="/host" class="link">painel →</router-link>
      </article>
    </section>
  </div>
</template>

<script>
export default {
  name: 'IndexPage',
};
</script>

<style scoped>
.home {
  max-width: 880px;
  margin: 0 auto;
  padding: 12px 0 48px;
}

.hero {
  padding: 36px 8px 40px;
  margin-bottom: 28px;
  border-bottom: 1px solid var(--line);
}

.eyebrow {
  margin: 0 0 14px;
  font-size: 11px;
  letter-spacing: 0.16em;
  text-transform: uppercase;
  color: var(--lilac);
  font-weight: 600;
}

.brand {
  margin: 0 0 16px;
  font-size: clamp(2.6rem, 10vw, 3.6rem);
  font-weight: 700;
  letter-spacing: -0.04em;
  line-height: 0.95;
  color: var(--ink);
}

.accent {
  color: var(--lilac);
}

.lede {
  margin: 0 0 28px;
  max-width: 28rem;
  color: var(--muted);
  font-size: 1.05rem;
  line-height: 1.55;
}

.actions {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}

.home-btn {
  width: auto;
  min-width: 148px;
  padding: 12px 18px;
}

.panel {
  border: 1px solid var(--line);
  background: var(--bg-elevated);
  margin-bottom: 20px;
}

.panel-head {
  display: flex;
  justify-content: space-between;
  padding: 12px 16px;
  border-bottom: 1px solid var(--line);
  font-size: 11px;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: var(--muted);
  font-weight: 600;
  background: var(--bg-soft);
}

.mono {
  font-family: 'IBM Plex Mono', monospace;
  color: var(--lilac);
}

.flow {
  list-style: none;
  margin: 0;
  padding: 0;
  display: grid;
  grid-template-columns: 1fr;
}

.flow li {
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 20px 16px;
  border-bottom: 1px solid var(--line);
}

.flow li:last-child {
  border-bottom: none;
}

.flow b {
  font-family: 'IBM Plex Mono', monospace;
  font-size: 12px;
  color: var(--lilac);
}

.flow strong {
  font-size: 15px;
  color: var(--ink);
}

.flow p {
  margin: 0;
  font-size: 14px;
  color: var(--muted);
  line-height: 1.5;
}

.split {
  display: grid;
  grid-template-columns: 1fr;
  gap: 14px;
}

.split article {
  border: 1px solid var(--line);
  background: var(--bg-elevated);
  padding: 22px 18px;
}

.split h2 {
  margin: 0 0 14px;
  font-size: 12px;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: var(--lilac);
  font-weight: 600;
}

.split ul {
  margin: 0 0 18px;
  padding: 0 0 0 18px;
  color: var(--muted);
  font-size: 14px;
  line-height: 1.65;
}

.split li + li {
  margin-top: 6px;
}

.link {
  font-size: 13px;
  font-weight: 600;
  color: var(--ink);
  text-decoration: none;
  border-bottom: 1px solid var(--lilac-soft);
  padding-bottom: 2px;
}

.link:hover {
  color: var(--lilac);
}

@media (min-width: 768px) {
  .hero {
    padding: 56px 12px 52px;
  }

  .flow {
    grid-template-columns: repeat(4, 1fr);
  }

  .flow li {
    border-bottom: none;
    border-right: 1px solid var(--line);
    min-height: 160px;
    padding: 22px 16px;
  }

  .flow li:last-child {
    border-right: none;
  }

  .split {
    grid-template-columns: 1fr 1fr;
    gap: 16px;
  }
}
</style>
