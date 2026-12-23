import { prisma } from '@/lib/prisma';
import { withErrorHandler } from '@/lib/api/errorHandler';
import { successResponse } from '@/lib/api/response';
import { requireAdmin } from '@/lib/auth';
import { AuthenticationError, NotFoundError } from '@/lib/api/errors';
import { slugify } from '@/lib/validations/document';

// GET /api/admin/researchers/[id] — Get single researcher details
export const GET = withErrorHandler(async (request, { params }) => {
  const authError = await requireAdmin(request);
  if (authError) throw new AuthenticationError('Yetkisiz erişim');

  const { id } = await params;
  const researcher = await prisma.researcher.findUnique({
    where: { id },
    include: { institution: true }
  });

  if (!researcher) throw new NotFoundError('Araştırmacı bulunamadı');

  return successResponse({ researcher });
});

// PUT /api/admin/researchers/[id] — Update a researcher
export const PUT = withErrorHandler(async (request, { params }) => {
  const authError = await requireAdmin(request);
  if (authError) throw new AuthenticationError('Yetkisiz erişim');

  const { id } = await params;
  const body = await request.json();
  
  const existing = await prisma.researcher.findUnique({ where: { id } });
  if (!existing) throw new NotFoundError('Araştırmacı bulunamadı');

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

  // Handle institution
  let institutionId = null;
  if (institutionName !== undefined) {
    if (institutionName && institutionName.trim()) {
      const instSlug = slugify(institutionName);
      const inst = await prisma.institution.upsert({
        where: { slug: instSlug },
        update: {},
        create: { name: institutionName.trim(), slug: instSlug }
      });
      institutionId = inst.id;
    }
  } else {
    institutionId = existing.institutionId;
  }

  // Generate new slug if name has changed
  let slug = existing.slug;
  if (name.trim() !== existing.name) {
    slug = slugify(name);
    let count = 0;
    while (true) {
      const suffix = count > 0 ? `-${count}` : '';
      const tempSlug = `${slug}${suffix}`;
      const exists = await prisma.researcher.findFirst({
        where: {
          slug: tempSlug,
          id: { not: id }
        }
      });
      if (!exists) {
        slug = tempSlug;
        break;
      }
      count++;
    }
  }

  const updated = await prisma.researcher.update({
    where: { id },
    data: {
      name: name.trim(),
      slug,
      title: title !== undefined ? (title?.trim() || null) : existing.title,
      orcid: orcid !== undefined ? (orcid?.trim() || null) : existing.orcid,
      email: email !== undefined ? (email?.trim() || null) : existing.email,
      phone: phone !== undefined ? (phone?.trim() || null) : existing.phone,
      linkedIn: linkedIn !== undefined ? (linkedIn?.trim() || null) : existing.linkedIn,
      googleScholar: googleScholar !== undefined ? (googleScholar?.trim() || null) : existing.googleScholar,
      researchGate: researchGate !== undefined ? (researchGate?.trim() || null) : existing.researchGate,
      website: website !== undefined ? (website?.trim() || null) : existing.website,
      biography: biography !== undefined ? (biography?.trim() || null) : existing.biography,
      expertise: expertise !== undefined ? (expertise?.trim() || null) : existing.expertise,
      researchAreas: researchAreas !== undefined ? (researchAreas?.trim() || null) : existing.researchAreas,
      academicHistory: academicHistory !== undefined ? (academicHistory?.trim() || null) : existing.academicHistory,
      photo: photo !== undefined ? (photo?.trim() || null) : existing.photo,
      faculty: faculty !== undefined ? (faculty?.trim() || null) : existing.faculty,
      department: department !== undefined ? (department?.trim() || null) : existing.department,
      institutionId: institutionName !== undefined ? institutionId : existing.institutionId
    },
    include: {
      institution: true
    }
  });

  return successResponse({ researcher: updated });
});

// DELETE /api/admin/researchers/[id] — Delete a researcher
export const DELETE = withErrorHandler(async (request, { params }) => {
  const authError = await requireAdmin(request);
  if (authError) throw new AuthenticationError('Yetkisiz erişim');

  const { id } = await params;

  const existing = await prisma.researcher.findUnique({ where: { id } });
  if (!existing) throw new NotFoundError('Araştırmacı bulunamadı');

  await prisma.researcher.delete({ where: { id } });

  return successResponse({ message: 'Araştırmacı başarıyla silindi' });
});
