import { supabase } from './client';
import { createCompanySettingsTable, checkTableExists } from './migrations';

export interface CompanySettings {
  companyAddress: string;
  contactNumbers: string[];
  emails: string[];
  approvedByName: string;
  eSignature: string;
}

export interface UserSettings {
  preparedByName: string;
}

const DEFAULT_COMPANY_SETTINGS: CompanySettings = {
  companyAddress: '',
  contactNumbers: [''],
  emails: [''],
  approvedByName: 'Engr. Engel Montero',
  eSignature: ''
};

const DEFAULT_USER_SETTINGS: UserSettings = {
  preparedByName: ''
};

/**
 * Initialize company settings table and data
 * This function will create the table if it doesn't exist and set up default data
 */
export const initializeCompanySettings = async (): Promise<boolean> => {
  try {
    console.log('Initializing company settings...');
    
    // First, try to get existing settings to see if table exists
    const { data: existingSettings, error: fetchError } = await supabase
      .from('company_settings')
      .select('*')
      .eq('id', 'default')
      .single();

    console.log('Fetch result:', { existingSettings, fetchError });

    // If table doesn't exist, try to create it
    if (fetchError && (fetchError.code === 'PGRST116' || fetchError.code === '42P01')) {
      console.log('Company settings table not found, attempting to create...');
      
      const tableCreated = await createCompanySettingsTable();
      if (!tableCreated) {
        console.error('❌ Could not create table automatically. Please create it manually in Supabase dashboard.');
        console.log('📋 Please run this SQL in your Supabase SQL Editor:');
        console.log(`
CREATE TABLE company_settings (
  id TEXT PRIMARY KEY DEFAULT 'default',
  company_address TEXT,
  contact_numbers JSONB DEFAULT '[]'::jsonb,
  emails JSONB DEFAULT '[]'::jsonb,
  prepared_by_name TEXT,
  approved_by_name TEXT DEFAULT 'Engr. Engel Montero',
  e_signature TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
        `);
        return false;
      }
      
      console.log('✅ Table created successfully, inserting default settings...');
      
      // After creating table, try to insert default company settings
      const { error: insertError } = await supabase
        .from('company_settings')
        .insert({
          id: 'default',
          company_address: DEFAULT_COMPANY_SETTINGS.companyAddress,
          contact_numbers: DEFAULT_COMPANY_SETTINGS.contactNumbers,
          emails: DEFAULT_COMPANY_SETTINGS.emails,
          approved_by_name: DEFAULT_COMPANY_SETTINGS.approvedByName,
          e_signature: DEFAULT_COMPANY_SETTINGS.eSignature,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        });

      if (insertError) {
        console.error('❌ Failed to insert default settings after table creation:', insertError);
        return false;
      }
      
      console.log('✅ Default settings inserted successfully');
    } else if (!existingSettings) {
      console.log('Table exists but no settings found, inserting default settings...');
      
      // Table exists but no settings found, insert default company settings
      const { error: insertError } = await supabase
        .from('company_settings')
        .insert({
          id: 'default',
          company_address: DEFAULT_COMPANY_SETTINGS.companyAddress,
          contact_numbers: DEFAULT_COMPANY_SETTINGS.contactNumbers,
          emails: DEFAULT_COMPANY_SETTINGS.emails,
          approved_by_name: DEFAULT_COMPANY_SETTINGS.approvedByName,
          e_signature: DEFAULT_COMPANY_SETTINGS.eSignature,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        });

      if (insertError) {
        console.error('❌ Failed to insert default settings:', insertError);
        return false;
      }
      
      console.log('✅ Default settings inserted successfully');
    } else {
      console.log('✅ Company settings already exist in database');
    }

    return true;
  } catch (error) {
    console.error('❌ Error initializing company settings:', error);
    return false;
  }
};

/**
 * Get company settings from Supabase
 * Falls back to localStorage if database is unavailable
 */
export const getCompanySettings = async (): Promise<CompanySettings> => {
  try {
    // Try to get from database first
    const { data: settings, error } = await supabase
      .from('company_settings')
      .select('*')
      .eq('id', 'default')
      .single();

    if (!error && settings) {
      console.log('Company settings loaded from database:', settings);
      return {
        companyAddress: settings.company_address || '',
        contactNumbers: settings.contact_numbers || [''],
        emails: settings.emails || [''],
        approvedByName: settings.approved_by_name || 'Engr. Engel Montero',
        eSignature: settings.e_signature || ''
      };
    }

    // If no data found, try to initialize
    if (error && (error.code === 'PGRST116' || error.code === '42P01')) {
      console.log('Table or settings not found, initializing...', error);
      const initialized = await initializeCompanySettings();
      if (initialized) {
        // Try to get settings again after initialization
        const { data: newSettings, error: newError } = await supabase
          .from('company_settings')
          .select('*')
          .eq('id', 'default')
          .single();

        if (!newError && newSettings) {
          console.log('Company settings loaded after initialization:', newSettings);
          return {
            companyAddress: newSettings.company_address || '',
            contactNumbers: newSettings.contact_numbers || [''],
            emails: newSettings.emails || [''],
            approvedByName: newSettings.approved_by_name || 'Engr. Engel Montero',
            eSignature: newSettings.e_signature || ''
          };
        }
      }
    }

    console.warn('Database query failed:', error);
  } catch (error) {
    console.warn('Database not available, falling back to localStorage:', error);
  }

  // Fallback to localStorage
  if (typeof window !== 'undefined') {
    try {
      const savedSettings = localStorage.getItem('companySettings');
      if (savedSettings) {
        console.log('Company settings loaded from localStorage');
        return JSON.parse(savedSettings);
      }
    } catch (error) {
      console.error('Error loading from localStorage:', error);
    }
  }

  console.log('Using default company settings');
  return DEFAULT_COMPANY_SETTINGS;
};

