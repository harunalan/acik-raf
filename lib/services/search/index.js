import { DatabaseSearchProvider } from './DatabaseSearchProvider';

class SearchManager {
  constructor() {
    // İleride burası ortam değişkeniyle farklı sağlayıcılara (ElasticSearch vb.) geçirilebilir
    this.provider = new DatabaseSearchProvider();
  }

  getProvider() {
    return this.provider;
  }
}

export const searchManager = new SearchManager();
export const searchService = searchManager.getProvider();
