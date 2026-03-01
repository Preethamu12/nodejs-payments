# Payment Gateway Tester - Frontend

## Overview

A beautiful, interactive web interface for testing the Node.js Payments Server with support for Razorpay, Stripe, and PayPal.

## Features

✨ **Three Payment Providers**

- Razorpay integration
- Stripe integration
- PayPal integration

📊 **Transaction Dashboard**

- View all transactions
- Filter by provider
- Real-time status updates

🎨 **User-Friendly Interface**

- Beautiful card-based design
- Responsive layout
- Color-coded providers
- Smooth animations

🔐 **Secure Testing**

- No sensitive data stored
- Client-side only operations
- Server-side verification

## Getting Started

### 1. Start the Backend Server

```bash
npm run dev
```

### 2. Open in Browser

Navigate to: **http://localhost:3000**

### 3. Test Payments

- Fill in amount and email
- Click "Create Order/Intent"
- View transaction details

## Testing Each Provider

### Razorpay (₹ INR)

```
Amount: 100 (in INR)
Email: test@example.com
Action: Create Order
```

### Stripe (⚡ USD)

```
Amount: 50.00 (in USD)
Email: test@example.com
Action: Create Intent
```

### PayPal (₽ USD)

```
Amount: 25.00 (in USD)
Email: test@example.com
Action: Create Order
```

## How It Works

```
Frontend (this file)
        ↓
    User Input
        ↓
    HTTP Request
        ↓
Backend Server (API)
        ↓
Payment Provider SDK
        ↓
Response with Order/Intent ID
        ↓
Display in Frontend
        ↓
User sees confirmation
```

## API Endpoints Used

- `GET /health` - Check server status
- `GET /transactions` - Get all transactions
- `POST /razorpay/create-order` - Create Razorpay order
- `POST /stripe/create-payment-intent` - Create Stripe intent
- `POST /paypal/create-order` - Create PayPal order

## Transaction Information Displayed

For each payment:

- **Order/Intent ID** - Unique identifier
- **Amount** - Payment amount
- **Currency** - Payment currency (INR/USD)
- **Status** - Transaction status (pending/completed/failed)
- **Created** - Creation timestamp

## Customization

### Change API URL

Edit line in HTML:

```javascript
const API_BASE_URL = "http://localhost:3000/api";
```

### Modify Default Amounts

Edit input fields in HTML cards

### Add More Providers

Copy a card and update API endpoint

## Browser Support

✅ Chrome/Edge (latest)
✅ Firefox (latest)  
✅ Safari (latest)
✅ Mobile browsers

## Troubleshooting

**"Could not connect to server"**

- Ensure backend is running: `npm run dev`
- Check if port 3000 is available

**Orders not appearing**

- Click "View Transactions" or "Load All Transactions"
- Check browser console (F12) for errors

**CORS errors**

- CORS is enabled by default
- Check server logs for details

## Files

- `index.html` - Complete frontend application (single HTML file)
- No external frameworks required!
- Pure HTML, CSS, and JavaScript

## Features Breakdown

### 🎨 UI Components

- Responsive card layout
- Tabbed dashboard
- Color-coded providers
- Status messages
- Transaction table

### 🔄 Functionality

- Order creation
- Intent generation
- Transaction viewing
- Real-time updates
- Copy-to-clipboard

### 📱 Responsive Design

- Desktop optimized
- Tablet friendly
- Mobile compatible

## Security

✅ No hardcoded credentials
✅ No local storage of secrets
✅ HTTPS ready (when deployed)
✅ Client-side validation
✅ Server-side verification

## Notes

- All transactions stored in-memory (backend)
- Clear data by restarting server
- For production, see PRODUCTION_GUIDE.md
- Each provider uses its own test account

## Performance

- Single HTML file (no build needed)
- No external CDN dependencies
- Instant loading
- Smooth animations

## Keyboard Shortcuts

- `Tab` - Navigate between fields
- `Enter` - Submit form
- `Escape` - Close modals (if any)

## API Response Handling

All API responses are standardized:

```json
{
  "success": true/false,
  "status": "success/error",
  "data": { /* response data */ },
  "error": "error message or null",
  "timestamp": "ISO timestamp"
}
```

## Example Response

### Razorpay Order Creation

```json
{
  "success": true,
  "status": "success",
  "data": {
    "orderId": "order_1234567890",
    "transactionId": "TXN_1699564800000_a1b2c3d4",
    "amount": 100,
    "currency": "INR"
  }
}
```

## Development Notes

- Pure vanilla JavaScript (no jQuery/React)
- All code in single HTML file
- Self-contained (no external libs)
- Easy to understand and modify
- Ready for customization

## License

MIT - Same as main project

---

**Ready to test payments?** Open http://localhost:3000 now! 🚀
