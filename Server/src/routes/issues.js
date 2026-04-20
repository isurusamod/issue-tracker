import { Router } from 'express';
import pool from '../config/database.js';
import { authenticateToken } from '../middleware/auth.js';

const router = Router();

router.use(authenticateToken);

router.get('/', async (req, res) => {
  try {
    const { status, priority, search, page = 1, limit = 10 } = req.query;
    const offset = (page - 1) * limit;
    const userId = req.user.id;

    let query = 'SELECT * FROM issues WHERE user_id = ?';
    const params = [userId];

    if (status) {
      query += ' AND status = ?';
      params.push(status);
    }

    if (priority) {
      query += ' AND priority = ?';
      params.push(priority);
    }

    if (search) {
      query += ' AND (title LIKE ? OR description LIKE ?)';
      params.push(`%${search}%`, `%${search}%`);
    }

    query += ' ORDER BY created_at DESC LIMIT ? OFFSET ?';
    params.push(parseInt(limit), parseInt(offset));

    const [issues] = await pool.execute(query, params);

    let countQuery = 'SELECT COUNT(*) as total FROM issues WHERE user_id = ?';
    const countParams = [userId];

    if (status) {
      countQuery += ' AND status = ?';
      countParams.push(status);
    }

    if (priority) {
      countQuery += ' AND priority = ?';
      countParams.push(priority);
    }

    if (search) {
      countQuery += ' AND (title LIKE ? OR description LIKE ?)';
      countParams.push(`%${search}%`, `%${search}%`);
    }

    const [countResult] = await pool.execute(countQuery, countParams);
    const total = countResult[0].total;

    res.json({
      issues,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error('Get issues error:', error);
    res.status(500).json({ error: 'Failed to fetch issues' });
  }
});

router.get('/stats', async (req, res) => {
  try {
    const userId = req.user.id;

    const [stats] = await pool.execute(
      `SELECT 
        COUNT(*) as total,
        SUM(CASE WHEN status = 'Open' THEN 1 ELSE 0 END) as open,
        SUM(CASE WHEN status = 'In Progress' THEN 1 ELSE 0 END) as inProgress,
        SUM(CASE WHEN status = 'Resolved' THEN 1 ELSE 0 END) as resolved,
        SUM(CASE WHEN status = 'Closed' THEN 1 ELSE 0 END) as closed
      FROM issues WHERE user_id = ?`,
      [userId]
    );

    res.json(stats[0]);
  } catch (error) {
    console.error('Get stats error:', error);
    res.status(500).json({ error: 'Failed to fetch stats' });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    const [issues] = await pool.execute(
      'SELECT * FROM issues WHERE id = ? AND user_id = ?',
      [id, userId]
    );

    if (issues.length === 0) {
      return res.status(404).json({ error: 'Issue not found' });
    }

    res.json({ issue: issues[0] });
  } catch (error) {
    console.error('Get issue error:', error);
    res.status(500).json({ error: 'Failed to fetch issue' });
  }
});

router.post('/', async (req, res) => {
  try {
    const { title, description, priority, severity, status = 'Open' } = req.body;
    const userId = req.user.id;

    if (!title) {
      return res.status(400).json({ error: 'Title is required' });
    }

    const result = await pool.execute(
      'INSERT INTO issues (title, description, priority, severity, status, user_id) VALUES (?, ?, ?, ?, ?, ?)',
      [title, description || null, priority || 'Medium', severity || 'Medium', status, userId]
    );

    const [issues] = await pool.execute(
      'SELECT * FROM issues WHERE id = ?',
      [result[0].insertId]
    );

    res.status(201).json({
      message: 'Issue created successfully',
      issue: issues[0]
    });
  } catch (error) {
    console.error('Create issue error:', error);
    res.status(500).json({ error: 'Failed to create issue' });
  }
});

router.put('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { title, description, priority, severity, status } = req.body;
    const userId = req.user.id;

    const [existing] = await pool.execute(
      'SELECT id FROM issues WHERE id = ? AND user_id = ?',
      [id, userId]
    );

    if (existing.length === 0) {
      return res.status(404).json({ error: 'Issue not found' });
    }

    const updates = [];
    const params = [];

    if (title) {
      updates.push('title = ?');
      params.push(title);
    }
    if (description !== undefined) {
      updates.push('description = ?');
      params.push(description);
    }
    if (priority) {
      updates.push('priority = ?');
      params.push(priority);
    }
    if (severity) {
      updates.push('severity = ?');
      params.push(severity);
    }
    if (status) {
      updates.push('status = ?');
      params.push(status);
    }

    if (updates.length === 0) {
      return res.status(400).json({ error: 'No fields to update' });
    }

    params.push(id, userId);

    await pool.execute(
      `UPDATE issues SET ${updates.join(', ')} WHERE id = ? AND user_id = ?`,
      params
    );

    const [issues] = await pool.execute(
      'SELECT * FROM issues WHERE id = ?',
      [id]
    );

    res.json({
      message: 'Issue updated successfully',
      issue: issues[0]
    });
  } catch (error) {
    console.error('Update issue error:', error);
    res.status(500).json({ error: 'Failed to update issue' });
  }
});

router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    const [existing] = await pool.execute(
      'SELECT id FROM issues WHERE id = ? AND user_id = ?',
      [id, userId]
    );

    if (existing.length === 0) {
      return res.status(404).json({ error: 'Issue not found' });
    }

    await pool.execute(
      'DELETE FROM issues WHERE id = ? AND user_id = ?',
      [id, userId]
    );

    res.json({ message: 'Issue deleted successfully' });
  } catch (error) {
    console.error('Delete issue error:', error);
    res.status(500).json({ error: 'Failed to delete issue' });
  }
});

router.get('/export/json', async (req, res) => {
  try {
    const userId = req.user.id;

    const [issues] = await pool.execute(
      'SELECT * FROM issues WHERE user_id = ? ORDER BY created_at DESC',
      [userId]
    );

    res.setHeader('Content-Type', 'application/json');
    res.setHeader('Content-Disposition', 'attachment; filename=issues.json');
    res.json(issues);
  } catch (error) {
    console.error('Export error:', error);
    res.status(500).json({ error: 'Failed to export issues' });
  }
});

router.get('/export/csv', async (req, res) => {
  try {
    const userId = req.user.id;

    const [issues] = await pool.execute(
      'SELECT * FROM issues WHERE user_id = ? ORDER BY created_at DESC',
      [userId]
    );

    if (issues.length === 0) {
      return res.status(404).json({ error: 'No issues to export' });
    }

    const headers = ['id', 'title', 'description', 'status', 'priority', 'severity', 'created_at', 'updated_at'];
    const csvRows = [headers.join(',')];

    for (const issue of issues) {
      const row = headers.map(h => {
        const value = issue[h];
        if (value === null || value === undefined) return '';
        const str = String(value).replace(/"/g, '""');
        return str.includes(',') || str.includes('"') || str.includes('\n') ? `"${str}"` : str;
      });
      csvRows.push(row.join(','));
    }

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename=issues.csv');
    res.send(csvRows.join('\n'));
  } catch (error) {
    console.error('Export error:', error);
    res.status(500).json({ error: 'Failed to export issues' });
  }
});

export default router;