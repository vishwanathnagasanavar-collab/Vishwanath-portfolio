import { getDb } from '../config/database.js';
import { AppError } from '../middleware/errorMiddleware.js';
import { deleteLocalUploadIfExists } from '../utils/fileHelpers.js';
import { isValidHttpOrUploadUrl, parsePositiveIntId, sanitizeText } from '../utils/validators.js';

export async function getAllCertificates(_req, res, next) {
  try {
    const db = await getDb();
    const rows = await db.all('SELECT * FROM certificates ORDER BY issue_date DESC, id DESC');

    res.json({
      success: true,
      count: rows.length,
      data: rows,
    });
  } catch (err) {
    next(err);
  }
}

export async function getCertificateById(req, res, next) {
  try {
    const id = parsePositiveIntId(req.params.id);
    if (!id) {
      throw new AppError('Invalid certificate ID.', 400);
    }

    const db = await getDb();
    const row = await db.get('SELECT * FROM certificates WHERE id = ?', [id]);
    if (!row) {
      throw new AppError('Certificate not found.', 404);
    }

    res.json({
      success: true,
      data: row,
    });
  } catch (err) {
    next(err);
  }
}

export async function createCertificate(req, res, next) {
  try {
    const db = await getDb();
    const name = sanitizeText(req.body?.name, 160);
    const issuingOrganisation = sanitizeText(
      req.body?.issuing_organisation ?? req.body?.issuingOrganisation ?? '',
      160
    );
    const issueDate = sanitizeText(req.body?.issue_date ?? req.body?.issueDate ?? '', 40);
    const credentialUrl = sanitizeText(
      req.body?.credential_url ?? req.body?.credentialUrl ?? '',
      500
    );
    const providedDocUrl = sanitizeText(
      req.body?.document_url ?? req.body?.documentUrl ?? req.body?.image_url ?? '',
      1000
    );
    const documentUrl = req.file ? req.file.publicUrl : providedDocUrl;
    const description = sanitizeText(req.body?.description ?? '', 1500);

    if (!name) {
      throw new AppError('Certificate name is required.', 400);
    }
    if (!issuingOrganisation) {
      throw new AppError('Issuing organisation is required.', 400);
    }
    if (!issueDate) {
      throw new AppError('Issue date is required.', 400);
    }
    if (!isValidHttpOrUploadUrl(credentialUrl)) {
      throw new AppError('Credential URL must be a valid HTTP/HTTPS URL.', 400);
    }
    if (!isValidHttpOrUploadUrl(documentUrl)) {
      throw new AppError(
        'Certificate document URL must be a valid HTTP/HTTPS URL or uploaded file path.',
        400
      );
    }

    const result = await db.run(
      `
      INSERT INTO certificates (
        name, issuing_organisation, issue_date, credential_url, document_url, description
      ) VALUES (?, ?, ?, ?, ?, ?)
    `,
      [name, issuingOrganisation, issueDate, credentialUrl, documentUrl, description]
    );

    const created = await db.get('SELECT * FROM certificates WHERE id = ?', [
      result.lastInsertRowid,
    ]);
    res.status(201).json({
      success: true,
      message: 'Certificate added successfully.',
      data: created,
    });
  } catch (err) {
    next(err);
  }
}

export async function updateCertificate(req, res, next) {
  try {
    const id = parsePositiveIntId(req.params.id);
    if (!id) {
      throw new AppError('Invalid certificate ID.', 400);
    }

    const db = await getDb();
    const existing = await db.get('SELECT * FROM certificates WHERE id = ?', [id]);
    if (!existing) {
      throw new AppError('Certificate not found.', 404);
    }

    const name = req.body?.name !== undefined ? sanitizeText(req.body.name, 160) : existing.name;
    const issuingOrganisation =
      req.body?.issuing_organisation !== undefined || req.body?.issuingOrganisation !== undefined
        ? sanitizeText(req.body?.issuing_organisation ?? req.body?.issuingOrganisation, 160)
        : existing.issuing_organisation;
    const issueDate =
      req.body?.issue_date !== undefined || req.body?.issueDate !== undefined
        ? sanitizeText(req.body?.issue_date ?? req.body?.issueDate, 40)
        : existing.issue_date;
    const credentialUrl =
      req.body?.credential_url !== undefined || req.body?.credentialUrl !== undefined
        ? sanitizeText(req.body?.credential_url ?? req.body?.credentialUrl, 500)
        : existing.credential_url;

    let documentUrl = existing.document_url;
    if (req.file) {
      documentUrl = req.file.publicUrl;
    } else if (
      req.body?.document_url !== undefined ||
      req.body?.documentUrl !== undefined ||
      req.body?.image_url !== undefined
    ) {
      documentUrl = sanitizeText(
        req.body?.document_url ?? req.body?.documentUrl ?? req.body?.image_url,
        1000
      );
    }

    const description =
      req.body?.description !== undefined
        ? sanitizeText(req.body.description, 1500)
        : existing.description;

    if (!name) {
      throw new AppError('Certificate name cannot be empty.', 400);
    }
    if (!issuingOrganisation) {
      throw new AppError('Issuing organisation cannot be empty.', 400);
    }
    if (!issueDate) {
      throw new AppError('Issue date cannot be empty.', 400);
    }
    if (!isValidHttpOrUploadUrl(credentialUrl)) {
      throw new AppError('Credential URL must be a valid HTTP/HTTPS URL.', 400);
    }
    if (!isValidHttpOrUploadUrl(documentUrl)) {
      throw new AppError(
        'Certificate document URL must be a valid HTTP/HTTPS URL or uploaded file path.',
        400
      );
    }

    await db.run(
      `
      UPDATE certificates
      SET name = ?, issuing_organisation = ?, issue_date = ?,
          credential_url = ?, document_url = ?, description = ?,
          updated_at = datetime('now')
      WHERE id = ?
    `,
      [name, issuingOrganisation, issueDate, credentialUrl, documentUrl, description, id]
    );

    if (existing.document_url && existing.document_url !== documentUrl) {
      deleteLocalUploadIfExists(existing.document_url);
    }

    const updated = await db.get('SELECT * FROM certificates WHERE id = ?', [id]);
    res.json({
      success: true,
      message: 'Certificate updated successfully.',
      data: updated,
    });
  } catch (err) {
    next(err);
  }
}

export async function deleteCertificate(req, res, next) {
  try {
    const id = parsePositiveIntId(req.params.id);
    if (!id) {
      throw new AppError('Invalid certificate ID.', 400);
    }

    const db = await getDb();
    const existing = await db.get('SELECT * FROM certificates WHERE id = ?', [id]);
    if (!existing) {
      throw new AppError('Certificate not found.', 404);
    }

    await db.run('DELETE FROM certificates WHERE id = ?', [id]);
    deleteLocalUploadIfExists(existing.document_url);

    res.json({
      success: true,
      message: 'Certificate deleted successfully.',
    });
  } catch (err) {
    next(err);
  }
}
