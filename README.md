# Executive Flow | Habit Tracking for High-Performance Teams

## 1. Project Overview
Executive Flow is a specialized habit-tracking application designed for high-performance teams (like the Wildcatters) to maintain operational consistency and behavioral precision. The app allows team members to perform daily "check-ins" across key digital rituals, visualizing collective momentum and individual streaks.

**Purpose:**
- Foster a culture of accountability through transparent daily check-ins.
- Identify behavioral trends and "friction points" in team routines.
- Provide real-time insights into team velocity and focus.

**Current Workflow:**
Users visit the **Quick Check-In** page to log their performance for five core habits for a specific date. This data then propagates to the **Dashboard**, **Weekly Progress**, and **Insights** pages to provide a holistic view of team health.

---

## 2. Current Frontend Logic
The application is currently a Single Page Application (SPA) built with **React**, **Vite**, and **Tailwind CSS**.

- **State Management:** All application data is centralized in `src/context/DataContext.tsx` using a `DataProvider` pattern.
- **Data Persistence:** Currently, the app uses `localStorage` (key: `executive_flow_entries`) to persist data between sessions.
- **Mock Data Handling:** Upon the first launch (if `localStorage` is empty), the `DataContext` generates 14 days of randomized mock data for all team members to demonstrate visualizations.
- **Synchronized Reactivity:** All pages consume the `entries` array from the `DataContext`. When a user saves a new check-in, the shared state updates, and all charts/grids across the app refresh instantly via React's reactivity system.

---

## 3. Current Pages and Behavior

### Quick Check-In
- **Purpose:** Primary data entry point.
- **Inputs:** Landman (Member) selector, Date picker, Status buttons for 5 habits.
- **Outputs:** Creates or updates a `CheckInEntry` object.
- **Behavior:** On save, it checks if an entry for that specific member and date exists. If so, it overwrites it; otherwise, it appends a new record.

### Weekly Progress (Team Grid)
- **Purpose:** Seven-day overview of the entire team's performance.
- **Displayed Data:** A grid of status "cubes" (Done, Partial, None) for each team member across 7 days.
- **Filters:** Filters entries by the selected date range (1 week) and specific habits (e.g., viewing only "Asana" progress across the team).
- **Calculations:** "Team Velocity" - An average completion percentage calculated only for the 7 days currently visible in the grid.

### Dashboard
- **Purpose:** High-level executive summary of the last 7 days.
- **Visuals:** 
    - **Team Streak Card:** Calculates the number of consecutive days (starting from today) where at least one team member has logged data.
    - **Completion Mix (Pie Chart):** Shows the distribution of Done vs. Partial vs. None statuses across all entries in the last 7 days.
    - **Habit Specific Progress:** Individual cards per habit showing a percentage trend for the last 7 days.

### Insights
- **Purpose:** Deep-dive analysis into a 30-day window.
- **Visuals:**
    - **Completion Rates (Bar Chart):** Side-by-side comparison of all 5 habits over the last 30 days.
    - **Most Productive Day:** Identifies which day of the week (e.g., Tuesday) has the highest average completion rate.
    - **Leaderboard:** Ranks members based on the total count of "Done" habits in the last 30 days.

---

## 4. Habit Model
The system tracks exactly five habits:
1. **Btaps:** Digital touchpoint ritual.
2. **Email:** Inbox Zero protocol.
3. **Gchat:** Synchronous communications.
4. **Asana:** Task flow and project management.
5. **Drive:** Cloud asset management and organization.

---

## 5. Status Model
Every habit entry must be one of the following three statuses:

| Status | UI Color | Point Value | Logical Meaning | DB Storage |
| :--- | :--- | :--- | :--- | :--- |
| **Done** | Muted Sage (`#5E8C61`) | 1.0 | Requirement fully met. | `'done'` |
| **Partial** | Golden Ochre (`#D4A373`) | 0.5 | Started but not finalized. | `'partial'` |
| **None** | Muted Rose (`#A65D5D`) | 0.0 | Requirement missed. | `'none'` |

**Calculations:**
Percentages are calculated by summing the **Point Values** and dividing by the **Total Possible Points** (1.0 per habit per day).

---

## 6. Data Model / Database Design (PostgreSQL)

### Table: `landmen` (Users/Team Members)
| Field | Type | Constraints |
| :--- | :--- | :--- |
| `id` | UUID / VARCHAR | Primary Key |
| `name` | VARCHAR(100) | Not Null |
| `role` | VARCHAR(100) | Not Null |
| `avatar_url` | TEXT | |

### Table: `habits` (Optional Definitions)
| Field | Type | Constraints |
| :--- | :--- | :--- |
| `slug` | VARCHAR(20) | Primary Key (e.g., 'asana') |
| `label` | VARCHAR(50) | Not Null |
| `icon_name` | VARCHAR(50) | Not Null |

