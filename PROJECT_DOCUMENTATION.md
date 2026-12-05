# QUICKCART
## Technical Project Documentation

**Project Type:** Full-Stack E-commerce Application  
**Project Focus:** Secure Backend Configuration and Secrets Management  
**Primary Security Technology:** HashiCorp Vault  
**Frontend:** React, Vite and Tailwind CSS  
**Backend:** Node.js and Express.js  
**Database and Authentication:** Supabase  
**Payment Integration:** Paystack (Test Environment)  
**Documentation Version:** 1.0  
**Date:** 5 December 2026

---

# 1. Project Overview

## 1.1 Introduction

QuickCart is a full-stack e-commerce demonstration application developed to explore the practical implementation of secure application development, backend infrastructure and secrets management.

The application provides a basic online shopping experience where customers can browse products, create accounts, authenticate, add products to a shopping cart, complete checkout and make test payments.

The project places particular emphasis on integrating HashiCorp Vault into the backend environment to manage sensitive application credentials. Rather than embedding privileged credentials directly in the application source code, the backend authenticates with Vault and retrieves the secrets it requires at runtime.

Supabase provides the database and user authentication services, while Paystack handles payment initialization and verification in its test environment.

## 1.2 Project Purpose

The primary purpose of QuickCart is to demonstrate how a modern web application can integrate secure secrets management into a functional application architecture.

The project provides a practical environment for understanding:

- How frontend and backend applications communicate.
- How a backend interacts with a database and authentication service.
- How sensitive credentials can be stored and accessed securely using HashiCorp Vault.
- How applications authenticate with Vault using AppRole authentication.
- How payment processing can be integrated into an e-commerce application.
- How application security controls can be implemented across different system components.

## 1.3 Project Objectives

The objectives of the project are to:

1. Develop a functional e-commerce application with product browsing, shopping cart and checkout capabilities.
2. Implement user registration, authentication and session management.
3. Configure a PostgreSQL database using Supabase.
4. Integrate HashiCorp Vault to securely store sensitive backend credentials.
5. Implement AppRole authentication to allow the backend application to authenticate with Vault.
6. Retrieve required application secrets from Vault during backend startup.
7. Integrate Paystack test payments and implement server-side payment verification.
8. Apply appropriate security controls, including authentication middleware, database access policies and protected backend operations.
9. Test the application to verify that its major functionalities operate as expected.

## 1.4 Project Scope

The project covers the development and testing of a working demonstration e-commerce application.

The implemented scope includes:

- Product listing and browsing.
- Product search and category filtering.
- Customer registration and login.
- Shopping cart management.
- Checkout and shipping information collection.
- Order creation and storage.
- Paystack test payment initialization.
- Server-side payment verification.
- Order confirmation and payment status updates.
- Secure backend retrieval of application credentials from HashiCorp Vault.
- Database access control using Supabase Row Level Security (RLS).

The project is intended as a technical demonstration and learning environment. It is not yet a production-ready commercial e-commerce platform.

---

# 2. System Architecture

## 2.1 Architecture Overview

QuickCart follows a client-server architecture consisting of a frontend application, a backend API, a database and authentication service, a secrets management system, and an external payment gateway.

Each component performs a specific responsibility, allowing the application to separate user interface operations from backend processing and sensitive credential management.

The main components are:

1. **Frontend Application:** React and Vite provide the customer-facing shopping interface.
2. **Backend API:** Node.js and Express handle application logic, authentication checks, order processing and payment operations.
3. **Database and Authentication:** Supabase provides PostgreSQL database services and customer authentication.
4. **Secrets Management:** HashiCorp Vault securely stores sensitive backend credentials and provides controlled access to them.
5. **Payment Gateway:** Paystack provides payment initialization and transaction verification.

## 2.2 Component Responsibilities

### Frontend Application

The frontend is developed using React, with Vite providing the development environment and build tooling.

It is responsible for:
- Displaying products and product categories.
- Allowing customers to search and browse products.
- Managing the shopping cart.
- Providing registration and login interfaces.
- Collecting checkout and shipping information.
- Initiating checkout requests to the backend.
- Redirecting customers to Paystack for payment.
- Displaying payment and order confirmation information.

The frontend communicates with the backend through HTTP API requests. Supabase's client library is also used for customer authentication.

### Backend API

The backend is developed using Node.js and Express.js.

It acts as the central application processing layer and is responsible for:
- Exposing REST API endpoints.
- Validating incoming requests.
- Authenticating customers using Supabase access tokens.
- Retrieving product information.
- Creating customer orders and order items.
- Initializing Paystack transactions.
- Verifying payment transactions with Paystack.
- Updating order and payment records in Supabase.

The backend also authenticates with HashiCorp Vault to retrieve the credentials required for its operations.

### Database and Authentication

Supabase provides the PostgreSQL database and customer authentication services.

The database stores:
- Customer profiles.
- Product categories.
- Product information.
- Customer orders.
- Order items.
- Payment records.
- Customer notifications.

Supabase Authentication manages customer registration, login and access tokens.

Row Level Security (RLS) policies are configured to restrict access to records based on the authenticated user's identity and permissions.

### Secrets Management

HashiCorp Vault is used to manage sensitive application credentials.

The backend authenticates with Vault using AppRole authentication. After successful authentication, it receives a Vault token with permissions defined by an application-specific policy.

The backend uses this token to retrieve the credentials required to connect to Supabase and Paystack.

