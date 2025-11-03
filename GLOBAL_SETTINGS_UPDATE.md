# Global Company Settings Update

## Overview
Updated the company settings system to make company information (address, contact numbers, emails) uniform across all accounts, while keeping the "prepared by" field unique to each user.

## Key Changes

### ✅ **Global Company Settings**
- **Company Address**: Uniform across all users
- **Contact Numbers**: Shared across all accounts
- **Email Addresses**: Consistent for all users
- **Approved By**: Same for everyone
- **E-Signature**: Company-wide signature

### ✅ **User-Specific Settings**
- **Prepared By**: Unique to each user (auto-populated from user profile)
- **User can edit**: Each user can modify their own "prepared by" name

## Technical Implementation

### **Database Structure**
- **Company Settings Table**: Stores global company information
- **User Profile Integration**: "Prepared by" comes from user's profile data
- **Combined Loading**: App loads both company and user settings together

### **New Functions**
- `getCompanySettings()`: Returns global company information
- `getUserSettings()`: Returns user-specific settings (prepared by name)
- `getCombinedSettings()`: Returns both company and user settings
- `saveCompanySettings()`: Saves only company-wide settings

### **UI Changes**
- **Separate State Management**: Company settings and user settings are managed separately
- **Clear Distinction**: Form shows which fields are global vs user-specific
- **Auto-population**: "Prepared by" automatically uses current user's name

## Benefits

### **Consistency**
- All quotations show the same company information
- Professional appearance across all users
- Unified brand representation

### **Flexibility**
- Each user has their own "prepared by" name
- Users can edit their own name if needed
- Maintains personalization where appropriate

### **Data Management**
- Company information managed centrally
- User information stays with individual profiles
- Easy to update company details for everyone

## How It Works

1. **Company Settings**: Stored in `company_settings` table with ID 'default'
2. **User Settings**: Retrieved from user's profile in `profiles` table
3. **Combined Display**: Both are loaded and displayed together in the UI
4. **Save Behavior**: Only company settings are saved globally; user settings remain individual

## User Experience

- **Edit Printable Page**: Shows both global and personal fields
- **Clear Labels**: Users understand which fields affect everyone vs just them
- **Auto-sync**: Company changes appear for all users immediately
- **Personal Touch**: Each user's name appears in their quotations

## Migration

- **Automatic**: Existing data is automatically migrated
- **Backward Compatible**: Works with existing localStorage data
- **Seamless**: No user action required

The system now provides the perfect balance between company-wide consistency and individual user personalization!
