 ## My system: BangkaTanaw: Pump Boat Passenger Manifest

**Developer:** Ivy Mae Baculio (BSIT-3C)

### The problem in my own words

Pump boat operators in Bagong Tanaw and its island barangays use handwritten passenger lists to record people traveling on their boats. Sometimes passenger information is incomplete, and some boats carry more passengers than their allowed capacity. BangkaTanaw will help operators manage passenger records, organize trips, and prevent boats from exceeding their passenger limits.

### Roles

| Role | What they can do |
| --- | --- |
| Boat Operator | Manage their own boats, create and manage trips, and add, view, edit, and delete passengers. |
| Port Officer | View all boats, trips, and passenger manifests, approve manifests before departure, and cancel trips due to bad weather. |

### Resources (my database tables)

| Resource | Fields |
| --- | --- |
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