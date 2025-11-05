# 🔑 How to Generate License Keys - Simple Guide

## What You Got

I created a **License Key Generator** tool for you. It's a simple webpage that creates license keys for your customers.

**File:** `license-key-generator.html`

---

## 🚀 How to Use It

### Step 1: Open the Generator

**Option 1: Double-Click**
- Find the file: `license-key-generator.html`
- Double-click it
- Opens in your browser

**Option 2: Drag to Browser**
- Drag the file into Chrome/Firefox
- Opens automatically

### Step 2: Fill in Customer Info

When a gym wants to buy, fill in:

1. **Gym Name** - Example: "FitZone Gym"
2. **Contact Person** - Example: "John Doe"
3. **Phone Number** - Example: "+220 123 4567"
4. **Email** - Example: "john@fitzone.gm"
5. **Gym ID** - Copy from their system (in Settings)
6. **License Type** - Choose:
   - Monthly (D2,500/month)
   - Yearly (D25,000/year)
   - Lifetime (D75,000 one-time)
7. **Amount Paid** - Example: "25000"

### Step 3: Generate Key

- Click **"Generate License Key"** button
- Key appears instantly!

**Example Key:**
```
AGGYM-FITZ-2024-Y8A3B2
```

**Format Explained:**
- `AGGYM` = Your brand
- `FITZ` = First 4 letters of gym name
- `2024` = Year
- `Y` = Type (Y=Yearly, M=Monthly, L=Lifetime)
- `8A3B2` = Random unique code

### Step 4: Copy & Send

**Two buttons appear:**

1. **📋 Copy Key** - Copies just the license key
2. **📋 Copy Email** - Copies full email template

**Email Template Includes:**
- License key
- Activation instructions
- Expiry date
- Support contact

### Step 5: Send to Customer

**Via WhatsApp:**
```
Hi John! 

Your license key is ready:
AGGYM-FITZ-2024-Y8A3B2

To activate:
1. Login to your system
2. Go to Settings
3. Enter this key
4. Click Activate

Valid for 1 year!

Need help? Call me: +220 XXX XXXX
```

**Via Email:**
- Click "Copy Email" button
- Paste into your email
- Send to customer

**Via SMS:**
```
AG Gym License Key:
AGGYM-FITZ-2024-Y8A3B2

Login → Settings → Enter Key → Activate

Valid 1 year. Support: +220 XXX XXXX
```

---

## 📋 Key History

### Automatic Record Keeping

The generator **automatically saves** every key you create!

**What's Saved:**
- Gym name
- Contact person
- Phone & email
- License key
- Type & amount
- Date generated
- Expiry date

**View History:**
- Scroll down to "Recent Keys"
- See all keys you've generated
- Never lose a key!

**Clear History:**
- Click "Clear History" button
- Removes all records
- Use carefully!

---

## 💡 Real Example

### Scenario: FitZone Gym Wants to Buy

**Step 1: They Contact You**
```
Customer: "Hi, we want to buy the system!"
You: "Great! What's your gym name?"
Customer: "FitZone Gym"
You: "Perfect! Let me generate your key..."
```

**Step 2: Open Generator**
- Double-click `license-key-generator.html`
- Opens in browser

**Step 3: Fill Form**
```
Gym Name: FitZone Gym
Contact Person: John Doe
Phone: +220 123 4567
Email: john@fitzone.gm
Gym ID: GYM-1234567890-ABC123
License Type: Yearly - D25,000/year
Amount Paid: 25000
```

**Step 4: Click Generate**
- Key appears: `AGGYM-FITZ-2024-Y8A3B2`
- Email template ready

**Step 5: Send to Customer**
- Click "Copy Email"
- Send via WhatsApp/Email
- Customer activates
- Done! ✅

---

## 🎯 Different License Types

### Monthly License (D2,500/month)

**When to Use:**
- Small gyms
- New gyms
- Testing the system
- Cash flow issues

**Key Example:**
```
AGGYM-FITZ-2024-M7X9K2
```
(M = Monthly)

**Expires:** 1 month from activation

---

### Yearly License (D25,000/year) - RECOMMENDED

**When to Use:**
- Most gyms
- Best value
- Stable gyms
- Long-term customers

**Key Example:**
```
AGGYM-FITZ-2024-Y8A3B2
```
(Y = Yearly)

**Expires:** 1 year from activation

---

### Lifetime License (D75,000 one-time)

**When to Use:**
- Large gyms
- Established gyms
- Want to pay once
- Long-term commitment

**Key Example:**
```
AGGYM-FITZ-2024-L5C8D1
```
(L = Lifetime)

**Expires:** Never!

---

## 📊 Tracking Your Sales

### Keep a Spreadsheet

**Create in Excel/Google Sheets:**

| Date | Gym Name | Contact | Phone | Key | Type | Amount | Expires | Status |
|------|----------|---------|-------|-----|------|--------|---------|--------|
| 2024-01-15 | FitZone | John | +220 123 4567 | AGGYM-FITZ-2024-Y8A3B2 | Yearly | D25,000 | 2025-01-15 | Active |
| 2024-01-20 | PowerHouse | Sarah | +220 234 5678 | AGGYM-POWE-2024-Y9B4C3 | Yearly | D25,000 | 2025-01-20 | Active |
| 2024-01-25 | IronWorks | Mike | +220 345 6789 | AGGYM-IRON-2024-M3D5E6 | Monthly | D2,500 | 2024-02-25 | Active |

**Why Track?**
- Know who paid
- When to renew
- Total revenue
- Follow up reminders

---

