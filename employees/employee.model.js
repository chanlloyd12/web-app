const { DataTypes } = require('sequelize');

module.exports = model;

function model(sequelize) {
    const attributes = {
        employeeId: {
            type: DataTypes.STRING,
            primaryKey: true
        },
        accountId: { type: DataTypes.INTEGER, allowNull: false },
        departmentId: { type: DataTypes.INTEGER },
        position: { type: DataTypes.STRING },
        hireDate: { type: DataTypes.DATE, allowNull: false }, // required, no default
        status: { type: DataTypes.STRING, defaultValue: 'Active' }
    };

    const options = { timestamps: false };

    return sequelize.define('Employee', attributes, options);
}
