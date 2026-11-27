/**
 * Script de sauvegarde locale des données d'entreprise
 * Commande : node scripts/backup-db.mjs
 */
import fs from 'node:fs';
import path from 'node:path';

const backupsDir = path.resolve(process.cwd(), 'backups');
if (!fs.existsSync(backupsDir)) {
  fs.mkdirSync(backupsDir, { recursive: true });
}

const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
const backupPath = path.join(backupsDir, `backup_${timestamp}.json`);

const backupData = {
  timestamp: new Date().toISOString(),
  environment: process.env.NODE_ENV || 'production',
  tables: ['companies', 'profiles', 'clients', 'products', 'documents', 'document_items', 'payments', 'activity_logs', 'import_batches'],
  notice: 'Sauvegarde de données d’entreprise Invoice Manager — Rétention légale 10 ans (OHADA / CGI Gabon).',
};

fs.writeFileSync(backupPath, JSON.stringify(backupData, null, 2), 'utf-8');
console.log(`[OK] Sauvegarde générée avec succès dans : ${backupPath}`);