This approach avoids embedding privileged backend credentials directly in application source code.

### Payment Gateway

Paystack is integrated to handle payment processing.

The backend communicates with Paystack to initialize transactions and verify their results.

Customers are redirected to Paystack's hosted payment page to complete payment. After payment, the frontend receives the transaction reference and sends it to the backend for server-side verification.

The backend checks the transaction details before updating the corresponding payment and order records.

## 2.3 High-Level Data Flow

The main application workflow is as follows:

1. A customer opens the QuickCart frontend.
2. The frontend retrieves product information from the backend.
3. A customer registers or logs in through Supabase Authentication.
4. The customer adds products to the shopping cart and proceeds to checkout.
5. The frontend sends the checkout request and customer shipping information to the backend, together with the customer's access token.
6. The backend validates the customer and processes the order.
7. The backend creates the order and its associated order items in Supabase.
8. The backend creates a payment record and requests a Paystack transaction initialization.
9. Paystack returns an authorization URL, and the customer is redirected to the hosted payment page.
10. After payment, the customer returns to the QuickCart payment callback page.
11. The frontend sends the transaction reference to the backend.
12. The backend independently verifies the transaction with Paystack.
13. After successful verification, the backend updates the payment status and confirms the order.
14. The frontend displays the order confirmation and payment details.

## 2.4 Vault Integration in the Architecture

Vault operates as a separate secrets management service rather than as part of the customer-facing application.

During backend startup:

1. The backend reads its Vault connection configuration and AppRole credentials from its local environment configuration.
2. It connects to the Vault server.
3. It authenticates using the AppRole Role ID and Secret ID.
4. Vault issues a token associated with the backend's access policy.
5. The backend uses the token to read its authorized secrets.
6. The retrieved credentials are loaded into the backend's runtime configuration.
7. The backend starts accepting application requests after the required secrets have been loaded successfully.

This design ensures that the backend retrieves sensitive credentials from a centralized secrets management system instead of relying on hardcoded credentials.

## 2.5 Architecture and Security Boundaries

The architecture separates public-facing application functionality from privileged backend operations.

The frontend uses the Supabase publishable key for customer-facing authentication and application access. Privileged database operations are performed by the backend using the Supabase secret key retrieved from Vault.

The backend also keeps the Paystack secret key on the server side. The frontend does not need direct access to either privileged credential.

The backend uses authentication middleware to validate customer access tokens before allowing protected checkout operations.

Supabase RLS policies provide an additional layer of database access control.

---

# 3. Technologies and Development Environment

## 3.1 Technologies Used

QuickCart uses several technologies, each serving a specific role within the application.

| Technology | Purpose |
|---|---|
| React | Building the frontend user interface |
| Vite | Frontend development server and build tooling |
| Tailwind CSS | Styling and layout |
| Node.js | Backend JavaScript runtime |
| Express.js | Building backend REST API endpoints |
| Supabase | PostgreSQL database and authentication |
| HashiCorp Vault | Centralized secrets management |
| Paystack | Payment initialization and verification |
| Docker | Containerization technology considered for deployment |
| Git | Source code version control |
| GitHub | Remote source code repository |
| Postman and cURL | API testing and verification |
| Visual Studio Code | Code editing and development |

## 3.2 Frontend Technologies

### React

React is used to develop the customer-facing interface. It provides reusable components and state management for interactive application features such as product browsing, authentication, cart operations and checkout.

### Vite

Vite provides the frontend development environment, including its development server and application build process.

### Tailwind CSS

Tailwind CSS is used to style the application and implement its responsive user interface.

### Lucide React

Lucide React provides icons used throughout the application interface.

## 3.3 Backend Technologies

### Node.js

Node.js provides the JavaScript runtime environment used to execute the backend application.

### Express.js

Express.js provides the framework used to create REST API endpoints, middleware and request-handling logic.

### Additional Backend Packages

The backend uses the following packages:

- `@supabase/supabase-js` for communication with Supabase.
- `dotenv` for loading local environment configuration.
- `cors` for configuring cross-origin requests.
- `helmet` for applying HTTP security-related response headers.

`nodemon` is used during development to automatically restart the backend when source files change.

## 3.4 Database and Authentication Technology

### Supabase

Supabase provides a managed PostgreSQL database and authentication service.

The project uses Supabase to store application data and manage customer accounts.

The Supabase JavaScript client library is used by both the frontend and backend for their respective operations.

## 3.5 Secrets Management Technology

### HashiCorp Vault

HashiCorp Vault is the primary security technology explored in this project.

It is used to store sensitive backend credentials and provide controlled access through policies and AppRole authentication.

The backend retrieves the required secrets from Vault during application startup.

## 3.6 Payment Technology

### Paystack

Paystack is integrated to demonstrate payment processing in the application.

The integration supports transaction initialization and server-side verification using the Paystack API.

The project uses the Paystack test environment for demonstration purposes.

## 3.7 Development Environment

The project was developed and tested on a Kali Linux environment.

The frontend and backend were run locally during development, while the Vault service was hosted on a separate Ubuntu virtual machine.

The development environment includes:

- Operating system: Kali Linux.
- Code editor: Visual Studio Code.
- Frontend development server: Vite.
- Backend runtime: Node.js.
- Database platform: Supabase.
- Secrets management server: HashiCorp Vault.
- Backend API testing: cURL and browser-based testing.
- Source control: Git and GitHub.

## 3.8 Application Development Addresses

