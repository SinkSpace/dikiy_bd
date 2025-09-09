import express from 'express';
import { Sequelize, DataTypes } from 'sequelize';
import session from 'express-session';
import path from 'path';
import bcrypt from 'bcrypt';

const app = express();
const port = 5000;
const __dirname = path.resolve();

app.use(express.static(path.join(__dirname, 'public')));
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

app.use(session({
    secret: 'secret-key',
    resave: false,
    saveUninitialized: false
}));

const sequelize = new Sequelize({
    dialect: 'sqlite',
    storage: 'database.sqlite'
});

const User = sequelize.define('User', {
    username: {
        type: DataTypes.STRING,
        allowNull: false,
        unique: true
    },
    email: {
        type: DataTypes.STRING,
        allowNull: false,
        unique: true,
        validate: {
            isEmail: true
        }
    },
    password: {
        type: DataTypes.STRING,
        allowNull: false
    }
});

sequelize.sync()
    .then(() => console.log('База данных подключена и синхронизирована'))
    .catch(err => console.error('Ошибка подключения к БД:', err));

function isAuthenticated(req, res, next) {
    if (req.session.user) {
        next();
    } else {
        res.redirect('/login');
    }
}

app.get('/register', (req, res) => {
    res.sendFile(path.join(__dirname, 'views', 'register.html'));
});

app.post('/register', async (req, res) => {
    try {
        const { username, email, password, confirmPassword } = req.body;
        
        if (password !== confirmPassword) {
            return res.status(400).send('Пароли не совпадают');
        }

        const hashedPassword = await bcrypt.hash(password, 10);
        
        const user = await User.create({
            username,
            email,
            password: hashedPassword
        });

        req.session.user = user;
        res.redirect('/profile');
    } catch (error) {
        console.error(error);
        res.status(500).send('Ошибка при регистрации');
    }
});

app.get('/login', (req, res) => {
    res.sendFile(path.join(__dirname, 'views', 'login.html'));
});

app.post('/login', async (req, res) => {
    try {
        const { username, password } = req.body;
        const user = await User.findOne({ where: { username } });

        if (user && await bcrypt.compare(password, user.password)) {
            req.session.user = user;
            res.redirect('/profile');
        } else {
            res.status(401).send('Неверное имя пользователя или пароль');
        }
    } catch (error) {
        console.error(error);
        res.status(500).send('Ошибка при входе');
    }
});

app.get('/profile', isAuthenticated, (req, res) => {
    const profileHtml = `
    <!DOCTYPE html>
    <html lang="ru">
    <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1">
        <title>Профиль</title>
        <link rel="stylesheet" href="join.css">
        <script>
            localStorage.setItem('username', '${req.session.user.username}');
            localStorage.setItem('email', '${req.session.user.email}');
        </script>
    </head>
    <body>
        <div class="profile-container">
            <h1 class="profile-title">Добро пожаловать!</h1>
            <p class="profile-info">Пользователь: ${req.session.user.username}</p>
            <p class="profile-info">Email: ${req.session.user.email}</p>
            <a href="/logout" class="logout-btn">Выйти</a>
        </div>
    </body>
    </html>
    `;
    res.send(profileHtml);
});

app.get('/logout', (req, res) => {
    req.session.destroy(() => {
        res.redirect('/login');
    });
});

app.get('/', (req, res) => {
    res.redirect('/login');
});

app.listen(port, () => {
    console.log(`Сервер запущен на порту ${port}`);
});