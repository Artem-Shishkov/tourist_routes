# Обоснование схемы базы данных «Тропа»

Схема: `schema.sql` (структура + тестовые данные), диаграмма: `db.png`.
СУБД: PostgreSQL. Схема создаётся ORM TypeORM (декораторы сущностей), ограничения продублированы в `backend/sql/constraints.sql`.

## Сущности и типы

### users — пользователи системы
- `id serial PK` — суррогатный ключ, автоинкремент.
- `email varchar UNIQUE NOT NULL` — логин; уникальность исключает два аккаунта на одну почту.
- `password_hash varchar NOT NULL` — хранится только bcrypt-хеш, открытый пароль не хранится.
- `name varchar NOT NULL` — отображаемое имя; CHECK длины ≥ 2.
- `role user_role_enum NOT NULL DEFAULT 'tourist'` — enum вместо строки: БД не примет роль вне списка.
- `created_at timestamptz NOT NULL DEFAULT now()` — момент регистрации, с часовым поясом.

### regions — справочник регионов
- `id serial PK`, `name varchar UNIQUE NOT NULL` — справочник; уникальность имени исключает дубликаты регионов.

### routes — маршруты (центральная сущность)
- `id serial PK`.
- `author_id int FK → users.id ON DELETE CASCADE` — маршрут принадлежит автору; при удалении аккаунта его маршруты теряют смысл и удаляются вместе с ним.
- `region_id int FK → regions.id ON DELETE RESTRICT` — регион является справочником: запрет удаления защищает маршруты от «осиротевшей» ссылки и от случайной потери справочника.
- `title varchar NOT NULL` (CHECK ≥ 3 симв.), `description text NOT NULL` — text для длинного описания без ограничения длины.
- `difficulty route_difficulty_enum NOT NULL` — фиксированный набор уровней сложности.
- `duration_hours int NOT NULL` (CHECK > 0) — длительность в часах, целое; ноль/отрицательное значение бессмысленно.
- `distance_km double precision NULL` — дробная дистанция; NULL = не указана; CHECK ≥ 0.
- `cover_image varchar NULL` — путь к загруженному изображению; NULL = обложки нет (карточка показывает заглушку).
- `status route_status_enum NOT NULL DEFAULT 'draft'` — жизненный цикл «черновик → опубликован»; CHECK фиксирует допустимые значения.
- `created_at / updated_at timestamptz NOT NULL` — даты создания/изменения; CHECK created_at ≤ updated_at.

### route_points — точки маршрута
- `id serial PK`, `route_id int FK → routes.id ON DELETE CASCADE` — точка не существует без маршрута.
- `order_index int NOT NULL` (CHECK ≥ 1) — порядок обхода точек; нумерация с единицы.
- `title varchar NOT NULL`, `description text NOT NULL`, `image varchar NULL`.
- `lat / lng double precision NULL` — координаты необязательны; CHECK диапазонов [-90;90] и [-180;180].

### reviews — отзывы
- `id serial PK`, `route_id FK → routes.id CASCADE`, `user_id FK → users.id CASCADE` — отзыв живёт только вместе с маршрутом и автором.
- `rating int NOT NULL` (CHECK 1..5) — оценка; диапазон контролирует БД.
- `text text NOT NULL` (CHECK ≥ 10 симв.) — содержательный отзыв.
- `created_at timestamptz NOT NULL`.
- `UNIQUE (route_id, user_id)` — один отзыв пользователя на маршрут (бизнес-правило на уровне БД).

### favorites — избранное (связь многие-ко-многим)
- Составной PK `(user_id, route_id)` — пара уникальна by design: маршрут нельзя добавить в избранное дважды; отдельные суррогатные id не нужны.
- Оба FK `ON DELETE CASCADE` — запись избранного бессмысленна без пользователя или маршрута.
- `created_at timestamptz NOT NULL` — когда добавлено.

## Правила ON DELETE
| Связь | Правило | Обоснование |
|---|---|---|
| routes.author_id → users | CASCADE | контент автора удаляется вместе с аккаунтом |
| route_points.route_id → routes | CASCADE | точки не существуют без маршрута |
| reviews.route_id / user_id | CASCADE | отзыв привязан к обоим владельцам |
| favorites.user_id / route_id | CASCADE | связь теряет смысл при удалении любой стороны |
| routes.region_id → regions | RESTRICT | справочник защищён от удаления при наличии ссылок |

## CHECK-ограничения
routes: duration_hours > 0; distance_km ≥ 0 или NULL; created_at ≤ updated_at; status и difficulty в допустимых наборах; длина title ≥ 3.
route_points: order_index ≥ 1; диапазоны lat/lng или NULL.
reviews: rating 1..5; длина text ≥ 10.
users: role в наборе; длина name ≥ 2.

## Индексы и уникальность
Автоматические индексы по PK и UNIQUE (users.email, regions.name, reviews(route_id,user_id)); составной PK favorites служит индексом для выборок «избранное пользователя».

## Средний рейтинг
Не хранится колонкой: вычисляется `AVG(reviews.rating)` при чтении карточки/страницы маршрута, поэтому не может рассинхронизироваться с отзывами.

## Тестовые данные
`schema.sql` содержит INSERT: 5 регионов, 2 пользователя (author@test.ru / tourist@test.ru, пароль 123456, bcrypt-хеш), 10 маршрутов (9 опубликованы, 1 черновик), 19 точек, 2 отзыва, 1 запись избранного.
Восстановление на пустой БД: `psql -U postgres -d tourist_routes -f schema.sql`.