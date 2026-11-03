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
    const { room_id, password_admin } = req.body;

    if (!room_id) {
      return res.status(400).json({ error: 'ID da sala é obrigatório' });
    }

    const roomResult = await query('SELECT * FROM rooms WHERE room_id = $1 LIMIT 1', [room_id]);
    const room = roomResult.rows[0];

    if (!room) {
      return res.status(404).json({ error: 'Sala não encontrada' });
    }

    if (room.password && room.password !== password_admin) {
      return res.status(401).json({ error: 'Senha de administrador incorreta' });
    }

    await query(
      `UPDATE rooms
       SET drawn_numbers = '[]'::jsonb,
           bingo_claims = '[]'::jsonb,
           winner = NULL,
           status = 'playing'
       WHERE room_id = $1`,
      [room_id]
    );

    await query(
      `UPDATE users
       SET has_bingo = FALSE,
           is_winner = FALSE,
           bingo_claimed_at = NULL,
           invalid_bingo_count = 0,
           cards = '[]'::jsonb
       WHERE room_id = $1`,
      [room_id]
    );

    return res.status(200).json({ success: true });
  } catch (error) {
    console.error('Erro ao reiniciar jogo:', error);
    return res.status(500).json({ error: 'Erro ao reiniciar jogo' });
  }
}
