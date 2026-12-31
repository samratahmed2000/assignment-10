# CaterPro — Requirements Specification

**Scope of this document:** a traceable, ID-tagged extraction of every requirement stated in
`Assignment-10.pdf` (Assignment-10_CAT_0015). Nothing here is added from commercial convention; where
the assignment is silent, the gap is recorded in §18 instead of being filled in.
**Companion documents:** `AGENTS.md` (operating rules, Pending Decisions), `docs/PROJECT_OVERVIEW.md`
(product direction).
**Derived from:** `Assignment-10.pdf` only.

---

## 0. How to Read This Document

### ID prefixes

| Prefix | Meaning |
|---|---|
| `FR-###` | Functional requirement — behaviour the system must provide |
| `NFR-###` | Non-functional requirement — quality, UI, security, delivery and deployment standards |
| `RST-###` | Restriction — something the system must **not** do. Guardrails, cross-referenced to the FRs that enforce them |
| `OPT-###` | Optional requirement — listed by the assignment as optional; not part of current scope |
| `SUB-###` | Submission deliverable — material that must be handed in |

### Priority scale

The assignment uses only two levels: **required** (everything in the main body and the Challenge
Requirements) and **optional** (the "Optional Requirement Guidelines"). It does not assign MoSCoW or
numeric priorities, so none are invented here.

| Value | Meaning |
|---|---|
| **Mandatory** | Required by the assignment; graded |
| **Optional** | Assignment's "Optional Requirement Guidelines"; outside current scope |

### Role values

`All` = every visitor including guests · `Guest` = unauthenticated only · `Authenticated` = any signed-in
user · `Customer` / `Manager` / `Admin` = that role only · `System` = backend/platform behaviour with no
single acting role.

### Footnoted items

Items marked **† ‡ §** carry an ambiguity or a conflict in the source document. The marker is expanded
in §18 and linked to the corresponding Pending Decision in `AGENTS.md` §13. No footnote has been resolved
by assumption.

---

## 1. User Roles and Permissions

| ID | Expected behaviour | Role | Priority | Source |
|---|---|---|---|---|
| FR-001 | The platform has exactly three stakeholders: Admin, Catering Manager and Customer. | All | Mandatory | Overview → How the system works |
| FR-002 | Newly registered users receive the default **Customer** role. | System | Mandatory | Auth → Registration |
| FR-003 | Catering Manager accounts are created only through the Admin's authorisation or approval process. | Admin | Mandatory | Auth → Registration |
| FR-004 | Users cannot assign themselves the Catering Manager or Admin role. | System | Mandatory | Auth → Registration |
| FR-005 | Admin, Catering Manager and Customer have different access permissions enforced through role-based access control. | System | Mandatory | Auth → Authentication & Authorization |
| FR-006 | Private pages are accessible only to authenticated users holding the appropriate role. | System | Mandatory | Layout → Main Layout & Pages |
| FR-007 | Unauthorised users cannot access protected routes or APIs. | System | Mandatory | Auth → Authentication & Authorization |
| FR-008 | Backend APIs are protected by authentication and authorisation middleware. | System | Mandatory | Auth → Authentication & Authorization |
| FR-009 | Users are prevented from accessing resources belonging to other users or managers (object-level ownership). | System | Mandatory | Challenge 2 |
| FR-010 | Protected APIs cannot be accessed by modifying frontend routes or request payloads. | System | Mandatory | Challenge 2 |
| FR-011 | Admin has complete control over the platform, including users, catering businesses, service categories and platform activities. | Admin | Mandatory | Admin Dashboard (intro) |
| FR-012 | Each stakeholder has a separate dashboard with role-specific navigation and permissions. | All | Mandatory | Dashboard Layout |

---

## 2. Authentication Requirements

| ID | Expected behaviour | Role | Priority | Source |
|---|---|---|---|---|
| FR-013 | Users can register with their name, email, password and profile information. | Guest | Mandatory | Auth → Registration |
| FR-014 | All required registration fields are validated. | System | Mandatory | Auth → Registration |
| FR-015 | Email addresses must be unique. | System | Mandatory | Auth → Registration |
| FR-016 | Appropriate password validation is applied. | System | Mandatory | Auth → Registration |
| FR-017 | Google social sign-up is available. | Guest | Mandatory | Auth → Registration |
| FR-018 | Appropriate success and error messages are shown for registration. | Guest | Mandatory | Auth → Registration |
| FR-019 | Users can log in with their registered email and password. | Guest | Mandatory | Auth → Login |
| FR-020 | Google social login is available. | Guest | Mandatory | Auth → Login |
| FR-021 | Meaningful error messages are displayed for invalid credentials. | Guest | Mandatory | Auth → Login |
| FR-022 | Authenticated sessions are maintained after page reloads. | System | Mandatory | Auth → Login |
| FR-023 | Secure logout is implemented. | Authenticated | Mandatory | Auth → Login |
| FR-024 | Authentication is implemented with BetterAuth using the MongoDB adapter. | System | Mandatory | Auth intro |
| FR-025 | Authentication tokens (JWT) are generated and maintained using BetterAuth. | System | Mandatory | Challenge 2 |
| FR-026 | The appropriate token is sent with protected API requests. | System | Mandatory | Challenge 2 |
| FR-027 | JWT tokens are verified on the Express backend using a secure method compatible with BetterAuth. | System | Mandatory | Challenge 2 |
| FR-028 | Middleware verifies authenticated users on protected endpoints. | System | Mandatory | Challenge 2 |
| FR-029 | Role-based middleware enforces Admin, Catering Manager and Customer access. | System | Mandatory | Challenge 2 |

---

## 3. Public Website Requirements

### 3.1 Navbar and Footer

