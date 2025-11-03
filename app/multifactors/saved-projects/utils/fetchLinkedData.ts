import { supabase } from '@/app/lib/supabase/client';

export interface Project {
  id: string;
  projectRefNo: string;
  projectName: string;
  clientName?: string;
}

export interface Quotation extends DocumentData {
  id: string;
  projectRefNo: string;
}

export interface PurchaseOrder extends DocumentData {
  id: string;
  projectRefNo?: string;
  RefNo?: string;
}

export interface LinkedData {
  project: Project;
  quotations: Quotation[];
  purchaseOrders: PurchaseOrder[];
}

export const fetchLinkedData = async (): Promise<LinkedData[]> => {
  const { data: projectsData, error: projectsError } = await supabase.from('projects').select('id, refNo, projectName, clientName');

  if (projectsError) {
    console.error('Error fetching projects:', projectsError);
    return [];
  }

  const projectList: Project[] = (projectsData || []).map((proj) => ({
    id: proj.id,
    projectRefNo: proj.refNo || '',
    projectName: proj.projectName || '',
    clientName: proj.clientName || '',
  }));

  const results = await Promise.all(
    projectList.map(async (proj) => {
      // Fetch quotations
      const { data: quotationsData, error: quotationsError } = await supabase
        .from('quotations')
        .select('*')
        .eq('projectRefNo', proj.projectRefNo);

      if (quotationsError) {
        console.error(`Error fetching quotations for project ${proj.projectRefNo}:`, quotationsError);
      }
      const quotations: Quotation[] = (quotationsData || []) as Quotation[];

      // Fetch purchase orders
      const { data: purchaseOrdersData, error: purchaseOrdersError } = await supabase
        .from('purchaseOrders')
        .select('*')
        .or(`projectRefNo.eq.${proj.projectRefNo},RefNo.eq.${proj.projectRefNo}`);

      if (purchaseOrdersError) {
        console.error(`Error fetching purchase orders for project ${proj.projectRefNo}:`, purchaseOrdersError);
      }
      const purchaseOrders: PurchaseOrder[] = (purchaseOrdersData || []) as PurchaseOrder[];

      return { project: proj, quotations, purchaseOrders };
    })
  );

  return results;
};