/**
 * Save company settings to Supabase
 * Falls back to localStorage if database is unavailable
 */
export const saveCompanySettings = async (settings: CompanySettings): Promise<boolean> => {
  try {
    console.log('Attempting to save company settings to database:', settings);
    
    // Try to save to database first
    const { error } = await supabase
      .from('company_settings')
      .upsert({
        id: 'default',
        company_address: settings.companyAddress,
        contact_numbers: settings.contactNumbers,
        emails: settings.emails,
        approved_by_name: settings.approvedByName,
        e_signature: settings.eSignature,
        updated_at: new Date().toISOString()
      });

    if (error) {
      console.warn('Database save error:', error);
      
      // If table doesn't exist, try to initialize and save again
      if (error.code === 'PGRST116' || error.code === '42P01') {
        console.log('Table not found, initializing...');
        const initialized = await initializeCompanySettings();
        if (initialized) {
          console.log('Table initialized, retrying save...');
          // Try to save again after initialization
          const { error: retryError } = await supabase
            .from('company_settings')
            .upsert({
              id: 'default',
              company_address: settings.companyAddress,
              contact_numbers: settings.contactNumbers,
              emails: settings.emails,
              approved_by_name: settings.approvedByName,
              e_signature: settings.eSignature,
              updated_at: new Date().toISOString()
            });

          if (retryError) {
            console.error('Retry save failed:', retryError);
            throw retryError;
          } else {
            console.log('Company settings saved to database successfully');
          }
        } else {
          throw new Error('Failed to initialize company settings table');
        }
      } else {
        throw error;
      }
    } else {
      console.log('Company settings saved to database successfully');
    }

    // Also save to localStorage as backup
    if (typeof window !== 'undefined') {
      localStorage.setItem('companySettings', JSON.stringify(settings));
      console.log('Company settings also saved to localStorage as backup');
    }

    return true;
  } catch (error) {
    console.warn('Database save failed, using localStorage fallback:', error);
    
    // Fallback to localStorage
    if (typeof window !== 'undefined') {
      try {
        localStorage.setItem('companySettings', JSON.stringify(settings));
        console.log('Company settings saved to localStorage (database unavailable)');
        return true;
      } catch (localError) {
        console.error('Failed to save to localStorage:', localError);
        return false;
      }
    }
    
    return false;
  }
};

/**
 * Get user-specific settings (prepared by name)
 * This is unique per user and stored in their profile
 */
export const getUserSettings = async (): Promise<UserSettings> => {
  try {
    const { data: { user } } = await supabase.auth.getUser();
    
    if (!user) {
      return DEFAULT_USER_SETTINGS;
    }

    const { data: profile, error } = await supabase
      .from("profiles")
      .select("first_name, last_name")
      .eq("id", user.id)
      .single();

    if (profile) {
      const fullName = `${profile.first_name || ""} ${profile.last_name || ""}`.trim() || "User";
      return {
        preparedByName: fullName
      };
    }

    return DEFAULT_USER_SETTINGS;
  } catch (error) {
    console.error('Error getting user settings:', error);
    return DEFAULT_USER_SETTINGS;
  }
};

/**
 * Get combined settings (company + user)
 * This returns both company-wide and user-specific settings
 */
export const getCombinedSettings = async (): Promise<CompanySettings & UserSettings> => {
  const [companySettings, userSettings] = await Promise.all([
    getCompanySettings(),
    getUserSettings()
  ]);

  return {
    ...companySettings,
    ...userSettings
  };
};

/**
 * Force refresh company settings from database
 * This ensures we get the latest data and bypasses any caching
 */
export const refreshCompanySettings = async (): Promise<CompanySettings> => {
  console.log('Force refreshing company settings from database...');
  
  try {
    // Clear any cached data
    if (typeof window !== 'undefined') {
      localStorage.removeItem('companySettings');
    }

    // Get fresh data from database
    const settings = await getCompanySettings();
    console.log('Company settings refreshed:', settings);
    return settings;
  } catch (error) {
    console.error('Error refreshing company settings:', error);
    return DEFAULT_COMPANY_SETTINGS;
  }
};

