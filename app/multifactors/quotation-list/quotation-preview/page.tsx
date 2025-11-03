'use client';
import React, { useState, useRef, useEffect } from 'react';
import PrintableQuotation from '@/app/multifactors/saved-projects/printable-quotation/page';
import { supabase } from '@/app/lib/supabase/client';

type QuotationItem = {
  description: string;
  quantity: number;
  unitPrice: number;
  total: number;
};

type PaymentTerm = {
  id: string;
  term: string;
  percentage: string;
  amount: string;
  dueDate: string;
  description: string;
};

type Quotation = {
  refNo: string;
  projectId?: string;       
  projectRef?: string;     
  date: string;
  name: string;
  position?: string;
  address?: string;
  through?: string;
  subject?: string;
  description?: string;
  items?: QuotationItem[];
  totalPrice: number;
  vat: number;
  grandTotal: number;
  paymentTerms?: PaymentTerm[];
};

type Props = {
  quotation: Partial<Quotation>;
  onBack?: () => void;
};

export default function QuotationPreview({ quotation, onBack }: Props) {
  const [selectedQuotation, setSelectedQuotation] = useState<Quotation | null>(null);
  const printRef = useRef<HTMLDivElement>(null);

  // 🔎 Fetch projectRefNo if quotation has projectId
 useEffect(() => {
  const loadQuotation = async () => {
    if (!quotation) return;

    let projectRef = '';
    if (quotation.projectId) {
      try {
        const { data, error } = await supabase
          .from('projects')
          .select('refNo')
          .eq('id', quotation.projectId)
          .single();

        if (error) {
          console.error('Error fetching project refNo:', error);
        } else if (data) {
          projectRef = data.refNo || '';
        }
      } catch (err) {
        console.error('Error in loadQuotation for projectRef:', err);
      }
    }

      setSelectedQuotation({
        ...quotation,
        projectRef, 
      } as Quotation);
    };

    loadQuotation();
  }, [quotation]);

  const handlePrint = () => {
    if (!printRef.current) return;

    const printWindow = window.open('', '_blank');
    if (printWindow) {
      printWindow.document.write(`
        <!DOCTYPE html>
        <html>
          <head>
            <style>
              body { font-family: Arial, sans-serif; margin: 0; padding: 20px; }
              @page { size: A4; margin: 10mm; }
              table { width: 100%; border-collapse: collapse; }
              th, td { border: 1px solid #ddd; padding: 8px; }

              .addressmarg {margin-top: -10px;}
              .emailmarg {margin-bottom: 30px;}
              .company-info {text-align:center; padding: 0; margin:0; line-height: .2;}

              .ref-section { text-align: right; margin-bottom: 40px;}
              .ref-section p {margin:0; padding:0; }
              .customerdetails p{margin:0;}

              .totalammount {text-align: right; margin-top: 20px;}
              .totalammount p {margin: 0;}


              .prepname {text-align: center; margin-top: 58px;}
              .appname {text-align:center; margin-top: -10px;}
              .signature { margin-top: 60px; display: flex; justify-content: space-between; }
              .signature-line { border-top: 1px solid #000; width: 200px; text-align: center; }
              .header-container { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 20px; }


              .logo-section { width: 100px; }
              .logo-img { width: 200px; height: auto; }
              
              @media print {
                .header-container { display: flex !important; justify-content: space-between !important; }
                .ref-section { text-align: right !important; }
              }
            </style>
          </head>
          <body>
            ${printRef.current.innerHTML}
          </body>
        </html>
      `);
      printWindow.document.close();
      setTimeout(() => {
        printWindow.print();
      }, 200);
    } else {
      window.print();
    }
  };

  if (!selectedQuotation) return <p>No quotation selected</p>;

  return (
    <>
      <div>
        <div className="mb-4 flex justify-between">
          {onBack && (
            <button
              onClick={onBack}
              className="bg-gray-500 text-white px-4 py-2 rounded"
            >
              ← Back
            </button>
          )}
          <button
            onClick={handlePrint}
            className="bg-blue-600 text-white px-4 py-2 rounded"
          >
            🖨 Print
          </button>
        </div>

        <div ref={printRef}>
           <PrintableQuotation
    quotation={{
      refNo: selectedQuotation.refNo,
      projectRefNo: selectedQuotation.projectRef || '',
      date: selectedQuotation.date,
      name: selectedQuotation.name,
      position: selectedQuotation.position || '',
      address: selectedQuotation.address || '',
      through: selectedQuotation.through || '',
      subject: selectedQuotation.subject || '',
      description: selectedQuotation.description || '',
      items: selectedQuotation.items || [],
      totalPrice: selectedQuotation.totalPrice,
      vat: selectedQuotation.vat,
      grandTotal: selectedQuotation.grandTotal,
      paymentTerms: selectedQuotation.paymentTerms || '',
    }}
  />
        </div>
      </div>
    </>
  );
}