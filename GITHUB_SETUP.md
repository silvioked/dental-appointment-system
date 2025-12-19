# How to Upload to GitHub

Follow these steps to upload your Dental Appointment System to GitHub:

## Prerequisites
- Git installed on your computer ([Download Git](https://git-scm.com/downloads))
- A GitHub account ([Create account](https://github.com/signup))

## Step 1: Initialize Git Repository

Open your terminal/command prompt in the project directory (`E:\Client File`) and run:

```bash
git init
```

## Step 2: Add All Files to Git

```bash
git add .
```

This adds all files (except those in `.gitignore` like `node_modules` and data files).

## Step 3: Create Your First Commit

```bash
git commit -m "Initial commit: Dental Appointment System"
```

## Step 4: Create a New Repository on GitHub

1. Go to [GitHub.com](https://github.com) and sign in
2. Click the **"+"** icon in the top right corner
3. Select **"New repository"**
4. Fill in the details:
   - **Repository name**: `dental-appointment-system` (or any name you prefer)
   - **Description**: "Dental web application with administrator and patient roles"
   - Choose **Public** or **Private**
   - **DO NOT** initialize with README, .gitignore, or license (we already have these)
5. Click **"Create repository"**

## Step 5: Connect Local Repository to GitHub

After creating the repository, GitHub will show you commands. Use these:

```bash
# Add the remote repository (replace YOUR_USERNAME with your GitHub username)
git remote add origin https://github.com/YOUR_USERNAME/dental-appointment-system.git

# Rename the default branch to main (if needed)
git branch -M main

# Push your code to GitHub
git push -u origin main
```

If you're using SSH instead of HTTPS:
```bash
git remote add origin git@github.com:YOUR_USERNAME/dental-appointment-system.git
```

## Step 6: Enter Your GitHub Credentials

When prompted:
- **Username**: Your GitHub username
- **Password**: Use a **Personal Access Token** (not your GitHub password)
  - To create one: GitHub → Settings → Developer settings → Personal access tokens → Tokens (classic) → Generate new token
  - Select scopes: `repo` (all checkboxes under "repo")
  - Copy the token and use it as your password

## Alternative: Using GitHub Desktop

If you prefer a GUI:

1. Download [GitHub Desktop](https://desktop.github.com/)
2. Sign in with your GitHub account
3. Click **File → Add Local Repository**
4. Select your project folder (`E:\Client File`)
5. Click **Publish repository** button
6. Choose repository name and visibility
7. Click **Publish Repository**

## Important Notes

⚠️ **Security Warning**: The `.gitignore` file is configured to exclude:
- `node_modules/` (dependencies - will be reinstalled)
- `server/data/` (your data files - contains user data and appointments)
- Environment variables and sensitive files

**This means your actual user data and appointments will NOT be uploaded to GitHub**, which is good for security. However, if you want to share sample/default data, you can:

1. Create a `server/data/users.example.json` file with sample data
2. Add it to git so others can see the structure

## Future Updates

After your initial upload, whenever you make changes:

```bash
# Check what files changed
git status

# Add changed files
git add .

# Commit changes
git commit -m "Description of your changes"

# Push to GitHub
git push
```

## Troubleshooting

### If you get "remote origin already exists":
```bash
git remote remove origin
git remote add origin https://github.com/YOUR_USERNAME/dental-appointment-system.git
```

### If you need to force push (be careful with this):
```bash
git push -u origin main --force
```

### If authentication fails:
- Make sure you're using a Personal Access Token, not your password
- Or switch to SSH authentication

