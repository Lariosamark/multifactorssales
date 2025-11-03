'use client';

import { useState, useEffect } from 'react';
import Image from 'next/image';
import { getCombinedSettings, refreshCompanySettings } from '@/app/lib/supabase/company-settings';

export type QuotationItem = {
  qty?: number;
  description?: string;
  unitPrice?: number | string;
  total?: number | string;
  totalPrice?: number | string;
  vat?: number | string;
  grandTotal?: number | string;
};

export type Quotation = {
  refNo: string;
  projectRefNo?: string; 
  date: string;
  name: string;
  position?: string;
  address?: string;
  through?: string;
  subject?: string;
  description?: string;
  items?: QuotationItem[];
  totalPrice?: number | string;
  vat?: number | string;
  grandTotal?: number | string;
  paymentTerms?: string;
};

type Props = {
  quotation: Quotation;
};


export default function PrintableQuotation({ quotation }: Props) {
  const q = quotation;
  const [settings, setSettings] = useState({
    companyAddress: '',
    contactNumbers: [''],
    emails: [''],
    preparedByName: '',
    approvedByName: 'Engr. Engel Montero',
    eSignature: ''
  });

  useEffect(() => {
    const loadSettings = async () => {
      try {
        console.log('Loading company settings for printable quotation...');
        const combinedSettings = await getCombinedSettings();
        console.log('Loaded settings:', combinedSettings);
        setSettings(combinedSettings);
      } catch (error) {
        console.error('Error loading settings:', error);
        // Keep default settings if loading fails
      }
    };
    loadSettings();
  }, []);

  const formatCurrency = (value?: string | number) => {
    const num = typeof value === 'string' ? parseFloat(value) || 0 : value || 0;
    return `₱ ${num.toFixed(2)}`;
  };

  return (
    <>
      <div
        className="text-sm text-black w-[210mm] min-h-[297mm] px-10 py-8 bg-white"
        style={{ fontFamily: 'Arial, sans-serif' }}
      >
        {/* Print Styling */}
        <style jsx global>{`
          @media print {
            .customer-ref-container {
              display: flex !important;
              justify-content: space-between !important;
            }
            .ref-info {
              text-align: right !important;
              float: none !important;
            }
            body {
              -webkit-print-color-adjust: exact !important;
              print-color-adjust: exact !important;
            }
          }
        `}</style>

        {/* Logo */}
        <div className="mx-auto mb-6 text-center">
          <Image
            src="/logo.png"
            alt="Company Logo"
            width={450}
            height={350}
            style={{
              height: 'auto',
              maxHeight: '80px',
              display: 'block',
              margin: '0 auto',
            }}
            priority
          />
        </div>
        <div className="company-info">
        {/* Company Address */}
        {settings.companyAddress && (
          <div className="addressmarg -mt-7 text-center">
            <p className="text-sm">Address: {settings.companyAddress}</p>
          </div>
        )}

        {/* Contact Information */}
        {(settings.contactNumbers.some(contact => contact.trim()) || settings.emails.some(email => email.trim())) && (
          <div className="mb-4 text-center">
            {settings.contactNumbers.filter(contact => contact.trim()).map((contact, index) => (
              <p key={index} className="text-sm">Contact: {contact}</p>
            ))}
            {settings.emails.filter(email => email.trim()).map((email, index) => (
              <p key={index} className="emailmarg text-sm">Email: {email}</p>
            ))}
          </div>
        )}
        </div>

        {/* Reference Section */}
        <div className="ref-section text-right">
          <p><strong>Reference No:</strong> {q.refNo || '-'}</p>
         <p><strong>Project Ref No:</strong> {q.projectRefNo || ''}</p>
          <p><strong>Date:</strong> {q.date || '-'}</p>
        </div>

        {/* Customer Details */}
        <div className="customerdetails flex justify-between items-start mb-6">
          <div>
            <p><strong>Customer Name:</strong> {q.name || '-'}</p>
            {q.position && <p><strong>Position:</strong> {q.position}</p>}
            {q.address && <p><strong>Address:</strong> {q.address}</p>}
            {q.through && <p><strong>Through:</strong> {q.through}</p>}
          </div>
        </div>

        {/* Subject & Description */}
        <div className="mb-6">
          {q.subject && <p><strong>Subject:</strong> {q.subject}</p>}
          {q.description && (
            <p className="mt-2 whitespace-pre-line">
              
              
            </p>
          )}
        </div>

        {/* Items Table */}
        {q.items && q.items.length > 0 && (
          <table className="w-full text-sm border border-gray-400 mb-6">
            <thead className="bg-gray-200">
              <tr>
                <th className="p-2 border">Qty</th>
                <th className="p-2 border">Description</th>
                <th className="p-2 border text-right">Unit Price</th>
                <th className="p-2 border text-right">Total</th>
              </tr>
            </thead>
            <tbody>
              {q.items.map((item, i) => (
                <tr key={i}>
                  <td className="p-2 border text-center">{item.qty ?? '-'}</td>
                  <td className="p-2 border">{item.description || '-'}</td>
                  <td className="p-2 border text-right">{formatCurrency(item.unitPrice)}</td>
                  <td className="p-2 border text-right">{formatCurrency(item.total)}</td>
                </tr>
              ))}
            </tbody>
            
          </table>
          
        )}
        {/* Payment Terms */}
        {q.paymentTerms && (
          <div className="mt-8">
            <p><strong>Payment Terms:</strong> {q.paymentTerms}</p>
          </div>
        )}


        {/* Pricing Summary */}
        <div className="mt-10">
          <div className="bg-gray-50 rounded-lg p-4 border border-gray-300">
            <div className="space-y-2">
              <div className="flex justify-between items-center">
                <span className="text-gray-700">Subtotal:</span>
                <span className="font-medium">{formatCurrency(q.totalPrice)}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-700">VAT (12%):</span>
                <span className="font-medium">{formatCurrency(q.vat)}</span>
              </div>
              <hr className="border-gray-300" />
              <div className="flex justify-between items-center">
                <span className="text-lg font-bold text-gray-800">Grand Total:</span>
                <span className="text-lg font-bold text-blue-600">{formatCurrency(q.grandTotal)}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Signatures */}
        <div className="signature mt-20 flex justify-between ">
          <div className="w-auto text-center">
            <div className="prepname mt-13">{settings.preparedByName || ''}</div>
            <div className="pt-1 signature-line border-t border-black">Prepared by</div>
          </div>

          <div className="w-auto">
            <div className="text-center">
            {settings.eSignature && (
                <img 
                  src={`data:image/png;base64,${settings.eSignature}`} 
                  alt="E-Signature" 
                />
            )}
            </div>

            <div className="appname -mt-1.5">{settings.approvedByName || 'Engr. Engel Montero '}</div>
            <div className="pt-1 signature-line border-t border-black ">Approved by</div>
          </div>
         
        </div>
      </div>
    </>
  );
}