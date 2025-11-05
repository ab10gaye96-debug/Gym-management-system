# 🔧 Troubleshooting Guide

## Navigation Issues

### Problem: Sections not loading when clicking navigation buttons

**Solution:** 
- The system now uses a unified `navigation.js` file
- All section loading is centralized
- No more conflicts from multiple `loadSection` functions

**If navigation still doesn't work:**
1. Open browser console (F12)
2. Check for JavaScript errors
3. Refresh the page (Ctrl+F5)
4. Clear browser cache

---

## Login Issues

### Problem: Can't login with admin credentials

**Default Admin:**
- Username: `admin`
- Password: `admin123`
- Role: `Owner`

**If changed password:**
- Password is stored in localStorage
- To reset: Open browser console and run:
  ```javascript
  localStorage.removeItem('adminPassword');
  ```
- Refresh page and use default password

---

## Data Issues

### Problem: Data not saving

**Check:**
1. Browser localStorage is enabled
2. Not in private/incognito mode
3. Browser has storage space

**To check storage:**
```javascript
// Open console (F12) and run:
console.log(localStorage);
```

### Problem: Lost all data

**Solution:**
1. Check if you have a backup file
2. Go to Dashboard → "📥 Restore Data"
3. Select your backup JSON file

**Prevention:**
- Backup data regularly (Dashboard → "💾 Backup Data")
- Save backup files in safe location

---

## Permission Issues

### Problem: Staff can't see certain sections

**This is normal!** Different roles have different permissions:

**Owner (Admin):**
- Sees everything

**Manager:**
- No staff management
- No settings

**Receptionist:**
- No financial reports
- No analytics

**Trainer:**
- Only workouts, classes, members
- No admin features

**To change permissions:**
1. Login as Owner
2. Go to Settings → Staff Management
3. Delete and recreate the account with different role
4. Or create "Custom" role with specific permissions

---

## Performance Issues

### Problem: System is slow

**Solutions:**
1. Clear old data:
   - Go to Settings
   - Export backup first
   - Clear old attendance records
   - Clear old activity logs

2. Browser cache:
   - Clear browser cache
   - Refresh page (Ctrl+F5)

3. Too much data:
   - Export and archive old data
   - Start fresh with new backup

---

## Display Issues

### Problem: Layout looks broken

**Solutions:**
1. Check browser zoom (should be 100%)
2. Try different browser (Chrome, Firefox, Edge)
3. Clear browser cache
4. Check screen resolution

### Problem: Dark mode not working

**Solution:**
1. Go to Settings
2. Check "Dark Mode" toggle
3. Refresh page if needed

---

## Staff Management Issues

### Problem: Can't create staff account

**Check:**
1. Username must be unique
2. Password must be 6+ characters
3. Can't use "admin" as username
4. Must be logged in as Owner

### Problem: Staff can't login

**Check:**
1. Username is correct (case-sensitive)
2. Password is correct
3. Role matches what was set
4. Account wasn't deleted

---

## Mobile Portal Issues

### Problem: Members can't login to mobile portal

**Check:**
1. Using correct Member ID (number)
2. Using correct email address
3. Member exists in system
4. Opening `mobile.html` file

---

## Browser Compatibility

**Recommended Browsers:**
- ✅ Chrome (latest)
- ✅ Firefox (latest)
- ✅ Edge (latest)
- ✅ Safari (latest)

**Not Supported:**
- ❌ Internet Explorer
- ❌ Very old browsers

---

## Emergency Reset

### If everything is broken:

**Option 1: Clear all data**
```javascript
// Open console (F12) and run:
localStorage.clear();
location.reload();
```

**Option 2: Reset to defaults**
1. Close all browser tabs
2. Clear browser cache
3. Delete localStorage
4. Open `login.html` fresh

---

## Getting Help

**Before asking for help, try:**
1. Refresh the page
2. Clear browser cache
3. Check browser console for errors
4. Try different browser
5. Check this troubleshooting guide

**When reporting issues, provide:**
- Browser name and version
- What you were trying to do
- Error message (if any)
- Screenshot of the issue

---

## Common Error Messages

### "Session expired"
- **Cause:** Inactive for 30 minutes
- **Solution:** Login again

### "Invalid credentials"
- **Cause:** Wrong username/password/role
- **Solution:** Check credentials, try again

### "Username already exists"
- **Cause:** Username taken
- **Solution:** Choose different username

### "Permission denied"
- **Cause:** Your role can't access this feature
- **Solution:** Contact admin for permission

---

## Tips for Smooth Operation

1. **Backup regularly** - Weekly backups recommended
2. **Use strong passwords** - Change default admin password
3. **Train staff** - Show them their role permissions
4. **Monitor activity log** - Check for unusual activity
5. **Keep data clean** - Archive old records
6. **Test features** - Try features before going live
7. **Use correct roles** - Assign appropriate permissions

---

**System Version:** 2.0
**Last Updated:** 2024
