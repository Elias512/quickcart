# QuickCart

A full-stack e-commerce demonstration application built to explore secure backend development and secrets management using HashiCorp Vault.

QuickCart demonstrates how an application can manage customer authentication, products, shopping carts, orders and online payments while keeping sensitive backend credentials outside the application source code.

## Features

- Customer registration, email confirmation and login
- Product browsing and category filtering
- Shopping cart management
- Checkout and order creation
- Paystack test payment integration
- Server-side payment verification
- Supabase PostgreSQL database integration
- HashiCorp Vault integration for backend secrets management
- AppRole authentication and policy-based access control
- Supabase Row Level Security (RLS)

## Technologies Used

| Component | Technology |
|---|---|
| Frontend | React, Vite, Tailwind CSS |
| Backend | Node.js, Express.js |
| Database | Supabase PostgreSQL |
| Authentication | Supabase Auth |
| Secrets Management | HashiCorp Vault |
| Payment Processing | Paystack |
| Development Tools | Git, GitHub, VS Code, Postman, cURL |

## Architecture Overview

QuickCart uses a React frontend that communicates with a Node.js and Express backend.

Supabase provides database and customer authentication services, while HashiCorp Vault securely stores sensitive backend credentials. The backend authenticates with Vault using AppRole and retrieves only the secrets permitted by its assigned policy.

Paystack handles test payment transactions, which are verified by the backend before order confirmation.

## Project Structure

```text
quickcart/
├── backend/
│   ├── app.js
│   ├── server.js
│   └── src/
│       ├── config/
│       ├── middleware/
│       ├── routes/
│       └── services/
│
├── frontend/
│   └── src/
│
├── PROJECT_DOCUMENTATION.md
└── README.md
```

*The directory structure above is a simplified overview.*

## Prerequisites

Before running QuickCart, ensure you have:

- Node.js and npm installed
- A Supabase project
- A HashiCorp Vault instance
- A Paystack test account
- Git installed

## Running the Application

### 1. Clone the repository

```bash
git clone https://github.com/Elias512/quickcart.git
cd quickcart
```

### 2. Configure the backend

Navigate to the backend directory:

```bash
cd backend
npm install
```

Configure the backend environment variables required for Vault connectivity and AppRole authentication.

The backend requires:

- `VAULT_ADDR`
- `ROLE_ID`
- `SECRET_ID`

Store the actual credentials in your local environment configuration. Do not commit secret values to GitHub.

Configure the required secrets in Vault under the following KV v2 paths:

```text
secret/quickcart/supabase
secret/quickcart/paystack
```

The backend uses its Vault policy to retrieve the secrets it is authorized to access.

### 3. Start the backend

From the backend directory, run:

```bash
node server.js
```

The backend API is available at:

```text
http://localhost:5000/api
```

Health check:

```text
http://localhost:5000/api/health
```

### 4. Configure and start the frontend

Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

The frontend is available at:

```text
http://localhost:5173
```

Ensure the frontend is configured to communicate with the backend API.

## Security Notes

- Sensitive backend credentials are stored in HashiCorp Vault rather than hardcoded in application source files.
- The backend uses AppRole authentication to access Vault.
- Vault policies restrict which secrets the backend can retrieve.
- The Supabase secret key is kept on the backend.
- The frontend uses the Supabase publishable key.
- Supabase Row Level Security helps restrict access to database records.
- Local environment files containing credentials must never be committed to the repository.

**Important:** This project uses Vault development-mode configuration and Paystack test payments. It is a learning and demonstration project, not a production-ready e-commerce deployment.

## Documentation

For the detailed technical explanation, architecture, database design, Vault configuration, backend implementation, security controls and testing results, see:

[PROJECT_DOCUMENTATION.md](./PROJECT_DOCUMENTATION.md)

## Project Status

<badge color="success">Functional demonstration completed</badge>

The main application workflows and Vault integration were tested successfully in the development environment.

## Author

Developed as a practical project exploring full-stack application development, DevOps practices and secure secrets management.
