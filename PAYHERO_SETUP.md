# PayHero Integration Setup Guide

This guide will help you set up PayHero payment integration for the Tujenge application using the official PayHero JavaScript SDK.

## Prerequisites

1. **PayHero Account**: Sign up for a PayHero account at [pay.hero.io](https://pay.hero.io)
2. **Lipwa Link**: Get your Lipwa payment link from PayHero dashboard
3. **Channel ID**: Obtain your payment channel ID from PayHero

## Setup Steps

### 1. PayHero Account Setup

1. **Create Account**: Sign up at [pay.hero.io](https://pay.hero.io)
2. **Get Lipwa Link**:
   - Log into your PayHero dashboard
   - Navigate to Lipwa section
   - Create a new Lipwa link or use existing one
   - Copy the Lipwa URL (e.g., `https://app.payhero.co.ke/lipwa/5`)

3. **Get Channel ID**:
   - In your PayHero dashboard, find your Channel ID
   - This is typically a number like 100, 101, etc.

4. **Configure Webhooks**:
   - Set webhook URL to: `https://your-domain.com/api/payhero/webhook`
   - For development: `https://your-supabase-project.supabase.co/functions/v1/payhero-webhook`

### 2. Configure PayHero Settings

Update the PayHero configuration in `src/utils/payhero/sdk.ts`:

```typescript
// Update these values with your actual PayHero settings
paymentUrl: "https://app.payhero.co.ke/lipwa/YOUR_LIPWA_ID", // Your actual Lipwa link
channelID: YOUR_CHANNEL_ID, // Your actual channel ID
```

### 3. Testing the Integration

#### Test Payment Flow

1. **Start the development server**:
   ```bash
   npm run dev
   ```

2. **Use the Test Interface**:
   - Navigate to the dashboard
   - Click "Test PayHero" in the navigation
   - Run the connection and payment tests
   - Verify PayHero SDK loads correctly

3. **Test Chama Contribution**:
   - Navigate to a chama detail page
   - Click "Make Contribution"
   - Enter an amount
   - Click "Contribute via PayHero"
   - Complete the payment flow

4. **Test Trip Payment**:
   - Navigate to a trip detail page
   - Click "Pay for Trip"
   - Enter payment amount
   - Click "Pay via PayHero"
   - Complete the payment flow

#### Test Webhook (Development)

For testing webhooks locally, you can use ngrok or similar tools:

```bash
# Install ngrok
npm install -g ngrok

# Start your local server
npm run dev

# In another terminal, expose your local server
ngrok http 5173

# Use the ngrok URL for webhook testing
```

### 4. Production Deployment

1. **Update Environment Variables**:
   - Set production PayHero credentials
   - Update webhook URLs to production endpoints

2. **Deploy Supabase Functions**:
   ```bash
   # Deploy the webhook handler
   supabase functions deploy payhero-webhook
   ```

3. **Configure PayHero Webhooks**:
   - Update webhook URL to your production Supabase function
   - Test webhook delivery

## Features Implemented

### Payment Components

- **PaymentDialog**: Modal for payment input and method selection
- **PaymentButton**: Reusable button component for payments
- **PaymentStatus**: Real-time payment status tracking

### Payment Types

1. **Chama Contributions**: Group savings payments
2. **Trip Payments**: Travel fund contributions
3. **Personal Savings**: Individual goal contributions (ready for implementation)

### Payment Methods

- **M-Pesa**: Mobile money payments
- **Card Payments**: Credit/debit card payments
- **Bank Transfer**: Direct bank transfers

## API Integration

### PayHero API Client

The integration includes a complete PayHero API client with:

- **Invoice Creation**: Generate payment invoices
- **Payment Processing**: Handle payment requests
- **Status Verification**: Check payment status
- **Webhook Handling**: Process payment notifications

### Webhook Processing

The webhook handler automatically:

- Updates chama contributions
- Processes trip payments
- Handles personal savings
- Manages payment status updates

## Security Considerations

1. **API Key Security**: Store credentials in environment variables
2. **Webhook Verification**: Implement signature verification
3. **HTTPS**: Use HTTPS for all webhook endpoints
4. **Error Handling**: Comprehensive error handling and logging

## Troubleshooting

### Common Issues

1. **Payment Not Processing**:
   - Check API credentials
   - Verify webhook URL configuration
   - Check browser console for errors

2. **Webhook Not Receiving**:
   - Verify webhook URL is accessible
   - Check PayHero webhook configuration
   - Review Supabase function logs

3. **Payment Status Not Updating**:
   - Check webhook processing
   - Verify database updates
   - Review payment status polling

### Debug Mode

Enable debug logging by setting:

```env
NODE_ENV=development
```

This will provide detailed logs for troubleshooting.

## Support

For PayHero-specific issues:
- PayHero Documentation: [docs.payhero.co.ke](https://docs.payhero.co.ke)
- PayHero Support: Contact through their dashboard

For Tujenge integration issues:
- Check the project documentation
- Review the code comments
- Contact the development team
