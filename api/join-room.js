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
    const { room_id, password, user_name, avatar } = req.body;

    if (!room_id || !password || !user_name) {
      return res.status(400).json({ error: 'ID da sala, senha e nome do usuário são obrigatórios' });
    }

    const roomResult = await query('SELECT * FROM rooms WHERE room_id = $1 LIMIT 1', [room_id]);
    const room = roomResult.rows[0];

    if (!room) {
      return res.status(404).json({ error: 'Sala não encontrada' });
    }

    if (room.password !== password) {
      return res.status(401).json({ error: 'Senha incorreta' });
    }

    const existingResult = await query(
      'SELECT * FROM users WHERE room_id = $1 AND user_name = $2 LIMIT 1',
      [room_id, user_name]
    );
    let existingUser = existingResult.rows[0];
    let user_id;

    if (existingUser) {
      user_id = existingUser.user_id;
      const updates = [new Date(), user_id, room_id];
      let sql = 'UPDATE users SET last_seen = $1';
      if (avatar && avatar != 1) {
        sql += ', avatar = $4';
        updates.push(avatar);
      }
      sql += ' WHERE user_id = $2 AND room_id = $3';
      await query(sql, updates);
    } else {
      user_id = Math.random().toString(36).substring(2, 12);
      const finalAvatar = (avatar && avatar != 1) ? avatar : Math.floor(Math.random() * 33) + 1;

      try {
        await query(
          `INSERT INTO users (
            user_id, room_id, user_name, avatar, cards,
            has_bingo, bingo_claimed_at, is_winner, invalid_bingo_count,
            created_at, last_seen
          ) VALUES ($1,$2,$3,$4,'[]'::jsonb,FALSE,NULL,FALSE,0,NOW(),NOW())`,
          [user_id, room_id, user_name, finalAvatar]
        );
      } catch (insertError) {
        if (insertError.code === '23505') {
          const again = await query(
            'SELECT * FROM users WHERE room_id = $1 AND user_name = $2 LIMIT 1',
            [room_id, user_name]
          );
          if (again.rows[0]) {
            user_id = again.rows[0].user_id;
            await query(
              'UPDATE users SET last_seen = NOW() WHERE user_id = $1 AND room_id = $2',
              [user_id, room_id]
            );
          } else {
            throw insertError;
          }
        } else {
          throw insertError;
        }
      }
    }

    const finalUserResult = await query(
      'SELECT * FROM users WHERE user_id = $1 AND room_id = $2 LIMIT 1',
      [user_id, room_id]
    );
    const finalUser = finalUserResult.rows[0];

    return res.status(200).json({
      success: true,
      user_id,
      room_id,
      user_name,
      room_name: room.room_name,
      avatar: finalUser?.avatar || (avatar && avatar != 1 ? avatar : Math.floor(Math.random() * 33) + 1),
    });
  } catch (error) {
    console.error('Erro ao entrar na sala:', error);
    return res.status(500).json({ error: 'Erro ao entrar na sala' });
  }
}
