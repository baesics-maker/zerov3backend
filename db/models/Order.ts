export const model = (sequelize: any, DataTypes: any) => {
    sequelize.define(
      "Order",
      {
        id: {
          type: DataTypes.UUID,
          defaultValue: DataTypes.UUIDV4,
          primaryKey: true,
        },
        quantity: {
          type: DataTypes.INTEGER,
          allowNull: false,
          defaultValue: 0,
        },
        tiendaNubeId: {
          type: DataTypes.INTEGER,
          allowNull: false,
          unique: true,
        },
        status: {
          type: DataTypes.STRING,
          allowNull: false,
        },
        total: {
          type: DataTypes.FLOAT,
          allowNull: false,
          validate: { min: 0 },
        },
        productId: {
          type: DataTypes.UUID,
          allowNull: false,
        },
      },
      { timestamps: true, updatedAt: false }
    );
  };
  