import { ISearchProvider } from './ISearchProvider';
import { prisma } from '../../prisma';

/**
 * Mevcut Prisma (Database) bazlı arama sağlayıcısı.
 * İleride PostgreSQL 'search' operatörüne veya trigramlara yükseltilebilir.
 */
export class DatabaseSearchProvider extends ISearchProvider {
  async search(params) {
    const {
      q, author, researcher, institution, publisher, publicationType,
      language, year, yearFrom, yearTo, tags, keywords, license,
      doi, category, sort, page, limit, cursor
    } = params;

    const where = {};

    // 1. Full Text / Keyword Arama (Contains)
    if (q) {
      where.OR = [
        { title: { contains: q, mode: 'insensitive' } },
        { subtitle: { contains: q, mode: 'insensitive' } },
        { abstract: { contains: q, mode: 'insensitive' } },
        { doi: { contains: q, mode: 'insensitive' } },
        { keywords: { some: { name: { contains: q, mode: 'insensitive' } } } },
        { researchers: { some: { name: { contains: q, mode: 'insensitive' } } } },
      ];
    }

    // 2. Akademik Filtreler
    if (author || researcher) {
      const rName = author || researcher;
      where.researchers = { some: { name: { contains: rName, mode: 'insensitive' } } };
    }
    
    if (institution) {
      where.researchers = { some: { institution: { name: { contains: institution, mode: 'insensitive' } } } };
    }

    if (publisher) {
      where.publisher = { name: { contains: publisher, mode: 'insensitive' } };
    }

    if (publicationType) {
      where.type = publicationType;
    }

    if (language) {
      where.language = language;
    }

    if (license) {
      where.licenseType = license;
    }

    if (doi) {
      where.doi = doi;
    }

    if (category) {
      where.category = { slug: category };
    }

    const kwds = keywords || tags;
    if (kwds) {
      const keywordList = kwds.split(',').map(k => k.trim());
      where.keywords = { some: { name: { in: keywordList } } };
    }

    if (year || yearFrom || yearTo) {
      const yFrom = year || yearFrom;
      const yTo = year || yearTo;
      if (yFrom || yTo) {
        where.publishDate = {};
        if (yFrom) where.publishDate.gte = new Date(`${yFrom}-01-01T00:00:00.000Z`);
        if (yTo) where.publishDate.lte = new Date(`${yTo}-12-31T23:59:59.999Z`);
      }
    }

    // 3. Sıralama
    let orderBy = {};
    switch (sort) {
      case 'oldest': orderBy = { publishDate: 'asc' }; break;
      case 'popular': orderBy = { views: 'desc' }; break;
      case 'az': orderBy = { title: 'asc' }; break;
      case 'relevance': orderBy = { views: 'desc' }; break; // FTS eklendiğinde değişecek
      case 'newest':
      default: orderBy = { publishDate: 'desc' }; break;
    }

    // 4. Sayfalama — Prisma Int bekler, parseInt ile garanti altına al
    const take = parseInt(limit) || 12;
    const skip = (parseInt(page) - 1) * take;
    
    const queryOpts = {
      where,
      orderBy,
      take,
      include: {
        researchers: true,
        category: true,
        publisher: true,
        keywords: true,
        journal: true,
      }
    };

    if (cursor) {
      queryOpts.cursor = { id: cursor };
      queryOpts.skip = 1; // Skip the cursor itself
    } else {
      queryOpts.skip = skip;
    }

    // Sorguları Paralel Çalıştır
    const [data, total] = await Promise.all([
      prisma.document.findMany(queryOpts),
      prisma.document.count({ where }),
    ]);

    // Format (Relevance Score ve Match Type ekleyerek FTS/AI altyapısına hazırlık)
    const formattedData = data.map(doc => ({
      ...doc,
      _searchMeta: {
        relevanceScore: 1.0, // Varsayılan, gelecekte değişecek
        matchType: q ? 'partial' : 'exact'
      }
    }));

    const totalPages = Math.ceil(total / limit);

    return {
      data: formattedData,
      total,
      page,
      totalPages,
      hasNext: page < totalPages,
      hasPrevious: page > 1,
    };
  }

  async getSuggestions(q) {
    if (!q || q.length < 2) return { publications: [], researchers: [], keywords: [], categories: [], publishers: [] };

    const searchStr = q;

    const [publications, researchers, keywords, categories, publishers] = await Promise.all([
      prisma.document.findMany({
        where: { title: { contains: searchStr, mode: 'insensitive' } },
        select: { id: true, title: true, slug: true, type: true },
        take: 5
      }),
      prisma.researcher.findMany({
        where: { name: { contains: searchStr, mode: 'insensitive' } },
        select: { id: true, name: true, slug: true },
        take: 5
      }),
      prisma.keyword.findMany({
        where: { name: { contains: searchStr, mode: 'insensitive' } },
        select: { id: true, name: true, slug: true },
        take: 5
      }),
      prisma.category.findMany({
        where: { name: { contains: searchStr, mode: 'insensitive' } },
        select: { id: true, name: true, slug: true },
        take: 5
      }),
      prisma.publisher.findMany({
        where: { name: { contains: searchStr, mode: 'insensitive' } },
        select: { id: true, name: true, slug: true },
        take: 5
      })
    ]);

    return {
      suggestions: publications.map(p => p.title), // Basit öneri listesi
      publications,
      researchers,
      keywords,
      categories,
      publishers
    };
  }
}
