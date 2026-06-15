---

# BMS Institute of Technology & Management
*(Accredited by National Assessment & Accreditation Council (NAAC))*
Doddaballapura Main Road, Avalahalli, Yelahanka, Bengaluru-560119.

*Affiliated to*

**Visvesvaraya Technological University**
Belagavi, Karnataka, India

---

## DEPARTMENT OF COMPUTER SCIENCE AND ENGINEERING

### BCS456F – Introduction To Java

**2025 – 2026, Even Semester**

*under the guidance of*

**Mrs. Durgadevi**
Assistant Professor

*Submitted by*

**Jayanth M – 1BY24CB025**

B.E. CSE

### DEPARTMENT OF COMPUTER SCIENCE AND ENGINEERING

---

*P a g e  | 1*

---

## Department of CSE

---

## 1.  PROBLEM IDENTIFICATION

Train ticket reservation in India has become an increasingly complex process due to the
enormous volume of passengers, the large number of train routes, and the dependency on
centralized portals like IRCTC. Traditional reservation systems are often difficult to navigate,
slow to respond during high-traffic periods, and do not provide real-time availability or live
train tracking in a unified, user-friendly interface.

Passengers frequently face challenges such as inability to quickly check train availability
between stations, lack of a visual seat selection experience, no consolidated view of their
booking history, and difficulty in checking live train running status and PNR status in one
place. Additionally, railway administrators lack a simple dashboard to monitor booking
statistics and revenue trends.

The **RailEase Indian Railway Reservation System** was developed to address these issues
by providing a modern, web-based solution that integrates real-time Indian Railways data,
a complete booking workflow, and an administrative dashboard into a single platform.

### Problems Identified

- Difficulty in quickly finding trains between two stations with real-time availability.

- No visual, interactive seat selection experience for passengers.

- Lack of a centralized, user-friendly interface for PNR status and live train tracking.

- Absence of a consolidated booking history for registered users.

- Manual and error-prone passenger data entry during the reservation process.

- No unified admin panel for monitoring booking activity and revenue.

- Dependency on API rate limits causing search failures during peak demand.

---

*P a g e  | 2*

---

## Department of CSE

---

## 2.  OBJECTIVES

The primary goal of the RailEase project is to develop a full-featured railway reservation web
application using modern web technologies integrated with live Indian Railways data. The
system aims to automate the end-to-end ticket booking process and provide real-time
information to passengers in an intuitive interface.

The project also serves as a practical implementation of concepts learned in the Introduction
to Java course, including Object-Oriented Programming principles, layered system design,
client-server architecture, database connectivity, RESTful API integration, and session
management.

### Primary Objectives

- Develop a responsive web application using HTML5, CSS3, and Vanilla JavaScript.

- Integrate the Indian Railways IRCTC RapidAPI to fetch real-time train data.

- Implement a complete booking workflow: Search → Seats → Passengers → Payment → Ticket.

- Store booking records and user profiles in Supabase (PostgreSQL) cloud database.

- Provide live train running status and PNR status lookup functionality.

- Build a secure authentication system with login, registration, and session management.

### Secondary Objectives

- Implement an IRCTC-style station autocomplete dropdown for improved usability.

- Add a server-side train search cache to handle API rate limits gracefully.

- Provide a visual, coach-layout-style seat selection interface.

- Build an Admin Dashboard with booking statistics, revenue charts, and API health monitor.

- Deploy the application on Vercel for public live access.

- Demonstrate practical use of cloud database (Supabase), REST APIs, and modern web design.

---

*P a g e  | 3*

---

## Department of CSE

---

## 3.  SYSTEM ANALYSIS

System analysis is an important stage in software development that involves understanding
user requirements and designing a suitable solution. Before implementing RailEase, the
requirements for an end-to-end railway reservation system were studied to identify the key
functional modules and their interactions.

The analysis revealed that passengers need a seamless multi-step booking flow while
administrators require aggregated data insights. Therefore, the proposed system was
designed with a modular page-based architecture where each page handles a distinct step in
the user journey.

### Functional Requirements

The following functionalities are provided by the system:

1.  User Registration and Login (Supabase Authentication)
2.  Train Search Between Stations (Live API with DB Cache)
3.  Live Train Running Status with Auto-Refresh
4.  PNR Status Lookup
5.  Train Schedule and Route Display
6.  Visual Seat Selection (Coach Layout)
7.  Passenger Details Entry (up to 6 passengers)
8.  Payment Processing with Fare Breakdown and Promo Codes
9.  Printable E-Ticket Generation
10. My Bookings — View, Cancel, and Manage Reservations
11. Admin Dashboard — Statistics, Charts, and API Health

### Non-Functional Requirements

**Performance**

The application should respond to user interactions quickly. Train search results are cached
in the Supabase database to minimize API calls and serve results in under one second for
cached routes.

**Reliability**

