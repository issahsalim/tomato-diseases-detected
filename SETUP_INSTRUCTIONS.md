# Setup Instructions

## Issue 1: npm install - Disk Space Error

If you get "ENOSPC: no space left on device" error:

### Solution Steps:

1. **Clear npm cache** (already done):
   ```bash
   npm cache clean --force
   ```

2. **Delete node_modules and package-lock.json** (if exists):
   ```bash
   cd frontend
   rmdir /s /q node_modules
   del package-lock.json
   ```

3. **Free up disk space**:
   - Delete temporary files
   - Empty Recycle Bin
   - Uninstall unused programs
   - Check disk space: Right-click C: drive → Properties

4. **Try installing again**:
   ```bash
   npm install
   ```

5. **If still failing, try installing with less cache**:
   ```bash
   npm install --prefer-offline --no-audit
   ```

---

## Issue 2: Django - Module Not Found

You need to activate the virtual environment first!

### Solution Steps:

1. **Activate the virtual environment** (Windows CMD):
   ```bash
   cd ..
   myvenv\Scripts\activate
   ```

2. **Or if using PowerShell**:
   ```bash
   myvenv\Scripts\Activate.ps1
   ```

3. **Install Django dependencies**:
   ```bash
   cd backend
   pip install -r requirements.txt
   ```

4. **Run Django server**:
   ```bash
   python manage.py runserver
   ```

---

## Quick Setup Commands

### Backend Setup:
```bash
# Activate virtual environment
myvenv\Scripts\activate

# Install dependencies
cd backend
pip install -r requirements.txt

# Run server
python manage.py runserver
```

### Frontend Setup:
```bash
# Navigate to frontend
cd frontend

# Clear cache and reinstall (if space issue)
npm cache clean --force
npm install

# Start Expo
npx expo start
```

---

## Note:
- Make sure you have at least 2-3 GB free disk space
- The first time installing transformers will download a large model (~500MB-1GB)
- Always activate the virtual environment before running Django commands