During local development, the application uses the following addresses:

| Component | Address |
|---|---|
| QuickCart frontend | `http://localhost:5173` |
| QuickCart backend API | `http://localhost:5000/api` |
| Backend health endpoint | `http://localhost:5000/api/health` |
| Vault UI through SSH tunnel | `http://127.0.0.1:8200/ui` |

These addresses are specific to the local demonstration environment and are not production deployment addresses.

---

# 4. Project Structure and Database Design

## 4.1 Project Directory Structure

QuickCart is organized into separate frontend and backend directories to maintain a clear separation of responsibilities.

The project follows this general structure:

```text
quickcart/
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── lib/
│   │   ├── App.jsx
│   │   ├── App.css
│   │   └── index.css
│   ├── .env.local
│   └── package.json
│
├── backend/
│   ├── src/
│   │   ├── config.js
│   │   ├── app.js
│   │   ├── server.js
│   │   ├── middleware/
│   │   ├── routes/
│   │   └── services/
│   ├── .env
│   └── package.json
│
└── PROJECT_DOCUMENTATION.md
```

The structure separates the frontend interface, backend application logic, configuration, middleware, API routes and service integrations.

### Frontend Directory

The frontend directory contains the React application.

Important files and directories include:

- `src/components/`: Reusable interface components, including authentication, checkout and payment confirmation components.
- `src/lib/`: Shared libraries and service configuration, including the Supabase client.
- `src/App.jsx`: Main application component.
- `src/App.css`: Application-specific styling.
- `src/index.css`: Global styles.
- `.env.local`: Frontend environment configuration.

### Backend Directory

The backend directory contains the Express API and its supporting services.

Important files and directories include:

- `src/app.js`: Configures Express, middleware and API routes.
- `src/server.js`: Loads the required Vault secrets and starts the backend server.
- `src/config.js`: Holds application configuration populated with retrieved secrets.
- `src/middleware/`: Contains middleware used for request processing and authentication.
- `src/routes/`: Defines API endpoints.
- `src/services/`: Contains service logic for Vault, Supabase, order processing and Paystack integration.
- `.env`: Contains local backend environment configuration, including Vault connection and AppRole authentication settings.

Environment files containing credentials are excluded from source control.

## 4.2 Database Overview

QuickCart uses Supabase PostgreSQL as its primary application database.

The database stores customer information, product information, orders, order items, payment records and notifications.

The following seven application tables were created:

| Table | Purpose |
|---|---|
| `profiles` | Stores customer profile information and application roles |
| `categories` | Stores product categories |
| `products` | Stores product information, prices and stock details |
| `orders` | Stores customer orders and order totals |
| `order_items` | Stores individual products associated with an order |
| `payments` | Stores payment references, amounts, providers and statuses |
| `notifications` | Stores customer notifications |

## 4.3 Description of Database Tables

### Profiles

The `profiles` table stores additional information associated with authenticated users.

It includes customer information such as full name, phone number and role.

The table is associated with Supabase Authentication users through a foreign key relationship.

An authentication trigger creates a corresponding profile when a new user registers. New profiles receive the customer role by default.

### Categories

The `categories` table stores the categories used to organize products.

Sample categories include Electronics, Fashion, and Home & Living.

### Products

The `products` table stores the information displayed in the storefront.

Product records include information such as product name, description, price, SKU, category, stock quantity and active status.

Customers can retrieve active products through the application.

### Orders

The `orders` table stores customer order information.

It includes the customer relationship, order status, shipping information, subtotal, delivery fee, total and creation timestamp.

Orders are initially created with a pending status.

After successful payment verification, the order status is updated to confirmed.

### Order Items

The `order_items` table stores the individual products belonging to each order.

It records the associated order, product information, quantity and unit price.

This allows the application to retain the details of what a customer purchased.

### Payments

The `payments` table stores payment information associated with customer orders.

It includes the order relationship, payment provider, payment reference, amount and payment status.

The application uses this table to track the outcome of Paystack transactions.

### Notifications

The `notifications` table stores notifications associated with individual customers.

Access to notification records is restricted so that customers can access their own notifications.

## 4.4 Database Relationships

The database uses primary keys and foreign keys to associate related records.

The main logical relationships are:

- One authenticated user can have one associated profile.
- One category can contain multiple products.
- One customer can have multiple orders.
- One order can contain multiple order items.
- One order can have an associated payment record.
- One customer can have multiple notifications.

These relationships help maintain data consistency and allow the application to retrieve related information when processing customer orders.

## 4.5 Database Security and Row Level Security

Row Level Security (RLS) is enabled on the application tables to control access to database records.

The project implements policies that restrict customers to accessing their own protected records.

Examples include:

- Customers can view and update their own profile information.
- Customers can view their own orders.
- Customers can view order items associated with their own orders.
- Customers can view payment records associated with their own orders.
- Customers can view and update their own notifications.
- Public users can view product categories and active products.

The project also restricts direct client-side writes to sensitive tables such as orders, order items and payments. These operations are handled through the backend.

An administrative access check is implemented through a database function that checks the role stored in the protected profiles table.

The Supabase secret key is kept on the backend and retrieved through Vault. It is not exposed to the frontend.

---

# 5. HashiCorp Vault Integration

## 5.1 Introduction

HashiCorp Vault was integrated into QuickCart to provide centralized storage and controlled access to sensitive backend application credentials.

