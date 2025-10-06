import { Request, Response } from 'express';
import pool from '../db';
import { emitToProject } from '../sockets/socket';
export async function addComment(req: Request, res: Response) {
  const submissionId = Number(req.params.id);
  const authorId = (req as any).user?.id;
  const { content, lineNumber } = req.body;
  if (!content) return res.status(400).json({ message: 'content required' });
  const result = await pool.query('INSERT INTO comments (submission_id, author_id, line_number, content) VALUES ($1,$2,$3,$4) RETURNING *', [submissionId, authorId, lineNumber || null, content]);
  const comment = result.rows[0];
  const sub = (await pool.query('SELECT project_id FROM submissions WHERE id=$1', [submissionId])).rows[0];
  emitToProject(sub.project_id, 'comment:created', comment);
  res.status(201).json(comment);
}
export async function listComments(req: Request, res: Response) {
  const submissionId = Number(req.params.id);
  const rows = (await pool.query('SELECT c.*, u.display_name as author_name FROM comments c LEFT JOIN users u ON u.id=c.author_id WHERE c.submission_id=$1 ORDER BY c.created_at ASC', [submissionId])).rows;
  res.json(rows);
}
export async function updateComment(req: Request, res: Response) {
  const commentId = Number(req.params.id);
  const { content } = req.body;
  await pool.query('UPDATE comments SET content=$1, updated_at=NOW() WHERE id=$2', [content, commentId]);
  const comment = (await pool.query('SELECT * FROM comments WHERE id=$1', [commentId])).rows[0];
  res.json(comment);
}
export async function deleteComment(req: Request, res: Response) {
  const commentId = Number(req.params.id);
  await pool.query('DELETE FROM comments WHERE id=$1', [commentId]);
  res.status(204).send();
}
