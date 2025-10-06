import { Request, Response } from 'express';
import pool from '../db';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
const JWT_SECRET = process.env.JWT_SECRET || 'secret';
export async function register(req: Request, res: Response) {
  const { email, password, displayName } = req.body;
  if (!email || !password) return res.status(400).json({ message: 'email and password required' });
  const hashed = await bcrypt.hash(password, 10);
  try {
    const result = await pool.query(
      'INSERT INTO users (email, password, display_name) VALUES ($1,$2,$3) RETURNING id, email, display_name, role',
      [email, hashed, displayName]
    );
    const user = result.rows[0];
    res.status(201).json(user);
  } catch (err: any) {
    if (err.code === '23505') return res.status(409).json({ message: 'Email already exists' });
    console.error(err);
    res.status(500).json({ message: 'Registration failed' });
  }
}
export async function login(req: Request, res: Response) {
  const { email, password } = req.body;
  if (!email || !password) return res.status(400).json({ message: 'email and password required' });
  const result = await pool.query('SELECT id, email, password, display_name, role FROM users WHERE email=$1', [email]);
  const user = result.rows[0];
  if (!user) return res.status(401).json({ message: 'invalid credentials' });
  const match = await bcrypt.compare(password, user.password);
  if (!match) return res.status(401).json({ message: 'invalid credentials' });
  const token = jwt.sign({ id: user.id, role: user.role }, JWT_SECRET, { expiresIn: process.env.TOKEN_EXPIRY || '7d' });
  res.json({ token, user: { id: user.id, email: user.email, displayName: user.display_name } });
}
