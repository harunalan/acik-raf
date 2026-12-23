'use client';

import Icon from '@/components/Icon';
import ResearcherForm from '@/components/admin/ResearcherForm';

export default function AdminResearcherCreatePage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-ink leading-tight"><Icon name="users" /> Yeni Araştırmacı Ekle</h1>
        <p className="text-sm text-ink-soft mt-1">Sisteme yeni bir akademisyen/araştırmacı profili kaydedin</p>
      </div>
      
      <ResearcherForm />
    </div>
  );
}