All booking records should be stored accurately in the cloud database and remain accessible
whenever required. The system gracefully falls back to cached data if the live API is
unavailable.

**Security**

Only authenticated users should be allowed to book tickets or view their booking history.
Admin dashboard access is restricted to admin-role accounts. Supabase Row Level Security
(RLS) policies enforce data isolation between users.

---

*P a g e  | 4*

---

## Department of CSE

**Usability**

The web interface provides an IRCTC-style station autocomplete dropdown, a visual seat
layout, and a step-by-step booking flow that is intuitive and easy to navigate. The
application is fully responsive and works on mobile, tablet, and desktop.

---

## 4.  SYSTEM DESIGN

The system design phase focuses on defining the overall structure of the application and
identifying the interaction between different modules. RailEase follows a layered,
page-based web architecture that separates the user interface, business logic, API
integration, and database operations. This modular design improves maintainability and
scalability.

### Architecture

```
User (Browser)
      ↓
HTML Pages (index, search, seats, passenger, payment, ticket, pnr, bookings, admin)
      ↓
JavaScript Modules (app.js, auth.js, booking.js, api.js, ui.js)
      ↓
RapidAPI (irctc1.p.rapidapi.com) ←→ Supabase (PostgreSQL Cloud DB)
      ↓
Vercel (Hosting / CDN)
```

The user interacts with HTML pages rendered in the browser. User actions are handled by
JavaScript modules which communicate with the Indian Railways RapidAPI for live data and
with the Supabase database for user accounts, bookings, and cache. This architecture
ensures a clear separation of responsibilities and allows the application to function in
offline/demo mode when the API is unavailable.

### Modules

**Authentication Module (auth.js)**

This module handles user registration, login, logout, session persistence via localStorage,
and role-based access control (user vs. admin). It integrates with Supabase Auth for secure
credential management and email confirmation.

**Train Search Module (app.js – initSearch)**

This module renders the train search form with IRCTC-style station autocomplete, submits
search queries to the API layer, and displays results. It reads from the Supabase train cache
first to minimize API usage and handles API rate-limit failures gracefully.

**Booking Flow Module (booking.js)**

This module manages the multi-step booking state machine across pages using
sessionStorage. It orchestrates the sequence: Seat Selection → Passenger Details →
Payment → Confirmation, and persists the completed booking to Supabase.

**Seat Selection Module (app.js – initSeats)**

This module renders a visual coach layout with color-coded berth availability. Users can
select individual seats/berths from the coach diagram, and the module calculates the
applicable fare per seat.

---

*P a g e  | 5*

---

## Department of CSE

**Live Status Module (app.js – initLiveStatus)**

This module fetches the real-time running status of a train from the IRCTC API, displays
the current station, delay information, and the full upcoming station list. It supports
auto-refresh every 60 seconds.

**PNR Status Module (app.js – initPNR)**

This module accepts a 10-digit PNR number and looks up the booking record in the Supabase
database, displaying passenger-wise confirmation status.

**Admin Dashboard Module (app.js – initAdmin)**

This module is accessible only to admin-role users. It displays booking counts, total
revenue, registered user count, and API health status. It renders interactive Chart.js bar,
line, and doughnut charts for booking trends and revenue breakdowns.

**Database Module (api.js – DB object)**

This module initializes the Supabase JavaScript client and exposes all database operations:
user sign-up/sign-in, saving bookings, passengers, and payments, fetching user bookings,
PNR lookup, and train search cache read/write.

### Database Design

The Supabase PostgreSQL database contains the following tables:

| Table         | Key Columns                                                    |
|---------------|----------------------------------------------------------------|
| `users`       | id (UUID), name, email, phone, dob, role                      |
| `bookings`    | id, user_id, pnr, train_no, train_name, journey_date, from_stn, to_stn, class, quota, status, total_fare |
| `passengers`  | id, booking_id, name, age, gender, berth_pref, seat_no, status |
| `payments`    | id, booking_id, amount, method, transaction_id, status         |
| `train_cache` | from_stn, to_stn, date, results (JSONB), created_at            |

---

*P a g e  | 6*

---

## Department of CSE

---

## 5.  IMPLEMENTATION

The implementation phase involved developing the multi-page web application, integrating
the Indian Railways RapidAPI, connecting to the Supabase PostgreSQL database, and
implementing all required features using HTML5, CSS3, and Vanilla JavaScript.

The project follows a consistent code organization pattern where each HTML page includes
a shared stylesheet (`styles.css`) and a set of JavaScript modules loaded in dependency
order: `supabase-js` → `config.js` → `api.js` → `ui.js` → `auth.js` → `booking.js` → `app.js`.

**Key Implementation Highlights**

- **Station Autocomplete:** A fuzzy-filtered dropdown list of 40 major Indian stations
  is implemented in `ui.js`, providing an IRCTC-style search experience that activates
  on any input text event.

