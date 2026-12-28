# WedPlan

WedPlan is a wedding planning platform that connects customers with wedding service providers. Customers can discover services and submit booking requests, vendors can manage their services and bookings, and administrators can moderate the platform.

## Live Demo

- **Frontend:** https://wedplan-client-black.vercel.app/
- **Backend API:** https://wedplan-server-56s1.onrender.com

## Repositories

- **Frontend:** https://github.com/khaledaruna/wedplan-client
- **Backend:** https://github.com/khaledaruna/wedplan-server

## Features

### Customer
- Register and sign in using email and password.
- Google authentication.
- Browse wedding services.
- Search and filter services by category and location.
- Sort services by price.
- View service details and image galleries.
- Submit booking requests.
- View booking history and cancel pending requests.
- Manage profile information.

### Vendor
- Register as a vendor.
- Create, edit, and delete wedding services.
- Submit services for administrator approval.
- View and manage booking requests.
- Accept or reject booking requests.
- View service and booking statistics.
- Subscribe to Premium through Stripe Checkout.
- Manage profile information.

### Administrator
- View platform statistics.
- Review and approve or reject vendor services.
- View and manage customer and vendor accounts.
- Block and unblock accounts.
- View subscription payment transactions.

### Additional Features
- Responsive layouts for desktop and mobile.
- Light and dark theme support.
- Toast notifications and loading states.
- Role-based dashboards and navigation.

## Technology Stack

- Next.js 16
- React 19
- TypeScript
- Tailwind CSS 4
- Better Auth
- MongoDB
- Stripe
- Motion
- Lucide React
- Sonner

## Getting Started

### 1. Clone the repository

```bash
git clone https://github.com/khaledaruna/wedplan-client.git
cd wedplan-client


### 2. Install dependencies
npm install


### 3. Configure environment variables
Create a .env.local file in the project root.
NEXT_PUBLIC_APP_URL=http://localhost:3000
NEXT_PUBLIC_API_URL=http://localhost:5000

BETTER_AUTH_URL=http://localhost:3000
BETTER_AUTH_SECRET=your_better_auth_secret

MONGODB_URI=your_mongodb_connection_string
DB_NAME=wedplan

GOOGLE_CLIENT_ID=your_google_client_id
GOOGLE_CLIENT_SECRET=your_google_client_secret


Optional:
NEXT_PUBLIC_PREMIUM_FEE=999


Use your own credentials. Never commit .env.local or expose authentication secrets.

The API URL should be the backend origin, without an additional /api suffix.

Configure Google OAuth redirect settings and production environment variables according to your deployed application URLs.

### 4.Run the development server

npm run dev


Open:

http://localhost:3000

### 5. Run ESLint

npm run lint


### 6. Check TypeScript

npx tsc --noEmit


### 7. Create a production build

npm run build


### 8. Start the production server

npm run start


## Application Routes

| Route | Description |
| --- | --- |
| `/` | Homepage |
| `/services` | Browse wedding services |
| `/services/[id]` | Service details and booking |
| `/login` | Sign in |
| `/register` | Registration |
| `/dashboard` | Customer dashboard |
| `/vendor/dashboard` | Vendor dashboard |
| `/admin/dashboard` | Admin dashboard |
| `/profile` | User profile |

## Authentication and Security

- Better Auth handles authentication.
- Google OAuth is supported.
- JWT tokens are used for authenticated backend requests.
- User roles include customer, vendor, and admin.
- The backend verifies JWTs using a remote JWKS endpoint.
- Protected operations enforce role-based access.

##Deployment

The frontend is deployed on Vercel.

https://wedplan-client-black.vercel.app/

The backend is deployed separately on Render.

https://wedplan-server-56s1.onrender.com