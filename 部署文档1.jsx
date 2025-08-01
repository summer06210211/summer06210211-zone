import { useEffect, useState } from 'react';
import Head from 'next/head';
import BedtimeChecklist from '../components/BedtimeChecklist';
import InventoryList from '../components/InventoryList';
import { supabase } from '../lib/supabase';

export default function Home() {
  const [familyId, setFamilyId] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // 从URL获取或生成家庭ID
    const urlParams = new URLSearchParams(window.location.search);
    const id = urlParams.get('family') || generateFamilyId();
    setFamilyId(id);
    
    // 设置实时订阅
    const channel = supabase
      .channel('realtime')
      .on('postgres_changes', {
        event: '*',
        schema: 'public',
        table: 'checklists'
      }, () => fetchData(id))
      .subscribe();

    fetchData(id);

    return () => {
      channel.unsubscribe();
    };
  }, []);

  const generateFamilyId = () => {
    return 'family-' + Math.random().toString(36).substr(2, 9);
  };

  const fetchData = async (id) => {
    setLoading(true);
    const { data } = await supabase
      .from('checklists')
      .select('*')
      .eq('id', id)
      .single();
    
    if (!data) {
      await supabase
        .from('checklists')
        .insert([{ id }]);
    }
    setLoading(false);
  };

  return (
    <div className="container">
      <Head>
        <title>家庭共享清单 | {familyId}</title>
      </Head>

      <header>
        <h1>家庭共享清单</h1>
        <div className="share-box">
          共享链接: <input 
            value={`${window.location.origin}?family=${familyId}`} 
            readOnly 
          />
          <button onClick={() => navigator.clipboard.writeText(`${window.location.origin}?family=${familyId}`)}>
            复制
          </button>
        </div>
      </header>

      {!loading && (
        <>
          <BedtimeChecklist familyId={familyId} />
          <InventoryList familyId={familyId} />
        </>
      )}
    </div>
  );
}