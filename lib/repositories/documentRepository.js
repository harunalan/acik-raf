import { prisma } from '../prisma';
import { slugify } from '../validations/document';

export class DocumentRepository {
  async findById(id) {
    return prisma.document.findUnique({
      where: { id },
      include: {
        researchers: true,
        category: true,
        publisher: true,
        journal: true,
        keywords: true,
        collections: true,
      }
    });
  }

  /**
   * Yeni belge oluşturur.
   * - Zod çıktısındaki ilişkisel ID alanlarını (researcherIds vb.) Prisma connect'e çevirir.
   * - slug otomatik üretilir.
   * - publishDate string ise Date objesine çevrilir.
   */
  async create(data, tx = prisma) {
    // Prisma'ya gitMEMESİ gereken Zod alanlarını çıkar
    const {
      researcherIds = [],
      keywordIds = [],
      collectionIds = [],
      categoryId,
      publisherId,
      journalId,
      slug,
      publishDate,
      // Boş string olarak gelen opsiyonel alanları undefined'a çevir
      subtitle,
      abstract: abstractText,
      doi,
      isbn,
      issn,
      volume,
      issue,
      pageRange,
      coverUrl,
      ...rest
    } = data;

    // Unique slug oluştur
    const baseSlug = slug || slugify(rest.title || 'document');
    const uniqueSlug = `${baseSlug}-${Date.now().toString(36)}`;

    // Prisma create payload
    const createData = {
      ...rest,
      slug: uniqueSlug,
      // Boş string yerine null gönder (opsiyonel alanlar)
      subtitle: subtitle || null,
      abstract: abstractText || null,
      doi: doi || null,
      isbn: isbn || null,
      issn: issn || null,
      volume: volume || null,
      issue: issue || null,
      pageRange: pageRange || null,
      coverUrl: coverUrl || null,
      // publishDate: string ise Date'e çevir, yoksa şimdiki zaman
      publishDate: publishDate ? new Date(publishDate) : new Date(),
    };

    // Opsiyonel ilişkiler
    if (categoryId) {
      createData.category = { connect: { id: categoryId } };
    }
    if (publisherId) {
      createData.publisher = { connect: { id: publisherId } };
    }
    if (journalId) {
      createData.journal = { connect: { id: journalId } };
    }
    if (researcherIds.length > 0) {
      createData.researchers = { connect: researcherIds.map(id => ({ id })) };
    }
    if (keywordIds.length > 0) {
      createData.keywords = { connect: keywordIds.map(id => ({ id })) };
    }
    if (collectionIds.length > 0) {
      createData.collections = { connect: collectionIds.map(id => ({ id })) };
    }

    return tx.document.create({ data: createData });
  }

  async update(id, data) {
    const {
      researcherIds,
      keywordIds,
      collectionIds,
      categoryId,
      publisherId,
      journalId,
      slug: _slug, // slug güncellemesine izin verme
      publishDate,
      ...rest
    } = data;

    const updateData = {
      ...rest,
      publishDate: publishDate ? new Date(publishDate) : undefined,
    };

    if (categoryId !== undefined) {
      updateData.category = categoryId ? { connect: { id: categoryId } } : { disconnect: true };
    }
    if (publisherId !== undefined) {
      updateData.publisher = publisherId ? { connect: { id: publisherId } } : { disconnect: true };
    }
    if (journalId !== undefined) {
      updateData.journal = journalId ? { connect: { id: journalId } } : { disconnect: true };
    }
    if (researcherIds !== undefined) {
      updateData.researchers = { set: researcherIds.map(id => ({ id })) };
    }
    if (keywordIds !== undefined) {
      updateData.keywords = { set: keywordIds.map(id => ({ id })) };
    }
    if (collectionIds !== undefined) {
      updateData.collections = { set: collectionIds.map(id => ({ id })) };
    }

    return prisma.document.update({ where: { id }, data: updateData });
  }

  async incrementView(id) {
    return prisma.document.update({
      where: { id },
      data: { views: { increment: 1 } },
    });
  }

  async incrementLike(id) {
    return prisma.document.update({
      where: { id },
      data: { likes: { increment: 1 } },
    });
  }

  async delete(id, tx = prisma) {
    return tx.document.delete({ where: { id } });
  }
}

export const documentRepository = new DocumentRepository();
