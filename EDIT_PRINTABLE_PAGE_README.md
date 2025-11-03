# Edit Printable Page Feature

## Overview
This feature adds a new "Edit Printable Page" menu item to the multifactors navigation that allows users to customize the company information displayed on printable quotations.

## Features Added

### 1. New Navigation Menu Item
- Added "Edit Printable Page" menu item in the multifactors sidebar
- Positioned below "Suppliers & Customers" as requested
- Uses FileEdit icon from Lucide React

### 2. Editable Company Information
- **Company Address**: Multi-line text area for company address
- **Contact Numbers**: Dynamic list of contact numbers (add/remove functionality)
- **Email Addresses**: Dynamic list of email addresses (add/remove functionality)
- **Prepared By**: Auto-populated with current user's name, but editable
- **Approved By**: Editable field (defaults to "Engr. Engel Montero")
- **E-Signature**: Base64 encoded signature image support

### 3. Real-time Preview
- Live preview of how the printable quotation will look with the edited settings
- Shows company address, contact information, and signature sections

### 4. Data Persistence
- Primary: Database storage (Supabase `company_settings` table)
- Fallback: localStorage for offline functionality
- Automatic fallback if database is unavailable

## Files Created/Modified

### New Files
- `app/multifactors/edit-printable-page/page.tsx` - Main edit page component
- `app/lib/utils/company-settings.ts` - Utility functions for settings management
- `database-scripts/company_settings.sql` - Database schema for company settings

### Modified Files
- `app/components/sidebars/multi-sidebar.tsx` - Added new menu item
- `app/multifactors/saved-projects/printable-quotation/page.tsx` - Updated to use company settings
- `app/utils/security-config.ts` - Added route protection for new page

## Database Schema

The `company_settings` table includes:
- `id` (TEXT, PRIMARY KEY) - Default: 'default'
- `company_address` (TEXT) - Company address
- `contact_numbers` (JSONB) - Array of contact numbers
- `emails` (JSONB) - Array of email addresses
- `prepared_by_name` (TEXT) - Name for "Prepared by" section
- `approved_by_name` (TEXT) - Name for "Approved by" section
- `e_signature` (TEXT) - Base64 encoded signature image
- `created_at` (TIMESTAMP) - Creation timestamp
- `updated_at` (TIMESTAMP) - Last update timestamp

## Usage

1. Navigate to the multifactors dashboard
2. Click on "Edit Printable Page" in the sidebar
3. Edit the company information fields
4. Add/remove contact numbers and emails as needed
5. Upload an E-signature (convert image to base64)
6. Click "Save Settings" to persist changes
7. View the preview to see how it will appear on quotations

## Technical Notes

- The feature gracefully handles both database and localStorage storage
- E-signatures are stored as base64 encoded images
- Contact numbers and emails are stored as JSON arrays
- The prepared by field automatically uses the current user's name
- All changes are immediately reflected in the preview
- The printable quotation component automatically uses the saved settings

## Future Enhancements

- File upload for E-signature instead of base64 paste
- Multiple company profiles support
- Template management
- Bulk settings import/export
