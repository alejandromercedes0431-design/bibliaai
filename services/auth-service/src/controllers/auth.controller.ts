import { Request, Response, NextFunction } from 'express';
import bcrypt from 'bcryptjs';
import { generateTokens, verifyRefreshToken } from '../utils/jwt.utils';
import { db } from '../utils/db.utils';
import { registerSchema, loginSchema } from '../utils/validation.utils';

export const register = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const parsed = registerSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: parsed.error.flatten() });
    }
    const { email, password, name } = parsed.data;
    const existing = await db.query('SELECT id FROM users WHERE email = $1', [email]);
    if (existing.rows.length > 0) {
      return res.status(409).json({ error: 'Email ya registrado' });
    }
    const hashedPassword = await bcrypt.hash(password, 12);
    const result = await db.query(
      'INSERT INTO users (email, password, name) VALUES ($1, $2, $3) RETURNING id, email, name, created_at',
      [email, hashedPassword, name]
    );
    const user = result.rows[0];
    const tokens = generateTokens({ userId: user.id, email: user.email });
    await db.query('INSERT INTO refresh_tokens (user_id, token) VALUES ($1, $2)', [user.id, tokens.refreshToken]);
    return res.status(201).json({ user, ...tokens });
  } catch (error) {
    next(error);
  }
};

export const login = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const parsed = loginSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: parsed.error.flatten() });
    }
    const { email, password } = parsed.data;
    const result = await db.query('SELECT id, email, name, password FROM users WHERE email = $1', [email]);
    if (result.rows.length === 0) {
      return res.status(401).json({ error: 'Credenciales inválidas' });
    }
    const user = result.rows[0];
    const validPassword = await bcrypt.compare(password, user.password);
    if (!validPassword) {
      return res.status(401).json({ error: 'Credenciales inválidas' });
    }
    const tokens = generateTokens({ userId: user.id, email: user.email });
    await db.query('INSERT INTO refresh_tokens (user_id, token) VALUES ($1, $2)', [user.id, tokens.refreshToken]);
    const { password: _, ...userWithoutPassword } = user;
    return res.json({ user: userWithoutPassword, ...tokens });
  } catch (error) {
    next(error);
  }
};

export const refreshToken = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { refreshToken } = req.body;
    if (!refreshToken) return res.status(401).json({ error: 'Refresh token requerido' });
    const payload = verifyRefreshToken(refreshToken);
    const stored = await db.query(
      'SELECT id FROM refresh_tokens WHERE token = $1 AND user_id = $2 AND revoked = false',
      [refreshToken, payload.userId]
    );
    if (stored.rows.length === 0) return res.status(401).json({ error: 'Refresh token inválido' });
    await db.query('UPDATE refresh_tokens SET revoked = true WHERE token = $1', [refreshToken]);
    const tokens = generateTokens({ userId: payload.userId, email: payload.email });
    await db.query('INSERT INTO refresh_tokens (user_id, token) VALUES ($1, $2)', [payload.userId, tokens.refreshToken]);
    return res.json(tokens);
  } catch (error) {
    next(error);
  }
};

export const logout = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { refreshToken } = req.body;
    if (refreshToken) {
      await db.query('UPDATE refresh_tokens SET revoked = true WHERE token = $1', [refreshToken]);
    }
    return res.json({ message: 'Sesión cerrada correctamente' });
  } catch (error) {
    next(error);
  }
};