| ID | Expected behaviour | Role | Priority | Source |
|---|---|---|---|---|
| FR-030 | The responsive navbar displays the CaterPro logo and website name. | All | Mandatory | Layout → Navbar |
| FR-031 | The navbar includes the links Home, Catering Services, About Us and Contact. | All | Mandatory | Layout → Navbar |
| FR-032 | Login and Register buttons are shown to unauthenticated users. | Guest | Mandatory | Layout → Navbar |
| FR-033 | After login, the navbar shows the user's profile image and a dropdown menu. | Authenticated | Mandatory | Layout → Navbar |
| FR-034 | Authenticated users have a Dashboard link. | Authenticated | Mandatory | Layout → Navbar |
| FR-035 | A Logout option is available to authenticated users. | Authenticated | Mandatory | Layout → Navbar |
| FR-036 | The navbar is responsive and provides a mobile-friendly navigation menu. | All | Mandatory | Layout → Navbar |
| FR-037 | The footer contains the CaterPro logo and a short description. | All | Mandatory | Layout → Footer |
| FR-038 | The footer contains quick navigation links and links to About Us, Contact and Services. | All | Mandatory | Layout → Footer |
| FR-039 | The footer contains contact information and social media links. | All | Mandatory | Layout → Footer |
| FR-040 | The footer contains copyright information. | All | Mandatory | Layout → Footer |
| FR-041 | The footer contains a newsletter subscription section that is **UI only**. | All | Mandatory | Layout → Footer |

### 3.2 Required pages

| ID | Expected behaviour | Role | Priority | Source |
|---|---|---|---|---|
| FR-042 | The following pages exist: Home, All Catering Packages, Catering Package Details, About Us, Contact Us, Login, Register, Booking/Quotation Details †, Customer Dashboard, Catering Manager Dashboard, Admin Dashboard, Not Found. | All | Mandatory | Layout → Main Layout & Pages |
| FR-043 | A custom 404 Not Found page is provided. | All | Mandatory | Additional → Error Page |
| FR-044 | A meaningful unauthorised-access page is provided. | All | Mandatory | Additional → Error Page |
| FR-045 | Error pages provide a button to return to the homepage. | All | Mandatory | Additional → Error Page |

### 3.3 Home page

| ID | Expected behaviour | Role | Priority | Source |
|---|---|---|---|---|
| FR-046 | The hero section includes an attractive banner related to catering and event services. | All | Mandatory | Home → Hero |
| FR-047 | The hero has a meaningful heading and description explaining the platform. | All | Mandatory | Home → Hero |
| FR-048 | The hero has a prominent primary CTA, e.g. "Explore Catering Services". | All | Mandatory | Home → Hero |
| FR-049 | The hero has a secondary CTA, e.g. "Become a Catering Partner". | All | Mandatory | Home → Hero |
| FR-050 | The hero uses a visually appealing layout with suitable images. | All | Mandatory | Home → Hero |
| FR-051 | Featured catering packages are loaded dynamically from the backend/database. | All | Mandatory | Home → Featured Packages |
| FR-052 | Each featured package card shows image, name, short description, price per person, minimum guest requirement, catering category and a View Details button. | All | Mandatory | Home → Featured Packages |
| FR-053 | A loading state is displayed while featured packages are being fetched. | All | Mandatory | Home → Featured Packages |
| FR-054 | An appropriate empty state is displayed when no packages are available. | All | Mandatory | Home → Featured Packages |
| FR-055 | A button navigates from the home page to the All Catering Packages page. | All | Mandatory | Home → Featured Packages |
| FR-056 | A "How CaterPro Works" section explains the process in three or four steps: explore packages, submit event requirements, confirm quotation †, enjoy the event. | All | Mandatory | Home → How CaterPro Works |
| FR-057 | How-it-works steps use icons, illustrations or simple animations. | All | Mandatory | Home → How CaterPro Works |
| FR-058 | A Popular Catering Categories section displays categories (e.g. Wedding, Corporate, Birthday Party, Outdoor Event, Family Gathering) in visually consistent cards. | All | Mandatory | Home → Popular Categories |
| FR-059 | A "Why Choose CaterPro?" section highlights: verified catering partners, flexible packages, transparent pricing, easy booking management and secure online payments. | All | Mandatory | Home → Why Choose CaterPro |
| FR-060 | Customer testimonials are displayed dynamically if available. | All | Mandatory | Home → Additional Requirements |
| FR-061 | A CTA section encourages catering businesses to join the platform. | All | Mandatory | Home → Additional Requirements |
| FR-062 | Home page animations use Framer Motion or Motion. | All | Mandatory | Home → Additional Requirements |
| FR-063 | The home page provides smooth scrolling and appropriate hover interactions. | All | Mandatory | Home → Additional Requirements |
| FR-064 | The home page maintains a consistent design throughout. | All | Mandatory | Home → Additional Requirements |

### 3.4 All Catering Packages page — `/packages`

| ID | Expected behaviour | Role | Priority | Source |
|---|---|---|---|---|
| FR-065 | The page displays packages published by Catering Managers in a responsive grid layout. | All | Mandatory | Packages Page |
| FR-066 | Each package card shows image, name, short description, catering category, price per person, minimum guest requirement and a View Details button. | All | Mandatory | Packages Page |

### 3.5 Catering Package Details page — `/packages/[id]`

| ID | Expected behaviour | Role | Priority | Source |
|---|---|---|---|---|
| FR-067 | The page shows the package name and description. | All | Mandatory | Package Details Page |
| FR-068 | The page shows the package images. | All | Mandatory | Package Details Page |
| FR-069 | The page shows the catering category, price per person and minimum guest requirement. | All | Mandatory | Package Details Page |
| FR-070 | The page shows the complete list of included menu items. | All | Mandatory | Package Details Page |
| FR-071 | Each menu item displays its name, description, category and image (if available). | All | Mandatory | Package Details Page |
| FR-072 | The page shows additional package information. | All | Mandatory | Package Details Page |
| FR-073 | The page shows the Catering Manager / business information. | All | Mandatory | Package Details Page |
| FR-074 | The page provides a "Book This Package" button. | Customer | Mandatory | Package Details Page |

