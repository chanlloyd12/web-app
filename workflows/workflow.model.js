const { DataTypes } = require('sequelize');

module.exports = model;

function model(sequelize) {
    const attributes = {
        id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
        type: { type: DataTypes.STRING, allowNull: false },   // e.g. Transfer, Request
        details: { type: DataTypes.TEXT },
        status: { 
            type: DataTypes.ENUM('Pending', 'Active', 'Completed', 'Cancelled'), 
            defaultValue: 'Pending'
        },
        requestId: { type: DataTypes.INTEGER, allowNull: true },
        transferId: { type: DataTypes.INTEGER, allowNull: true }
    };

    const options = { timestamps: true };
    return sequelize.define('Workflow', attributes, options);
}
