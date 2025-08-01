-- 创建检查清单表
CREATE TABLE checklists (
  id TEXT PRIMARY KEY,
  bedtime_checks JSONB DEFAULT '{}',
  inventory JSONB DEFAULT '{}',
  last_updated TIMESTAMPTZ DEFAULT NOW()
);

-- 启用实时功能
ALTER TABLE checklists REPLICA IDENTITY FULL;

-- 创建更新触发器
CREATE OR REPLACE FUNCTION update_modified_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.last_updated = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_checklists_modtime
BEFORE UPDATE ON checklists
FOR EACH ROW EXECUTE FUNCTION update_modified_column();