---

## 4. Search, Filtering, Sorting and Pagination Requirements

| ID | Expected behaviour | Role | Priority | Source |
|---|---|---|---|---|
| FR-075 | Packages can be searched by package name. | All | Mandatory | Packages Page; Challenge 1 |
| FR-076 | Packages can be filtered by catering category. | All | Mandatory | Packages Page; Challenge 1 |
| FR-077 | Packages can be filtered by price range. | All | Mandatory | Packages Page; Challenge 1 |
| FR-078 | Packages can be sorted by price, Low to High. | All | Mandatory | Packages Page; Challenge 1 |
| FR-079 | Packages can be sorted by price, High to Low. | All | Mandatory | Packages Page; Challenge 1 |
| FR-080 | The total number of available packages is displayed. | All | Mandatory | Packages Page |
| FR-081 | Pagination is implemented. | All | Mandatory | Packages Page; Challenge 1 |
| FR-082 | Users can clear their applied filters. | All | Mandatory | Packages Page |
| FR-083 | Search, filtering, sorting and pagination execute through backend API queries, not by filtering already-loaded frontend data. | System | Mandatory | Challenge 1 |

---

## 5. Customer Dashboard Requirements

Base route: `/dashboard/customer`.

| ID | Expected behaviour | Role | Priority | Source |
|---|---|---|---|---|
| FR-084 | Overview displays: Total Bookings, Pending Requests, Confirmed Bookings, Completed Events and Total Amount Paid. | Customer | Mandatory | Customer Dashboard → A |
| FR-085 | Overview includes a recent bookings section with booking information and current statuses. | Customer | Mandatory | Customer Dashboard → A |
| FR-086 | `/dashboard/customer/packages` displays available catering packages and lets customers explore package details. | Customer | Mandatory | Customer Dashboard → B |
| FR-087 | Customers can navigate from that page to the package details page and submit a booking request. | Customer | Mandatory | Customer Dashboard → B |
| FR-088 | `/dashboard/customer/bookings` displays all bookings submitted by the logged-in customer. | Customer | Mandatory | Customer Dashboard → C |
| FR-089 | The bookings list shows package name, event date, guest count, total amount, payment status and booking status. | Customer | Mandatory | Customer Dashboard → C |
| FR-090 | Customers can view individual booking details. | Customer | Mandatory | Customer Dashboard → C |
| FR-091 | Customers can cancel pending booking requests. | Customer | Mandatory | Customer Dashboard → C |
| FR-092 | Customers can track the progress of confirmed bookings. | Customer | Mandatory | Customer Dashboard → C |
| FR-093 | Customers can make the full payment after the catering service has been completed. | Customer | Mandatory | Customer Dashboard → C |
| FR-094 | Customers can view their payment history. | Customer | Mandatory | Customer Dashboard → C |
| FR-095 | `/dashboard/customer/bookings/[id]` displays: package information, included menu items, event date and location, number of guests, special instructions, price per person, total booking amount, booking status and payment information. | Customer | Mandatory | Customer Dashboard → D |
| FR-096 | From booking details, customers can track booking and event progress | Customer | Mandatory | Customer Dashboard → D |
| FR-097 | From booking details, customers can cancel a booking request **while it is pending**. | Customer | Mandatory | Customer Dashboard → D |
| FR-098 | From booking details, customers can make the full payment **only after** the manager marks the event Completed. | Customer | Mandatory | Customer Dashboard → D |
| FR-099 | `/dashboard/customer/profile` displays customer profile information. | Customer | Mandatory | Customer Dashboard → E |
| FR-100 | Customers can update name, profile image, contact information and basic account information. | Customer | Mandatory | Customer Dashboard → E |

---

## 6. Catering Package Management Requirements

Package creation/update is a Catering Manager capability; category definitions are Admin-managed (§7.4).
Menu items are embedded in packages — never a separate entity or page.

| ID | Expected behaviour | Role | Priority | Source |
|---|---|---|---|---|
| FR-101 | Catering Managers can perform CRUD operations on their **own** catering packages. | Manager | Mandatory | Manager Dashboard → B |
| FR-102 | A package contains: package name, description, catering category, package image, price per person, minimum guest count, included menu items and additional information. | Manager | Mandatory | Manager Dashboard → B → Create |
| FR-103 | Each package has a fixed price per person. | Manager | Mandatory | Payment → Requirements |
| FR-104 | Menu items are created while creating or editing a package, and each package contains its own list of food items. | Manager | Mandatory | Manager Dashboard → B → Menu Creation |
| FR-105 | Each menu item contains: item name, item image (optional), short description and food category (e.g. Main Course, Appetizer, Dessert, Beverage). | Manager | Mandatory | Manager Dashboard → B → Menu Creation |
| FR-106 | Managers can add multiple menu items to a package. | Manager | Mandatory | Manager Dashboard → B → Menu Creation |
| FR-107 | Managers can edit or remove individual menu items within a package. | Manager | Mandatory | Manager Dashboard → B → Menu Creation |
| FR-108 | Menu items are saved as part of the corresponding catering package. | System | Mandatory | Manager Dashboard → B → Menu Creation |
| FR-109 | There is no separate Menu Management page or menu route. | System | Mandatory | Manager Dashboard → B → Menu Creation |
| FR-110 | Managers can list all packages they created, with package information and availability status. | Manager | Mandatory | Manager Dashboard → B → Read |
| FR-111 | Managers can view the complete menu included in each of their packages. | Manager | Mandatory | Manager Dashboard → B → Read |
| FR-112 | Managers can edit package information, including pricing, images and menu items, and add or remove menu items from existing packages. | Manager | Mandatory | Manager Dashboard → B → Update |
| FR-113 | Managers can delete their own packages. | Manager | Mandatory | Manager Dashboard → B → Delete |
| FR-114 | Packages associated with existing bookings are not deleted in a way that affects historical booking records. | System | Mandatory | Manager Dashboard → B → Delete |

