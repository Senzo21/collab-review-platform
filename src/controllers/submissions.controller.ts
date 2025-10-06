import { Request, Response } from 'express';
import pool from '../db';
import { emitToProject, emitToUser } from '../sockets/socket';
export async function createSubmission(req: Request, res: Response) {
  const { projectId, title, content } = req.body;
  const submitterId = (req as any).user?.id;
  if (!projectId || !title || !content) return res.status(400).json({ message: 'projectId, title, content required' });
  const result = await pool.query(
    `INSERT INTO submissions (project_id, submitter_id, title, content) VALUES ($1,$2,$3,$4) RETURNING *`,
    [projectId, submitterId, title, content]
  );
  const submission = result.rows[0];
  emitToProject(projectId, 'submission:created', submission);
  res.status(201).json(submission);
}
export async function listByProject(req: Request, res: Response) {
  const projectId = Number(req.params.id);
  const result = await pool.query('SELECT s.*, u.display_name as submitter_name FROM submissions s LEFT JOIN users u ON u.id=s.submitter_id WHERE s.project_id=$1 ORDER BY s.created_at DESC', [projectId]);
  res.json(result.rows);
}
export async function getSubmission(req: Request, res: Response) {
  const id = Number(req.params.id);
  const result = await pool.query('SELECT s.*, u.display_name as submitter_name FROM submissions s LEFT JOIN users u ON u.id=s.submitter_id WHERE s.id=$1', [id]);
  if(!result.rows.length) return res.status(404).json({ message: 'Not found' });
  res.json(result.rows[0]);
}
export async function updateStatus(req: Request, res: Response) {
  const submissionId = Number(req.params.id);
  const { status } = req.body;
  await pool.query('UPDATE submissions SET status=$1, updated_at=NOW() WHERE id=$2', [status, submissionId]);
  const submission = (await pool.query('SELECT * FROM submissions WHERE id=$1', [submissionId])).rows[0];
  emitToProject(submission.project_id, 'submission:status_updated', submission);
  res.json(submission);
}
export async function deleteSubmission(req: Request, res: Response) {
  const id = Number(req.params.id);
  await pool.query('DELETE FROM submissions WHERE id=$1', [id]);
  res.status(204).send();
}
export async function approveSubmission(req: Request, res: Response) {
  const submissionId = Number(req.params.id);
  const reviewerId = (req as any).user?.id;
  const { note } = req.body;
  await pool.query('UPDATE submissions SET status=$1, updated_at=NOW() WHERE id=$2', ['approved', submissionId]);
  await pool.query('INSERT INTO reviews (submission_id, reviewer_id, action, note) VALUES ($1,$2,$3,$4)', [submissionId, reviewerId, 'approved', note]);
  const submission = (await pool.query('SELECT * FROM submissions WHERE id=$1', [submissionId])).rows[0];
  emitToProject(submission.project_id, 'submission:approved', submission);
  emitToUser(submission.submitter_id, 'submission:approved', submission);
  res.status(200).json({ message: 'approved' });
}
export async function requestChanges(req: Request, res: Response) {
  const submissionId = Number(req.params.id);
  const reviewerId = (req as any).user?.id;
  const { note } = req.body;
  await pool.query('UPDATE submissions SET status=$1, updated_at=NOW() WHERE id=$2', ['changes_requested', submissionId]);
  await pool.query('INSERT INTO reviews (submission_id, reviewer_id, action, note) VALUES ($1,$2,$3,$4)', [submissionId, reviewerId, 'request_changes', note]);
  const submission = (await pool.query('SELECT * FROM submissions WHERE id=$1', [submissionId])).rows[0];
  emitToProject(submission.project_id, 'submission:changes_requested', submission);
  emitToUser(submission.submitter_id, 'submission:changes_requested', submission);
  res.status(200).json({ message: 'requested changes' });
}
