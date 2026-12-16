-- Дополнительные CHECK-ограничения
-- Запуск: psql -U postgres -d tourist_routes -f backend/sql/constraints.sql
BEGIN;

ALTER TABLE reviews      ADD CONSTRAINT reviews_rating_check      CHECK (rating BETWEEN 1 AND 5);
ALTER TABLE reviews      ADD CONSTRAINT reviews_text_check        CHECK (char_length(text) >= 10);

ALTER TABLE route_points ADD CONSTRAINT route_points_order_check  CHECK (order_index >= 1);
ALTER TABLE route_points ADD CONSTRAINT route_points_lat_check    CHECK (lat IS NULL OR (lat >= -90 AND lat <= 90));
ALTER TABLE route_points ADD CONSTRAINT route_points_lng_check    CHECK (lng IS NULL OR (lng >= -180 AND lng <= 180));

ALTER TABLE routes       ADD CONSTRAINT routes_distance_check     CHECK (distance_km IS NULL OR distance_km >= 0);
ALTER TABLE routes       ADD CONSTRAINT routes_dates_check        CHECK (created_at <= updated_at);
ALTER TABLE routes       ADD CONSTRAINT routes_status_check       CHECK (status IN ('draft','published'));
ALTER TABLE routes       ADD CONSTRAINT routes_difficulty_check   CHECK (difficulty IN ('easy','medium','hard'));
ALTER TABLE routes       ADD CONSTRAINT routes_title_check        CHECK (char_length(title) >= 3);

ALTER TABLE users        ADD CONSTRAINT users_role_check          CHECK (role IN ('tourist','author'));
ALTER TABLE users        ADD CONSTRAINT users_name_check          CHECK (char_length(name) >= 2);

COMMIT;