Applications commonly require credentials such as database keys, API keys and service authentication tokens. Storing these credentials directly in source code creates security risks because they may accidentally be exposed through source control, logs or unauthorized access.

To address this, QuickCart uses Vault to store sensitive backend credentials and retrieve them when the backend application starts.

The integration demonstrates how an application can authenticate with Vault, receive a restricted access token and retrieve only the secrets permitted by its assigned policy.

## 5.2 Vault Deployment Environment

For this demonstration, Vault was hosted on a separate Ubuntu virtual machine.

The Kali Linux development machine accessed the Vault service through an SSH port-forwarding tunnel.

The tunnel forwarded the local port 8200 to the Vault service running on the remote machine.

This allowed the backend application and Vault user interface to communicate with the remote service through a local address.

The Vault instance was configured in development mode using in-memory storage.

**Important limitation:** Development mode is intended for testing and learning. Its in-memory storage does not provide persistent storage. Restarting or recreating the Vault instance can result in the loss of stored secrets, policies and authentication configuration. A production deployment would require a properly configured storage backend and production security controls.

## 5.3 Secrets Engine Configuration

Vault's Key-Value (KV) secrets engine was used to store the QuickCart backend credentials.

The KV v2 secrets engine was used, which supports versioned secret storage.

Two main secret entries were created:

| Vault Secret Path | Stored Information |
|---|---|
| `secret/quickcart/supabase` | Supabase project URL, secret key and publishable key |
| `secret/quickcart/paystack` | Paystack secret API key |

The application accesses these secrets through the KV v2 data API paths:

- `secret/data/quickcart/supabase`
- `secret/data/quickcart/paystack`

The credentials themselves are not included in this documentation.

## 5.4 AppRole Authentication

AppRole authentication was configured to allow the QuickCart backend to authenticate with Vault.

AppRole is an authentication method designed for applications and machines rather than individual human users.

The QuickCart backend uses two authentication values:

- **Role ID:** Identifies the AppRole.
- **Secret ID:** Acts as the application's authentication credential.

A dedicated AppRole named `quickcart-backend` was created.

The role was configured with the following settings:

| Configuration | Value |
|---|---|
| Role name | `quickcart-backend` |
| Assigned policy | `quickcart-backend` |
| Secret ID required | Yes |
| Default policy | Disabled |
| Token TTL | 1 hour |
| Maximum token TTL | 4 hours |

The Role ID and Secret ID are supplied to the backend through its local environment configuration.

These values are not hardcoded into the application's source files.

The backend sends the Role ID and Secret ID to Vault's AppRole login endpoint. After successful authentication, Vault issues a token associated with the role's assigned policy.

## 5.5 Vault Access Policy

A dedicated Vault policy named `quickcart-backend` was created to restrict the backend's access to the secrets required by QuickCart.

The policy grants read access to secrets under the QuickCart namespace and list access to their metadata.

The policy is:

```hcl
path "secret/data/quickcart/*" {
  capabilities = ["read"]
}

path "secret/metadata/quickcart/*" {
  capabilities = ["list"]
}
```

The policy follows the principle of least privilege by restricting the backend to the QuickCart secret paths rather than granting unrestricted access to Vault.

The backend does not receive the Vault root token. It authenticates using its dedicated AppRole and receives a token with limited permissions.

## 5.6 Backend Integration

The Vault integration is implemented within the backend service layer.

The main files involved are:

- `backend/src/server.js`
- `backend/src/config.js`
- `backend/src/services/vaultService.js`

### Vault Service

The `vaultService.js` module handles communication with Vault.

Its responsibilities include:

1. Connecting to the Vault server.
2. Authenticating through the AppRole login endpoint.
3. Obtaining the Vault token.
4. Reading the Supabase secret entry.
5. Reading the Paystack secret entry.
6. Returning the retrieved credentials to the backend configuration.

The Vault token is maintained within the backend process for subsequent secret retrieval operations.

### Application Configuration

The `config.js` module holds the credentials and configuration required by other backend services.

After Vault successfully returns the required secrets, the backend loads the values into its runtime configuration.

The Supabase service uses the retrieved credentials to initialize its clients, while the Paystack service uses the retrieved secret key to communicate with the payment API.

### Backend Startup Sequence

The backend is designed to load its required secrets before accepting application requests.

The startup process is:

1. Load the local environment configuration.
2. Connect to Vault.
3. Authenticate using AppRole credentials.
4. Retrieve the Supabase credentials.
5. Retrieve the Paystack credentials.
6. Load the retrieved values into the application configuration.
7. Initialize the required backend services.
8. Start the Express API server.

If the required Vault authentication or secret retrieval operations fail, the backend does not proceed with normal application startup.

This prevents the application from starting without the credentials required for its core operations.

## 5.7 Environment Configuration

The backend uses a local `.env` file to provide the information required to connect to Vault.

The configuration contains:

```env
PORT=5000
VAULT_ADDR=http://127.0.0.1:8200
VAULT_ROLE_ID=<APPROLE_ROLE_ID>
VAULT_SECRET_ID=<APPROLE_SECRET_ID>
FRONTEND_URL=http://localhost:5173
```

The placeholder values represent sensitive authentication credentials and must not be replaced with actual secrets in publicly accessible documentation.

The backend `.env` file is excluded from Git tracking and protected with restrictive file permissions.

The frontend also uses its own environment configuration for the Supabase publishable key and project URL. Privileged backend credentials are not placed in the frontend environment.

