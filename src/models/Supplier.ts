import { DataTypes } from "sequelize";
import { Sequel } from "../config/db";

export const supplier = Sequel.define('supplier',{
    supplier_id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
        allowNull: false
    },
    product_name: {
        type: DataTypes.STRING,
        allowNull: false
    },
    quantity:{
        type: DataTypes.INTEGER,
        allowNull: false,
        defaultValue:20,
    },
    rating: {
        type: DataTypes.INTEGER,
        allowNull: true,
        defaultValue: 0,
        validate: { min: 0, max: 5 }
    },  
})
