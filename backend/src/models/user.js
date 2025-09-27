const { DataTypes, Model } = require('sequelize');

class UserModel extends Model {
  static initModel(sequelize){
    UserModel.model = UserModel.init({
      id: { type: DataTypes.UUID, primaryKey: true, defaultValue: DataTypes.UUIDV4 },
      providerId: { type: DataTypes.STRING },
      displayName: { type: DataTypes.STRING },
      email: { type: DataTypes.STRING },
      avatar: { type: DataTypes.STRING }
    }, { sequelize, modelName: 'user' });
    return UserModel.model;
  }
}
module.exports = UserModel;
