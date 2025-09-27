const sequelize = require('../config/db');
const User = require('./user');
const Project = require('./project');

User.initModel(sequelize);
Project.initModel(sequelize);

module.exports = {
  sequelize,
  User: User.model,
  Project: Project.model
};
