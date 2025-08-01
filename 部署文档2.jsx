import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';

const checklistItems = [
  { id: 'kitchen-1', label: '空气炸锅/消毒柜（插座电源）', category: '厨房' },
  // 其他所有检查项...
];

export default function BedtimeChecklist({ familyId }) {
  const [checks, setChecks] = useState({});

  useEffect(() => {
    fetchChecks();
    
    const channel = supabase
      .channel('bedtime-updates')
      .on('postgres_changes', {
        event: 'UPDATE',
        schema: 'public',
        table: 'checklists',
        filter: `id=eq.${familyId}`
      }, (payload) => {
        setChecks(payload.new.bedtime_checks || {});
      })
      .subscribe();

    return () => channel.unsubscribe();
  }, [familyId]);

  const fetchChecks = async () => {
    const { data } = await supabase
      .from('checklists')
      .select('bedtime_checks')
      .eq('id', familyId)
      .single();
    
    setChecks(data?.bedtime_checks || {});
  };

  const handleCheck = async (itemId, checked) => {
    const newChecks = { ...checks, [itemId]: checked };
    setChecks(newChecks);
    
    await supabase
      .from('checklists')
      .update({ bedtime_checks: newChecks })
      .eq('id', familyId);
  };

  return (
    <section className="checklist-section">
      <h2>睡前检查清单</h2>
      <div className="progress-bar">
        <progress 
          value={Object.values(checks).filter(Boolean).length} 
          max={checklistItems.length} 
        />
        <span>
          {Math.round((Object.values(checks).filter(Boolean).length / checklistItems.length * 100)}%
        </span>
      </div>
      
      {checklistItems.map(item => (
        <div key={item.id} className="checklist-item">
          <input
            type="checkbox"
            id={item.id}
            checked={checks[item.id] || false}
            onChange={(e) => handleCheck(item.id, e.target.checked)}
          />
          <label htmlFor={item.id}>{item.label}</label>
        </div>
      ))}
    </section>
  );
}