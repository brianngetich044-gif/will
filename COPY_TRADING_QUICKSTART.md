# Copy Trading - Quick Start Guide

## Accessing the Feature

1. Navigate to **`/copy-trading`** in your application
2. You'll see three main tabs:
   - **API Tokens**: Manage client API credentials
   - **Setup Copy Trading**: Configure copy trading pairs
   - **Account Configuration**: Switch between demo and real accounts

---

## Tab 1: API Tokens

### Adding a New Token

1. Click **"Add New Token"** button
2. Fill in the form:
   - **Client Name**: Give your token a descriptive name (e.g., "Main Client Demo")
   - **API Token**: Paste your API token (displayed masked for security)
   - **Account Type**: Select "Demo" or "Real"
3. Click **"Add Token"**

### Managing Tokens

- **View Token**: Each token card shows:
  - Client name and account type
  - Masked token display (first 10 and last 10 characters)
  - Creation date and last used date
  
- **Activate/Deactivate**: Toggle the "Active" checkbox on each token
- **Delete Token**: Click the "Delete" button to remove a token
  - ⚠️ This also removes any copy trading configurations using this token

---

## Tab 2: Setup Copy Trading

### Creating a Configuration

1. **Select Source Account**: Choose the account whose trades will be copied
2. **Select Target Account**: Choose the account where trades will be copied to
3. **Set Copy Ratio**:
   - `0.1` = 10% of source trade size
   - `1.0` = 100% (same size)
   - `2.0` = 200% (double size)
   - Valid range: 0.1 to 10.0

4. **Choose Trading Mode**:
   - **Automatic Copy**: Trades are copied immediately
   - **Manual Approval**: You manually approve each trade

5. Click **"Create Configuration"**

### Managing Configurations

- **View Active Configurations**: See all copy trading pairs currently set up
- **Toggle Active**: Switch configurations on/off with the toggle switch
- **Delete**: Remove a configuration permanently
- **Status Badge**: Shows source account type (Demo/Real) → target account type (Demo/Real)

#### Configuration Card Shows:
- Source → Target account names
- Account types (Demo/Real)
- Copy ratio (e.g., 1.5x)
- Trading mode (Automatic/Manual)
- Creation date
- Active/Inactive status

---

## Tab 3: Account Configuration

### Account Overview

See at a glance:
- Number of Demo accounts configured
- Number of Real accounts configured
- How many configurations use each account type

### Switching Account Direction

**Option 1: Demo → Real**
- Copies trades from Demo accounts to Real accounts

**Option 2: Real → Demo**
- Copies trades from Real accounts to Demo accounts

**To Switch:**
1. Select the desired direction with the radio buttons
2. Click **"Switch Configuration"**
3. Review the confirmation dialog
4. Click **"Confirm Switch"**
   - All related configurations will be updated
   - Active configurations will be temporarily paused

### Active Trading Routes

View all configured copy trading routes:
- Source account → Target account
- Current status (Active/Inactive)
- Copy ratio percentage
- Trading mode (Auto/Manual)

---

## Data & Storage

### What Gets Stored
- All API tokens are stored in your browser's local storage
- All copy trading configurations are saved locally
- Data persists between sessions

### Security Notes
✅ Tokens are masked in the UI (only first/last 10 chars visible)
⚠️ Full tokens are stored in browser local storage
💡 For production, consider server-side encryption

---

## Example Workflow

### Setup: Copy Demo to Real Account

1. **Add Tokens**:
   - Add Demo account token (Name: "Demo Account")
   - Add Real account token (Name: "Real Account")

2. **Create Configuration**:
   - Source: "Demo Account" (Demo)
   - Target: "Real Account" (Real)
   - Copy Ratio: 0.5 (half position size)
   - Mode: Manual Approval

3. **Verify Setup**:
   - Go to Account Configuration tab
   - Confirm "Demo → Real" direction is selected
   - View the active route showing the configuration

---

## Error Handling

### Common Errors

| Error | Cause | Solution |
|-------|-------|----------|
| "This API token is already added" | Token already exists | Use existing token or delete old one |
| "Source and target accounts must be different" | Same account selected twice | Select different accounts |
| "Copy ratio must be between 0.1 and 10" | Invalid ratio entered | Adjust ratio to be between 0.1 and 10 |
| "Source and target accounts are required" | Missing account selection | Select both source and target accounts |

### Dismissing Errors
- Click the **X** button in the error banner at the top of the page
- Errors clear automatically when successful operations complete

---

## Pro Tips

1. **Test First**: Start with a small copy ratio (0.1-0.5) when testing
2. **Use Manual Mode**: Enable "Manual Approval" for important accounts
3. **Name Clearly**: Use descriptive client names for easy identification
4. **Monitor Status**: Regularly check which configurations are active
5. **Regular Cleanup**: Delete unused tokens and configurations

---

## Troubleshooting

**Q: My configuration isn't appearing**
- A: Refresh page, check if form had validation errors

**Q: Can I copy from Real to Real?**
- A: Yes! Select any two accounts (even same account type)

**Q: What if I lose my API token?**
- A: You'll need to delete the old token and add a new one

**Q: Can I pause a configuration?**
- A: Yes! Toggle the switch in the configuration card to "Inactive"

**Q: How do I delete everything?**
- A: Delete tokens from Tab 1; configurations that use them will auto-delete

---

## Next Steps

- Start by [Adding your first API token](#tab-1-api-tokens)
- Then [Create your first copy trading configuration](#tab-2-setup-copy-trading)
- Finally [Verify your setup](#tab-3-account-configuration) before going live

Happy copy trading! 🚀
