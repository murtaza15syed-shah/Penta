import { getSupabaseAdmin } from './supabase-admin';
import { invalidateContentCache } from './content';
import type { AdminUser } from './types';

export async function recordContentVersion(params: {
  entityType: string;
  entityId: string;
  entityLabel: string;
  action: 'publish' | 'save_draft' | 'update' | 'restore' | 'delete' | 'create';
  snapshot: Record<string, unknown>;
  admin: Pick<AdminUser, 'id' | 'full_name'>;
}): Promise<void> {
  invalidateContentCache();
  try {
    await getSupabaseAdmin().from('content_versions').insert({
      entity_type: params.entityType,
      entity_id: params.entityId,
      entity_label: params.entityLabel,
      action: params.action,
      snapshot: params.snapshot,
      changed_by: params.admin.id,
      changed_by_name: params.admin.full_name,
    });
  } catch {
    // Non-fatal if content_versions table is not yet created
  }
}