## 5.8 Integration with Supabase and Paystack

After retrieving the secrets from Vault, the backend uses them to initialize its external service integrations.

### Supabase Integration

The backend initializes two Supabase clients:

- A public client using the publishable key for customer authentication-related operations.
- An administrative client using the secret key for privileged backend database operations.

The administrative credential remains on the backend and is not exposed to the browser.

### Paystack Integration

The Paystack service retrieves its secret API key from the backend configuration.

It uses this key to initialize payment transactions and verify transaction references through the Paystack API.

This keeps the privileged Paystack credential out of the frontend application.

## 5.9 Vault Authentication and Secret Retrieval Flow

The complete integration can be summarized as follows:

1. The backend starts and reads its local Vault connection configuration.
2. It submits its AppRole credentials to Vault.
3. Vault validates the credentials.
4. Vault issues a restricted access token.
5. The backend uses the token to request the required QuickCart secrets.
6. Vault checks the token's policy permissions.
7. Authorized secret values are returned to the backend.
8. The backend loads the values into its runtime configuration.
9. The application initializes its Supabase and Paystack services.

## 5.10 Security Considerations and Limitations

The Vault integration demonstrates centralized secrets management and application-level authentication.

The following security considerations apply:

- The Vault root token is reserved for administrative configuration and is not used by the application.
- The backend uses a dedicated AppRole with restricted permissions.
- Secrets are not hardcoded into application source code.
- The backend environment file is excluded from source control.
- The AppRole token has a configured time-to-live.
- The Vault development instance uses in-memory storage and is not suitable for production.
- The generated Secret ID was configured without an expiry time or usage limit for the convenience of this disposable demonstration environment.
- Automatic token renewal and reauthentication have not yet been implemented.
- A production deployment would require persistent Vault storage, secure transport, appropriate access controls, Secret ID lifecycle management, and token renewal or reauthentication handling.


---


# 6. Backend Implementation

## 6.1 Introduction

The QuickCart backend is developed using Node.js and Express.js. It serves as the main application processing layer between the frontend, database, secrets management system and payment gateway.

The backend is responsible for processing application requests, enforcing authentication requirements, managing customer orders and handling payment operations.

It also retrieves sensitive service credentials from HashiCorp Vault before starting the application.

## 6.2 Backend Application Structure

The backend is divided into configuration, middleware, routing and service modules.

The main components include:

| Component | Responsibility |
|---|---|
| `server.js` | Loads Vault secrets and starts the API server |
| `app.js` | Configures Express, middleware and routes |
| `config.js` | Stores runtime application configuration |
| `middleware/authMiddleware.js` | Validates customer access tokens |
| `routes/productRoutes.js` | Handles product API requests |
| `routes/checkoutRoutes.js` | Handles checkout and payment requests |
| `services/vaultService.js` | Authenticates with Vault and retrieves secrets |
| `services/supabaseService.js` | Initializes Supabase clients |
| `services/orderService.js` | Handles order creation and validation |
| `services/paystackService.js` | Handles Paystack transaction operations |

## 6.3 Express Application Configuration

The Express application is configured in `app.js`.

The configuration includes:

- Helmet middleware for HTTP security-related headers.
- CORS middleware for cross-origin requests.
- Express JSON middleware for processing JSON request bodies.
- A health-check endpoint.
- Product and checkout API routes.

The health-check endpoint is:

```http
GET /api/health
```

It returns a JSON response indicating whether the API is running.

## 6.4 Customer Authentication Middleware

Protected backend operations require a valid customer access token.

The authentication middleware extracts the Bearer token from the HTTP Authorization header.

It then uses Supabase Authentication to validate the token and retrieve the associated user.

If authentication succeeds, the user information is attached to the request object so that protected routes can identify the customer.

If the token is missing or invalid, the backend rejects the request with an HTTP 401 Unauthorized response.

This ensures that checkout operations are not available to unauthenticated users.

## 6.5 Product API

The product API provides product information to the frontend.

The frontend uses this API to retrieve product records for display in the storefront.

The backend communicates with Supabase to retrieve the available active products.

This keeps database access logic separate from the frontend presentation layer.

## 6.6 Order Processing

Order processing is implemented in `orderService.js`.

When a customer submits checkout information, the backend validates the request before creating an order.

The order service performs the following operations:

1. Checks that the submitted items are valid.
2. Validates the shipping address.
3. Aggregates duplicate product entries and quantities.
4. Retrieves the relevant products from Supabase.
5. Checks that the products exist and are active.
6. Checks that sufficient stock is available.
7. Retrieves product prices from the database.
8. Calculates the order subtotal and total.
9. Creates the order record.
10. Creates the associated order item records.

The backend calculates the order total using database product prices rather than trusting prices submitted by the frontend.

If inserting the order items fails, the service attempts to delete the newly created order record.

The current implementation does not use a database transaction for the complete order creation process and does not reserve or decrement stock. These are identified as future improvements.

## 6.7 Checkout API

The checkout API is implemented in `checkoutRoutes.js`.

It provides two main endpoints:

| HTTP Method | Endpoint | Purpose |
|---|---|---|
| POST | `/api/checkout/initialize` | Creates an order and initializes a Paystack transaction |
| POST | `/api/checkout/verify` | Verifies the payment and updates the order |

Both endpoints require customer authentication.

### Payment Initialization

When the customer submits checkout:

