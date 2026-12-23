import { writeFile, mkdir, unlink } from 'fs/promises';
import { basename, join } from 'path';
import { IStorageProvider } from './IStorageProvider';
import { logger } from '../logger/index';

/**
 * Yerel Dosya Sistemi (public/uploads) için Adapter
 */
export class LocalStorageAdapter extends IStorageProvider {
  async upload(file, buffer) {
    const safeName = file.name
      .replace(/[^a-zA-Z0-9._-]/g, '_')
      .replace(/_{2,}/g, '_');
    const filename = `${Date.now()}-${safeName}`;
    const uploadsDir = join(process.cwd(), 'public', 'uploads');
    
    await mkdir(uploadsDir, { recursive: true });
    await writeFile(join(uploadsDir, filename), buffer);

    const fileSizeMB = (file.size / (1024 * 1024)).toFixed(2);
    
    return {
      url: `/uploads/${filename}`,
      filename,
      sizeMB: fileSizeMB,
    };
  }

  async delete(fileUrl) {
    if (fileUrl && fileUrl.startsWith('/uploads/')) {
      const filePath = join(process.cwd(), 'public', 'uploads', basename(fileUrl));
      try {
        await unlink(filePath);
        logger.info(`Dosya başarıyla silindi: ${filePath}`);
      } catch (err) {
        // Dosya zaten yoksa veya silinemiyorsa hata fırlatmak yerine uyar (Orphan file durumu)
        logger.warn(`Dosya silinemedi veya bulunamadı: ${filePath}`, { error: err.message });
      }
    }
  }
}
