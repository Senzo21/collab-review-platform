import { Request, Response } from 'express';
import pool from '../db';
import { emitToProject, emitToUser } from '../sockets/socket';
export async function createProject(req: Request, res: Response) {
  const { name, description } = req.body;
  const ownerId = (req as any).user?.id;
  if (!name) return res.status(400).json({ message: 'name required' });
  const result = await pool.query(
    'INSERT INTO projects (name, description, owner_id) VALUES ($1,$2,$3) RETURNING *',
    [name, description, ownerId]
  );
  res.status(201).json(result.rows[0]);
}
export async function listProjects(req: Request, res: Response) {
  const result = await pool.query('SELECT p.*, u.display_name as owner_name FROM projects p LEFT JOIN users u ON u.id=p.owner_id ORDER BY p.created_at DESC');
  res.json(result.rows);
}
export async function addMember(req: Request, res: Response) {
  const projectId = Number(req.params.id);
  const { userId, role } = req.body;
  try {
    await pool.query('INSERT INTO project_members (project_id, user_id, role) VALUES ($1,$2,$3) ON CONFLICT DO NOTHING', [projectId, userId, role || 'reviewer']);
    emitToUser(userId, 'project:added', { projectId });
    res.status(204).send();
  } catch (err) {
    res.status(500).json({ message: 'Failed to add member' });
  }
}
export async function removeMember(req: Request, res: Response) {
  const projectId = Number(req.params.id);
  const userId = Number(req.params.userId);
  await pool.query('DELETE FROM project_members WHERE project_id=$1 AND user_id=$2', [projectId, userId]);
  res.status(204).send();
}
