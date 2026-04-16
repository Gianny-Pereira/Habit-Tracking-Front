# Backend Specification: Executive Flow

## 1. Project Overview
Executive Flow is a high-performance habit-tracking system designed for teams (the "Wildcatters"). It facilitates daily operational discipline by tracking a set of mission-critical digital habits. The application enables team members to check in daily, while leadership can monitor team velocity, habit-specific trends, and cultural consistency through data-driven dashboards.

**Core User Flow:**
1. User (Landman) selects their profile and a date.
2. User provides statuses (Done, Partial, None) for five specific habits.
3. Data is saved to the database.
4. Aggregated metrics are calculated and displayed across multiple reporting views (Weekly, 30-day Trends, Dashboard).

---

## 2. Current Frontend Behavior
The current frontend is a React-based SPA that uses a central context (`DataContext.tsx`) to manage state.

- **Data Storage:** Data is currently mocked and stored client-side in `localStorage`.
- **Global Context:** A single `entries` array contains all check-in records for all users.
- **Reactivity:** Components subscribe to this context via a custom hook. Any update to the `entries` array triggers an immediate re-render of all visualizations (charts, progress bars, stats).
- **Frontend Calculations:** Currently, all aggregation logic (averages, percentages, streaks) is performed on the frontend in the component layer by iterating over the `entries` array.

---

## 3. Pages and Features

### Quick Check-In
- **Purpose:** Daily status entry.
- **Inputs:** Landman Selection (Dropdown), Date Selection (Date Picker), 5 Habit Status Selectors.
- **Outputs:** Creates/Updates a `CheckInEntry`.
- **Logic:** Overwrites existing entries if the `(landmanId, date)` pair matches.

### Weekly Progress
- **Purpose:** Cross-team status visibility for a 7-day window.
- **Displayed Metrics:** 
  - Team Velocity: Average % completion for the visible 7-day period.
- **Filters:** Date Range, Habit Type (Filter by single habit or see all).
- **Dependencies:** Requires all entries for all team members within the selected 7-day window.

### Dashboard (Hub)
- **Purpose:** Executive summary of the last 7 days.
- **Displayed Metrics:**
  - Team Streak: Consecutive days with team activity.
  - Completion Mix: Distribution of statuses (Pie Chart).
  - Habit Specific Trends: % completion per habit for the last 7 days.

### Insights
- **Purpose:** Long-term behavioral analysis (30-day window).
- **Displayed Metrics:**
  - 30-Day Completion Rates: Bar chart showing individual habit performance.
  - Most Productive Day: Day of week with the highest average score.
  - Leadership Board: Members ranked by "Done" count in the last 30 days.

---

## 4. Domain Model

### Habit
A specific recurring action or protocol that the team must follow (e.g., Asana).

### Landman (Team Member)
A user account or profile being tracked in the system.

### CheckIn (Entry)
A daily record for a single Landman on a specific date, containing statuses for all five habits.

### Status
The level of completion for a habit in a specific entry.

---

## 5. Habit Catalog
The backend must support the following five habit keys natively:

| Key | Description |
| :--- | :--- |
| `btaps` | Digital Touchpoint Ritual |
| `email` | Inbox Zero Protocol |
| `gchat` | Synchronous Comms |
| `asana` | Task Flow Management |
| `drive` | Cloud Asset Storage |

**Assumption:** These are currently fixed in the UI, but the database should be flexible enough to store them as metadata if future scalability is needed.

---

## 6. Status Model

| Status | Value | Multiplier | Meaning |
| :--- | :--- | :--- | :--- |
| **Done** | `done` | 1.0 | Component/Task fully completed. |
| **Partial** | `partial` | 0.5 | Task started or partially fulfilled. |
| **None** | `none` | 0.0 | No progress made or task missed. |

**Calculations Impact:**
- A "Done" status contributes 1 point.
- A "Partial" status contributes 0.5 points.
- A "None" status contributes 0 points.
- The maximum score for an entry is 5.0 (5 habits * 1.0).

---

## 7. Data Model / PostgreSQL Schema Proposal

### Table: `landman`
| Column | Type | Constraints |
| :--- | :--- | :--- |
| `id` | VARCHAR(50) | Primary Key |
| `name` | VARCHAR(100) | Not Null |
| `role` | VARCHAR(100) | Not Null |
| `avatar` | TEXT | |

### Table: `habit_checkin`
| Column | Type | Constraints |
| :--- | :--- | :--- |
| `id` | SERIAL | Primary Key |
| `landman_id` | VARCHAR(50) | FK -> `landman(id)`, Not Null |
| `check_in_date` | DATE | Not Null |
| `btaps` | VARCHAR(10) | CHECK (btaps IN ('done', 'partial', 'none')) |
| `email` | VARCHAR(10) | CHECK (email IN ('done', 'partial', 'none')) |
| `gchat` | VARCHAR(10) | CHECK (gchat IN ('done', 'partial', 'none')) |
| `asana` | VARCHAR(10) | CHECK (asana IN ('done', 'partial', 'none')) |
| `drive` | VARCHAR(10) | CHECK (drive IN ('done', 'partial', 'none')) |
| `created_at` | TIMESTAMP | DEFAULT CURRENT_TIMESTAMP |
| `updated_at` | TIMESTAMP | DEFAULT CURRENT_TIMESTAMP |

**Unique Constraint:**
- `UNIQUE (landman_id, check_in_date)`

