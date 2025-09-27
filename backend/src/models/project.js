const { DataTypes, Model } = require('sequelize');

class ProjectModel extends Model {
  static initModel(sequelize){
    ProjectModel.model = ProjectModel.init({
      id: { type: DataTypes.UUID, primaryKey: true, defaultValue: DataTypes.UUIDV4 },
      title: { type: DataTypes.STRING },
      ownerId: { type: DataTypes.UUID },
      layout: { type: DataTypes.JSONB },
      metadata: { type: DataTypes.JSONB }
    }, { sequelize, modelName: 'project' });
    return ProjectModel.model;
  }
}
module.exports = ProjectModel;
