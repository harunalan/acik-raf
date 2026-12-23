/**
 * Search Provider Interface
 * Gelecekte eklenecek olan Full Text Search, Elasticsearch veya Meilisearch
 * adaptörlerinin uyması gereken sözleşme.
 */
export class ISearchProvider {
  /**
   * Dokümanları arar, sayfalama ve filtrelerle birlikte sonuçları döner.
   * @param {Object} queryParams - Arama, filtre ve sayfalama parametreleri.
   * @returns {Promise<{ data: Array, total: number, page: number, totalPages: number, hasNext: boolean, hasPrevious: boolean }>}
   */
  async search(queryParams) {
    throw new Error('Method not implemented.');
  }

  /**
   * Dinamik öneriler döner (suggestions, publications, researchers, keywords vb.)
   * @param {string} q - Arama terimi.
   * @returns {Promise<Object>}
   */
  async getSuggestions(q) {
    throw new Error('Method not implemented.');
  }
}
