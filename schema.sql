-- P2P Note Exchange - PostgreSQL Schema
-- Run this in your Neon/Supabase/Railway database console

CREATE TABLE IF NOT EXISTS users (
    id SERIAL PRIMARY KEY,
    username VARCHAR(50) NOT NULL UNIQUE,
    email VARCHAR(100) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    avatar_color VARCHAR(7) DEFAULT '#1e6fa5',
    avatar_pic VARCHAR(500) DEFAULT NULL,
    is_admin BOOLEAN DEFAULT FALSE,
    is_banned BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS notes (
    id SERIAL PRIMARY KEY,
    user_id INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    title VARCHAR(200) NOT NULL,
    description TEXT,
    subject_code VARCHAR(20) NOT NULL,
    professor VARCHAR(100) NOT NULL,
    semester VARCHAR(50) NOT NULL,
    category VARCHAR(50) NOT NULL,
    file_path VARCHAR(500),
    file_type VARCHAR(10) NOT NULL,
    link_url VARCHAR(500),
    tags VARCHAR(300),
    is_featured BOOLEAN DEFAULT FALSE,
    upvotes INT DEFAULT 0,
    downvotes INT DEFAULT 0,
    created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS votes (
    id SERIAL PRIMARY KEY,
    user_id INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    note_id INT NOT NULL REFERENCES notes(id) ON DELETE CASCADE,
    vote_type VARCHAR(4) NOT NULL CHECK (vote_type IN ('up','down')),
    created_at TIMESTAMP DEFAULT NOW(),
    UNIQUE(user_id, note_id)
);

CREATE TABLE IF NOT EXISTS feedback (
    id SERIAL PRIMARY KEY,
    user_id INT REFERENCES users(id) ON DELETE SET NULL,
    username VARCHAR(50),
    email VARCHAR(100),
    feedback TEXT NOT NULL,
    rating SMALLINT DEFAULT 5,
    is_read BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT NOW()
);

-- Session store table (for connect-pg-simple)
CREATE TABLE IF NOT EXISTS session (
    sid VARCHAR NOT NULL COLLATE "default",
    sess JSON NOT NULL,
    expire TIMESTAMP(6) NOT NULL,
    CONSTRAINT session_pkey PRIMARY KEY (sid)
);
CREATE INDEX IF NOT EXISTS IDX_session_expire ON session(expire);

-- Sample users (password = "password")
INSERT INTO users (username, email, password_hash, avatar_color, is_admin) VALUES
('admin', 'admin@university.edu', '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', '#e74c3c', TRUE),
('alex_m', 'alex@university.edu', '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', '#1e6fa5', FALSE),
('maria_l', 'maria@university.edu', '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', '#6fcf97', FALSE),
('juan_p', 'juan@university.edu', '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', '#f2994a', FALSE)
ON CONFLICT DO NOTHING;

INSERT INTO notes (user_id, title, description, subject_code, professor, semester, category, file_type, link_url, tags, upvotes, downvotes, is_featured) VALUES
(2, 'Complete DS&A Review', 'Covers all sorting algorithms, trees, graphs. Super comprehensive for finals!', 'CS201', 'Dr. Santos', '2nd Sem 2024-25', 'Exam Tips', 'pdf', NULL, 'algorithms,data structures,finals', 142, 3, TRUE),
(3, 'Calculus 2 Handwritten Notes', 'Handwritten notes with diagrams for integration techniques.', 'MATH201', 'Prof. Reyes', '2nd Sem 2024-25', 'Lecture Notes', 'jpg', NULL, 'integrals,calculus,derivatives', 98, 7, FALSE),
(4, 'MIT OpenCourseWare - Linear Algebra', 'Great free resource from MIT for linear algebra fundamentals.', 'MATH101', 'Dr. Cruz', '1st Sem 2024-25', 'Helpful Links', 'link', 'https://ocw.mit.edu/courses/18-06-linear-algebra-spring-2010/', 'linear algebra,matrices,MIT', 87, 2, FALSE),
(2, 'Physics Formulas Cheat Sheet', 'One-page summary of all essential physics formulas for midterms and finals.', 'PHY101', 'Prof. Dela Torre', '1st Sem 2024-25', 'Cheat Sheet', 'pdf', NULL, 'formulas,physics,mechanics', 201, 5, TRUE),
(3, 'Introduction to Python - Week 1-5', 'All lecture slides compiled. Includes code examples.', 'CS101', 'Dr. Mendoza', '2nd Sem 2024-25', 'Lecture Notes', 'pdf', NULL, 'python,programming,beginners', 76, 12, FALSE)
ON CONFLICT DO NOTHING;