**Indexes:**
- `idx_check_in_date` on `check_in_date` (Essential for range-based calculations).
- `idx_landman_date` on `(landman_id, check_in_date)`.

---

## 8. Calculation Logic

### 1. Habit Completion Percentage
Used for Insights and Dashboard Habit Cards.
- **Formula:** `(SUM(point_multipliers) / COUNT(entries)) * 100`
- **Range:** Usually last 7 or 30 days.

### 2. Team Velocity
Used in Weekly Progress.
- **Logic:** Sum all points for all habits for all team members in the visible 7-day range, divided by `(Team Size * 7 Days * 5 Habits)`.

### 3. Team Streak
- **Assumption:** A "Team Streak" is defined as the number of consecutive days (toggled backward from current date) where at least one check-in exists in the database.

### 4. Most Productive Day
- **Logic:** Group results by `DayOfWeek`. Calculate average completion rate for each set. The DOW with highest average is the "Most Productive Day".

---

## 9. API Specification

### 1. Habit Management
- **`GET /api/v1/landmen`**: List all team members.
- **`GET /api/v1/habits`**: List standard habits (for metadata).

### 2. Check-In Operations
- **`POST /api/v1/check-in`**: Create or Update a check-in.
    - **Body:**
    ```json
    {
      "landmanId": "gianny",
      "date": "2026-04-16",
      "habits": {
        "btaps": "done",
        "email": "partial",
        "gchat": "none",
        "asana": "done",
        "drive": "done"
      }
    }
    ```
- **`GET /api/v1/entries`**: Get raw entries.
    - **Query Params:** `start_date`, `end_date`, `landman_id` (optional).

### 3. Reporting / Aggregated Data
- **`GET /api/v1/dashboard/summary`**: Returns pre-calculated streak, mix (pie chart data), and 7-day habit trends.
- **`GET /api/v1/insights`**: Returns 30-day completion rates, best day, and leaderboard.
- **`GET /api/v1/team-progress`**: Returns grid data formatted for the 7-day team view.

---

## 10. Frontend-to-Backend Mapping

| Frontend Event | Target Endpoint | Mapping |
| :--- | :--- | :--- |
| Load App | `GET /v1/landmen` | Hydrate Landmen selector. |
| Save Check-In | `POST /v1/check-in` | Use result to refresh global state. |
| Dashboard Mount | `GET /v1/dashboard/summary` | Replace frontend card calculations. |
| Weekly Progress Load | `GET /v1/team-progress` | Use range query params `start_date` / `end_date`. |
| Insights Load | `GET /v1/insights` | Fetch 30-day stats. |

---

## 11. State Synchronization Expectations
- **Immediate Feedback:** After a `POST /v1/check-in`, the backend should return the updated `entries` list or at least the specific record saved.
- **Global Consistency:** A single successful save on the Quick Check-In page must trigger a data re-fetch for other pages to ensure charts remain accurate.
- **Conflict Handling:** The backend handles "Upsert". The frontend assumes the latest save is the source of truth.

---

## 12. Seed Data Requirements

### Initial Landmen:
- Lina Diaz (`lina`)
- Daniel Trujillo (`daniel`)
- Gianny Pereira (`gianny`)
- Juan Esteban Abay (`juan`)

### Habits (Metadata):
- Btaps, Email, Gchat, Asana, Drive.

---

## 13. Validation Rules
- **Date Format:** `YYYY-MM-DD`.
- **Status Enum:** Must be exactly `done`, `partial`, or `none`.
- **Duplicate Prevention:** Backend must use `ON CONFLICT (landman_id, check_in_date) DO UPDATE`.
- **Atomic Updates:** If a payload omits one habit, it should ideally retain the previous value (or default to `none` if new).

---

## 14. Error Handling Expectations
- **400 Bad Request:** Malformed JSON or invalid Status strings.
- **404 Not Found:** `landman_id` does not exist in the database.
- **500 Internal Error:** Database connection failure.
- **Response Format:**
```json
{
  "error": "Short description",
  "detail": "Specific reason for failure"
}
```

---

## 15. Backend Architecture Guidance (Flask)
- **Framework:** Flask with `Flask-Restful` or standard routes.
- **ORM:** SQLAlchemy for model definition and PostgreSQL interaction.
- **Migration:** Flask-Migrate (Alembic) to handle schema updates.
- **Structure:**
    - `app.py`: Entry point.
    - `models.py`: Landman and CheckIn classes.
    - `services/`: Metric calculation logic (Keep routes clean).
    - `routes/`: API endpoint definitions.
    - `schemas.py`: Marshmallow or Pydantic for JSON serialization.

---

## 16. Migration Notes
1. **API Parity:** Ensure the API returns the exact JSON structure the frontend currently expects (e.g., `HabitSelections` object).
2. **Context Cleanup:** Modify `DataContext.tsx` to stop using `localStorage` once the API is live.
3. **Mock Switch:** Disable `generateInitialData` in the DataContext once the Seed script is executed in Postgres.

---

## 17. Open Questions / Assumptions
- **Assumption:** The app does not currently require authentication (Password/OAuth). The "Landman selector" is the only identity mechanism.
- **Ambiguity:** Does a "Partial" habit count as "activity" for a Streak?
    - *Decision for Spec:* Any check-in entry counts as activity for the streak logic.
- **Assumption:** The habit set (5) is static and does not need a "Create Habit" UI.
