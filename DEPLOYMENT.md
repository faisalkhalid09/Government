# MAC Government Contracting - Railway Deployment Guide

## 🚀 Quick Deploy to Railway

### Prerequisites
- Git installed on your computer
- Railway CLI (optional but recommended)
- GitHub account (or GitLab/Bitbucket)

### Method 1: Deploy via GitHub (Recommended)

1. **Create a GitHub Repository**
   ```bash
   # Navigate to your project folder
   cd "C:\Users\Dell\OneDrive\Desktop\New folder (2)"
   
   # Initialize git repository
   git init
   
   # Add all files
   git add .
   
   # Make initial commit
   git commit -m "Initial commit: MAC Government Contracting Website"
   
   # Add GitHub remote (replace with your repository URL)
   git remote add origin https://github.com/yourusername/mac-contracting.git
   
   # Push to GitHub
   git branch -M main
   git push -u origin main
   ```

2. **Deploy on Railway**
   - Go to [Railway.app](https://railway.app)
   - Sign in with GitHub
   - Click "New Project"
   - Select "Deploy from GitHub repo"
   - Choose your repository
   - Railway will automatically detect PHP and deploy

### Method 2: Deploy via Railway CLI

1. **Install Railway CLI**
   ```bash
   # Install via npm
   npm install -g @railway/cli
   
   # Or download from https://docs.railway.app/develop/cli
   ```

2. **Login and Deploy**
   ```bash
   # Navigate to project folder
   cd "C:\Users\Dell\OneDrive\Desktop\New folder (2)"
   
   # Login to Railway
   railway login
   
   # Initialize Railway project
   railway init
   
   # Deploy
   railway up
   ```

### Method 3: Direct Upload

1. **Create Railway Project**
   - Go to [Railway.app](https://railway.app)
   - Click "New Project"
   - Select "Empty Project"

2. **Upload Files**
   - Use Railway's file upload feature
   - Or connect to GitHub after uploading your code

## ⚙️ Configuration

### Environment Variables (Optional)
In Railway dashboard, add these environment variables if you want email notifications:

```
NOTIFICATION_EMAIL=mac@contractmac.com
MAIL_HOST=smtp.gmail.com
MAIL_PORT=587
MAIL_USERNAME=your-email@gmail.com
MAIL_PASSWORD=your-app-password
```

### Domain Setup
1. In Railway dashboard, go to your project
2. Click on "Settings"
3. Add custom domain or use Railway's generated domain

## 📁 File Structure for Railway

```
mac-contracting/
├── index.html              # Main landing page
├── styles.css              # Stylesheets
├── script.js               # JavaScript functionality
├── form-processor.php      # Backend form processing
├── admin.php               # Admin panel
├── composer.json           # PHP dependencies
├── railway.toml            # Railway configuration
├── nixpacks.toml          # Build configuration
├── .env.example           # Environment template
├── .gitignore             # Git ignore rules
├── DEPLOYMENT.md          # This file
├── README.md              # Project documentation
└── data/                  # Created automatically
    ├── leads.json         # Lead submissions
    └── consultations.json # Consultation requests
```

## 🔧 Railway-Specific Features

### Automatic HTTPS
Railway provides free SSL certificates automatically.

### Environment Variables
Set via Railway dashboard under Settings → Variables.

### File Persistence
Railway provides persistent storage for the `data/` directory.

### Scaling
Railway can automatically scale based on traffic.

## 📊 Monitoring

### Logs
View application logs in Railway dashboard under "Deploy" tab.

### Metrics
Monitor performance and usage in Railway dashboard.

### Admin Panel
Access admin panel at: `https://your-app.railway.app/admin.php`

## 🔒 Security Considerations

1. **Environment Variables**: Never commit `.env` files
2. **Admin Panel**: Consider adding password protection
3. **Data Security**: Regularly backup the `data/` directory
4. **CORS**: Already configured in `form-processor.php`

## 🚨 Troubleshooting

### Common Issues

1. **500 Error**: Check Railway logs for PHP errors
2. **Forms not working**: Verify `form-processor.php` permissions
3. **Data not saving**: Check `data/` directory permissions

### Debug Mode
Add this environment variable for debugging:
```
APP_DEBUG=true
```

## 📞 Support

For deployment issues:
1. Check Railway documentation: https://docs.railway.app
2. Review application logs in Railway dashboard
3. Test locally first: `php -S localhost:8000`

---

## 🎯 Expected Results After Deployment

✅ **Website Features**:
- Professional landing page
- Lead capture form with webinar bonus
- Interactive AI chatbot
- Mobile-responsive design
- Admin panel for viewing submissions

✅ **Performance**:
- Fast loading times
- Automatic HTTPS
- Global CDN distribution
- Scalable infrastructure

✅ **Data Collection**:
- Lead submissions stored in `data/leads.json`
- Consultation requests in `data/consultations.json`
- Admin panel access at `/admin.php`

Your MAC Government Contracting website will be live and ready to capture leads! 🚀
