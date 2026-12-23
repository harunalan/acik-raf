'use client';

import Icon from '@/components/Icon';
import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import ResearcherForm from '@/components/admin/ResearcherForm';

export default function AdminResearcherEditPage() {
  const { id } = useParams();
  const [researcher, setResearcher] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!id) return;
    fetch(`/api/admin/researchers/${id}`)
      .then(res => {
        if (!res.ok) throw new Error('Araştırmacı yüklenemedi.');
        return res.json();
      })
      .then(json => {
        if (json.success && json.data?.researcher) {
          setResearcher(json.data.researcher);
        } else {
          setError('Araştırmacı bulunamadı.');
        }
      })
      .catch(err => {
        setError(err.message);
      })
      .finally(() => {
        setLoading(false);
      });
  }, [id]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="w-10 h-10 border-4 border-gold border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (error || !researcher) {
    return (
      <div className="bg-red-500/10 border border-red-500/30 text-red-300 p-6 rounded-2xl">
        <h2 className="font-bold text-lg mb-2">Hata Oluştu</h2>
        <p className="text-sm">{error || 'Bağlantı hatası'}</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-ink leading-tight"><Icon name="pencil" /> Araştırmacıyı Düzenle</h1>
        <p className="text-sm text-ink-soft mt-1">Araştırmacı profili ve akademik bilgilerini güncelleyin</p>
      </div>
      
      <ResearcherForm initialData={researcher} isEdit={true} />
    </div>
  );
}
