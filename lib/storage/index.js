import { LocalStorageAdapter } from './LocalStorageAdapter';

/**
 * Storage Katmanı Dependency Injection Yöneticisi
 * İleride ENV değişkenleriyle S3Adapter, SupabaseAdapter vb.
 * enjekte etmek için kullanılır. Mevcut API kodlarını değiştirmeye gerek kalmaz.
 */
class StorageManager {
  constructor() {
    // Varsayılan adapter'ı ayarlıyoruz.
    // İleride: this.provider = process.env.STORAGE_PROVIDER === 's3' ? new S3Adapter() : new LocalStorageAdapter()
    this.provider = new LocalStorageAdapter();
  }

  /**
   * Aktif Storage Provider'ı döndürür.
   * @returns {import('./IStorageProvider').IStorageProvider}
   */
  getProvider() {
    return this.provider;
  }

  /**
   * Çalışma zamanında (runtime) provider'ı değiştirmek için kullanılabilir.
   */
  setProvider(provider) {
    this.provider = provider;
  }
}

// Singleton örneği oluştur ve dışa aktar
export const storageManager = new StorageManager();
// Kolay erişim için doğrudan aktif provider'ı dışa aktar
export const storage = storageManager.getProvider();
