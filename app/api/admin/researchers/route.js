import { prisma } from '@/lib/prisma';
import { withErrorHandler } from '@/lib/api/errorHandler';
import { successResponse } from '@/lib/api/response';
import { requireAdmin } from '@/lib/auth';
import { AuthenticationError } from '@/lib/api/errors';
import { slugify } from '@/lib/validations/document';

// GET /api/admin/researchers — List all researchers with stats
export const GET = withErrorHandler(async (request) => {
  const authError = await requireAdmin(request);
  if (authError) throw new AuthenticationError('Yetkisiz erişim');

  const researchers = await prisma.researcher.findMany({
    orderBy: { createdAt: 'desc' },
    include: {
      institution: { select: { id: true, name: true } },
      documents: {
        select: {
          views: true,
          downloads: true,
          likes: true,
        }
      }
    }
  });

  // Calculate totals for dashboard / tables
  const mapped = researchers.map(r => {
    const totalViews = r.documents.reduce((sum, d) => sum + (d.views || 0), 0);
    const totalDownloads = r.documents.reduce((sum, d) => sum + (d.downloads || 0), 0);
    const totalLikes = r.documents.reduce((sum, d) => sum + (d.likes || 0), 0);
    
    return {
      ...r,
      totalPublications: r.documents.length,
      totalViews,
      totalDownloads,
      totalLikes
    };
  });

  return successResponse({ researchers: mapped });
});

// POST /api/admin/researchers — Create a new researcher
export const POST = withErrorHandler(async (request) => {
  const authError = await requireAdmin(request);
  if (authError) throw new AuthenticationError('Yetkisiz erişim');

  const body = await request.json();
  const {
    name,
    title,
    orcid,
    email,
    phone,
    linkedIn,
    googleScholar,
    researchGate,
    website,
    biography,
    expertise,
    researchAreas,
    academicHistory,
    photo,
    faculty,
    department,
    institutionName
  } = body;

  if (!name) {
    return new Response(JSON.stringify({ error: 'Ad Soyad zorunludur' }), { status: 400 });
  }

  // Handle institution creation/association
  let institutionId = null;
  if (institutionName && institutionName.trim()) {
    const instSlug = slugify(institutionName);
    const inst = await prisma.institution.upsert({
      where: { slug: instSlug },
      update: {},
      create: { name: institutionName.trim(), slug: instSlug }
    });
    institutionId = inst.id;
  }

  // Generate unique slug
  let slug = slugify(name);
  let count = 0;
  while (true) {
    const suffix = count > 0 ? `-${count}` : '';
    const tempSlug = `${slug}${suffix}`;
    const exists = await prisma.researcher.findUnique({ where: { slug: tempSlug } });
    if (!exists) {
      slug = tempSlug;
      break;
    }
    count++;
  }

  const researcher = await prisma.researcher.create({
    data: {
      name: name.trim(),
      slug,
      title: title?.trim() || null,
      orcid: orcid?.trim() || null,
      email: email?.trim() || null,
      phone: phone?.trim() || null,
      linkedIn: linkedIn?.trim() || null,
      googleScholar: googleScholar?.trim() || null,
      researchGate: researchGate?.trim() || null,
      website: website?.trim() || null,
      biography: biography?.trim() || null,
      expertise: expertise?.trim() || null,
      researchAreas: researchAreas?.trim() || null,
      academicHistory: academicHistory?.trim() || null,
      photo: photo?.trim() || null,
      faculty: faculty?.trim() || null,
      department: department?.trim() || null,
      institutionId
    },
    include: {
      institution: true
    }
  });

  return successResponse({ researcher }, 201);
});
