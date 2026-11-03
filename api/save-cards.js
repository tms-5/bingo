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
    const { user_id, room_id, cards } = req.body;

    if (!user_id || !room_id || !cards) {
      return res.status(400).json({ error: 'ID do usuário, ID da sala e cartelas são obrigatórios' });
    }

    await query(
      `UPDATE users
       SET cards = $1::jsonb, last_seen = NOW()
       WHERE user_id = $2 AND room_id = $3`,
      [JSON.stringify(cards), user_id, room_id]
    );

    return res.status(200).json({ success: true });
  } catch (error) {
    console.error('Erro ao salvar cartelas:', error);
    return res.status(500).json({ error: 'Erro ao salvar cartelas' });
  }
}
