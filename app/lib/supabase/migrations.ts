import { supabase } from './client';

/**
 * Create company_settings table using Supabase's SQL execution
 * This function will be called automatically when needed
 */
export const createCompanySettingsTable = async (): Promise<boolean> => {
  try {
    console.log('Attempting to create company_settings table...');
    
    const createTableSQL = `
      CREATE TABLE IF NOT EXISTS company_settings (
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
    `;

    // Try using RPC first
    const { error } = await supabase.rpc('exec_sql', { sql: createTableSQL });
    
    if (error) {
      console.warn('Could not create table via RPC, trying alternative method:', error);
      // Alternative: Try to create using a different approach
      return await createTableAlternative();
    }

    console.log('Company settings table created successfully via RPC');
    return true;
  } catch (error) {
    console.error('Error creating company_settings table:', error);
    return false;
  }
};

/**
 * Alternative method to create table by attempting to insert and handle errors
 */
const createTableAlternative = async (): Promise<boolean> => {
  try {
    // Try to insert a test record - if table doesn't exist, this will fail
    // and we'll know we need to create it manually
    const { error } = await supabase
      .from('company_settings')
      .insert({
        id: 'test',
        company_address: '',
        contact_numbers: [],
        emails: [],
        prepared_by_name: '',
        approved_by_name: 'Engr. Engel Montero',
        e_signature: '',
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      });

    if (error && error.code === 'PGRST116') {
      // Table doesn't exist - we need to create it manually
      console.log('Table does not exist. Please create it manually in Supabase dashboard.');
      console.log('Run this SQL in your Supabase SQL Editor:');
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

    // If we get here, table exists, clean up test record
    await supabase.from('company_settings').delete().eq('id', 'test');
    return true;
  } catch (error) {
    console.error('Error in alternative table creation:', error);
    return false;
  }
};

/**
 * Check if company_settings table exists
 */
export const checkTableExists = async (): Promise<boolean> => {
  try {
    const { data, error } = await supabase
      .from('company_settings')
      .select('id')
      .limit(1);

    return !error;
  } catch (error) {
    return false;
  }
};
