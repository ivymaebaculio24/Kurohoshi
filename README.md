# BangkaTanaw: Pump Boat Passenger Manifest System

**Developer:** Ivy Mae Baculio  
**Section:** BSIT-3C

## About the Project

BangkaTanaw is a web-based system designed to help pump boat operators in Bagong Tanaw and its island barangays manage passenger information and organize boat trips.

It replaces handwritten passenger lists with digital records, prevents boats from exceeding passenger capacity, and allows Port Officers to review and approve passenger manifests before departure.

## Objectives

- Digitize passenger manifest records.
- Organize boat and trip information.
- Prevent passenger overcapacity.
- Ensure Port Officer approval before departure.
- Improve passenger record management.

## System Features

### 1. User Authentication
- Secure login and logout.
- Role-based access for Boat Operators and Port Officers.

### 2. Boat Management
- Add, view, edit, and delete boat records.
- Manage boat names, registration numbers, and passenger capacities.

### 3. Trip Management
- Create, view, edit, and delete trips.
- Manage departure schedules, origins, and destinations.
- Track trip statuses.

### 4. Passenger Management
- Add, view, edit, and delete passenger records.
- Search passenger information.
- Filter passengers by trip.
- Pagination for passenger records.

### 5. Passenger Capacity Validation
- Check passenger numbers against the boat's maximum capacity.
- Prevent adding passengers beyond the allowed limit.

### 6. Manifest Approval and Trip Cancellation
- Port Officers can approve passenger manifests.
- Trips must be approved before departure.
- Port Officers can cancel trips due to bad weather.

### 7. Trip Departure
- Boat Operators can mark approved trips as departed.
- Trips cannot depart without Port Officer approval.

## User Roles

| Role | Responsibilities |
|---|---|
| Boat Operator | Manage assigned boats, trips, and passenger records. |
| Port Officer | View all boats, trips, and passenger manifests; approve manifests and cancel trips. |

## Technologies Used

- React.js
- Vite
- JavaScript
- HTML
- CSS
- PHP
- MySQL
- XAMPP
- Git and GitHub

## Database Tables

| Table | Description |
|---|---|
| users | Stores user accounts and roles. |
| boats | Stores boat information and passenger capacity. |
| trips | Stores trip schedules, routes, and statuses. |
| passengers | Stores passenger manifest information. |

## Installation and Setup

### Requirements
- XAMPP
- Node.js and npm
- Git
- Web browser

### Step 1: Clone the Repository

```bash
git clone https://github.com/mit-adrian/it304-3c-baculio-ivy-mae.git
cd it304-3c-baculio-ivy-mae
```

### Step 2: Start XAMPP

Start Apache and MySQL using the XAMPP Control Panel.

### Step 3: Set Up the Database

1. Open `http://localhost/phpmyadmin`.
2. Create a database named `bangkatanaw`.
3. Import the project's `database.sql` file.

### Step 4: Configure the PHP API

Configure your local database connection in `api/config.local.php`.

Do not upload local database credentials to GitHub.

### Step 5: Install Frontend Dependencies

Open a terminal inside the project folder and run:

```bash
cd frontend
npm install
```

### Step 6: Run the Application

```bash
npm run dev
```

Open the local URL displayed in your terminal, usually:

`http://localhost:5173`

### Step 7: Check the API

Open:

`http://localhost/it304-3c-baculio-ivy-mae/api/health.php`

Verify that the database connection is working.

## Project Structure

```text
it304-3c-baculio-ivy-mae/
├── api/
├── database.sql
├── frontend/
│   └── src/
├── PROJECT.md
├── README.md
└── STUDENT-GUIDE.md
```

## Developer

**Ivy Mae Baculio**  
Bachelor of Science in Information Technology  
BSIT-3C
