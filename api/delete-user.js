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
    const { room_id, user_id, password_admin } = req.body;

    if (!room_id || !user_id || !password_admin) {
      return res.status(400).json({ error: 'ID da sala, ID do usuário e senha de admin são obrigatórios' });
    }

    const roomResult = await query('SELECT * FROM rooms WHERE room_id = $1 LIMIT 1', [room_id]);
    const room = roomResult.rows[0];

    if (!room) {
      return res.status(404).json({ error: 'Sala não encontrada' });
    }

    const adminPassword = room.password_admin || room.password;
    if (adminPassword !== password_admin) {
      return res.status(401).json({ error: 'Senha de admin incorreta' });
    }

    const userResult = await query(
      'SELECT * FROM users WHERE user_id = $1 AND room_id = $2 LIMIT 1',
      [user_id, room_id]
    );

    if (!userResult.rows[0]) {
      return res.status(404).json({ error: 'Usuário não encontrado' });
    }

    await query('DELETE FROM users WHERE user_id = $1 AND room_id = $2', [user_id, room_id]);

    const claims = (room.bingo_claims || []).filter((c) => c.user_id !== user_id);
    const winner = room.winner === user_id ? null : room.winner;

    await query(
      `UPDATE rooms
       SET bingo_claims = $1::jsonb, winner = $2
       WHERE room_id = $3`,
      [JSON.stringify(claims), winner, room_id]
    );

    return res.status(200).json({
      success: true,
      message: 'Usuário removido com sucesso',
    });
  } catch (error) {
    console.error('Erro ao remover usuário:', error);
    return res.status(500).json({ error: 'Erro ao remover usuário' });
  }
}
