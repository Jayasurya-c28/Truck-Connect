erDiagram
    USERS {
        string id PK
        string full_name
        string email UK
        string phone UK
        string password_hash
        enum role
        string company_name
        string city
        boolean is_active
        boolean is_verified
        datetime created_at
    }

    VEHICLES {
        string id PK
        string driver_id FK
        string vehicle_number UK
        enum vehicle_type
        float capacity_tons
        float current_lat
        float current_lng
        boolean is_available
        float fuel_efficiency
    }

    LOADS {
        string id PK
        string company_id FK
        string driver_id FK
        string vehicle_id FK
        string from_city
        string to_city
        float weight_tons
        string material_type
        enum status
        float payment_amount
        datetime deadline
        float ai_match_score
        float distance_km
    }

    TRACKING_POINTS {
        string id PK
        string load_id FK
        string driver_id FK
        float lat
        float lng
        float speed_kmh
        datetime timestamp
    }

    PAYMENTS {
        string id PK
        string load_id FK
        string user_id FK
        float amount
        enum status
        enum method
        string gateway_txn_id
        datetime paid_at
    }

    NOTIFICATIONS {
        string id PK
        string user_id FK
        string title
        string body
        string type
        boolean is_read
        datetime created_at
    }

    RATINGS {
        string id PK
        string load_id FK
        string rater_id FK
        string ratee_id FK
        float score
        string review
        datetime created_at
    }

    MESSAGES {
        string id PK
        string conversation_id
        string sender_id FK
        string content
        boolean is_read
        datetime created_at
    }

    DOCUMENTS {
        string id PK
        string user_id FK
        enum doc_type
        string file_url
        enum status
        datetime expiry_date
        string verified_by FK
    }

    ROUTES {
        string id PK
        string load_id FK
        string polyline
        float distance_km
        float duration_hours
        float toll_cost
        float fuel_cost
    }

    USERS ||--o{ LOADS : "posts"
    USERS ||--o{ LOADS : "drives"
    USERS ||--o| VEHICLES : "owns"
    USERS ||--o{ PAYMENTS : "makes"
    USERS ||--o{ NOTIFICATIONS : "receives"
    USERS ||--o{ DOCUMENTS : "uploads"
    USERS ||--o{ RATINGS : "gives"
    USERS ||--o{ RATINGS : "receives"
    LOADS ||--o{ TRACKING_POINTS : "has"
    LOADS ||--o| PAYMENTS : "has"
    LOADS ||--o| RATINGS : "has"
    LOADS ||--o| ROUTES : "has"
    VEHICLES ||--o{ LOADS : "carries"
