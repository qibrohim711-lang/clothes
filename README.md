# STYLESTORE — Modern Luxury Fashion & Retail Management System
### Week 1 Deliverable: Customer Website Frontend

[![TypeScript](https://img.shields.io/badge/TypeScript-Strict%20(Zero%20Any)-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![React](https://img.shields.io/badge/React-18.3-61DAFB?logo=react&logoColor=black)](https://react.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind%20CSS-v3.4-38B2AC?logo=tailwind-css&logoColor=white)](https://tailwindcss.com/)
[![Vite](https://img.shields.io/badge/Vite-6.0-646CFF?logo=vite&logoColor=white)](https://vitejs.dev/)

A production-grade, minimalist luxury modern fashion e-commerce storefront (similar to Zara, Massimo Dutti, COS) with multi-branch retail inventory tracking, responsive design, and localStorage state persistence.

---

## 🎨 Design System & Strict Color Palette

| Token | Hex Value | Usage |
|---|---|---|
| **Primary** | `#111111` | Primary text, main CTA buttons, dark luxury accents |
| **Secondary** | `#FFFFFF` | Cards, modals, drawers, clean surfaces |
| **Background** | `#F8F8F8` | Main page canvas & soft section backgrounds |
| **Accent** | `#C5A46D` | Discount percentage badges, luxury highlights, active indicators |
| **Body Text** | `#333333` | Legible long-form typography |
| **Border / Muted** | `#E5E5E5` / `#767676` | Hairline borders and tertiary metadata |

- **Aspect Ratio:** Uniform `aspect-[3/4]` for all fashion product images.
- **Typography:** `Plus Jakarta Sans` / `Inter` paired with `Playfair Display` for luxury serif accents.

---

## 🗄️ Strict Schema Alignment (MongoDB Ready)

Defined in `src/types/index.ts`:

- **Category:** `{ _id, name, slug, image, isActive }`
  - Includes: Men, Women, Kids, T-shirts, Shirts, Pants, Jeans, Dresses, Jackets, Shoes, Accessories.
- **Branch:** `{ _id, name, address, phone, workingHours, isActive }`
  - 3 Flagship Boutiques: Soho Flagship (NYC), Madison Avenue Atelier (NYC), Rodeo Drive Studio (Beverly Hills).
- **Product:** `{ _id, name, slug, description, sku, brand, categoryId, gender, season, price, discountPrice?, images, variants: [{ color, colorHex, size, sku }], branchStock: [{ branchId, color, size, stock }], rating, reviewCount, isNewArrival, isBestSeller, isActive }`

---

## 🚀 Week 1 Pages & Required Sections

1. **Persistent Header & Footer (MainLayout):**
   - Sticky header with logo, navigation (`Home`, `Catalog`, `Categories` dropdown, `About Us`, `Contact`), search trigger, live badge count for Favorites and Cart, and client login link.
   - Mobile slide-over hamburger menu with full navigation.
   - Comprehensive footer with store addresses, working hours, phone, email, and social links.

2. **Home Page (`/`) — All 7 Sections in Exact Order:**
   1. `HeroSection`: High-fashion banner, collection headline, "Shop Now" button.
   2. `CategoryGrid`: Visual cards for Men, Women, Kids, Accessories, Shoes.
   3. `NewArrivalsSection`: Grid with original price strikethrough + highlighted discount price.
   4. `BestSellersSection`: Top-selling iconic pieces.
   5. `SpecialOffersSection`: Dedicated discounted private archive pieces.
   6. `AboutStoreSection`: Editorial brand narrative & 3-branch retail presence.
   7. `Footer`: Persistent footer.

3. **Catalog Page (`/catalog`):**
   - Uniform `aspect-[3/4]` product cards with availability status and disabled quick add if out of stock.
   - Live Search simultaneously by Product Name or Brand Name.
   - Sidebar filters: Category, Price Range (Min/Max inputs + slider), Color swatches, Sizes, Brand, Gender, Season, Discounted items only, In Stock only, and Clear All.
   - Sorting: Price (Low to High / High to Low), Newest Arrivals, Best Selling, Highest Rated.
   - Pagination, Skeleton loading states, Empty states with reset buttons.

4. **Product Details Page (`/product/:slug`):**
   - Multi-image gallery with thumbnail navigation.
   - Color & Size selectors with **unavailable options visually crossed out and disabled** (`stock === 0`).
   - **Branch Availability Selector:** Interactive dropdown/list of retail branches showing exact stock availability for the selected branch, color, and size.
   - Quantity selector bounded to available stock.
   - Review submission modal with fit feedback (`Runs Small`, `True to Size`, `Runs Large`).
   - "Similar Products" section (same category).

5. **Shopping Cart Page (`/cart`) & Drawer:**
   - Real-time quantity controls respecting max stock, subtotal calculations, promo codes (`STYLE10`, `WELCOME20`).
   - "Proceed to Checkout" button linking to `/checkout` (Week 3 architecture placeholder).
   - Persists across browser refreshes via `localStorage`.

6. **Supporting Pages:**
   - `/favorites`: Wishlist manager with bulk "Move All to Bag".
   - `/about`: Atelier manifesto, 4 core pillars, ethical sourcing.
   - `/contact`: Store directory, concierge fitting appointment form, FAQ accordion.
   - `/login` & `/register`: Clean auth portals with demo client shortcut.
   - `/checkout`: Dedicated placeholder checkout preview with order confirmation generator.

---

## 🛠️ Build & Dev Commands

```powershell
# Start Vite development server
npm run dev

# Run TypeScript compilation and build production bundle
npm run build

# Preview production build locally
npm run preview
```
