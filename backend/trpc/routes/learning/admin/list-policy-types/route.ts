import { publicProcedure } from "../../../../create-context";
import { getMySQL } from "@/backend/db/mysql-client";

const DEFAULT_POLICY_TYPES = [
  { id: 'posh', label: 'POSH Policy', color: '#ef4444', icon: 'ShieldAlert' },
  { id: 'safety', label: 'Safety Policy', color: '#f59e0b', icon: 'HardHat' },
  { id: 'code-of-conduct', label: 'Code of Conduct', color: '#3b82f6', icon: 'BookOpen' },
  { id: 'gifts-hospitality', label: 'Gifts & Hospitality', color: '#8b5cf6', icon: 'Gift' },
  { id: 'whistle-blower', label: 'Whistle Blower', color: '#10b981', icon: 'Megaphone' },
];

export const listPolicyTypesProcedure = publicProcedure.query(async () => {
  try {
    const mysql = getMySQL();
    const dbTypes = await mysql.query<{ training_type: string }>(
      `SELECT DISTINCT training_type FROM training_policies WHERE is_active = TRUE`
    );

    const allTypes = [...DEFAULT_POLICY_TYPES];
    const existingIds = new Set(allTypes.map(t => t.id));

    for (const dbType of dbTypes) {
      if (!existingIds.has(dbType.training_type)) {
        allTypes.push({
          id: dbType.training_type,
          label: dbType.training_type.split('-').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' '),
          color: '#6b7280',
          icon: 'FileText',
        });
      }
    }

    console.log('[listPolicyTypes] Returning', allTypes.length, 'policy types');
    return { types: allTypes };
  } catch (error) {
    console.error('[listPolicyTypes] Error:', error);
    return { types: DEFAULT_POLICY_TYPES };
  }
});
