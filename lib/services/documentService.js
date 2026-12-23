import { documentRepository } from '../repositories/documentRepository';
import { storage } from '../storage/index';
import { NotFoundError } from '../api/errors';
import { prisma } from '../prisma';
import { logger } from '../logger/index';
import { searchService } from './search/index';

class DocumentService {
  /**
   * Tüm belgeleri arar ve listeler (Filtreler, Sıralama, Sayfalama dahil).
   * @param {Object} queryParams
   * @returns {Promise<Object>}
   */
  async getAllDocuments(queryParams = {}) {
    const result = await searchService.search(queryParams);
    
    // Geriye Dönük Uyumluluk (Backward Compatibility)
    // Eski UI nesneleri (author, category vb. string olarak) bekliyor.
    result.data = result.data.map(doc => this._mapToOldFormat(doc));

    return result;
  }

  /**
   * Tekil belge getirir ve eski formata uyarlar.
   * @param {string} id 
   * @returns {Promise<Object>}
   */
  async getDocumentById(id) {
    const doc = await documentRepository.findById(id);
    if (!doc) throw new NotFoundError('Belge bulunamadı');
    
    return this._mapToOldFormat(doc);
  }

  /**
   * Geriye Dönük Uyumluluk Haritalaması (Mevcut React bileşenlerinin kırılmaması için)
   */
  _mapToOldFormat(doc) {
    return {
      ...doc,
      // Eski alanlar:
      author: doc.researchers && doc.researchers.length > 0 
        ? doc.researchers.map(r => r.name).join(', ') 
        : 'Bilinmeyen Yazar',
      category: doc.category ? doc.category.name : 'Genel',
      tags: doc.keywords ? doc.keywords.map(k => k.name) : [],
    };
  }

  /**
   * Belge oluşturur. (Eğer upload edilmiş bir dosyayı kaydediyorsa, bu işlem doğrudan API katmanında halledilir, 
   * ancak genel create işlemi buradadır).
   * @param {Object} data 
   * @returns {Promise<Object>}
   */
  async createDocument(data) {
    return documentRepository.create(data);
  }

  /**
   * Belge günceller.
   * @param {string} id 
   * @param {Object} data 
   * @returns {Promise<Object>}
   */
  async updateDocument(id, data) {
    // Belgenin var olup olmadığını kontrol et
    await this.getDocumentById(id);
    return documentRepository.update(id, data);
  }

  async incrementView(id) {
    return documentRepository.incrementView(id);
  }

  /**
   * Beğeni sayısını artırır.
   * @param {string} id 
   * @returns {Promise<Object>}
   */
  async incrementLike(id) {
    return documentRepository.incrementLike(id);
  }

  /**
   * Belgeyi ve ilişkili PDF dosyasını (eğer varsa) siler.
   * Transaction (atomik işlem) kullanılarak veri tutarlılığı sağlanır.
   * @param {string} id 
   * @returns {Promise<void>}
   */
  async deleteDocument(id) {
    const document = await this.getDocumentById(id);

    try {
      // Prisma transaction: Sadece DB işlemini kapsar, dosya silme işlemini transaction içine alırsak
      // ve dosya silinirken hata çıkarsa DB işlemi de geri alınır.
      await prisma.$transaction(async (tx) => {
        // 1. Veritabanından sil
        await documentRepository.delete(id, tx);
        
        // 2. Storage'dan dosyayı sil (Eğer public URL taşıyorsa)
        if (document.pdfUrl) {
          await storage.delete(document.pdfUrl);
        }
      });
    } catch (error) {
      logger.error('Belge silinirken hata oluştu', { id, error: error.message });
      throw error; // Error handler yakalayacak
    }
  }
}

export const documentService = new DocumentService();
