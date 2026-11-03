import { query } from './db.js';

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Método não permitido' });
  }

  try {
    const { room_id, user_id } = req.query;

    if (!room_id) {
      return res.status(400).json({ error: 'ID da sala é obrigatório' });
    }

    const roomResult = await query('SELECT * FROM rooms WHERE room_id = $1 LIMIT 1', [room_id]);
    const room = roomResult.rows[0];

    if (!room) {
      return res.status(404).json({ error: 'Sala não encontrada' });
    }

    const drawn_numbers = room.drawn_numbers || [];
    const bingo_claims = room.bingo_claims || [];

    if (user_id) {
      const userResult = await query(
        'SELECT * FROM users WHERE room_id = $1 AND user_id = $2 LIMIT 1',
        [room_id, user_id]
      );
      const user = userResult.rows[0];

      if (!user) {
        return res.status(404).json({ error: 'Usuário não encontrado na sala', user_kicked: true });
      }

      return res.status(200).json({
        room: {
          room_id: room.room_id,
          room_name: room.room_name,
          theme: room.theme || 'christmas',
          card_size: room.card_size || 25,
          status: room.status,
          drawn_numbers: drawn_numbers.slice(-5),
          bingo_claims,
          winner: room.winner,
        },
        users: [user],
      });
    }

    const usersResult = await query('SELECT * FROM users WHERE room_id = $1', [room_id]);

    return res.status(200).json({
      room: {
        room_id: room.room_id,
        room_name: room.room_name,
        theme: room.theme || 'christmas',
        card_size: room.card_size || 25,
        status: room.status,
        drawn_numbers,
        bingo_claims,
        winner: room.winner,
      },
      users: usersResult.rows.map((u) => ({
        user_id: u.user_id,
        user_name: u.user_name,
        avatar: u.avatar || 1,
        has_bingo: u.has_bingo,
        is_winner: u.is_winner,
        cards: u.cards || [],
        invalid_bingo_count: u.invalid_bingo_count || 0,
      })),
    });
  } catch (error) {
    console.error('Erro ao buscar sala:', error);
    return res.status(500).json({ error: 'Erro ao buscar sala' });
  }
}
