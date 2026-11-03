import { query } from './db.js';

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Método não permitido' });
  }

  try {
    const { room_id, user_id, cards, markedNumbers } = req.body;

    if (!room_id || !user_id || !cards) {
      return res.status(400).json({ error: 'ID da sala, ID do usuário e cartelas são obrigatórios' });
    }

    const roomResult = await query('SELECT * FROM rooms WHERE room_id = $1 LIMIT 1', [room_id]);
    const room = roomResult.rows[0];

    if (!room) {
      return res.status(404).json({ error: 'Sala não encontrada' });
    }

    const userResult = await query(
      'SELECT * FROM users WHERE user_id = $1 AND room_id = $2 LIMIT 1',
      [user_id, room_id]
    );
    const user = userResult.rows[0];

    if (!user) {
      return res.status(404).json({ error: 'Usuário não encontrado' });
    }

    if (user.has_bingo) {
      return res.status(400).json({ error: 'Você já reivindicou bingo e não pode reivindicar novamente.' });
    }

    const drawn_numbers = room.drawn_numbers || [];
    const timestamp = new Date();

    let hasBingo = false;

    for (let cardIndex = 0; cardIndex < cards.length; cardIndex++) {
      const card = cards[cardIndex];
      const marked = markedNumbers && markedNumbers[cardIndex] ? markedNumbers[cardIndex] : [];

      const rows = card.length;
      const cols = card[0] ? card[0].length : 0;

      for (let i = 0; i < rows; i++) {
        const row = card[i];
        const rowMarked = row.every((cell) => {
          const num = typeof cell === 'object' ? cell.number : cell;
          return marked.includes(num) && drawn_numbers.includes(num);
        });
        if (rowMarked) {
          hasBingo = true;
          break;
        }
      }

      if (!hasBingo) {
        for (let j = 0; j < cols; j++) {
          const col = card.map((row) => {
            const cell = row[j];
            return typeof cell === 'object' ? cell.number : cell;
          });
          const colMarked = col.every((num) => {
            return marked.includes(num) && drawn_numbers.includes(num);
          });
          if (colMarked) {
            hasBingo = true;
            break;
          }
        }
      }

      if (!hasBingo && rows === cols && rows > 2) {
        const diag1 = [];
        const diag2 = [];
        for (let i = 0; i < rows; i++) {
          const cell1 = card[i][i];
          const cell2 = card[i][cols - 1 - i];
          diag1.push(typeof cell1 === 'object' ? cell1.number : cell1);
          diag2.push(typeof cell2 === 'object' ? cell2.number : cell2);
        }

        const diag1Marked = diag1.every((num) => {
          return marked.includes(num) && drawn_numbers.includes(num);
        });
        const diag2Marked = diag2.every((num) => {
          return marked.includes(num) && drawn_numbers.includes(num);
        });

        if (diag1Marked || diag2Marked) {
          hasBingo = true;
        }
      }

      if (hasBingo) break;
    }

    let invalidCount = user.invalid_bingo_count || 0;
    if (!hasBingo) {
      invalidCount++;
    }
    const isBlocked = hasBingo || invalidCount >= 3;

    const bingo_claims = [...(room.bingo_claims || [])];
    const existingIndex = bingo_claims.findIndex((c) => c.user_id === user_id);
    const claim = {
      user_id,
      user_name: user.user_name,
      timestamp,
      is_valid: hasBingo,
    };
    if (existingIndex >= 0) {
      bingo_claims[existingIndex] = claim;
    } else {
      bingo_claims.push(claim);
    }

    const winner = hasBingo && !room.winner ? user_id : room.winner;

    await query(
      `UPDATE rooms
       SET bingo_claims = $1::jsonb, winner = $2
       WHERE room_id = $3`,
      [JSON.stringify(bingo_claims), winner, room_id]
    );

    await query(
      `UPDATE users
       SET has_bingo = $1,
           is_winner = $2,
           bingo_claimed_at = $3,
           cards = $4::jsonb,
           invalid_bingo_count = $5
       WHERE user_id = $6 AND room_id = $7`,
      [isBlocked, hasBingo, timestamp, JSON.stringify(cards), invalidCount, user_id, room_id]
    );

    return res.status(200).json({
      success: true,
      has_bingo: hasBingo,
      claim,
      bingo_claims,
      is_blocked: isBlocked,
      invalid_bingo_count: invalidCount,
    });
  } catch (error) {
    console.error('Erro ao validar bingo:', error);
    return res.status(500).json({ error: 'Erro ao validar bingo' });
  }
}