### Table: `check_ins` (The Daily Records)
| Field | Type | Constraints |
| :--- | :--- | :--- |
| `id` | SERIAL | Primary Key |
| `landman_id` | VARCHAR | Foreign Key -> `landmen.id` |
| `check_in_date` | DATE | Not Null |
| `asana` | habit_status_enum | Not Null, Default 'none' |
| `btaps` | habit_status_enum | Not Null, Default 'none' |
| `drive` | habit_status_enum | Not Null, Default 'none' |
| `email` | habit_status_enum | Not Null, Default 'none' |
| `gchat` | habit_status_enum | Not Null, Default 'none' |
| `created_at` | TIMESTAMP | Default NOW() |

**Constraints:**
- Unique Constraint: `(landman_id, check_in_date)` to prevent duplicate entries per day per user.

**Indexes:**
- Index on `check_in_date` for fast range queries (Weekly/Monthly insights).
- Index on `landman_id` for profile-specific trend analysis.

---

## 7. Calculation Logic

### Completion Percentage (General Formula)
$$ \text{Rate} = \frac{\sum (\text{Done} \times 1.0) + \sum (\text{Partial} \times 0.5)}{\text{Total Habits Expected (Count of Daily Entries} \times 5)} \times 100 $$

### Weekly Velocity
- **Source:** `check_ins` where `check_in_date` is between `start_date` and `end_date`.
- **Logic:** Calculate the Completion Percentage specifically for the subset of records in that range.

### Most Productive Day
- **Source:** Last 30 days of `check_ins`.
- **Logic:** Group results by `EXTRACT(DOW FROM check_in_date)`, calculate the average completion rate for each day of the week, and select the maximum.

### Team Streak
- **Logic:** Step backward day-by-day from today. For each day, check if `EXISTS (SELECT 1 FROM check_ins WHERE check_in_date = day)`. Stop at the first day with zero check-ins.

---

## 8. API Contract (Flask Backend)

### `GET /api/landmen`
- **Purpose:** Fetch list of all trackable team members.
- **Response:** `[{"id": "lina", "name": "Lina Diaz", ...}]`

### `POST /api/check-in`
- **Purpose:** Save a daily check-in.
- **Body:**
```json
{
  "landmanId": "lina",
  "date": "2026-04-16",
  "habits": {
    "asana": "done",
    "btaps": "partial",
    "drive": "none",
    "email": "done",
    "gchat": "done"
  }
}
```
- **Note:** Implementation should use `UPSERT` logic (Insert or Update on conflict of UID/Date).

### `GET /api/entries`
- **Params:** `start_date` (YYYY-MM-DD), `end_date` (YYYY-MM-DD).
- **Purpose:** Returns raw check-in records for a range.
- **Response:** `[{"landmanId": "lina", "date": "2026-04-15", "habits": {...}}, ...]`

### `GET /api/dashboard/summary`
- **Purpose:** Fetch pre-calculated 7-day metrics (Streak, Mix distribution, Habit trends).
- **Response Example:**
```json
{
  "streak": 12,
  "mix": {"done": 45, "partial": 12, "none": 8},
  "habitTrends": {
     "asana": 85,
     "btaps": 92
  }
}
```

---

## 9. Frontend Integration Notes
1. **Remove LocalStorage Logic:** In `DataContext.tsx`, replace the initial state loading and the `useEffect` save logic with API calls.
2. **Data Fetching:** Use `React.useEffect` in the `DataProvider` to fetch `landmen` and current `entries` from the backend upon app mount.
3. **Optimistic Updates:** When calling `addEntry`, update the local state immediately for a snappy UI, then perform the `POST` request to `/api/check-in`.
4. **Validation:** Ensure the date sent to the backend is in `YYYY-MM-DD` format (ISO string split) to avoid timezone shifts.

---

## 10. Backend Implementation Notes (Flask)
1. **Environment:** Use `psycopg2` or `SQLAlchemy` for Postgres interaction.
2. **Models:** Define a `CheckIn` model representing the entries.
3. **Serialization:** Use `Marshmallow` or simple dictionary comprehension to convert DB rows to JSON.
4. **Validation:** 
    - Validate that `landman_id` exists.
    - Validate that statuses are restricted to the 3 allowed strings.
5. **CORS:** Enable CORS to allow the frontend (on a separate domain/port) to access the API.

---

## 11. Migration Steps
1. **Initialize DB:** Create the Postgres schema and seed the `landmen` table with current members.
2. **Deploy API:** Launch the Flask service and verify the `/api/landmen` endpoint.
3. **Switch Context:** Point `DataContext.tsx` to the new API instead of `localStorage`.
4. **Historical Sync:** (Optional) Import the existing `localStorage` JSON into the Postgres `check_ins` table via a migration script.
5. **Remove Mock Generator:** Delete `generateInitialData()` from the frontend once real data is present in the database.

---

## 12. Technical Requirements
- **Frontend:** Node.js, React 18, Tailwind CSS.
- **Backend:** Python 3.9+, Flask, Flask-CORS.
- **Database:** PostgreSQL 13+.
- **Communication:** JSON-over-REST.
