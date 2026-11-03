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
    const { room_id, user_id, avatar } = req.body;

    if (!room_id || !user_id || !avatar) {
      return res.status(400).json({ error: 'ID da sala, ID do usuário e avatar são obrigatórios' });
    }

    if (avatar < 1 || avatar > 33) {
      return res.status(400).json({ error: 'Avatar inválido. Deve estar entre 1 e 33' });
    }

    const userResult = await query(
      'SELECT * FROM users WHERE user_id = $1 AND room_id = $2 LIMIT 1',
      [user_id, room_id]
    );

    if (!userResult.rows[0]) {
      return res.status(404).json({ error: 'Usuário não encontrado' });
    }

    await query(
      `UPDATE users
       SET avatar = $1, last_seen = NOW()
       WHERE user_id = $2 AND room_id = $3`,
      [avatar, user_id, room_id]
    );

    return res.status(200).json({
      success: true,
      avatar,
    });
  } catch (error) {
    console.error('Erro ao atualizar avatar:', error);
    return res.status(500).json({ error: 'Erro ao atualizar avatar' });
  }
}
