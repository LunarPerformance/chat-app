const server = require('express');
const dotenv = require('dotenv');
const connectDB = require('./config/configMongo');
const bodyParser = require('body-parser');
const cookieParser = require('cookie-parser');
const authRouter = require('./routes/authRoutes');
const messengerRoute = require('./routes/messengerRoutes');
const messengerGroupRoute = require('./routes/mesengerGroupRoutes');
const cors = require('cors');
const app = server();

dotenv.config({
  path: './config/.env',
});

app.use(
  cors({
    origin: [
      'http://localhost:3000',
      'http://14.225.210.186:30777',
      'http://14.225.210.186:31678',
    ],
    credentials: true,
  })
);

connectDB();
app.use(bodyParser.json());
app.use(cookieParser());
app.use('/api/messenger', authRouter);
app.use('/api/messenger', messengerGroupRoute);
app.use('/api/messenger', messengerRoute);
console.log(process.env.DIR_PATH);

const port = 5000;

app.get('/', (req, res) => {
  res.send('Hello world');
});
app.listen(port, () => {
  console.log(`Server running on port ${port}`);
});