/**
 * Debug function to check company settings sync status
 * This helps diagnose synchronization issues
 */
export const debugCompanySettings = async (): Promise<{
  databaseSettings: CompanySettings | null;
  localStorageSettings: CompanySettings | null;
  syncStatus: string;
}> => {
  try {
    // Check database
    const { data: dbData, error: dbError } = await supabase
      .from('company_settings')
      .select('*')
      .eq('id', 'default')
      .single();

    // Check localStorage
    let localData = null;
    if (typeof window !== 'undefined') {
      try {
        const local = localStorage.getItem('companySettings');
        localData = local ? JSON.parse(local) : null;
      } catch (e) {
        console.warn('Error reading localStorage:', e);
      }
    }

    const databaseSettings = !dbError && dbData ? {
      companyAddress: dbData.company_address || '',
      contactNumbers: dbData.contact_numbers || [''],
      emails: dbData.emails || [''],
      approvedByName: dbData.approved_by_name || 'Engr. Engel Montero',
      eSignature: dbData.e_signature || ''
    } : null;

    let syncStatus = 'Unknown';
    if (databaseSettings && localData) {
      syncStatus = JSON.stringify(databaseSettings) === JSON.stringify(localData) ? 'Synced' : 'Out of sync';
    } else if (databaseSettings) {
      syncStatus = 'Database only';
    } else if (localData) {
      syncStatus = 'LocalStorage only';
    } else {
      syncStatus = 'No settings found';
    }

    console.log('Company settings debug info:', {
      databaseSettings,
      localStorageSettings: localData,
      syncStatus,
      dbError: dbError?.message
    });

    return {
      databaseSettings,
      localStorageSettings: localData,
      syncStatus
    };
  } catch (error) {
    console.error('Error debugging company settings:', error);
    return {
      databaseSettings: null,
      localStorageSettings: null,
      syncStatus: 'Error'
    };
  }
};

/**
 * Setup function to manually create the company_settings table
 * Call this function if the automatic table creation fails
 */
export const setupCompanySettingsTable = async (): Promise<boolean> => {
  try {
    console.log('🔧 Setting up company_settings table...');
    
    // First check if table exists
    const { data: testData, error: testError } = await supabase
      .from('company_settings')
      .select('id')
      .limit(1);

    if (!testError) {
      console.log('✅ Table already exists');
      return true;
    }

    if (testError.code === 'PGRST116' || testError.code === '42P01') {
      console.log('❌ Table does not exist. Please create it manually.');
      console.log('📋 Go to your Supabase dashboard → SQL Editor and run this:');
      console.log(`
CREATE TABLE company_settings (
  id TEXT PRIMARY KEY DEFAULT 'default',
  company_address TEXT,
  contact_numbers JSONB DEFAULT '[]'::jsonb,
  emails JSONB DEFAULT '[]'::jsonb,
  prepared_by_name TEXT,
  approved_by_name TEXT DEFAULT 'Engr. Engel Montero',
  e_signature TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Insert default settings
INSERT INTO company_settings (id, company_address, contact_numbers, emails, approved_by_name, e_signature)
VALUES ('default', '', '[]', '[]', 'Engr. Engel Montero', '');
      `);
      return false;
    }

    console.error('❌ Unexpected error checking table:', testError);
    return false;
  } catch (error) {
    console.error('❌ Error setting up table:', error);
    return false;
  }
};

/**
 * Migrate data from localStorage to Supabase
 * This function helps migrate existing localStorage data to the database
 */
export const migrateFromLocalStorage = async (): Promise<boolean> => {
  if (typeof window === 'undefined') return false;

  try {
    const savedSettings = localStorage.getItem('companySettings');
    if (!savedSettings) {
      console.log('No localStorage data to migrate');
      return true; // No data to migrate
    }

    const settings = JSON.parse(savedSettings);
    console.log('Found localStorage settings to migrate:', settings);
    
    // Extract only company-wide settings for migration
    const companySettings: CompanySettings = {
      companyAddress: settings.companyAddress || '',
      contactNumbers: settings.contactNumbers || [''],
      emails: settings.emails || [''],
      approvedByName: settings.approvedByName || 'Engr. Engel Montero',
      eSignature: settings.eSignature || ''
    };

    console.log('Migrating company settings to database...');
    const success = await saveCompanySettings(companySettings);
    
    if (success) {
      console.log('Successfully migrated company settings from localStorage to database');
      // Clear localStorage after successful migration to avoid conflicts
      localStorage.removeItem('companySettings');
      console.log('Cleared localStorage after successful migration');
    } else {
      console.warn('Failed to migrate company settings to database, keeping localStorage backup');
    }
    
    return success;
  } catch (error) {
    console.error('Error migrating from localStorage:', error);
    return false;
  }
};
