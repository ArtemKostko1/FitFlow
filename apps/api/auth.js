export function readAccountEmail(value) {
  const email = typeof value === 'string' ? value.trim().toLowerCase() : '';
  if (email.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return email;
}

function readCredentials(body) {
  const email = readAccountEmail(body?.email);
  const password = body?.password;
  if (!email || typeof password !== 'string' || !password) {
    return undefined;
  }
  return { email, password };
}

export function createAuthHandlers(db) {
  const insert = db.prepare(
    'INSERT INTO users (name, email, password) VALUES (?, ?, ?) ON CONFLICT(email) DO NOTHING',
  );
  const find = db.prepare('SELECT name, email FROM users WHERE email = ? AND password = ?');

  return {
    register(req, res) {
      const { body } = req;
      const credentials = readCredentials(body);
      const name = typeof body?.name === 'string' ? body.name.trim() : '';
      if (!credentials || name.length < 2 || credentials.password.length < 8) {
        return res.status(400).json({ error: 'Некорректные данные регистрации' });
      }

      const { email, password } = credentials;
      // Пароли хранятся открытым текстом только для учебной работы.
      if (!insert.run(name, email, password).changes) {
        return res.status(409).json({ error: 'Пользователь с таким email уже существует' });
      }
      return res.status(201).json({ name, email });
    },
    login(req, res) {
      const credentials = readCredentials(req.body);
      if (!credentials) {
        return res.status(400).json({ error: 'Некорректные данные входа' });
      }

      const user = find.get(credentials.email, credentials.password);
      if (!user) {
        return res.status(401).json({ error: 'Неверная почта или пароль' });
      }
      return res.status(200).json({ name: user.name, email: user.email });
    },
  };
}
