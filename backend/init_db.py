import os
import psycopg2

# We provide string directly or through environ if running from elsewhere
DATABASE_URL = "postgresql://neondb_owner:npg_Cnkvt4EihA0s@ep-mute-recipe-anux08l4.c-6.us-east-1.aws.neon.tech/neondb?sslmode=require"

def create_tables():
    conn = psycopg2.connect(DATABASE_URL)
    cur = conn.cursor()
    
    # 1. users
    cur.execute("""
        CREATE TABLE IF NOT EXISTS users (
            id text PRIMARY KEY,
            auth_token text,
            name text,
            created_at bigint
        )
    """)
    
    # 2. routines
    cur.execute("""
        CREATE TABLE IF NOT EXISTS routines (
            id text PRIMARY KEY,
            user_id text REFERENCES users(id) ON DELETE CASCADE,
            name text,
            focus text,
            exercises_json jsonb,
            created_at bigint
        )
    """)

    # 3. workout_logs
    cur.execute("""
        CREATE TABLE IF NOT EXISTS workout_logs (
            id text PRIMARY KEY,
            user_id text REFERENCES users(id) ON DELETE CASCADE,
            exercise_id text,
            weight real,
            sets integer,
            reps integer,
            date text,
            created_at bigint
        )
    """)

    # 4. food_logs
    cur.execute("""
        CREATE TABLE IF NOT EXISTS food_logs (
            id text PRIMARY KEY,
            user_id text REFERENCES users(id) ON DELETE CASCADE,
            date text,
            summary text,
            original_text text,
            calories integer,
            protein integer,
            carbs integer,
            fat integer,
            created_at bigint
        )
    """)

    # 5. diet_plan
    cur.execute("""
        CREATE TABLE IF NOT EXISTS diet_plan (
            id text PRIMARY KEY,
            user_id text REFERENCES users(id) ON DELETE CASCADE,
            target_calories integer,
            target_protein integer,
            target_carbs integer,
            target_fat integer,
            meals_json jsonb,
            updated_at bigint
        )
    """)

    # 6. journeys
    cur.execute("""
        CREATE TABLE IF NOT EXISTS journeys (
            id text PRIMARY KEY,
            user_id text REFERENCES users(id) ON DELETE CASCADE,
            name text,
            start_date bigint,
            created_at bigint
        )
    """)

    # 7. journey_notes
    cur.execute("""
        CREATE TABLE IF NOT EXISTS journey_notes (
            id text PRIMARY KEY,
            user_id text REFERENCES users(id) ON DELETE CASCADE,
            journey_id text REFERENCES journeys(id) ON DELETE CASCADE,
            text text,
            is_system_note boolean DEFAULT false,
            created_at bigint
        )
    """)

    # 8. daily_stats
    cur.execute("""
        CREATE TABLE IF NOT EXISTS daily_stats (
            id text PRIMARY KEY,
            user_id text REFERENCES users(id) ON DELETE CASCADE,
            streak integer,
            last_workout_date text
        )
    """)

    conn.commit()
    cur.close()
    conn.close()
    print("Sucesso! Todas as 8 tabelas foram criadas no banco Neon do Treino Dieta.")

if __name__ == "__main__":
    create_tables()
