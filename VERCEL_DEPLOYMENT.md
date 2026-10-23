# Deploying to Vercel

This project serves its static pages from the project root and its Express API
through a Vercel serverless function. MongoDB is still required for login,
student records, campus settings, and module records.

## 1. Deploy the project with the Vercel CLI

From the project root in a terminal, run:

```powershell
npx vercel
```

Follow the prompts to create or link the Vercel project. The first deployment
will create a preview URL. `.vercelignore` keeps local environment files,
dependencies, and Vercel metadata out of the deployment upload.

## 2. Add environment variables

In the Vercel dashboard, open **Project Settings → Environment Variables** and
add:

- `MONGO_URI`: the MongoDB connection string for the production database.
- `JWT_SECRET`: a private, randomly generated secret of at least 32 characters.

Add them for Production (and Preview if you use preview deployments). Never put
these values in source code or commit them to Git.

The MongoDB provider must allow connections from the deployed Vercel function.
Use a dedicated database user with only the permissions this application needs,
and follow your database provider's current guidance for Vercel network access.

## 3. Deploy and check

From the project root, run:

```powershell
npx vercel --prod
```

Open the generated deployment URL. The root URL opens the login page; `/admin`,
`/student`, and `/staff` open the matching portal. Redeploy after changing
environment variables so the function receives them.

## Data note

Some dashboard data (including attendance, assignments, and subjects) is
currently stored in browser `localStorage`. That data is per browser/device, so
it will not automatically appear on a phone when first deployed. MongoDB-backed
records and portal accounts are shared through the API.
