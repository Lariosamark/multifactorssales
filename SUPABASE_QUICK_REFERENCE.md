# Quick Reference: Using Supabase in Your Application

## Importing Supabase Client

```typescript
import { supabase } from '@/app/lib/supabase/client'
```

## Common Operations

### Authentication

#### Sign Up
```typescript
const { data, error } = await supabase.auth.signUp({
  email: 'user@example.com',
  password: 'password123',
  options: {
    data: {
      first_name: 'John',
      last_name: 'Doe',
      full_name: 'John Doe'
    }
  }
})
```

#### Sign In with Email/Password
```typescript
const { data, error } = await supabase.auth.signInWithPassword({
  email: 'user@example.com',
  password: 'password123'
})
```

#### Sign In with Google OAuth
```typescript
const { data, error } = await supabase.auth.signInWithOAuth({
  provider: 'google',
  options: {
    redirectTo: `${window.location.origin}/multifactors/dashboard`,
    queryParams: {
      access_type: 'offline',
      prompt: 'consent'
    }
  }
})
```

#### Sign Out
```typescript
const { error } = await supabase.auth.signOut()
```

#### Get Current User
```typescript
const { data: { user }, error } = await supabase.auth.getUser()
```

#### Get Current Session
```typescript
const { data: { session }, error } = await supabase.auth.getSession()
```

### Database Operations

#### Insert Data
```typescript
const { data, error } = await supabase
  .from('profiles')
  .insert({
    id: user.id,
    email: user.email,
    first_name: 'John',
    last_name: 'Doe'
  })
```

#### Select Data
```typescript
// Get single record
const { data, error } = await supabase
  .from('profiles')
  .select('*')
  .eq('id', userId)
  .single()

// Get multiple records
const { data, error } = await supabase
  .from('profiles')
  .select('*')
  .eq('status', 'approved')
```

#### Update Data
```typescript
const { data, error } = await supabase
  .from('profiles')
  .update({ last_active: new Date().toISOString() })
  .eq('id', userId)
```

#### Delete Data
```typescript
const { error } = await supabase
  .from('profiles')
  .delete()
  .eq('id', userId)
```

### Auth State Listener

```typescript
useEffect(() => {
  const { data: { subscription } } = supabase.auth.onAuthStateChange(
    async (event, session) => {
      if (event === 'SIGNED_IN') {
        // Handle sign in
      } else if (event === 'SIGNED_OUT') {
        // Handle sign out
      } else if (event === 'TOKEN_REFRESHED') {
        // Token was refreshed
      }
    }
  )

  return () => {
    subscription.unsubscribe()
  }
}, [])
```

## Helper Functions Available

### Profile Management
```typescript
import { ensureProfile } from '@/app/lib/supabase/profile'

// Ensure user profile exists
await ensureProfile(user)
```

### Activity Logs
```typescript
import { createActivityLog } from '@/app/lib/supabase/activityLogs'

// Create activity log
await createActivityLog({
  userId: user.id,
  action: 'Logged in',
  details: 'User authenticated successfully'
})
```

### Auth Guard
```typescript
import AuthGuard from '@/app/components/AuthGuard'

// Protect a component/page
export default function ProtectedPage() {
  return (
    <AuthGuard requiredRole="admin">
      <YourComponent />
    </AuthGuard>
  )
}
```

## Environment Variables

Required in `.env.local`:
```
NEXT_PUBLIC_SUPABASE_URL=your-supabase-url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
```

## Common Patterns

### Check User Status Before Allowing Access
```typescript
// Get user profile
const { data: profile, error } = await supabase
  .from('profiles')
  .select('status')
  .eq('id', user.id)
  .single()

// Check if approved
if (profile?.status !== 'approved') {
  // Redirect or show error
}
```

### Update Last Active Timestamp
```typescript
const updateLastActive = async () => {
  const { data: { user } } = await supabase.auth.getUser()
  
  if (user) {
    await supabase
      .from('profiles')
      .update({ last_active: new Date().toISOString() })
      .eq('id', user.id)
  }
}
```

## Error Handling

```typescript
try {
  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', userId)
    .single()

  if (error) {
    console.error('Database error:', error.message)
    throw error
  }

  // Use data
} catch (error) {
  console.error('Unexpected error:', error)
}
```

## Best Practices

1. **Always handle errors** - Supabase operations return an error object
2. **Use .single()** when expecting one record to get better type safety
3. **Check for null/undefined** before using data
4. **Use auth listeners** for real-time auth state changes
5. **Don't expose sensitive data** in error messages to users
6. **Use RLS (Row Level Security)** in Supabase for security
7. **Clean up subscriptions** in useEffect cleanup functions

## Security Notes

- Never expose your service_role_key in client-side code
- Use NEXT_PUBLIC_ prefix only for public keys (anon key)
- Implement Row Level Security (RLS) policies in Supabase
- Validate user permissions server-side when needed
- Use PKCE flow for OAuth (already configured)

---

For more information, visit: https://supabase.com/docs
