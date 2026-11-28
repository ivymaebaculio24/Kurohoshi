
## My system: BangkaTanaw: Pump Boat Passenger Manifest

**Developer:** Ivy Mae Baculio (BSIT-3C)

### The problem in my own words

Pump boat operators in Bagong Tanaw and its island barangays use handwritten passenger lists to record people traveling on their boats. Sometimes passenger information is incomplete, and some boats carry more passengers than their allowed capacity. BangkaTanaw will help operators manage passenger records, organize trips, and prevent boats from exceeding their passenger limits.

### Branch and deployment information

| Branch | Goes live at | Who controls it |
|---|---|---|
| `dev` | **Staging**: `https://SUBDOMAIN-dev.aws-deployhost.online` | You. Push anytime; it updates automatically within ~10 minutes. |
| `main` | **Production**: `https://SUBDOMAIN.aws-deployhost.online` | The PM. Changes arrive by pull request and go live when the PM releases them. |

Your SUBDOMAIN, project status and deploy history: **https://aws-deployhost.online**

Your deploy log and PHP errors: the **private log link** your instructor sends you (don't share it).

### Roles

| Role | What they can do |
|---|---|
| Boat Operator | Manage their own boats, create and manage trips, and add, view, edit, and delete passengers. |
| Port Officer | View all boats, trips, and passenger manifests, approve manifests before departure, and cancel trips due to bad weather. |

### Resources (my database tables)

| Resource | Fields |
|---|---|
| Boats | id, operator_id, boat_name, registration_number, capacity |
| Trips | id, boat_id, departure_time, origin, destination, status |
| Passengers | id, trip_id, full_name, age, gender, contact_number |

### Key feature

The system checks the number of passengers against the boat's maximum capacity and prevents additional passengers from being added when the limit is reached. It also requires Port Officer clearance before a trip can depart. These rules must be checked in PHP to prevent users from bypassing the restrictions through the frontend.

### Rules (who can do what)

- Boat Operators can only manage their own boats, trips, and passenger records.
- Boat Operators cannot add passengers beyond their boat's capacity.
- Only Port Officers can approve and clear passenger manifests before departure.
- Port Officers can view all passenger manifests.
- Port Officers can cancel trips due to bad weather.

### Local setup instructions

1. Clone the repository into XAMPP's `htdocs` folder:

   ```bash
   git clone https://github.com/mit-adrian/it304-3c-baculio-ivy-mae.git
   cd it304-3c-baculio-ivy-mae
   git checkout dev
   ```

2. Start **Apache** and **MySQL** in XAMPP.

3. In phpMyAdmin (`http://localhost/phpmyadmin`), create a database named `bangkatanaw`, then import `database.sql`.

4. Configure your local database connection using `api/config.local.php`. Do not commit this file because it contains local database settings.

5. Check the API by opening:

   `http://localhost/it304-3c-baculio-ivy-mae/api/health.php`

   You should see that the database connection is OK.

6. Run the frontend:

   ```bash
   cd frontend
   npm install
   npm run dev
   ```

7. Open the local development link shown in your terminal, usually:

   `http://localhost:5173`