1. The backend validates the customer's access token.
2. It creates the order and associated order items.
3. It creates a pending payment record in Supabase.
4. It requests transaction initialization from Paystack.
5. Paystack returns an authorization URL and transaction reference.
6. The backend returns the authorization URL to the frontend.
7. The frontend redirects the customer to Paystack.

The payment reference is associated with the order so that the transaction can be verified later.

### Payment Verification

After the customer returns from Paystack, the frontend sends the transaction reference to the backend.

The backend retrieves the corresponding payment and order records and checks that the order belongs to the authenticated customer.

It then requests transaction verification directly from Paystack.

The backend validates:

- Whether Paystack reports the transaction as successful.
- Whether the transaction reference matches the expected reference.
- Whether the currency is GHS.
- Whether the verified amount matches the expected amount in pesewas.
- Whether the payment record amount matches the order total.

If verification succeeds, the backend updates the payment status to `succeeded` and changes the order status from `pending` to `confirmed`.

The backend then retrieves the order items and customer details and returns them to the frontend for the confirmation page.

This ensures that the application does not rely solely on the customer's browser to determine whether a payment was successful.

## 6.8 Paystack Service

The Paystack integration is implemented in `paystackService.js`.

It provides two main operations:

**Transaction initialization:** Sends a request to the Paystack transaction initialization API with the customer's email, transaction amount, currency and reference.

**Transaction verification:** Sends a request to the Paystack transaction verification API using the transaction reference.

The amount is converted from Ghanaian cedis to pesewas before being sent to Paystack, since Paystack expects payment amounts in the currency's smallest unit.

The Paystack secret API key is retrieved through the backend configuration populated from Vault.

## 6.9 API Health Monitoring

The backend provides a health endpoint:

```http
GET http://localhost:5000/api/health
```

A successful response indicates that the Express API is running.

Example response:

```json
{
  "success": true,
  "application": "QuickCart API",
  "status": "healthy"
}
```

This endpoint was used during testing to confirm that the backend started successfully and could respond to HTTP requests.

## 6.10 Backend Security Measures

The following security measures are implemented:

- Authentication middleware for protected checkout operations.
- Server-side validation of product information and order amounts.
- Server-side payment verification with Paystack.
- Use of Vault for privileged backend credentials.
- Separation of public and administrative Supabase clients.
- Helmet middleware for security-related HTTP headers.
- CORS middleware for cross-origin request handling.
- Supabase RLS policies to restrict customer access to protected database records.
- Environment configuration excluded from source control.

These controls provide multiple layers of protection across the backend application.

---

# 7. Frontend Implementation

## 7.1 Introduction

The QuickCart frontend is developed using React and Vite. It provides the graphical interface through which customers interact with the e-commerce application.

The frontend communicates with the backend API for product retrieval, checkout and payment operations. It also uses the Supabase JavaScript client for customer authentication and session management.

The interface is designed to provide a straightforward shopping experience across the main application workflows.

## 7.2 Storefront

The storefront is the main entry point for customers.

It provides access to the available products and shopping functionality.

The storefront includes:

- Application navigation and branding.
- Product search.
- Product category filtering.
- Product listings.
- Shopping cart access.
- Customer account access.
- Product information and pricing.

Product information is retrieved from the backend API rather than being permanently embedded in the frontend.

## 7.3 User Registration and Authentication

Customer authentication is implemented using Supabase Authentication.

The frontend provides an authentication modal that supports:

- Customer registration.
- Customer login.
- Email and password authentication.
- Email confirmation following registration.
- Session restoration.
- Customer logout.

During registration, the application also submits the customer's full name as authentication metadata.

A database trigger creates the corresponding customer profile after registration.

The frontend listens for authentication state changes and updates the interface according to the customer's current session.

## 7.4 Shopping Cart

The shopping cart allows customers to select products before proceeding to checkout.

Customers can:

- Add products to the cart.
- Increase or decrease product quantities.
- Remove products.
- Review selected items.
- View the calculated cart subtotal.

Cart information is stored locally in the browser using localStorage.

This allows cart contents to remain available after a page refresh on the same browser.

The cart is cleared following successful payment verification.

## 7.5 Checkout Interface

The checkout interface is implemented using a dedicated React component named `CheckoutModal.jsx`.

It collects the customer's shipping information, including:

- Full name.
- Phone number.
- Street address.
- City.
- Region.
- Country.

The customer can review the order total before submitting the checkout request.

The frontend sends the selected product identifiers, quantities and shipping information to the backend.

The backend independently validates product availability and calculates the actual order amount.

## 7.6 Payment Redirection

After the backend successfully initializes a Paystack transaction, it returns an authorization URL.

The frontend uses the returned URL to redirect the customer to Paystack's hosted payment page.

This approach keeps the Paystack secret API key on the backend rather than exposing it to the browser.

## 7.7 Payment Callback and Order Confirmation

The payment confirmation interface is implemented in `PaymentCallback.jsx`.

It is displayed as a separate page using the `/payment/callback` route.

After returning from Paystack, the component retrieves the transaction reference from the URL query parameters.

It then sends the reference to the backend for server-side payment verification.

If verification succeeds, the component displays the returned order information.

The confirmation page includes:

- Payment success message.
- Order reference.
- Purchased product details.
- Product quantities.
- Subtotal.
- Delivery fee.
- Total amount.
- Customer and shipping information.
- Paystack payment reference.

The component also clears the locally stored shopping cart after successful verification.

If verification fails, the application displays an error state rather than presenting the transaction as successful.

