# Copy Trading Feature - Implementation Guide

## Overview
A complete copy trading system has been added to the DDBOt application, allowing users to:
- Add and manage client API tokens for multiple accounts
- Configure copy trading between demo and real accounts
- Switch between different trading directions (demo→real or real→demo)
- Monitor active trading configurations

## Architecture

### Store (`/src/stores/copy-trading-store.ts`)
- **State Management**: MobX-based store for managing copy trading data
- **Local Storage**: All data persists in browser localStorage
- **Features**:
  - API token management (add, remove, update)
  - Copy trading configuration management
  - Account type filtering and switching
  - Validation for copy ratios (0.1 - 10.0)

### Pages

#### 1. API Token Manager (`/src/pages/copy-trading/components/api-token-manager.tsx`)
- Add new API tokens with client name
- List all stored tokens with masked display
- Delete tokens and deactivate/activate them
- Shows creation date and last used date
- Support for both demo and real account types

#### 2. Copy Trading Setup (`/src/pages/copy-trading/components/copy-trading-setup.tsx`)
- Create new copy trading configurations
- Select source and target accounts
- Set copy ratio (0.1x to 10.0x)
- Choose trading mode (Automatic or Manual)
- View, toggle, and delete existing configurations

#### 3. Demo to Real Config (`/src/pages/copy-trading/components/demo-to-real-config.tsx`)
- Account overview showing demo and real account statistics
- Switch direction between demo→real and real→demo
- Confirmation dialog for account switches
- View all active trading routes
- Display copy ratios and trading modes

### Main Page (`/src/pages/copy-trading/copy-trading.tsx`)
- Tab-based navigation between:
  - API Tokens
  - Setup Copy Trading
  - Account Configuration
- Error handling with dismissible error banner
- Clean, professional UI

## Key Features

### 1. API Token Management
```typescript
// Add a new token
const token: IClientApiToken = {
    id: 'unique_id',
    client_name: 'Client Name',
    api_token: 'your_api_token',
    account_type: 'demo' | 'real',
    is_active: true,
    created_at: ISO_date
};
copy_trading.addApiToken(token);
```

### 2. Copy Trading Configuration
```typescript
// Create a configuration
const config = {
    source_account: apiToken1,
    target_account: apiToken2,
    copy_ratio: 1.5,  // 150% of source trades
    is_active: false,
    trading_mode: 'copy' | 'manual'
};
copy_trading.createCopyTradingConfig(config);
```

### 3. Account Type Switching
```typescript
// Switch from demo source to real source
copy_trading.switchAccountType('demo', 'real');
```

## Data Storage

All data is stored in browser's localStorage:
- `copy_trading_tokens`: Array of IClientApiToken
- `copy_trading_configs`: Array of ICopyTradingConfig

## UI Components

### Styles
- Responsive grid layouts
- Mobile-friendly design (768px breakpoint)
- Color-coded badges for account types:
  - Blue (#0066cc) for Demo
  - Red (#cc0000) for Real
- Toggle switches for configuration states
- Confirmation dialogs for critical actions

### Forms
- Form validation with error messages
- Password input for API tokens (masked display)
- Select dropdowns for account selection
- Number inputs with constraints for copy ratio

## Integration Steps

1. **Store is already integrated** in `/src/stores/root-store.ts`:
   ```typescript
   this.copy_trading = new CopyTradingStore(this, this.core);
   ```

2. **Routing is already added** in `/src/app/App.tsx`:
   ```typescript
   <Route path='copy-trading' element={<CopyTrading />} />
   ```

3. **Access the page**: Navigate to `/copy-trading` in your application

## Usage Example

```tsx
import { useStore } from '@/hooks/useStore';
import { observer } from 'mobx-react-lite';

const MyComponent = observer(() => {
    const { copy_trading } = useStore();
    
    // Get all tokens
    const tokens = copy_trading.getApiTokens();
    
    // Get demo tokens
    const demo_tokens = copy_trading.getApiTokensByAccountType('demo');
    
    // Create a config
    const handleCreateConfig = () => {
        copy_trading.createCopyTradingConfig({
            source_account: tokens[0],
            target_account: tokens[1],
            copy_ratio: 1.0,
            is_active: false,
            trading_mode: 'copy'
        });
    };
    
    return (
        <div>
            {/* Your component JSX */}
        </div>
    );
});
```

## Security Considerations

1. **API Tokens**: Tokens are stored in browser's localStorage. Consider adding encryption for production
2. **Validation**: Copy ratios are validated (0.1 - 10.0)
3. **Approval**: Manual trading mode provides user approval step
4. **Duplicate Prevention**: System prevents adding duplicate API tokens

## Future Enhancements

1. Server-side storage and encryption of API tokens
2. Real API integration for trade execution
3. Trade history and performance analytics
4. Risk management features (stop-loss, take-profit)
5. Multi-user account sharing
6. Webhook integration for real-time trade updates
7. Advanced filtering and sorting
8. Export/import configurations
9. Trade copying strategy templates

## Types

All TypeScript types are defined in `/src/stores/copy-trading-store.ts`:
- `IClientApiToken`: API token configuration
- `ICopyTradingConfig`: Copy trading configuration
- `TAccountType`: 'demo' | 'real'
- `TTradingMode`: 'copy' | 'manual'

## Files Created

```
/src/pages/copy-trading/
├── copy-trading.tsx          # Main page component
├── copy-trading.scss         # Main styles
├── index.tsx                 # Export
├── components/
│   ├── api-token-manager.tsx
│   ├── copy-trading-setup.tsx
│   └── demo-to-real-config.tsx
└── styles/
    ├── api-token-manager.scss
    ├── copy-trading-setup.scss
    └── demo-to-real-config.scss

/src/stores/
└── copy-trading-store.ts     # Store implementation
```

## Navigation

Add a link to the copy trading page in your main navigation:
```tsx
<Link to='/copy-trading'>Copy Trading</Link>
```

---

The copy trading feature is now fully integrated into your DDBOt application!
