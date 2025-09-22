const { DataTypes } = require('sequelize');

module.exports = model;

function model(sequelize) {
    const attributes = {
        id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
        employeeId: { type: DataTypes.STRING, allowNull: false },
        department: { type: DataTypes.STRING, allowNull: false }
    };

    const options = { timestamps: false };

    return sequelize.define('Transfer', attributes, options);
}