## 7.8 Frontend and Backend Communication

The frontend communicates with the backend through HTTP requests.

The main interactions include:

| Operation | Backend Endpoint |
|---|---|
| Retrieve products | `/api/products` |
| Check API health | `/api/health` |
| Initialize checkout | `/api/checkout/initialize` |
| Verify payment | `/api/checkout/verify` |

Protected requests include the customer's Supabase access token in the Authorization header using the Bearer token format.

This allows the backend authentication middleware to identify and validate the customer.

## 7.9 Frontend Security Considerations

The frontend uses the Supabase publishable key for its Supabase client configuration.

Privileged backend credentials, including the Supabase secret key and Paystack secret key, are not included in the frontend application.

Protected checkout operations are performed through the backend, where authentication, order validation and payment verification take place.

The frontend is responsible for displaying the results returned by the backend, but it is not trusted to independently determine payment success or calculate authoritative order prices.


---


# 8. Payment Processing and Transaction Lifecycle

## 8.1 Introduction

QuickCart integrates Paystack to demonstrate how online payments can be initiated and verified within an e-commerce application.

The integration uses the Paystack API from the backend, while customers interact with Paystack's hosted payment page through the frontend.

HashiCorp Vault supplies the Paystack secret API key to the backend, ensuring that the credential is not exposed to the browser.

The application uses the Paystack test environment for payment demonstrations.

## 8.2 Payment Workflow

The payment process begins when an authenticated customer proceeds to checkout.

The complete workflow consists of the following stages:

### Stage 1: Customer Checkout

The customer selects products, reviews the shopping cart and submits shipping information through the checkout interface.

The frontend sends the selected product IDs, quantities and shipping information to the backend.

### Stage 2: Order Creation

The backend validates the customer and processes the checkout request.

It retrieves the relevant product information from Supabase, validates availability and calculates the order total using database prices.

The backend then creates an order with an initial status of `pending` and inserts the associated order items.

### Stage 3: Payment Record Creation

The backend creates a payment record in Supabase.

The record contains information such as:

- Associated order.
- Payment provider.
- Payment reference.
- Amount.
- Payment status.

The initial payment status is `pending`.

### Stage 4: Paystack Transaction Initialization

The backend retrieves the Paystack secret API key from its runtime configuration, which was populated using Vault.

It sends a transaction initialization request to Paystack.

The request includes the customer's email address, payment amount, transaction reference, currency and callback URL.

The amount is converted from Ghanaian cedis to pesewas before submission.

### Stage 5: Customer Payment

Paystack returns an authorization URL.

The backend sends this URL to the frontend, which redirects the customer to Paystack's hosted payment page.

The customer completes the payment using the available test payment options.

### Stage 6: Payment Callback

After the payment process, Paystack redirects the customer to the configured QuickCart callback URL.

The frontend retrieves the transaction reference from the callback URL.

It then sends the reference to the backend's payment verification endpoint.

### Stage 7: Server-Side Payment Verification

The backend retrieves the relevant payment and order records from Supabase.

It checks that the order belongs to the authenticated customer.

The backend then communicates directly with Paystack to verify the transaction.

The verification process checks:

- Transaction success status.
- Transaction reference.
- Currency.
- Verified transaction amount.
- Expected payment amount.

The backend only treats the transaction as successful after these checks pass.

### Stage 8: Order Confirmation

After successful verification, the backend updates the payment record to `succeeded`.

It also changes the order status from `pending` to `confirmed`.

The backend retrieves the order items and customer details and returns the information to the frontend.

### Stage 9: Confirmation Display

The frontend displays the completed order information on a separate payment confirmation page.

The customer can review the purchased products, order total, shipping information and payment reference.

## 8.3 Payment Status Management

The payment record uses a status field to track the transaction outcome.

The main statuses used by the implementation include:

| Status | Meaning |
|---|---|
| `pending` | Payment has been initialized but has not yet been confirmed |
| `succeeded` | Payment has been successfully verified |
| `failed` | Payment initialization or processing has failed |

The order record also tracks the order lifecycle.

For the payment workflow, the order begins with a `pending` status and moves to `confirmed` after successful payment verification.

## 8.4 Payment Amount Validation

Payment amount validation is performed on the backend.

The backend calculates the order total using product prices retrieved from Supabase.

Before confirming payment, it compares the expected order amount with the amount returned by Paystack.

The backend also checks that the transaction currency is GHS and that the transaction reference matches the expected reference.

This reduces the risk of accepting an incorrect or manipulated payment confirmation from the frontend.

## 8.5 Payment Data Storage

The payment and order information is stored in Supabase.

The `orders` table stores the order and shipping information, while the `order_items` table stores the products associated with the order.

The `payments` table stores the transaction reference, provider, amount and payment status.

This allows the application to associate a verified payment with the corresponding customer order.

## 8.6 Testing Environment

The Paystack integration was tested using the Paystack test environment.

A successful test transaction was completed, and the application returned the customer to the QuickCart payment callback page.

The backend successfully verified the transaction and updated the corresponding payment and order records.

The frontend subsequently displayed the order confirmation information.

The test demonstrated the complete payment workflow without requiring a live commercial payment environment.

## 8.7 Payment Processing Limitations

The current implementation is suitable for demonstrating the payment lifecycle, but several improvements would be required before production deployment.

These include:

