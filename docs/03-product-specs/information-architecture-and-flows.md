# Information Architecture, User Flows & State Diagrams

## 1. Sitemap & Navigation Hierarchy

```mermaid
flowchart TD
    Root["Fruit Counter App Shell (Persistent Header + Footer)"]
    Root --> Home["Home Screen (Hero + 5-Card Shelf)"]
    Root --> Detail["Fruit Detail View (All 30 Fruits + 3D + Nutrition)"]
    Root --> Catalog["All Fruits Catalog Grid (Search + Filters + Sort)"]
    Root --> Auth["Sign in / Create Account Page (Email + Mobile OTP)"]

    Catalog --> Modal3D["3D Quick Preview Modal"]
    Home --> Cart["Cart Slide-over Drawer"]
    Detail --> Cart
    Catalog --> Cart
    Cart --> Checkout["Checkout Modal (Address → Payment → Processing → Receipt)"]
    Checkout --> Orders["Orders & Live Tracking Drawer"]
    Root --> Orders
    Root --> Profile["Profile Drawer (When Signed In)"]
```

---

## 2. Core Shopping & Payment User Flow

```mermaid
flowchart LR
    A["Land on Home"] --> B{"Explore Path"}
    B -->|"Shop bananas / Shelf card"| C["Fruit Detail View"]
    B -->|"All fruits"| D["30-Fruit Catalog Grid"]
    D -->|"3D button"| E["3D Preview Modal"]
    E -->|"Add 1 kg"| F["Cart Drawer"]
    D -->|"Quick + Add"| F
    C -->|"Toggle 3D Live / Unit / Qty → Add"| F
    F -->|"Proceed to checkout"| G["Step 1: Address + Slot + Coupon"]
    G -->|"Continue to payment"| H["Step 2: UPI / Card / Net Banking / COD"]
    H -->|"Pay / Place order"| I["Animated Verification (2.25s)"]
    I --> J["Order Confirmed Receipt (#FC-XXXXXX)"]
    J -->|"Track live order"| K["Live Tracking Drawer"]
    K -->|"Reorder"| F
```

---

## 3. Authentication & Profile Flow

```mermaid
flowchart TD
    Start["Click 'Sign in' in Header"] --> Mode{"Choose Tab"}
    Mode -->|"Sign in"| Method{"Choose Method"}
    Method -->|"Email & Password"| E1["Validate Email/Password"]
    Method -->|"Mobile OTP (+91)"| M1["Enter 10-digit Phone → Send Demo OTP"]
    M1 --> M2["Enter / Auto-fill 6-digit OTP"]
    Mode -->|"Create account"| S1["Name + Email + Password Strength Check"]
    S1 --> S2["Save to localStorage accounts"]
    Mode -->|"Quick Demo"| Q1["Google (Demo) or Try Demo User"]

    E1 --> Ok["Set active UserProfile + Return Home"]
    M2 --> Ok
    S2 --> Ok
    Q1 --> Ok
    Ok --> Avatar["Header shows Avatar Initials Pill"]
    Avatar --> Prof["Profile Drawer (Edit details / View Orders / Sign out)"]
    Prof -->|"Pre-fills"| CO["Checkout Step 1 (Name, Phone, City)"]
```

---

## 4. Order Status State Machine

```mermaid
stateDiagram-v2
    [*] --> confirmed : Order Placed
    confirmed --> picking : Simulate Next Step
    picking --> packed : Simulate Next Step
    packed --> out_for_delivery : Simulate Next Step
    out_for_delivery --> delivered : Simulate Next Step
    delivered --> [*]
```

---

## 5. Complete LocalStorage Persistence Schema
| Storage Key | Type | Purpose |
|---|---|---|
| `fruit-counter-cart-v1` | `CartItem[]` | Persists active cart packs across reloads |
| `fruit-counter-orders-v1` | `Order[]` | Persists order receipts & simulated tracking status |
| `fruit-counter-user-v1` | `UserProfile \| null` | Active signed-in session |
| `fruit-counter-accounts-v1` | `StoredAccount[]` | Accounts registered via Sign up form (demo only) |
