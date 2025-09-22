const { DataTypes } = require("sequelize");

module.exports = (sequelize) => {
  return sequelize.define("Request", {
    requestId: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true
    },
    type: { type: DataTypes.STRING, allowNull: false },
    employeeId: { type: DataTypes.STRING, allowNull: false },
    status: { type: DataTypes.STRING, defaultValue: "Pending" }
  });
};
