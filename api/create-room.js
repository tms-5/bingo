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
    const { room_name, password, password_admin, theme, card_size } = req.body;

    if (!room_name || !password || !theme || !card_size) {
      return res.status(400).json({ error: 'Nome da sala, senha, tema e quantidade de números são obrigatórios' });
    }

    const existing = await query(
      'SELECT room_id FROM rooms WHERE room_name = $1 LIMIT 1',
      [room_name]
    );
    if (existing.rows.length > 0) {
      return res.status(400).json({ error: 'Já existe uma sala com este nome. Escolha outro nome.' });
    }

    const room_id = Math.random().toString(36).substring(2, 8).toUpperCase();

    await query(
      `INSERT INTO rooms (
        room_id, room_name, password, password_admin, theme, card_size,
        status, drawn_numbers, bingo_claims, winner, created_at
      ) VALUES ($1,$2,$3,$4,$5,$6,'waiting','[]'::jsonb,'[]'::jsonb,NULL,NOW())`,
      [room_id, room_name, password, password_admin || password, theme, card_size]
    );

    return res.status(200).json({
      success: true,
      room_id,
      room_name,
    });
  } catch (error) {
    console.error('Erro ao criar sala:', error);
    return res.status(500).json({ error: 'Erro ao criar sala' });
  }
}
