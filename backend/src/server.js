require('dotenv').config();
const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const passport = require('passport');
const http = require('http');
const { sequelize } = require('./models');
const authRoutes = require('./routes/auth');
const projectRoutes = require('./routes/projects');
const assetRoutes = require('./routes/assets');

const app = express();
app.use(cors({ origin: true, credentials: true }));
app.use(bodyParser.json());
app.use(passport.initialize());

// routes
app.use('/auth', authRoutes);
app.use('/api/projects', projectRoutes);
app.use('/api/assets', assetRoutes);

// health
app.get('/health', (req,res)=>res.json({ok:true}));

const server = http.createServer(app);
const io = require('socket.io')(server, { cors: { origin: true }});
require('./sockets/realtime')(io);

// sync db then start
(async ()=>{
  try{
    await sequelize.authenticate();
    await sequelize.sync({ alter: true }); // alter for dev; use migrations in prod
    const PORT = process.env.PORT || 4000;
    server.listen(PORT, ()=>console.log(`Backend listening on ${PORT}`));
  }catch(err){
    console.error('Failed to start server', err);
    process.exit(1);
  }
})();