---

## 7. Catering Manager Dashboard Requirements

Base route: `/dashboard/manager`.

### 7.1 Overview and revenue

| ID | Expected behaviour | Role | Priority | Source |
|---|---|---|---|---|
| FR-115 | Overview displays: Total Catering Packages, Total Booking Requests, Confirmed Bookings, Completed Events, Total Revenue and Completed Events Awaiting Payment. | Manager | Mandatory | Manager Dashboard → A |
| FR-116 | Payment & Revenue overview distinguishes Total Revenue Received from Successful Transactions. | Manager | Mandatory | Manager Dashboard → A |

### 7.2 Manage booking requests — `/dashboard/manager/bookings`

| ID | Expected behaviour | Role | Priority | Source |
|---|---|---|---|---|
| FR-117 | The page displays booking requests submitted by customers, showing customer name, event type, event date, location, guest count, selected package and total booking amount. | Manager | Mandatory | Manager Dashboard → C |
| FR-118 | Managers can view complete booking details. | Manager | Mandatory | Manager Dashboard → C |
| FR-119 | Managers can accept or reject booking requests based on availability. | Manager | Mandatory | Manager Dashboard → C |
| FR-120 | Managers can see the selected package, including its fixed price and included menu items. | Manager | Mandatory | Manager Dashboard → C |
| FR-121 | Managers **cannot** change the package price for an individual booking. | Manager | Mandatory | Manager Dashboard → C |
| FR-122 | Managers **cannot** send quotations or negotiate prices with customers. | Manager | Mandatory | Manager Dashboard → C |

### 7.3 Manage confirmed events — `/dashboard/manager/events`

| ID | Expected behaviour | Role | Priority | Source |
|---|---|---|---|---|
| FR-123 | The page displays all confirmed catering bookings, including upcoming, ongoing and completed events. | Manager | Mandatory | Manager Dashboard → D |
| FR-124 | Each event shows customer information, event location, date, guest count, selected package and total booking amount. | Manager | Mandatory | Manager Dashboard → D |
| FR-125 | Managers can update event progress through the workflow: **Confirmed → Preparation → In Progress → Completed**. | Manager | Mandatory | Manager Dashboard → D |
| FR-126 | Marking the event **Completed** enables the customer to make the full payment. | Manager | Mandatory | Manager Dashboard → D |
| FR-127 | Managers **cannot** mark a booking as Paid manually; payment status changes only after successful backend payment verification. | Manager | Mandatory | Manager Dashboard → D; E |

### 7.4 Payment & revenue overview — `/dashboard/manager/payments`

| ID | Expected behaviour | Role | Priority | Source |
|---|---|---|---|---|
| FR-128 | The page displays payment records related to the manager's bookings: customer name, payment amount, payment method and transaction status. | Manager | Mandatory | Manager Dashboard → E |
| FR-129 | The page displays total received revenue, pending payments and completed bookings awaiting customer payment. | Manager | Mandatory | Manager Dashboard → E |
| FR-130 | Managers can view individual transaction details. | Manager | Mandatory | Manager Dashboard → E |

### 7.5 Profile management — `/dashboard/manager/profile`

| ID | Expected behaviour | Role | Priority | Source |
|---|---|---|---|---|
| FR-131 | The profile page displays business information and manager profile details. | Manager | Mandatory | Manager Dashboard → F |
| FR-132 | Managers can update business name, description, contact number, address and business image. | Manager | Mandatory | Manager Dashboard → F |
| FR-133 | Managers can update their personal profile information. | Manager | Mandatory | Manager Dashboard → F |

---

## 8. Admin Dashboard Requirements

Base route: `/dashboard/admin`.

### 8.1 Overview

| ID | Expected behaviour | Role | Priority | Source |
|---|---|---|---|---|
| FR-134 | Overview displays: Total Registered Customers, Total Catering Managers, Total Catering Packages, Total Bookings, Total Completed Events and Total Revenue Received. | Admin | Mandatory | Admin Dashboard → A |

### 8.2 Manage catering managers — `/dashboard/admin/managers`

| ID | Expected behaviour | Role | Priority | Source |
|---|---|---|---|---|
| FR-135 | Admin can view all registered catering managers. | Admin | Mandatory | Admin Dashboard → B |
| FR-136 | Admin can add or authorise a catering manager. | Admin | Mandatory | Admin Dashboard → B |
| FR-137 | Admin can view manager details. | Admin | Mandatory | Admin Dashboard → B |
| FR-138 | Admin can activate or deactivate manager accounts. | Admin | Mandatory | Admin Dashboard → B |
| FR-139 | Admin can view the packages and bookings associated with each manager. | Admin | Mandatory | Admin Dashboard → B |

### 8.3 Manage customers — `/dashboard/admin/customers`

| ID | Expected behaviour | Role | Priority | Source |
|---|---|---|---|---|
| FR-140 | Admin can view all registered customers. | Admin | Mandatory | Admin Dashboard → C |
| FR-141 | Admin can change the role of a customer to Admin or Manager. | Admin | Mandatory | Admin Dashboard → C |
| FR-142 | Admin can search customers by name or email. | Admin | Mandatory | Admin Dashboard → C |
| FR-143 | Admin can view individual customer information. | Admin | Mandatory | Admin Dashboard → C |

### 8.4 Manage catering packages — `/dashboard/admin/packages`

| ID | Expected behaviour | Role | Priority | Source |
|---|---|---|---|---|
| FR-144 | Admin can view all catering packages across the platform. | Admin | Mandatory | Admin Dashboard → D |
| FR-145 | Admin can search and filter packages. | Admin | Mandatory | Admin Dashboard → D |
| FR-146 | Admin can view complete package details, including included menu items. | Admin | Mandatory | Admin Dashboard → D |
| FR-147 | Admin can update package information if necessary. | Admin | Mandatory | Admin Dashboard → D |
| FR-148 | Admin can remove inappropriate or misleading packages. | Admin | Mandatory | Admin Dashboard → D |
| FR-149 | Admin can manage package visibility. | Admin | Mandatory | Admin Dashboard → D |