- **Train Search Caching:** Search results from the IRCTC API are stored in the Supabase
  `train_cache` table using an upsert on `(from_stn, to_stn, date)`. Subsequent searches
  for the same route are served from the cache, bypassing the API rate limit.

- **Booking State Machine:** The `Booking` object in `booking.js` uses `sessionStorage`
  to persist the booking state across pages. Each step (seats, passengers, payment)
  merges new data into the existing state, ensuring no data loss on page navigation.

- **Visual Seat Layout:** The seat selection page renders an interactive train coach diagram
  using CSS Grid, with color-coded availability indicators (available, booked, selected).
  Clicking a seat toggles its selection state and updates the fare total.

- **Fare Calculation:** The payment page computes the final fare as:
  `Total = Base Fare + 5% GST + ₹30 Service Charge + (Optional ₹45 Insurance) - Promo Discount`

- **Admin Charts:** The admin dashboard uses Chart.js 4 to render a weekly bookings bar
  chart, a revenue-by-class doughnut chart, and a popular routes horizontal bar chart,
  all populated from live Supabase data.

- **Deployment:** The application was deployed to Vercel using the Vercel CLI
  (`npx vercel --prod`). The `vercel.json` configuration file maps all HTML pages as
  clean routes and sets correct cache headers for static assets.

The application consists of 12 HTML pages and 5 JavaScript modules that work together to
provide a complete railway reservation experience. Each module was developed and tested
independently before being integrated into the final system.

---

*P a g e  | 7*

---

## Department of CSE

---

## 6.  RESULTS AND ANALYSIS

The RailEase Indian Railway Reservation System was successfully developed, tested, and
deployed. The application is live at **https://railease-one.vercel.app** and is accessible
from any device with a modern browser.

The system successfully connects to the Supabase database and performs all booking
operations. The IRCTC RapidAPI integration retrieves real-time train schedules and live
status data. The train search cache mechanism was validated to serve results within
milliseconds for previously searched routes, significantly reducing API rate-limit errors.

The complete 5-step booking workflow — Search → Select Seats → Add Passengers →
Payment → Printable Ticket — was tested end-to-end and produces accurate PNR numbers,
fare calculations, and confirmation records stored in the database.

The Admin Dashboard successfully renders booking statistics, revenue charts, and API
health status for admin-role users. Role-based access control correctly restricts the admin
panel from regular users.

**System Improvements Over Traditional Methods**

The developed system significantly improves the railway booking experience compared to
manual or legacy systems. By providing real-time data, visual seat selection, and instant
PNR confirmation, the application reduces booking time and eliminates manual errors.

The use of Supabase as a cloud database allows booking records to be stored securely and
accessed from any location. The modular JavaScript architecture makes it straightforward
to add new features or extend existing functionality.

**Challenges Encountered**

Although the system successfully meets all its objectives, certain challenges were
encountered during development:

- **API Rate Limiting:** The RapidAPI IRCTC endpoint enforces a monthly request quota.
  This was resolved by implementing a Supabase-backed cache layer that pre-seeds
  common route data and serves cached results when the quota is reached.

- **Email Confirmation:** Supabase Auth requires email confirmation for new user
  registrations by default, which caused a session mismatch on the first login. This was
  resolved by updating the registration flow to detect `data.session === null` and prompt
  users to confirm their email before proceeding.

- **Navbar State Synchronization:** The navbar's login/logout state is rendered as static
  HTML at page load time. A fix was implemented in `getNavHTML()` to check both
  `Auth.isLoggedIn()` and the stored user object before deciding which UI to render.

These challenges provided valuable learning opportunities in API design, client-server
authentication flows, and state management in multi-page web applications.

---

*P a g e  | 8*

---

## Department of CSE

---

## 7.  CONCLUSION

The RailEase Indian Railway Reservation System successfully demonstrates the practical
application of web technologies — HTML5, CSS3, Vanilla JavaScript, RESTful API integration,
and PostgreSQL cloud database — to solve a real-world problem in railway ticket
management.

The project achieves all its primary and secondary objectives: a fully functional, responsive,
and live-deployed railway reservation system with real-time data, a complete booking
workflow, secure authentication, and an administrative dashboard.

The experience of building RailEase reinforced core programming concepts including modular
code organization, asynchronous JavaScript (async/await), event-driven programming, HTTP
API communication, and relational database design with Row Level Security — concepts
that parallel Object-Oriented Programming principles taught in the Introduction to Java course.

The system is live at **https://railease-one.vercel.app** and can be accessed using the demo
credentials below:

| Role  | Email                | Password    |
|-------|----------------------|-------------|
| User  | user@railease.in     | password123 |
| Admin | admin@railease.in    | admin123    |

---

*P a g e  | 9*

---

*Built for BCS456F — Introduction to Java | BMS Institute of Technology & Management, Bengaluru*
