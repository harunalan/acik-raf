/**
 * Storage Provider Interface (Abstract Class)
 * Tüm storage adapter'larının uygulaması gereken temel sözleşme (contract).
 */
export class IStorageProvider {
  /**
   * Dosyayı uzak veya yerel sunucuya yükler.
   * @param {File} file - İstemciden gelen dosya nesnesi
   * @param {Buffer} buffer - Dosyanın bellek (buffer) formatı
   * @returns {Promise<{ url: string, filename: string, sizeMB: string }>} 
   */
  async upload(file, buffer) {
    throw new Error('Method not implemented.');
  }

  /**
   * Dosyayı uzak veya yerel sunucudan siler.
   * @param {string} fileUrl - Silinecek dosyanın genel erişim URL'i
   * @returns {Promise<void>}
   */
  async delete(fileUrl) {
    throw new Error('Method not implemented.');
  }
}