### 8.5 Manage catering categories — `/dashboard/admin/categories`

| ID | Expected behaviour | Role | Priority | Source |
|---|---|---|---|---|
| FR-150 | Admin can perform CRUD operations on catering categories. | Admin | Mandatory | Admin Dashboard → E |
| FR-151 | Each category has a name, description and relevant image or icon. | Admin | Mandatory | Admin Dashboard → E |
| FR-152 | Example categories include Wedding, Corporate, Birthday, Outdoor and Family Event Catering. | Admin | Mandatory | Admin Dashboard → E |

### 8.6 Manage all bookings — `/dashboard/admin/bookings`

| ID | Expected behaviour | Role | Priority | Source |
|---|---|---|---|---|
| FR-153 | Admin can view all bookings across the platform. | Admin | Mandatory | Admin Dashboard → F |
| FR-154 | Admin can search bookings by customer name. | Admin | Mandatory | Admin Dashboard → F |
| FR-155 | Admin can filter bookings by manager, event date, payment status and booking status. | Admin | Mandatory | Admin Dashboard → F |
| FR-156 | Admin can view complete booking details and payment statuses. | Admin | Mandatory | Admin Dashboard → F |
| FR-157 | Admin can handle reported booking issues. § | Admin | Mandatory | Admin Dashboard → F |
| FR-158 | Admin can manage inappropriate or fraudulent booking activities. § | Admin | Mandatory | Admin Dashboard → F |

### 8.7 Manage transactions — `/dashboard/admin/transactions`

| ID | Expected behaviour | Role | Priority | Source |
|---|---|---|---|---|
| FR-159 | Admin can view all payment transactions with customer information, catering manager, amount, payment method and transaction status. | Admin | Mandatory | Admin Dashboard → G |
| FR-160 | Admin can view successful, pending, failed and refunded transactions. | Admin | Mandatory | Admin Dashboard → G |
| FR-161 | Admin can monitor total platform revenue. | Admin | Mandatory | Admin Dashboard → G |
| FR-162 | Admin can view individual transaction details. | Admin | Mandatory | Admin Dashboard → G |
| FR-163 | Admin can identify completed bookings with pending customer payments. | Admin | Mandatory | Admin Dashboard → G |

---

## 9. Booking and Event Management Requirements

| ID | Expected behaviour | Role | Priority | Source |
|---|---|---|---|---|
| FR-164 | A customer submits a booking request by providing event information: event date, location, expected number of guests and special requirements. § | Customer | Mandatory | Overview → Example workflow |
| FR-165 | The booking request records the selected package. | System | Mandatory | Overview → Example workflow; Manager → C |
| FR-166 | Incomplete or invalid booking submissions are prevented; event dates and guest counts are validated. § | System | Mandatory | Additional → Form Validation |
| FR-167 | The backend calculates the total booking amount as `package price per person × guest count` (e.g. 500 BDT × 100 = 50,000 BDT). | System | Mandatory | Customer Dashboard → Total Amount Calculation |
| FR-168 | The frontend cannot manipulate the final booking amount, package price or any payment amount through requests. | System | Mandatory | Customer Dashboard → D; Additional → Form Validation |
| FR-169 | A new booking request is pending until the manager accepts or rejects it. ‡ | System | Mandatory | Overview → Example workflow |
| FR-170 | When the manager accepts a request, the booking becomes **Confirmed**; no payment is required at that stage. | System | Mandatory | Overview → Example workflow |
| FR-171 | A rejected request does not become a confirmed booking. ‡ | System | Mandatory | Manager Dashboard → C |
| FR-172 | A customer may cancel only a pending booking request. ‡ | Customer | Mandatory | Customer Dashboard → C; D |
| FR-173 | Confirmed bookings progress through the event workflow: Confirmed → Preparation → In Progress → Completed. | Manager | Mandatory | Manager Dashboard → D |
| FR-174 | Booking status updates are displayed in the customer dashboard and customers can track event progress. | Customer | Mandatory | Customer Dashboard → C; Additional → Notifications |
| FR-175 | Customers are notified when their booking requests are accepted or rejected. | Customer | Mandatory | Additional → Notifications |
| FR-176 | Customers are notified when a quotation is submitted. † | Customer | Mandatory | Additional → Notifications |
| FR-177 | Customers are notified when payment is successful. | Customer | Mandatory | Additional → Notifications |
| FR-178 | Customers can submit a review for a completed catering service. | Customer | Mandatory | Overview → Example workflow, step 11 |

---

## 10. Payment Requirements

Model: **Pay After Service Completion** — the customer pays the full amount only after the catering
service has been delivered.

### 10.1 Workflow

