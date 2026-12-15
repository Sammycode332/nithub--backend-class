import { DataTypes,ENUM,Sequelize } from "sequelize";
import { Sequel } from "../config/db";


export const Task = Sequel.define('task',{
    task_id:{
        primaryKey: true,
        type: DataTypes.INTEGER,
        autoIncrement: true,
        allowNull: false
    },
    title:{
        type: DataTypes.STRING,
        allowNull:false
    },
    description:{
        type:DataTypes.TEXT,
        allowNull:true,
    },
    dueDate:{
        type:DataTypes.DATE,
        allowNull:false
    },
    priority:{
        type:DataTypes.ENUM('High','Medium','low'),
        allowNull:false,
    },
    status:{
        type: DataTypes.ENUM('pending','in-progress','completed','cancelled'),
        allowNull: false,
        defaultValue:'pending'
    },
    assignerID: {
        type:DataTypes.INTEGER,
        allowNull:false,
        references:{
            model:'users',
            key:'id'
        }
    },
    assigneeID: {
        type:DataTypes.INTEGER,
        allowNull:false,
        references:{
            model:'users',
            key:'id'
        }
    }
},{
    tableName: 'tasks',
    timestamps: true
})