- Implementing Paystack webhooks for asynchronous payment notifications.
- Adding stronger handling for repeated initialization requests and duplicate callbacks.
- Using database transactions or equivalent safeguards for related payment and order updates.
- Improving payment retry and recovery handling.
- Implementing appropriate stock reservation and inventory updates.
- Adding reconciliation procedures for transactions whose final status cannot be determined immediately.

---


# 9. Security Implementation and Access Control

## 9.1 Introduction

Security was an important consideration during the development of QuickCart.

The application implements multiple security controls across the frontend, backend, database and secrets management layers.

These controls are intended to protect sensitive credentials, restrict unauthorized access and ensure that important operations are performed by the backend.

## 9.2 Secrets Management with HashiCorp Vault

Vault provides centralized storage for privileged backend credentials.

The Supabase secret key and Paystack secret API key are stored in Vault rather than hardcoded into application source code.

The backend authenticates using AppRole and retrieves only the secrets permitted by its assigned policy.

## 9.3 Authentication and Authorization

Supabase Authentication manages customer identities and login sessions.

The backend validates customer access tokens using authentication middleware before processing protected checkout requests.

Authorization is further enforced through database policies and protected customer profile roles.

## 9.4 Database Access Control

Supabase Row Level Security is enabled on the application tables.

Policies restrict access to customer-owned records, including profiles, orders, order items, payments and notifications.

Direct client-side writes to sensitive order and payment tables are restricted. These operations are performed through the backend.

An administrative database function checks the role stored in the protected profiles table rather than trusting user-supplied metadata.

## 9.5 Backend Security

The backend implements several security-related controls:

- Helmet middleware for HTTP security headers.
- CORS middleware for cross-origin request handling.
- Authentication middleware for protected operations.
- Server-side validation of product information and order totals.
- Server-side payment verification.
- Separation of public and privileged Supabase clients.
- Centralized retrieval of sensitive credentials through Vault.

## 9.6 Environment Variable Protection

Local environment files contain configuration required by the frontend and backend.

The backend `.env` file contains Vault connection details and AppRole authentication credentials.

The frontend `.env.local` file contains its Supabase project URL and publishable key.

These files are excluded from source control to reduce the risk of accidental credential exposure.

The backend environment file is also protected using restrictive filesystem permissions.

## 9.7 Access Control Testing

A Vault access-control test was performed to verify that the QuickCart backend could not access secrets outside its authorized namespace.

The backend was permitted to read the QuickCart secrets under its assigned policy.

A request to access an unrelated secret path, such as `secret/data/another-system/database`, was rejected by Vault with an HTTP 403 Forbidden response.

This demonstrated that the AppRole token was restricted by the assigned policy rather than having unrestricted Vault access.

## 9.8 Security Limitations

Although the project implements several important security controls, it remains a demonstration environment.

Further improvements would include:

- Production-mode Vault deployment with persistent storage.
- TLS-secured communication with Vault.
- Automatic token renewal and reauthentication.
- Secret ID expiry and usage restrictions.
- Formal security testing and vulnerability assessment.
- Improved rate limiting and request validation.
- Stronger audit logging and monitoring.
- Review of payment processing and database transaction consistency.

---

# 10. Testing Summary

QuickCart underwent functional testing to verify that its major components and application workflows operated as expected.

The following tests were performed:

| Test | Result |
|---|---|
| Backend API health check | Passed |
| Product retrieval | Passed |
| Customer registration and email confirmation | Passed |
| Customer login and logout | Passed |
| Shopping cart operations | Passed |
| Checkout and order creation | Passed |
| Paystack test payment | Passed |
| Server-side payment verification | Passed |
| Order confirmation display | Passed |
| Supabase order and payment record creation | Passed |
| Vault authorized secret retrieval | Passed |
| Vault unauthorized access test | Access correctly denied (HTTP 403) |

A successful test payment of GH₵180 was completed for one LED Desk Lamp. The transaction was verified by the backend, and the corresponding order and payment records were confirmed in Supabase.

The testing demonstrated that the main QuickCart application workflows and Vault integration operated successfully in the development environment.



---

# 11. Conclusion, Limitations and Future Improvements

## 11.1 Conclusion

QuickCart was successfully developed as a functional e-commerce demonstration application integrating HashiCorp Vault for backend secrets management.

The project demonstrated how sensitive credentials can be stored securely in Vault and retrieved by an authorized backend application using AppRole authentication instead of hardcoding them into application source code.

The application also demonstrated customer authentication, product browsing, shopping cart operations, order creation and Paystack test payment processing. Access control was further strengthened through Supabase Row Level Security and Vault policies.

Overall, the project achieved its main objectives and provided practical experience in backend development, secrets management, authentication and application security.

## 11.2 Limitations

The project has some limitations:

- Vault was configured in development mode with in-memory storage, making it unsuitable for production use.
- Automatic Vault token renewal was not implemented.
- Paystack webhook integration was not implemented.
- Order creation and order-item insertion are not handled within a single database transaction.
- Inventory reservation and automatic stock reduction were not implemented.
- The application has not undergone a complete production security audit.

## 11.3 Future Improvements

Future improvements could include:

- Deploying Vault with persistent storage and production security configurations.
- Implementing automatic Vault token renewal and improved credential lifecycle management.
- Integrating Paystack webhooks for reliable payment status updates.
- Implementing database transactions and inventory management.
- Introducing automated application testing.
- Containerizing and deploying the application in a production-like environment.
- Adding administrative features for managing products, orders and customers.