| ID | Expected behaviour | Role | Priority | Source |
|---|---|---|---|---|
| FR-179 | The system integrates SSLCommerz or Stripe to handle online payments. *(Pending Decision #1)* | System | Mandatory | Payment Integration |
| FR-180 | The manager creates packages with a fixed price per person; the backend calculates the booking total from that price and the guest count. | System | Mandatory | Payment → Workflow 1–3 |
| FR-181 | Confirming a booking requires no payment; preparation and delivery follow. | System | Mandatory | Payment → Workflow 4–6 |
| FR-182 | After completing the event, the manager marks the booking Completed, which unlocks the customer's payment option. | Manager / System | Mandatory | Payment → Workflow 7–8 |
| FR-183 | The customer pays the full booking amount through the payment gateway. | Customer | Mandatory | Payment → Workflow 9 |
| FR-184 | The backend validates the payment response and, after successful verification, updates the payment status to **Paid**. | System | Mandatory | Payment → Workflow 10–11 |

### 10.2 Payment rules

| ID | Expected behaviour | Role | Priority | Source |
|---|---|---|---|---|
| FR-185 | Customers pay the full booking amount in a single transaction. | Customer | Mandatory | Payment → Requirements |
| FR-186 | Payment is available only after the booking status becomes Completed. | System | Mandatory | Payment → Requirements |
| FR-187 | Transaction information is stored in the database. | System | Mandatory | Payment → Requirements |
| FR-188 | A unique transaction ID is generated for every payment. | System | Mandatory | Payment → Requirements |
| FR-189 | Payment statuses include **Pending, Paid, Failed and Refunded**. ‡ | System | Mandatory | Payment → Requirements |
| FR-190 | Duplicate payment processing for the same booking is prevented. | System | Mandatory | Payment → Requirements; Security |
| FR-191 | Payment responses are verified on the backend. | System | Mandatory | Payment → Requirements |
| FR-192 | Payment status is updated only after successful server-side verification. | System | Mandatory | Payment → Requirements |
| FR-193 | Payment history is displayed in the customer and manager dashboards. | Customer / Manager | Mandatory | Payment → Requirements |
| FR-194 | Admin can monitor all transactions. | Admin | Mandatory | Payment → Requirements |
| FR-195 | A completed booking with an unpaid balance remains identifiable as **Awaiting Payment**. | System | Mandatory | Payment → Requirements |

### 10.3 Payment security

| ID | Expected behaviour | Role | Priority | Source |
|---|---|---|---|---|
| FR-196 | The backend retrieves the package price from the database and calculates the total amount; customers cannot manipulate price or total from the frontend. | System | Mandatory | Payment → Important Security Requirements |
| FR-197 | Customers cannot initiate payment for bookings that are not Completed. | System | Mandatory | Payment → Important Security Requirements |
| FR-198 | Payment status is never set manually by a manager or admin; only verified gateway confirmation produces Paid. | System | Mandatory | Payment → Important Security Requirements |
| FR-199 | Multiple successful payments against the same booking are prevented. | System | Mandatory | Payment → Important Security Requirements |

---

## 11. AI Catering Assistant Requirements (Mandatory)

The assignment marks AI integration as **Mandatory**. The assistant is named **CaterPro Assistant**.

| ID | Expected behaviour | Role | Priority | Source |
|---|---|---|---|---|
| FR-200 | An AI-powered chatbot named **CaterPro Assistant** is available to help customers understand catering packages and choose suitable options for their events. | Customer | Mandatory | AI Integration |
| FR-201 | Customers can describe their event type, estimated guest count, budget and food preferences to the assistant. | Customer | Mandatory | AI → Required Features |
| FR-202 | The assistant suggests suitable catering packages based on the available platform data. | System | Mandatory | AI → Required Features |
| FR-203 | The assistant helps customers understand package contents and pricing. | System | Mandatory | AI → Required Features |
| FR-204 | The assistant can suggest suitable menu combinations based on customer preferences. | System | Mandatory | AI → Required Features |
| FR-205 | The assistant can answer frequently asked questions about booking and payment procedures. | System | Mandatory | AI → Required Features |
| FR-206 | The assistant provides relevant information about the platform's services. | System | Mandatory | AI → Required Features |
| FR-207 | Recommendations are based on actual available package information whenever packages are recommended. | System | Mandatory | AI → AI Requirements |
| FR-208 | The assistant must not invent package prices or availability. | System | Mandatory | AI → AI Requirements |
| FR-209 | Gemini API or another suitable AI provider is integrated. *(Pending Decision #2)* | System | Mandatory | AI → AI Requirements |
| FR-210 | AI API keys remain secure on the backend. | System | Mandatory | AI → AI Requirements |
| FR-211 | The frontend provides a conversational chat interface. | Customer | Mandatory | AI → AI Requirements |
| FR-212 | Loading indicators are displayed while AI responses are being generated. | Customer | Mandatory | AI → AI Requirements |
| FR-213 | API errors from the AI service are handled gracefully. | System | Mandatory | AI → AI Requirements |

---

## 12. Advanced Booking Analytics and Aggregation Requirements

| ID | Expected behaviour | Role | Priority | Source |
|---|---|---|---|---|
| FR-214 | The system calculates total bookings for each catering manager. | Manager / Admin | Mandatory | Challenge 3 |
| FR-215 | The system calculates monthly revenue. | Manager / Admin | Mandatory | Challenge 3 |
| FR-216 | The system calculates the distribution of booking statuses. | Manager / Admin | Mandatory | Challenge 3 |
| FR-217 | The system displays the most popular catering packages. | Manager / Admin | Mandatory | Challenge 3 |
| FR-218 | The system generates platform-wide statistics for the Admin dashboard. | Admin | Mandatory | Challenge 3 |
| FR-219 | The system displays completed bookings awaiting payment. | Manager / Admin | Mandatory | Challenge 3 |
| FR-220 | These statistics are produced by MongoDB aggregation pipelines on the backend, not by calculations on the frontend. | System | Mandatory | Challenge 3 |

---

## 13. Non-Functional Requirements

### 13.1 Visual design and UI quality

| ID | Expected behaviour | Role | Priority | Source |
|---|---|---|---|---|
| NFR-001 | The design is professional and attractive to recruiters, with proper colour contrast, alignment, spacing and consistency. | All | Mandatory | 100% Marks checklist |
| NFR-002 | The website has a unique visual identity and is not generic. | All | Mandatory | 100% Marks checklist; UI Design Requirements |
| NFR-003 | The project is not similar to any project from previous modules, conceptual sessions or assignments (similarity scores 0). | All | Mandatory | 100% Marks checklist |
| NFR-004 | A professional colour palette suitable for a catering and food-service platform is used. | All | Mandatory | UI Design Requirements |
| NFR-005 | Typography and spacing are consistent across the website. | All | Mandatory | UI Design Requirements |
| NFR-006 | The same button styles are used throughout the website. | All | Mandatory | UI Design Requirements |
| NFR-007 | Navbar logo and headings maintain consistent styles. | All | Mandatory | UI Design Requirements |
| NFR-008 | Grid layouts use equal image dimensions. | All | Mandatory | UI Design Requirements |
| NFR-009 | Cards are equal in height and width, especially package and menu cards. | All | Mandatory | UI Design Requirements |
| NFR-010 | High-quality images relevant to catering, food and events are used. | All | Mandatory | UI Design Requirements |
| NFR-011 | Excessive gradients, unnecessary animations and cluttered layouts are avoided. | All | Mandatory | UI Design Requirements |
| NFR-012 | Border radius, shadows and spacing are consistent. | All | Mandatory | UI Design Requirements |
| NFR-013 | Appropriate hover effects and interaction feedback are provided. | All | Mandatory | UI Design Requirements |
| NFR-014 | The new **X** logo is used instead of the old Twitter bird. | All | Mandatory | UI Design Requirements |

### 13.2 Responsive design

| ID | Expected behaviour | Role | Priority | Source |
|---|---|---|---|---|
| NFR-015 | The website works on mobile, tablet and desktop devices. | All | Mandatory | Additional → Responsive Design |
| NFR-016 | Dashboard tables remain usable on smaller screens. | All | Mandatory | Additional → Responsive Design |
| NFR-017 | Forms, cards, charts and navigation adapt to different screen sizes. | All | Mandatory | Additional → Responsive Design |
| NFR-018 | All pages are responsive. | All | Mandatory | UI Design Requirements |

### 13.3 Dashboard UI

| ID | Expected behaviour | Role | Priority | Source |
|---|---|---|---|---|
| NFR-019 | Dashboards provide a responsive sidebar and navigation. | All | Mandatory | Dashboard UI Requirements |
| NFR-020 | A consistent colour theme is used across all dashboards. | All | Mandatory | Dashboard UI Requirements |
| NFR-021 | The dashboard layout is full-width. | All | Mandatory | Dashboard UI Requirements |
| NFR-022 | Charts and graphs are used for data visualisation. | All | Mandatory | Dashboard UI Requirements |
| NFR-023 | Dashboards include a user profile section. | All | Mandatory | Dashboard UI Requirements |
| NFR-024 | Table and card designs are consistent across dashboards. | All | Mandatory | Dashboard UI Requirements |
| NFR-025 | Search and filter sections are present where applicable. | All | Mandatory | Dashboard UI Requirements |
| NFR-026 | Proper empty states and loading states are present in dashboards. | All | Mandatory | Dashboard UI Requirements |
| NFR-027 | Confirmation dialogs are shown for important actions such as deleting packages or cancelling bookings. | All | Mandatory | Dashboard UI Requirements |

### 13.4 Loading, errors, validation and notifications

| ID | Expected behaviour | Role | Priority | Source |
|---|---|---|---|---|
| NFR-028 | A loading spinner or skeleton loader is shown while fetching data. | All | Mandatory | Additional → Loading Page |
| NFR-029 | Loading states are displayed during authentication and form submissions. | All | Mandatory | Additional → Loading Page |
| NFR-030 | Blank pages are avoided while data is loading. | All | Mandatory | Additional → Loading Page |
| NFR-031 | Suitable loading feedback is provided during payment processing. | All | Mandatory | Additional → Loading Page |
| NFR-032 | User-friendly error messages are shown when API requests fail. | All | Mandatory | Additional → Error Page |
| NFR-033 | Unexpected server errors are handled gracefully. | All | Mandatory | Additional → Error Page |
| NFR-034 | All forms are validated on both frontend and backend, with meaningful validation messages. | All | Mandatory | Additional → Form Validation |
| NFR-035 | Toast notifications are displayed for successful and failed operations. | All | Mandatory | Additional → Notifications |

### 13.5 Security and data integrity

| ID | Expected behaviour | Role | Priority | Source |
|---|---|---|---|---|
| NFR-036 | Frontend configuration keys are secured using environment variables. | System | Mandatory | 100% Marks checklist |
| NFR-037 | MongoDB credentials are secured using environment variables. | System | Mandatory | 100% Marks checklist |
| NFR-038 | Authentication and authorisation work correctly in production. | System | Mandatory | Deployment Guideline |
| NFR-039 | The backend must accept no monetary value, role or status that the client is not entitled to set. | System | Mandatory | Payment → Security; Auth → Registration |

### 13.6 Deployment and production readiness

| ID | Expected behaviour | Role | Priority | Source |
|---|---|---|---|---|
| NFR-040 | The server works correctly in production without CORS, 404 or 504 errors. | System | Mandatory | Deployment Guideline |
| NFR-041 | The live link works correctly and shows no errors when landing on the website. | System | Mandatory | Deployment Guideline |
| NFR-042 | Refreshing any route does not result in an error. | System | Mandatory | Deployment Guideline |
| NFR-043 | Logged-in users are not redirected to the login page when refreshing a private route. | System | Mandatory | Deployment Guideline |
| NFR-044 | Payment functionality works correctly in the deployed environment. | System | Mandatory | Deployment Guideline |

### 13.7 Repository and documentation deliverables

| ID | Expected behaviour | Role | Priority | Source |
|---|---|---|---|---|
| NFR-045 | At least 20 meaningful commits exist on the client side. | System | Mandatory | 100% Marks checklist |
| NFR-046 | At least 12 meaningful commits exist on the server side. | System | Mandatory | 100% Marks checklist |
| NFR-047 | Commit messages are descriptive. | System | Mandatory | 100% Marks checklist |
| NFR-048 | The README contains the project name, purpose, live URL, key features and npm packages used. | System | Mandatory | 100% Marks checklist |

---

## 14. Restrictions (Must-Not Rules)

Every restriction is enforced by the functional requirements listed. If an implementation suggestion
appears to conflict with one of these, the restriction wins.

| ID | The system must not… | Enforced by | Source |
|---|---|---|---|
| RST-001 | implement quotations, negotiation, advance payment or partial payment. | FR-121, FR-122, FR-185 | Payment → Requirements |
| RST-002 | provide a separate Menu Management page, menu route or independent menu entity. | FR-104, FR-108, FR-109 | Manager Dashboard → B |
| RST-003 | allow any user to self-assign the Manager or Admin role. | FR-003, FR-004 | Auth → Registration |
| RST-004 | allow a manager (or anyone) to mark a booking as Paid manually. | FR-127, FR-192, FR-198 | Manager Dashboard → D; Payment → Security |
| RST-005 | trust or accept a price, total or payment amount supplied by the frontend. | FR-167, FR-168, FR-196 | Customer → D; Payment → Security |
| RST-006 | allow payment to be initiated before the booking is Completed. | FR-098, FR-186, FR-197 | Payment → Requirements; Security |
| RST-007 | allow more than one successful payment against a booking. | FR-190, FR-199 | Payment → Requirements; Security |
| RST-008 | allow a manager to change the package price for an individual booking. | FR-121 | Manager Dashboard → C |
| RST-009 | delete a package in a way that affects historical booking records. | FR-114 | Manager Dashboard → B |
| RST-010 | allow the AI assistant to invent package prices or availability. | FR-207, FR-208 | AI → AI Requirements |
| RST-011 | give the newsletter form any backend behaviour. | FR-041 | Layout → Footer |
| RST-012 | reuse a design from a previous module, session or assignment. | NFR-003 | 100% Marks checklist |
| RST-013 | expose AI keys or other secrets to the browser. | FR-210, NFR-036, NFR-037 | AI → AI Requirements; 100% Marks checklist |
| RST-014 | allow a customer to cancel a booking that is no longer pending. | FR-097, FR-172 | Customer → C; D |

---

## 15. Submission Requirements

| ID | Deliverable | Priority | Source |
|---|---|---|---|
| SUB-001 | Admin email and Admin password for the deployed application. | Mandatory | What to Submit |
| SUB-002 | Live site link. | Mandatory | What to Submit |
| SUB-003 | GitHub repository link for the server. | Mandatory | What to Submit |
| SUB-004 | GitHub repository link for the client. | Mandatory | What to Submit |
| SUB-005 | README with project name, purpose, live URL, key features and npm packages. | Mandatory | 100% Marks checklist |
| SUB-006 | Commit history meeting the 20 client / 12 server minimum with descriptive messages. | Mandatory | 100% Marks checklist |
| SUB-007 | Working production deployment with functioning auth, authorisation and payment. | Mandatory | Deployment Guideline |

The assignment also lists design-resource websites (Uiverse, Codecanyon, Themeforest, etc.). These are
**inspiration resources only** and carry no requirement.

---

## 16. Assignment Optional Requirements (Out of Current Scope)

Listed in the assignment's "Optional Requirement Guidelines". None is part of the current scope; each
would be considered only after mandatory requirements are met and only if explicitly chosen.

| ID | Possible enhancement | Priority | Source |
|---|---|---|---|
| OPT-001 | PDF Quotation Generation — customers download approved catering quotations as PDF documents. | Optional | Optional Requirement Guidelines |
| OPT-002 | Email Notifications — on booking request submission, quotation, or payment completion. | Optional | Optional Requirement Guidelines |
| OPT-003 | Wishlist — customers save favourite packages for later. | Optional | Optional Requirement Guidelines |
| OPT-004 | Event Calendar — managers see upcoming confirmed events and schedules in a calendar. | Optional | Optional Requirement Guidelines |

---

## 17. Traceability Summary

| Document section | Requirement IDs |
|---|---|
| User roles and permissions | FR-001 – FR-012 |
| Authentication | FR-013 – FR-029 |
| Public website (navbar, footer, pages, home, packages, package details) | FR-030 – FR-074 |
| Search, filtering, sorting, pagination | FR-075 – FR-083 |
| Customer dashboard | FR-084 – FR-100 |
| Package management (with embedded menus) | FR-101 – FR-114 |
| Manager dashboard | FR-115 – FR-133 |
| Admin dashboard | FR-134 – FR-163 |
| Booking and event management | FR-164 – FR-178 |
| Payment | FR-179 – FR-199 |
| AI assistant | FR-200 – FR-213 |
| Advanced analytics (Challenge 3) | FR-214 – FR-220 |
| Non-functional (design, responsive, dashboard UI, loading/errors, security, deployment, repo) | NFR-001 – NFR-048 |
| Restrictions | RST-001 – RST-014 |
| Submission | SUB-001 – SUB-007 |
| Optional | OPT-001 – OPT-004 |

---

## 18. Ambiguities and Open Decisions in the Source

These are not resolved here. Each maps to a Pending Decision in `AGENTS.md` §13.

| Marker | Where it appears | Issue | AGENTS.md ref |
|---|---|---|---|
| † | FR-042, FR-056, FR-176, OPT-001 | The assignment forbids quotations and negotiation but names a "Booking/Quotation Details Page", a "confirm your quotation" step, a "quotation submitted" notification and optional PDF quotation export. Working reading: "quotation" = the system-calculated booking amount summary. | #3 |
| ‡ | FR-169, FR-171, FR-172, FR-189 | Status names `Pending`, `Rejected`, `Cancelled` and `Refunded` are implied by the wording but not defined as a status enum; no refund actor or process is described. | #8 (refund) |
| § | FR-157, FR-158, FR-164, FR-166 | "Event type" values are not enumerated; "reported booking issues" has no reporting model; the exact event-date and guest-count validation rules (e.g. minimum guest count) are not stated. | #9, #10, #14 |

Additional gaps recorded in `AGENTS.md` §13 that affect requirements: manager onboarding mechanism (#5),
admin profile page (#6), image storage (#7), featured-package selection rule (#11), charts library (#12),
package deletion strategy (#13), and the payment/AI provider choices (#1, #2).
