# Supabase Setup Guide for Company Settings

## Overview
The company settings are now fully integrated with Supabase and will automatically sync across all devices and users. No manual SQL setup is required!

## What Changed

### ✅ **Automatic Database Management**
- **No SQL files needed** - Everything is handled automatically
- **Auto-table creation** - The app will attempt to create the table if it doesn't exist
- **Seamless migration** - Existing localStorage data is automatically migrated to Supabase

### ✅ **Cross-Device Synchronization**
- **Real-time sync** - Changes made on one device appear on all devices
- **User-agnostic** - All users with access to the account see the same settings
- **Persistent storage** - Settings are stored in the cloud database

### ✅ **Fallback System**
- **Database first** - Tries Supabase database first
- **localStorage backup** - Falls back to local storage if database is unavailable
- **Graceful degradation** - App works even if database is temporarily unavailable

## How It Works

1. **First Time Setup**: When someone first accesses the Edit Printable Page, the app automatically:
   - Checks if the `company_settings` table exists
   - Creates the table if needed
   - Sets up default settings
   - Migrates any existing localStorage data

2. **Data Storage**: All company settings are stored in Supabase with:
   - Company address
   - Contact numbers (multiple)
   - Email addresses (multiple)
   - Prepared by name
   - Approved by name
   - E-signature (base64 encoded PNG)

3. **Cross-Device Sync**: Any changes made by any user are immediately available to all other users

## Manual Setup (If Needed)

If the automatic table creation fails, you can manually create the table in Supabase:

1. Go to your **Supabase Dashboard**
2. Navigate to **SQL Editor**
3. Run this SQL:

```sql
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
INSERT INTO company_settings (id, company_address, contact_numbers, emails, prepared_by_name, approved_by_name, e_signature)
VALUES (
  'default',
  '',
  '[]'::jsonb,
  '[]'::jsonb,
  '',
  'Engr. Engel Montero',
  ''
) ON CONFLICT (id) DO NOTHING;
```

## Benefits

- **No manual setup required** - Everything works out of the box
- **Automatic migration** - Existing data is preserved and migrated
- **Cross-device sync** - Changes appear everywhere instantly
- **Reliable fallback** - Works even if database is temporarily unavailable
- **User-friendly** - No technical knowledge required

## Testing

To test cross-device synchronization:
1. Open the app on Device A
2. Edit company settings and save
3. Open the app on Device B
4. Navigate to Edit Printable Page
5. You should see the same settings from Device A

The settings will now be shared across all devices and users with access to your Supabase account!
