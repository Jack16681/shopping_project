# 🛒 ShopHub – E-Commerce Website

ShopHub is a modern, responsive e-commerce web application designed to provide users with a seamless online shopping experience. The platform offers an intuitive interface for browsing products, exploring categories, managing shopping carts, and placing orders.

The project focuses on building a clean user interface, reusable components, and a smooth shopping workflow while following modern frontend development practices.

## ✨ Key Features

- **Home Page:** Displays featured products, categories, and promotional sections.
- **Product Listing:** Browse available products with filtering and sorting functionality.
- **Category Browsing:** Explore products based on their respective categories.
- **Product Details:** View detailed product information.
- **Shopping Cart:** Add, remove, and manage products in the cart.
- **Wishlist:** Save products for future purchases.
- **Search:** Find products using search functionality.
- **Authentication:** Login and registration with form validation.
- **Checkout:** Apply coupons and calculate order totals.
- **Order Confirmation:** Display order summary after checkout.
- **Responsive Design:** Optimized for desktop, tablet, and mobile devices.

## 🛠️ Technology Stack

- **Frontend:** React.js
- **Styling:** Modern & Minimalist
- **Backend:** Java Spring Boot & Node.js
- **Database:** MongoDB

## 📂 Application Pages

1. Home
2. Product Listing
3. Category
4. Product Details
5. Shopping Cart and Wishlist
6. Search and Category Browsing
7. Login / Register
8. Checkout and Order Confirmation

The storefront loads its catalog from `GET /api/v1/products/browse` in pages of up to
60 items, with server-side category, brand, price, search, and sort filters. The response
includes product items, available categories and brands, and pagination metadata on
initial catalog and filter requests. The frontend retains the facets and caches totals for
each filter set while navigating pages; changing filters refreshes the total once for the
new result set. Subsequent page requests omit metadata already held by the frontend.
Product details load from `GET /api/v1/products/{id}`. The cart and wishlist are still
browser-persisted, and checkout remains a demo flow with a `WELCOME10` coupon: it does
not collect payment or create a backend order.

## 🎯 Project Objectives

- Build a responsive and user-friendly e-commerce platform.
- Implement reusable and maintainable UI components.
- Develop an organized product browsing and shopping experience.
- Practice real-world frontend development workflows.
- Build a foundation for integrating backend services and database operations.

## 📋 Prerequisites

Before running the application, ensure the following tools are installed on your system:
- Docker Desktop (Windows/macOS) or Docker Engine (Linux).
- Docker Compose (included with Docker Desktop; available as a plugin with Docker Engine).
- Git – To clone the project repository.

## ℹ️ Info

- The entire project is containerized using Docker.
- No local installation of Java, Maven, Node.js, or MongoDB is required.
- Docker automatically pulls the required images and configures the application environments during initial setup.

## 🚀 Getting Started

Clone the repository:

```bash
git clone <repository-url>
```

Navigate to the project directory:

```bash
cd <project-folder>
```

__Docker setup:__

For setting up frontend run the command:

```bash
docker compose -f docker_compose_for_frontend_setup.yml up
```

For setting up java backend and mongoDB run the command:

```bash
docker compose -f docker_compose_for_javabackend_setup.yml up
```

__Above commands setups frontend and backend environments in Docker__
__After initial setup stop the containers with__ *Ctrl+C* __and use the following file and commands to run the project__

```bash
docker compose -f final_docker.yml up
```

__This command runs both frontend and backend together__

- __To run just the frontend use the following command__

```bash
docker compose -f frontend_docker.yml up
```

- __To run just the Java Backend use the following command__

```bash
docker compose -f backend_docker.yml up
```

---

**Project:** ShopHub – E-Commerce Website  
**Status:** In Development