## 🔄 Renewal Process

### When License Expires

**30 Days Before Expiry:**
```
Hi John,

Your AG Gym license expires on [Date].

To renew for another year:
- Price: D25,000
- Pay via: [Bank/Mobile Money]
- Get new license key

Want to continue? Reply YES!

Best regards,
[Your Name]
```

**After Payment:**
1. Open generator
2. Fill in same gym info
3. Generate NEW key
4. Send to customer
5. They activate new key

**New Key Example:**
```
Old: AGGYM-FITZ-2024-Y8A3B2
New: AGGYM-FITZ-2025-Y7K9M4
```

---

## ❓ Common Questions

### Q: Can I use the same key for multiple gyms?
**A:** No! Each gym needs a unique key. The generator creates a new random code each time.

### Q: What if I lose a key?
**A:** Check the "Recent Keys" history in the generator. It saves everything!

### Q: Can customers share keys?
**A:** Technically yes, but each key is tied to a Gym ID. You can track who's using what.

### Q: How do I validate keys?
**A:** Currently, any key with 10+ characters works. The system doesn't check with a server (yet).

### Q: Can I change the key format?
**A:** Yes! Edit the `generateLicenseKey()` function in the HTML file.

### Q: What if customer doesn't pay?
**A:** Don't generate a key until payment is received!

### Q: Can I generate keys offline?
**A:** Yes! The generator works completely offline. No internet needed.

### Q: Where is the data stored?
**A:** In your browser's localStorage. It stays on your computer only.

---

## 🛠️ Customization

### Change Your Contact Info

**Edit the file:**
1. Open `license-key-generator.html` in Notepad
2. Find this section (around line 350):
```javascript
- Email: support@aggym.gm
- Phone: +220 XXX XXXX
```
3. Change to your real info:
```javascript
- Email: yourname@gmail.com
- Phone: +220 123 4567
```
4. Save file

### Change Key Format

**Current format:**
```
AGGYM-FITZ-2024-Y8A3B2
```

**Want different format?**
Edit line ~350 in the HTML:
```javascript
return `AGGYM-${cleanName}-${year}-${typeCode}${random}`;
```

**Examples:**
```javascript
// Shorter
return `AG-${cleanName}-${random}`;
// Result: AG-FITZ-8A3B2

// With month
const month = new Date().getMonth() + 1;
return `AGGYM-${cleanName}-${year}${month}-${random}`;
// Result: AGGYM-FITZ-202401-8A3B2

// Your name
return `YOURNAME-${cleanName}-${year}-${random}`;
// Result: YOURNAME-FITZ-2024-8A3B2
```

---

## 📱 Mobile Use

### Use on Phone

**Option 1: Upload to Google Drive**
1. Upload `license-key-generator.html` to Drive
2. Open on phone
3. Use anywhere!

**Option 2: Email to Yourself**
1. Email the file to yourself
2. Open on phone
3. Save to phone

**Option 3: Host Online**
1. Upload to Netlify (free)
2. Get URL
3. Access from any device

---

## 🎯 Best Practices

### Do's ✅

- ✅ Generate key AFTER payment received
- ✅ Keep record of all keys
- ✅ Send clear activation instructions
- ✅ Follow up to ensure activation
- ✅ Set calendar reminder for renewals
- ✅ Backup your key history regularly

### Don'ts ❌

- ❌ Don't generate key before payment
- ❌ Don't share the generator with customers
- ❌ Don't reuse keys for different gyms
- ❌ Don't forget to track expiry dates
- ❌ Don't lose the generator file!

---

## 🚀 Quick Reference

### Generate Key (5 Steps)

1. **Open** `license-key-generator.html`
2. **Fill** customer info
3. **Click** "Generate License Key"
4. **Copy** key or email template
5. **Send** to customer

### Send to Customer (3 Ways)

1. **WhatsApp** - Copy key, paste, send
2. **Email** - Copy email template, send
3. **SMS** - Copy key, send via SMS

### Track Sales

1. **Spreadsheet** - Record all sales
2. **Generator History** - Auto-saved
3. **Calendar** - Set renewal reminders

---

## 💼 Example Workflow

### Complete Sale Process

**Day 1: Customer Interested**
```
Customer: "I want to try your system"
You: "Great! Here's a 30-day free trial..."
[Send them system link]
```

**Day 15: Follow Up**
```
You: "How's the trial going?"
Customer: "Love it! How much to buy?"
You: "D25,000/year or D2,500/month"
```

**Day 25: Close Sale**
```
Customer: "I'll take the yearly plan"
You: "Perfect! Pay D25,000 to [Bank/Mobile Money]"
Customer: [Sends payment]
```

**Day 25: Generate Key**
```
1. Open generator
2. Fill: FitZone Gym, John Doe, etc.
3. Type: Yearly, Amount: 25000
4. Generate key: AGGYM-FITZ-2024-Y8A3B2
5. Copy email template
```

**Day 25: Send Key**
```
[Send email with key and instructions]
Customer: [Activates successfully]
You: "Welcome! Enjoy your system!"
```

**Day 350: Renewal Reminder**
```
You: "Your license expires in 15 days. Renew?"
Customer: "Yes!"
[Repeat process with new key]
```

---

## 🎉 You're Ready!

**You now have:**
- ✅ License key generator
- ✅ Automatic history tracking
- ✅ Email templates
- ✅ GMD pricing
- ✅ Complete workflow

**Next steps:**
1. Open the generator and test it
2. Generate a test key
3. Try activating it in your system
4. Contact your first gym!

**Questions?** Just ask! 💪

