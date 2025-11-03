'use client';

import { useState, useEffect } from 'react';
import { supabase } from '@/app/lib/supabase/client';
import { getCompanySettings, saveCompanySettings, migrateFromLocalStorage, getCombinedSettings, CompanySettings, UserSettings } from '@/app/lib/supabase/company-settings';
import Image from 'next/image';

// CompanySettings interface is now imported from the utility file

export default function EditPrintablePage() {
  const [companySettings, setCompanySettings] = useState<CompanySettings>({
    companyAddress: '',
    contactNumbers: [''],
    emails: [''],
    approvedByName: 'Engr. Engel Montero',
    eSignature: ''
  });
  const [userSettings, setUserSettings] = useState<UserSettings>({
    preparedByName: ''
  });
  const [signatureFile, setSignatureFile] = useState<File | null>(null);
  const [signaturePreview, setSignaturePreview] = useState<string>('');
  const [userData, setUserData] = useState<{ name: string; email: string } | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    const fetchUserData = async () => {
      try {
        const {
          data: { user },
        } = await supabase.auth.getUser();

        if (user) {
          const { data: profile, error } = await supabase
            .from("profiles")
            .select("first_name, last_name")
            .eq("id", user.id)
            .single();

          if (profile) {
            const fullName = `${profile.first_name || ""} ${profile.last_name || ""}`.trim() || "User";
            setUserData({
              name: fullName,
              email: user.email || ""
            });
            setUserSettings({
              preparedByName: fullName
            });
          }
        }

        // Load combined settings (company + user)
        const combinedSettings = await getCombinedSettings();
        setCompanySettings({
          companyAddress: combinedSettings.companyAddress,
          contactNumbers: combinedSettings.contactNumbers,
          emails: combinedSettings.emails,
          approvedByName: combinedSettings.approvedByName,
          eSignature: combinedSettings.eSignature
        });
        setUserSettings({
          preparedByName: combinedSettings.preparedByName
        });

        if (combinedSettings.eSignature) {
          setSignaturePreview(`data:image/png;base64,${combinedSettings.eSignature}`);
        }

        await migrateFromLocalStorage();
      } catch (error) {
        console.error('Error fetching user data:', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchUserData();
  }, []);

  const handleCompanyInputChange = (field: keyof CompanySettings, value: string | string[]) => {
    setCompanySettings(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleUserInputChange = (field: keyof UserSettings, value: string) => {
    setUserSettings(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const addContactNumber = () => {
    setCompanySettings(prev => ({
      ...prev,
      contactNumbers: [...prev.contactNumbers, '']
    }));
  };

  const removeContactNumber = (index: number) => {
    if (companySettings.contactNumbers.length > 1) {
      setCompanySettings(prev => ({
        ...prev,
        contactNumbers: prev.contactNumbers.filter((_, i) => i !== index)
      }));
    }
  };

  const updateContactNumber = (index: number, value: string) => {
    setCompanySettings(prev => ({
      ...prev,
      contactNumbers: prev.contactNumbers.map((contact, i) => i === index ? value : contact)
    }));
  };

  const addEmail = () => {
    setCompanySettings(prev => ({
      ...prev,
      emails: [...prev.emails, '']
    }));
  };

  const removeEmail = (index: number) => {
    if (companySettings.emails.length > 1) {
      setCompanySettings(prev => ({
        ...prev,
        emails: prev.emails.filter((_, i) => i !== index)
      }));
    }
  };

  const updateEmail = (index: number, value: string) => {
    setCompanySettings(prev => ({
      ...prev,
      emails: prev.emails.map((email, i) => i === index ? value : email)
    }));
  };

  const handleSignatureUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      // Validate file type
      if (file.type !== 'image/png') {
        alert('Please upload a PNG image file.');
        return;
      }

      // Validate file size (max 2MB)
      if (file.size > 2 * 1024 * 1024) {
        alert('File size must be less than 2MB.');
        return;
      }

      setSignatureFile(file);
      
      // Create preview
      const reader = new FileReader();
      reader.onload = (event) => {
        const result = event.target?.result as string;
        setSignaturePreview(result);
        
        // Convert to base64 for storage
        const base64 = result.split(',')[1];
        setCompanySettings(prev => ({
          ...prev,
          eSignature: base64
        }));
      };
      reader.readAsDataURL(file);
    }
  };

  const removeSignature = () => {
    setSignatureFile(null);
    setSignaturePreview('');
    setCompanySettings(prev => ({
      ...prev,
      eSignature: ''
    }));
  };

  const handleSave = async () => {
    setIsSaving(true);
    try {
      const success = await saveCompanySettings(companySettings);
      
      if (success) {
        alert('Company settings saved successfully! (Prepared by name is unique to each user)');
      } else {
        alert('Settings saved locally. Some features may not sync across devices.');
      }
    } catch (error) {
      console.error('Error saving settings:', error);
      alert('Error saving settings. Please try again.');
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-lg">Loading...</div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto">
      <div className="bg-white rounded-lg shadow-md p-6">
        <h1 className="text-2xl font-bold text-gray-800 mb-6">Edit Printable Page Settings</h1>
        
        <div className="space-y-6">
          {/* Company Address */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Company Address
            </label>
            <textarea
              value={companySettings.companyAddress}
              onChange={(e) => handleCompanyInputChange('companyAddress', e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
              rows={3}
              placeholder="Enter company address..."
            />
          </div>

          {/* Contact Numbers */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Contact Numbers
            </label>
            {companySettings.contactNumbers.map((contact, index) => (
              <div key={index} className="flex items-center gap-2 mb-2">
                <input
                  type="tel"
                  value={contact}
                  onChange={(e) => updateContactNumber(index, e.target.value)}
                  className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
                  placeholder="Enter contact number..."
                />
                {companySettings.contactNumbers.length > 1 && (
                  <button
                    type="button"
                    onClick={() => removeContactNumber(index)}
                    className="px-3 py-2 text-red-600 hover:text-red-800 font-medium"
                  >
                    Remove
                  </button>
                )}
              </div>
            ))}
            <button
              type="button"
              onClick={addContactNumber}
              className="px-4 py-2 text-green-600 hover:text-green-800 font-medium border border-green-300 rounded-md hover:bg-green-50"
            >
              + Add Contact Number
            </button>
          </div>

          {/* Emails */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Email Addresses
            </label>
            {companySettings.emails.map((email, index) => (
              <div key={index} className="flex items-center gap-2 mb-2">
                <input
                  type="email"
                  value={email}
                  onChange={(e) => updateEmail(index, e.target.value)}
                  className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
                  placeholder="Enter email address..."
                />
                {companySettings.emails.length > 1 && (
                  <button
                    type="button"
                    onClick={() => removeEmail(index)}
                    className="px-3 py-2 text-red-600 hover:text-red-800 font-medium"
                  >
                    Remove
                  </button>
                )}
              </div>
            ))}
            <button
              type="button"
              onClick={addEmail}
              className="px-4 py-2 text-green-600 hover:text-green-800 font-medium border border-green-300 rounded-md hover:bg-green-50"
            >
              + Add Email
            </button>
          </div>

          {/* Prepared By */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Prepared By
            </label>
            <input
              type="text"
              value={userSettings.preparedByName}
              onChange={(e) => handleUserInputChange('preparedByName', e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
              placeholder="Enter prepared by name..."
            />
            <p className="text-sm text-gray-500 mt-1">
              Current user: {userData?.name || 'Not available'}
            </p>
          </div>

          {/* Approved By */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Approved By
            </label>
            <input
              type="text"
              value={companySettings.approvedByName}
              onChange={(e) => handleCompanyInputChange('approvedByName', e.target.value)}
              className="w-full px-3 py-2     -gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
              placeholder="Enter approved by name..."
            />
          </div>

          {/* E-Signature */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              E-Signature (PNG Image)
            </label>
            <div className="space-y-4">
              <div>
                <input
                  type="file"
                  accept=".png,image/png"
                  onChange={handleSignatureUpload}
                  className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-medium file:bg-green-50 file:text-green-700 hover:file:bg-green-100"
                />
                <p className="text-sm text-gray-500 mt-1">
                  Upload a PNG image file (max 2MB)
                </p>
              </div>
              
              {signaturePreview && (
                <div className="border border-gray-300 rounded-md p-4">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium text-gray-700">Signature Preview:</span>
                    <button
                      type="button"
                      onClick={removeSignature}
                      className="text-red-600 hover:text-red-800 text-sm font-medium"
                    >
                      Remove
                    </button>
                  </div>
                  <div className="flex justify-center">
                    <img 
                      src={signaturePreview} 
                      alt="Signature Preview" 
                      className="max-h-20 max-w-48 object-contain border border-gray-200 rounded"
                    />
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Save Button */}
        <div className="mt-8 flex justify-end">
          <button
            onClick={handleSave}
            disabled={isSaving}
            className="px-6 py-2 bg-green-600 text-white font-medium rounded-md hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isSaving ? 'Saving...' : 'Save Settings'}
          </button>
        </div>
      </div>
    </div>
  );
}
